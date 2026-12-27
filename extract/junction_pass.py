import osmium, numpy as np, json, time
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
ids = np.load('work/ids.npy'); lat = np.load('work/lat.npy'); lon = np.load('work/lon.npy')

HW = []
class H(osmium.SimpleHandler):
    def way(self, w):
        if w.tags.get('highway'):
            HW.append(np.fromiter((x.ref for x in w.nodes), dtype=np.int64, count=len(w.nodes)))

H().apply_file('egypt-latest.osm.pbf')
refs = np.concatenate(HW)
print('highway ways', len(HW), 'refs', len(refs), round(time.time() - t0, 1))
u, c = np.unique(refs, return_counts=True)
del HW, refs
deg = u[c >= 3]
print('shared>=2', int((c >= 2).sum()), 'junctions>=3', len(deg), round(time.time() - t0, 1))
idx = np.searchsorted(ids, deg)
la = lat[idx].astype(np.float64); lo = lon[idx].astype(np.float64)
pts = np.array([Point(x, y) for x, y in zip(lo, la)])
res = tree.query(pts, predicate='within')
jc = defaultdict(int); outside = len(deg) - len(set(res[0].tolist()))
for gi in res[1]:
    jc[names[gi]] += 1
jc['UNASSIGNED'] = outside
json.dump(dict(jc), open('work/junctions.json', 'w'))
print(dict(sorted(jc.items(), key=lambda x: -x[1])[:5]), 'outside', outside, round(time.time() - t0, 1))
