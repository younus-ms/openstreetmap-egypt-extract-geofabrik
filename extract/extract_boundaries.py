import osmium, json, time, math, numpy as np
from shapely.geometry import LineString, Polygon, MultiPolygon
from shapely.ops import polygonize, unary_union

TARGET = {
 3060792:'North Sinai',3060793:'South Sinai',3061757:'Aswan',3061758:'Red Sea',3061826:'Matruh',
 3061827:'New Valley',3061846:'Alexandria',3062184:'Ismailia',3062185:'Suez',3584607:'Gharbia',
 3726124:'Faiyum',3726170:'Beni Suef',3726175:'Minya',3726184:'Asyut',3726186:'Sohag',
 3726189:'Qena',3726211:'Luxor',3824206:'Giza',3824207:'Monufia',3824513:'Beheira',
 4103336:'Cairo',4103337:'Qalyubia',4103403:'Dakahlia',4103404:'Damietta',4103405:'Kafr El Sheikh',
 4103406:'Port Said',4103407:'Sharqia'}

rels = {}; need = set(); t0 = time.time()

class R(osmium.SimpleHandler):
    def relation(self, r):
        if r.id in TARGET:
            tg = {k: v for k, v in r.tags}
            mem = [(m.type, m.ref, m.role) for m in r.members]
            rels[r.id] = {'tags': tg, 'members': mem}
            for t, ref, role in mem:
                if t == 'w':
                    need.add(ref)

R().apply_file('egypt-latest.osm.pbf')
print('relations', len(rels), 'needed ways', len(need), 't', round(time.time() - t0, 1))
for rid in TARGET:
    tg = rels.get(rid, {}).get('tags', {})
    print(rid, TARGET[rid], '|', tg.get('name'), '|', tg.get('name:ar'), '|', tg.get('name:en'), '|', tg.get('ref'), '|', tg.get('wikidata'), '|', len(rels.get(rid, {}).get('members', [])))
json.dump({'target': TARGET, 'rels': {str(k): {'tags': v['tags'], 'members': v['members']} for k, v in rels.items()}}, open('work/rels.json', 'w'), ensure_ascii=False)

refs = {}
class W(osmium.SimpleHandler):
    def way(self, w):
        if w.id in need:
            refs[w.id] = [n.ref for n in w.nodes]

W().apply_file('egypt-latest.osm.pbf')
print('way refs collected', len(refs), 't', round(time.time() - t0, 1))

ids = np.load('work/ids.npy'); lat = np.load('work/lat.npy'); lon = np.load('work/lon.npy')

def coords(wid):
    r = refs[wid]
    idx = np.searchsorted(ids, np.array(r))
    return [(float(lon[i]), float(lat[i])) for i in idx]

out = {}
for rid, nm in TARGET.items():
    outer = []; inner = []
    for t, ref, role in rels[rid]['members']:
        if t != 'w' or ref not in refs:
            continue
        cs = coords(ref)
        if len(cs) < 2:
            continue
        (inner if role == 'inner' else outer).append(LineString(cs))
    polys = list(polygonize(unary_union(outer))) if outer else []
    inn = list(polygonize(unary_union(inner))) if inner else []
    if not polys:
        print('FAIL', rid, nm); continue
    g = unary_union(polys)
    if inn:
        g = g.difference(unary_union(inn))
    if g.geom_type == 'Polygon':
        g = MultiPolygon([g])
    out[nm] = {'id': rid, 'geom': g, 'tags': rels[rid]['tags']}
    print(nm, g.geom_type, round(g.area, 3), 'parts', len(g.geoms))

def sph_area(ring):
    R = 6371008.8; s = 0.0
    for i in range(len(ring) - 1):
        l1, p1 = ring[i]; l2, p2 = ring[i + 1]
        s += (math.radians(l2 - l1)) * (2 + math.sin(math.radians(p1)) + math.sin(math.radians(p2)))
    return abs(s * R * R / 2)

tot = 0
for nm, v in out.items():
    a = 0
    for p in v['geom'].geoms:
        a += sph_area(list(p.exterior.coords))
        for h in p.interiors:
            a -= sph_area(list(h.coords))
    v['area_km2'] = a / 1e6; tot += a / 1e6
print('total area km2', round(tot, 0))
json.dump({nm: {'id': v['id'], 'area_km2': round(v['area_km2'], 1),
   'tags': {k: v['tags'].get(k, '') for k in ('name', 'name:ar', 'name:en', 'ref', 'wikidata', 'population')},
   'rings': [[[round(x, 5), round(y, 5)] for x, y in p.exterior.coords] for p in v['geom'].geoms]}
   for nm, v in out.items()}, open('work/govs.json', 'w'), ensure_ascii=False)
print('saved govs.json')
