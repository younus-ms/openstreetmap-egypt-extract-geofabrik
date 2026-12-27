import osmium, sys, time, json, numpy as np, math
from array import array
from collections import Counter

lo = int(sys.argv[1]); hi = int(sys.argv[2]); out = sys.argv[3]
ids = np.load('work/ids.npy'); lat = np.load('work/lat.npy'); lon = np.load('work/lon.npy')
R = 6371008.8

ROADCLASS = ['motorway','trunk','primary','secondary','tertiary','unclassified','residential','service',
             'living_street','pedestrian','track','footway','path','steps','cycleway','construction','other']
def rclass(h):
    if h in ('motorway','motorway_link'): return 'motorway'
    if h in ('trunk','trunk_link'): return 'trunk'
    if h in ('primary','primary_link'): return 'primary'
    if h in ('secondary','secondary_link'): return 'secondary'
    if h in ('tertiary','tertiary_link'): return 'tertiary'
    if h in ROADCLASS: return h
    return 'other'

CLS = []
CIDX = {}
def cid(s):
    v = CIDX.get(s)
    if v is None:
        v = len(CLS); CIDX[s] = v; CLS.append(s)
    return v

cat = array('b'); cls = array('i'); mlon = array('d'); mlat = array('d')
metric = array('d'); flags = array('i'); aux = array('i')

def havlen(la, lo_):
    p = np.radians(la); l = np.radians(lo_)
    dl = np.diff(l); dp = np.diff(p)
    a = np.sin(dp / 2) ** 2 + np.cos(p[:-1]) * np.cos(p[1:]) * np.sin(dl / 2) ** 2
    return float(np.sum(2 * R * np.arcsin(np.sqrt(a))))

def sph_area_xy(la, lo_):
    s = 0.0
    for i in range(len(la) - 1):
        s += math.radians(lo_[i + 1] - lo_[i]) * (2 + math.sin(math.radians(la[i])) + math.sin(math.radians(la[i + 1])))
    return abs(s * R * R / 2)

st = Counter()
kf = Counter()

class H(osmium.SimpleHandler):
    def way(self, w):
        if w.id < lo or w.id >= hi:
            return
        st['ways'] += 1
        tg = w.tags
        if not len(tg): return
        st['ways_tagged'] += 1
        for k, v in tg:
            kf[k] += 1
        if tg.get('name'): st['ways_named'] += 1
        if tg.get('name:ar'): st['ways_named_ar'] += 1
        if tg.get('name:en'): st['ways_named_en'] += 1
        h = tg.get('highway'); b = tg.get('building'); lu = tg.get('landuse')
        na = tg.get('natural'); le = tg.get('leisure'); am = tg.get('amenity')
        ww = tg.get('waterway'); rw = tg.get('railway'); aw = tg.get('aeroway')
        if not (h or b or lu or na or le or am or ww or rw or aw): return
        st['considered'] += 1
        n = len(w.nodes)
        if n < 2:
            st['norefs'] += 1; return
        refs = np.fromiter((x.ref for x in w.nodes), dtype=np.int64, count=n)
        idx = np.searchsorted(ids, refs)
        if idx.max() >= len(ids): return
        la = lat[idx].astype(np.float64); lo_ = lon[idx].astype(np.float64)
        m = n // 2
        mlon.append(lo_[m]); mlat.append(la[m])
        closed = (refs[0] == refs[-1]) and n >= 4
        if h:
            km = havlen(la, lo_) / 1000.0
            f = 0
            if not tg.get('name') and not tg.get('ref'): f |= 1
            if tg.get('bridge') in ('yes','viaduct'): f |= 2
            if tg.get('tunnel') in ('yes','building_passage'): f |= 4
            if tg.get('oneway') in ('yes','1','-1','true'): f |= 8
            if tg.get('maxspeed'): f |= 16
            if tg.get('lanes'): f |= 32
            sf = tg.get('surface') or ''
            ac = cid('S:' + sf) if sf else 0
            cat.append(1); cls.append(cid('C:' + rclass(h))); metric.append(km); flags.append(f); aux.append(ac)
        if b:
            ar = sph_area_xy(la, lo_) if closed else 0.0
            f = 0
            if tg.get('name'): f |= 1
            if tg.get('addr:street') or tg.get('addr:city'): f |= 2
            lv = tg.get('building:levels')
            try: lvv = int(round(float(lv))) if lv else 0
            except Exception: lvv = 0
            if lvv: f |= 4
            cat.append(2); cls.append(cid('B:' + (b or 'yes'))); metric.append(ar); flags.append(f); aux.append(min(lvv, 200))
        if lu and closed:
            cat.append(3); cls.append(cid('L:' + lu)); metric.append(sph_area_xy(la, lo_)); flags.append(0); aux.append(0)
        if na and closed:
            cat.append(4); cls.append(cid('N:' + na)); metric.append(sph_area_xy(la, lo_)); flags.append(0); aux.append(0)
        if le and closed:
            cat.append(5); cls.append(cid('X:' + le)); metric.append(sph_area_xy(la, lo_)); flags.append(0); aux.append(0)
        if am and closed:
            cat.append(6); cls.append(cid('A:' + am)); metric.append(sph_area_xy(la, lo_)); flags.append(0); aux.append(0)
        if ww:
            cat.append(7); cls.append(cid('W:' + ww)); metric.append(havlen(la, lo_) / 1000.0); flags.append(0); aux.append(0)
        if rw:
            cat.append(8); cls.append(cid('R:' + rw)); metric.append(havlen(la, lo_) / 1000.0); flags.append(0); aux.append(0)
        if aw:
            cat.append(9); cls.append(cid('Y:' + aw)); metric.append(havlen(la, lo_) / 1000.0); flags.append(0)
            aux.append(int(sph_area_xy(la, lo_)) if closed else 0)

t0 = time.time()
H().apply_file('egypt-latest.osm.pbf')
print('read+collect', dict(st), round(time.time() - t0, 1))
np.savez_compressed(out, cat=np.frombuffer(cat, dtype=np.int8), cls=np.frombuffer(cls, dtype=np.int32),
                    mlon=np.frombuffer(mlon, dtype=np.float64), mlat=np.frombuffer(mlat, dtype=np.float64),
                    metric=np.frombuffer(metric, dtype=np.float64), flags=np.frombuffer(flags, dtype=np.int32),
                    aux=np.frombuffer(aux, dtype=np.int32), CLS=np.array(CLS))
json.dump({'stats': dict(st), 'keys': dict(kf.most_common(80))}, open(out.replace('.npz', '.stats.json'), 'w'))
print('saved', out, len(cat), 'records', round(time.time() - t0, 1))
