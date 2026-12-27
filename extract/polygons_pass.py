import osmium, numpy as np, json, time, math, sys
from array import array

# Collect closed way polygons with land-use / natural / leisure / amenity tags.
lat = np.load('work/lat.npy'); lon = np.load('work/lon.npy'); ids = np.load('work/ids.npy')
polys = []
t0 = time.time()

class H(osmium.SimpleHandler):
    def way(self, w):
        tg = w.tags
        if not len(tg):
            return
        lu = tg.get('landuse'); na = tg.get('natural'); le = tg.get('leisure'); am = tg.get('amenity')
        if not (lu or na or le or am):
            return
        n = len(w.nodes)
        if n < 4:
            return
        refs = np.fromiter((x.ref for x in w.nodes), dtype=np.int64, count=n)
        if refs[0] != refs[-1]:
            return
        idx = np.searchsorted(ids, refs)
        if idx.max() >= len(ids):
            return
        la = lat[idx].astype(np.float64); lo = lon[idx].astype(np.float64)
        cat = 'lu' if lu else ('nat' if na else ('lei' if le else 'ama'))
        val = lu or na or le or am
        polys.append([cat, val, [[round(float(x), 6), round(float(y), 6)] for x, y in zip(lo, la)]])

H().apply_file('egypt-latest.osm.pbf')
print('polygons', len(polys), 'time', round(time.time() - t0, 1))
json.dump(polys, open('work/polys.json', 'w'), separators=(',', ':'))
print('saved work/polys.json')
