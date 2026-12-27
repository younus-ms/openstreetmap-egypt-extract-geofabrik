"""Independent recomputation straight from the PBF using pyosmium's own reader and location index.

No shared code with the build pipeline (which used a numpy node table and its own pass structure).
Writes data/pbf_checks.json.
"""
import osmium, json, math, os
R = 6371008.8
ROOT = os.path.dirname(os.path.abspath(__file__))
PBF = os.path.join(ROOT, 'egypt-latest.osm.pbf')

def hav(la, lo):
    s = 0.0
    for i in range(len(la) - 1):
        p1, p2 = math.radians(la[i]), math.radians(la[i + 1])
        dl = math.radians(lo[i + 1] - lo[i])
        a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
        s += 2 * R * math.asin(math.sqrt(a))
    return s

c = {}
class H(osmium.SimpleHandler):
    def node(self, n):
        c['nodes'] = c.get('nodes', 0) + 1
        tg = n.tags
        if not len(tg):
            return
        a = tg.get('amenity')
        if a == 'school': c['school'] = c.get('school', 0) + 1
        elif a == 'hospital': c['hospital'] = c.get('hospital', 0) + 1
        elif a == 'pharmacy': c['pharmacy'] = c.get('pharmacy', 0) + 1
        elif a == 'fuel': c['fuel'] = c.get('fuel', 0) + 1
        elif a == 'place_of_worship': c['worship'] = c.get('worship', 0) + 1
        if tg.get('place') == 'village': c['village'] = c.get('village', 0) + 1
        if tg.get('aeroway') == 'aerodrome': c['aerodrome'] = c.get('aerodrome', 0) + 1

    def relation(self, r):
        c['relations'] = c.get('relations', 0) + 1

    def way(self, w):
        c['ways'] = c.get('ways', 0) + 1
        tg = w.tags
        if not len(tg):
            return
        if tg.get('building'):
            c['building_ways'] = c.get('building_ways', 0) + 1
            if tg.get('building') == 'mosque': c['mosque'] = c.get('mosque', 0) + 1
        h = tg.get('highway'); rw = tg.get('railway'); ww = tg.get('waterway')
        if not (h or rw or ww):
            return
        la = []; lo = []
        for n in w.nodes:
            if not n.location.valid():
                return
            la.append(n.location.lat); lo.append(n.location.lon)
        if len(la) < 2:
            return
        L = hav(la, lo) / 1000.0
        if h:
            c['road_km'] = c.get('road_km', 0.0) + L
            if h == 'residential': c['res_km'] = c.get('res_km', 0.0) + L
            elif h == 'track': c['track_km'] = c.get('track_km', 0.0) + L
            elif h in ('motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link',
                       'secondary', 'secondary_link', 'tertiary', 'tertiary_link'):
                c['major_km'] = c.get('major_km', 0.0) + L
        if rw:
            c['rail_km'] = c.get('rail_km', 0.0) + L
        if ww == 'canal':
            c['canal_km'] = c.get('canal_km', 0.0) + L

H().apply_file(PBF, locations=True)
out = {k: (round(v, 2) if isinstance(v, float) else v) for k, v in c.items()}
os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'data', 'pbf_checks.json'), 'w'), indent=1)
print(json.dumps(out, indent=1))
