import json, sys, math, time
from shapely.geometry import Polygon, Point
from shapely.strtree import STRtree
from shapely.ops import unary_union
from collections import defaultdict

R = 6371008.8
START = int(sys.argv[1]); END = int(sys.argv[2]); OUT = sys.argv[3]

govs = json.load(open('work/govs.json'))
polys = []; names = []
for nm, v in govs.items():
    for ring in v['rings']:
        if len(ring) >= 4:
            p = Polygon(ring)
            if p.is_valid and p.area > 0:
                polys.append(p); names.append(nm)
tree = STRtree(polys)

def sph_area(ring):
    a = 0.0
    for i in range(len(ring) - 1):
        a += math.radians(ring[i + 1][0] - ring[i][0]) * (2 + math.sin(math.radians(ring[i][1])) + math.sin(math.radians(ring[i + 1][1])))
    return abs(a * R * R / 2)

data = json.load(open('work/polys.json'))
agg = defaultdict(lambda: defaultdict(lambda: defaultdict(lambda: [0, 0.0])))  # cat -> type -> gov -> [count, km2]
unassigned = defaultdict(float)
t0 = time.time()
for i in range(START, min(END, len(data))):
    cat, val, ring = data[i]
    try:
        p = Polygon(ring)
        if not p.is_valid:
            p = p.buffer(0)
        if p.is_empty:
            continue
    except Exception:
        continue
    total = sph_area(ring) / 1e6
    pa = p.area
    if pa <= 0:
        continue
    hits = tree.query(p, predicate='intersects')
    if len(hits) == 0:
        unassigned[cat] += total
        continue
    # counts: the governorate containing the representative point
    rp = p.representative_point()
    owner = None
    for gi in hits:
        if polys[gi].contains(rp):
            owner = names[gi]; break
    if owner is None:
        owner = names[hits[0]]
    agg[cat][val][owner][0] += 1
    covered = 0.0
    for gi in hits:
        inter = p.intersection(polys[gi])
        if inter.is_empty:
            continue
        share = inter.area / pa
        if share <= 0:
            continue
        agg[cat][val][names[gi]][1] += total * share
        covered += share
    if covered < 0.999:
        unassigned[cat] += total * (1 - covered)

out = {'agg': {c: {v: {g: [n, round(a, 3)] for g, (n, a) in gs.items()} for v, gs in vs.items()} for c, vs in agg.items()},
       'unassigned': {c: round(a, 3) for c, a in unassigned.items()},
       'range': [START, min(END, len(data))]}
json.dump(out, open(OUT, 'w'), ensure_ascii=False)
print('done', OUT, START, END, 'time', round(time.time() - t0, 1))
