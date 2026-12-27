import json, math
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union

feat = json.load(open('work/features.json'))
govs = json.load(open('work/govs.json'))
G = feat['govs']

AR = {'Cairo': 'القاهرة', 'Alexandria': 'الإسكندرية', 'Giza': 'الجيزة', 'Qalyubia': 'القليوبية',
      'Port Said': 'بورسعيد', 'Suez': 'السويس', 'Ismailia': 'الإسماعيلية', 'Damietta': 'دمياط',
      'Dakahlia': 'الدقهلية', 'Sharqia': 'الشرقية', 'Kafr El Sheikh': 'كفر الشيخ', 'Gharbia': 'الغربية',
      'Monufia': 'المنوفية', 'Beheira': 'البحيرة', 'Faiyum': 'الفيوم', 'Beni Suef': 'بنى سويف',
      'Minya': 'المنيا', 'Asyut': 'أسيوط', 'Sohag': 'سوهاج', 'Qena': 'قنا', 'Luxor': 'الأقصر',
      'Aswan': 'أسوان', 'Red Sea': 'البحر الأحمر', 'New Valley': 'الوادي الجديد', 'Matruh': 'مطروح',
      'North Sinai': 'شمال سيناء', 'South Sinai': 'جنوب سيناء', 'UNASSIGNED': 'خارج الحدود'}

# map rings
mapdata = {}
labels = {}
for nm, v in govs.items():
    ps = [Polygon(r) for r in v['rings'] if len(r) >= 4]
    ps = [p for p in ps if p.is_valid and p.area > 0]
    mp = unary_union(ps)
    simp = mp.simplify(0.012, preserve_topology=True)
    gs = simp.geoms if simp.geom_type == 'MultiPolygon' else [simp]
    rings = []
    for g in gs:
        rings.append([[round(x, 4), round(y, 4)] for x, y in g.exterior.coords])
    mapdata[nm] = rings
    rp = mp.representative_point()
    labels[nm] = [round(rp.x, 4), round(rp.y, 4)]

pts = sum(len(r) for v in mapdata.values() for r in v)
print('map rings', len(mapdata), 'coords', pts)

def trim(d, minv=0):
    out = {}
    for k, v in d.items():
        if isinstance(v, list):
            out[k] = [v[0], round(v[1], 1)]
        else:
            out[k] = v
    return out

govout = []
for nm, d in G.items():
    if nm == 'UNASSIGNED':
        continue
    r = d['roads']
    govout.append({
        'n': nm, 'ar': AR.get(nm, nm), 'area': d['area_km2'],
        'roads': {'count': r['count'], 'km': round(r['km'], 1),
                  'cls': {k: [v[0], round(v[1], 1)] for k, v in r['by_class'].items()},
                  'unnamed': r['unnamed'], 'bridge': r['bridge'], 'tunnel': r['tunnel'],
                  'oneway': r['oneway'], 'maxspeed': r['maxspeed_tagged'], 'lanes': r['lanes_tagged'],
                  'surf_tagged': r['surface_tagged'], 'paved': round(r['paved_km'], 1),
                  'unpaved': round(r['unpaved_km'], 1),
                  'surf': {k: round(v, 1) for k, v in r['surface'].items()}},
        'bld': {'count': d['buildings']['count'], 'area': round(d['buildings']['area_m2'] / 1e6, 3),
                'type': {k: [v[0], round(v[1] / 1e6, 3)] for k, v in d['buildings']['by_type'].items()},
                'lv': d['buildings']['with_levels'], 'lvsum': d['buildings']['levels_sum'],
                'named': d['buildings']['with_name'], 'addr': d['buildings']['with_addr']},
        'lu': {'area': round(d['landuse']['area_m2'] / 1e6, 2),
               'type': {k: [v[0], round(v[1] / 1e6, 2)] for k, v in d['landuse']['by_type'].items()}},
        'nat': {'area': round(d['natural']['area_m2'] / 1e6, 2),
                'type': {k: [v[0], round(v[1] / 1e6, 2)] for k, v in d['natural']['by_type'].items()}},
        'lei': {'area': round(d['leisure']['area_m2'] / 1e6, 2),
                'type': {k: [v[0], round(v[1] / 1e6, 2)] for k, v in d['leisure']['by_type'].items()}},
        'ama': {'area': round(d['amenity_area']['area_m2'] / 1e6, 2),
                'type': {k: [v[0], round(v[1] / 1e6, 2)] for k, v in d['amenity_area']['by_type'].items()}},
        'ww': {'km': round(d['waterway']['km'], 1), 'type': {k: round(v, 1) for k, v in d['waterway']['by_type'].items()}},
        'rw': {'km': round(d['railway']['km'], 1), 'type': {k: round(v, 1) for k, v in d['railway']['by_type'].items()}},
        'aw': {'rwy': round(d['aeroway']['runway_km'], 1), 'area': round(d['aeroway']['area_m2'] / 1e6, 2),
               'type': {k: round(v, 1) for k, v in d['aeroway']['by_type'].items()}},
        'poi': d['poi'], 'pl': d['placenodes'], 'pop': d['population'], 'popn': d['pop_places'],
        'junc': d['junctions'],
    })

cities = [c for c in feat['cities'] if c['type'] in ('city', 'town', 'village', 'hamlet', 'suburb', 'neighbourhood', 'locality', 'isolated_dwelling', 'quarter', 'borough')]
cities.sort(key=lambda c: (-c['pop'], c['name']))
print('cities kept', len(cities), 'with pop', sum(1 for c in cities if c['pop'] > 0))

snap = {
    'meta': {
        'source': 'Geofabrik OpenStreetMap extract, Egypt',
        'pbf_url': 'https://download.geofabrik.de/africa/egypt/egypt-latest.osm.pbf',
        'pbf_bytes': 179625163,
        'pbf_md5': '6c94bdb165180769cd202a4096f9d5e9',
        'pbf_generated': '2026-12-26T00:16:37Z',
        'osm_data_upto': '2026-12-25T21:21:35Z',
        'osm_seq': 7430858,
        'shp_url': 'https://download.geofabrik.de/africa/egypt/egypt-latest-free.shp.zip',
        'shp_bytes': 298023430,
        'shp_generated': '2026-12-26T04:21:00Z',
        'licence': 'ODbL 1.0 (OpenStreetMap contributors)',
        'snapshot_date': '2026-12-26',
        'counts': feat['meta']['stats'],
        'keys': dict(sorted(feat['meta']['keys'].items(), key=lambda x: -x[1])[:40]),
        'country_km2': 1072890,
        'halaib_km2': 23793,
    },
    'govs': govout,
    'cities': [{'n': c['name'], 'ar': c['ar'], 't': c['type'], 'p': c['pop'],
                'lat': c['lat'], 'lon': c['lon'], 'g': c['gov']} for c in cities],
    'map': mapdata, 'labels': labels,
    'unassigned': {'roads_km': round(G['UNASSIGNED']['roads']['km'], 1),
                   'bld': G['UNASSIGNED']['buildings']['count'],
                   'poi': sum(sum(o.values()) for o in G['UNASSIGNED']['poi'].values())},
}
json.dump(snap, open('work/snapshot.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('snapshot bytes', len(open('work/snapshot.json').read()))
print('govs', len(govout))
tot_km = sum(g['roads']['km'] for g in govout)
print('road km', round(tot_km), 'bld', sum(g['bld']['count'] for g in govout))
