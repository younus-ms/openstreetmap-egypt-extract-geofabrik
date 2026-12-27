import json, numpy as np, glob, time, math
from shapely.geometry import Polygon, Point
from shapely.strtree import STRtree
from collections import defaultdict

t0 = time.time()
govs = json.load(open('work/govs.json'))
polys = []; names = []
for nm, v in govs.items():
    for ring in v['rings']:
        if len(ring) >= 4:
            p = Polygon(ring)
            if p.is_valid and p.area > 0:
                polys.append(p); names.append(nm)
tree = STRtree(polys)

cats = []; clss = []; mlon = []; mlat = []; met = []; flg = []; aux = []
CLS = []
for f in sorted(glob.glob('work/p[0-9].npz')):
    z = np.load(f, allow_pickle=True)
    base = len(CLS); CLS.extend(list(z['CLS']))
    cats.append(z['cat']); clss.append(z['cls'] + base); mlon.append(z['mlon'])
    mlat.append(z['mlat']); met.append(z['metric']); flg.append(z['flags']); aux.append(z['aux'])
cat = np.concatenate(cats); cls = np.concatenate(clss); mlon = np.concatenate(mlon)
mlat = np.concatenate(mlat); met = np.concatenate(met); flg = np.concatenate(flg); aux = np.concatenate(aux)
n = len(cat)
print('records', n, 'classes', len(CLS))

pts = np.array([Point(x, y) for x, y in zip(mlon, mlat)])
res = tree.query(pts, predicate='within')
gidx = np.full(n, -1, dtype=np.int32)
gidx[res[0]] = res[1]
print('assigned', int((gidx >= 0).sum()), 'of', n, 'in', round(time.time() - t0, 1))

def blank():
    return {'roads': {'count':0,'km':0.0,'by_class':{},'unnamed':0,'bridge':0,'tunnel':0,'oneway':0,
                      'maxspeed_tagged':0,'lanes_tagged':0,'surface_tagged':0,'paved_km':0.0,'unpaved_km':0.0,
                      'surface':{}},
            'buildings': {'count':0,'area_m2':0.0,'by_type':{},'with_levels':0,'levels_sum':0,'with_name':0,'with_addr':0},
            'landuse': {'area_m2':0.0,'by_type':{}},
            'natural': {'area_m2':0.0,'by_type':{}},
            'leisure': {'area_m2':0.0,'by_type':{}},
            'amenity_area': {'area_m2':0.0,'by_type':{}},
            'waterway': {'km':0.0,'by_type':{}},
            'railway': {'km':0.0,'by_type':{}},
            'aeroway': {'runway_km':0.0,'area_m2':0.0,'by_type':{}},
            'poi': {}, 'placenodes': {}, 'population':0, 'pop_places':0, 'junctions':0}

A = {}
def gget(i):
    nm = names[i] if i >= 0 else 'UNASSIGNED'
    d = A.get(nm)
    if d is None:
        d = blank(); A[nm] = d
    return d

PAVED = {'asphalt','paved','concrete','concrete:plates','concrete:lanes','paving_stones','sett','cobblestone','metal','wood'}
UNPAVED = {'unpaved','gravel','dirt','ground','compacted','fine_gravel','sand','earth','grass','pebblestone'}
RC = ['motorway','trunk','primary','secondary','tertiary','unclassified','residential','service',
      'living_street','pedestrian','track','footway','path','steps','cycleway','construction','other']

for i in range(n):
    d = gget(gidx[i]); c = cat[i]; s = CLS[cls[i]]; m = met[i]; f = flg[i]; a = aux[i]
    if c == 1:
        r = d['roads']; r['count'] += 1; r['km'] += m
        k = str(s)[2:]
        e = r['by_class'].get(k)
        if e is None: r['by_class'][k] = [1, m]
        else: e[0] += 1; e[1] += m
        if f & 1: r['unnamed'] += 1
        if f & 2: r['bridge'] += 1
        if f & 4: r['tunnel'] += 1
        if f & 8: r['oneway'] += 1
        if f & 16: r['maxspeed_tagged'] += 1
        if f & 32: r['lanes_tagged'] += 1
        if a:
            sf = CLS[a][2:]
            r['surface_tagged'] += 1
            r['surface'][sf] = r['surface'].get(sf, 0.0) + m
            if sf in PAVED: r['paved_km'] += m
            elif sf in UNPAVED: r['unpaved_km'] += m
    elif c == 2:
        b = d['buildings']; b['count'] += 1; b['area_m2'] += m
        t = s[2:]
        e = b['by_type'].get(t)
        if e is None: b['by_type'][t] = [1, m]
        else: e[0] += 1; e[1] += m
        if f & 1: b['with_name'] += 1
        if f & 2: b['with_addr'] += 1
        if f & 4: b['with_levels'] += 1; b['levels_sum'] += a
    elif c in (3, 4, 5, 6):
        key = {3:'landuse', 4:'natural', 5:'leisure', 6:'amenity_area'}[c]
        o = d[key]; o['area_m2'] += m
        t = s[2:]
        e = o['by_type'].get(t)
        if e is None: o['by_type'][t] = [1, m]
        else: e[0] += 1; e[1] += m
    elif c == 7:
        d['waterway']['km'] += m; d['waterway']['by_type'][s[2:]] = d['waterway']['by_type'].get(s[2:], 0.0) + m
    elif c == 8:
        d['railway']['km'] += m; d['railway']['by_type'][s[2:]] = d['railway']['by_type'].get(s[2:], 0.0) + m
    elif c == 9:
        d['aeroway']['runway_km'] += m
        d['aeroway']['area_m2'] += float(a)
        d['aeroway']['by_type'][s[2:]] = d['aeroway']['by_type'].get(s[2:], 0.0) + m

# POIs
pois = json.load(open('work/pois.json'))
pl = np.array([[p[1], p[0]] for p in pois])
pts2 = np.array([Point(x, y) for x, y in pl])
res = tree.query(pts2, predicate='within')
pg = np.full(len(pois), -1, dtype=np.int32)
pg[res[0]] = res[1]
cities = []
for i, p in enumerate(pois):
    d = gget(pg[i])
    k, v = p[2], p[3]
    o = d['poi'].get(k)
    if o is None: o = {}; d['poi'][k] = o
    o[v] = o.get(v, 0) + 1
    if k == 'place':
        d['placenodes'][v] = d['placenodes'].get(v, 0) + 1
        try: pop = int(str(p[6]).replace(',', '').strip())
        except Exception: pop = 0
        if pop > 0:
            d['population'] += pop; d['pop_places'] += 1
        if v in ('city','town','village','hamlet','suburb','neighbourhood','locality','isolated_dwelling','quarter','borough'):
            cities.append({'name': p[4] or '', 'ar': p[5] or '', 'type': v, 'pop': pop,
                           'lat': round(p[0], 5), 'lon': round(p[1], 5),
                           'gov': names[pg[i]] if pg[i] >= 0 else None})
print('pois done', round(time.time() - t0, 1))

junc = json.load(open('work/junctions.json'))
for nm, v in junc.items():
    if nm in A: A[nm]['junctions'] = int(v)

out = {'govs': A, 'cities': cities}
META = {'stats': {}, 'keys': {}}
for f in sorted(glob.glob('work/p[0-9].stats.json')):
    s = json.load(open(f))
    for k, v in s['stats'].items():
        META['stats'][k] = META['stats'].get(k, 0) + v
    for k, v in s['keys'].items():
        META['keys'][k] = META['keys'].get(k, 0) + v
out['meta'] = META
for nm, v in A.items():
    v['area_km2'] = govs.get(nm, {}).get('area_km2')
json.dump(out, open('work/features.json', 'w'), ensure_ascii=False, default=lambda o: int(o) if isinstance(o, np.integer) else float(o))
print('govs', len(A))
tot_km = sum(v['roads']['km'] for v in A.values())
print('total road km', round(tot_km, 1), 'unassigned', round(A.get('UNASSIGNED', {}).get('roads', {}).get('km', 0), 1))
print('buildings', sum(v['buildings']['count'] for v in A.values()), 'unassigned', A.get('UNASSIGNED', {}).get('buildings', {}).get('count'))
print('landuse km2', round(sum(v['landuse']['area_m2'] for v in A.values()) / 1e6, 0))
print('cities', len(cities))
print('done', round(time.time() - t0, 1))
