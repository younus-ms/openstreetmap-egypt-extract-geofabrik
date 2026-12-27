"""Stage 2: compare the independent recomputation with what the rendered page prints.

Reads: data/pbf_checks.json (pyosmium, same extract), data/shp_figs.json (shapefile package),
       a DOM dump of the app rendered in headless Chrome.
Writes: data/verification.json
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
dom_path = sys.argv[1]
out_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'data', 'verification.json')

pbf = json.load(open(os.path.join(ROOT, 'data', 'pbf_checks.json')))
shp = json.load(open(os.path.join(ROOT, 'data', 'shp_figs.json')))
html = open(dom_path, encoding='utf-8').read()

cards = {}
for m in re.finditer(r'<section class="ana-card" id="ana-(\d+)"(.*?)</section>', html, re.S):
    no = int(m.group(1)); body = m.group(2)
    figs = {}
    for fm in re.finditer(r'<span class="fl">(.*?)</span><span class="fv">([^<]*)', body, re.S):
        label = re.sub(r'<[^>]+>', '', fm.group(1)).strip()
        figs[label] = fm.group(2).strip()
    cards[no] = figs

kpis = {}
for km in re.finditer(r'<div class="kpi"><div class="v">([^<]*)</div><div class="k">([^<]*)</div>', html):
    kpis[km.group(2).strip()] = km.group(1).strip()

def num(s):
    if s is None:
        return None
    s = str(s).replace(',', '').replace('%', '').replace('+', '').strip()
    return float(s) if re.match(r'^-?\d+(\.\d+)?$', s) else None

checks = []
def add(name, indep, appraw, tol, unit, source, note=''):
    av = num(appraw)
    if av is None or indep is None:
        checks.append({'figure': name, 'independent': indep, 'app_printed': appraw, 'ok': False,
                       'source': source, 'note': note + ' | app value not parseable'})
        return
    diff = abs(av - indep)
    rel = diff / indep * 100 if indep else 0.0
    checks.append({'figure': name, 'independent': round(indep, 3), 'app_printed': av,
                   'difference': round(diff, 3), 'difference_pct': round(rel, 4),
                   'tolerance_pct': tol, 'unit': unit, 'source': source,
                   'ok': rel <= tol, 'note': note})

def fig(no, label):
    return cards.get(no, {}).get(label)

# --- counts: same extract, must match exactly
add('nodes in extract', pbf['nodes'], fig(1, 'نقاط'), 0, 'nodes', 'PBF count (pyosmium)')
add('ways in extract', pbf['ways'], fig(1, 'خطوط (ways)'), 0, 'ways', 'PBF count (pyosmium)')
add('relations in extract', pbf['relations'], fig(1, 'علاقات'), 0, 'relations', 'PBF count (pyosmium)')
add('building ways', pbf['building_ways'], fig(29, 'مباني'), 0.5, 'ways', 'PBF count (pyosmium)', 'the app sums governorates only; 1,397 buildings fall outside the polygons')
add('school nodes', pbf['school'], fig(71, 'مدارس'), 0, 'nodes', 'PBF count (pyosmium)')
add('hospital nodes', pbf['hospital'], fig(72, 'مستشفيات'), 0, 'nodes', 'PBF count (pyosmium)')
add('pharmacy nodes', pbf['pharmacy'], fig(72, 'صيدليات'), 0, 'nodes', 'PBF count (pyosmium)')
add('fuel nodes', pbf['fuel'], fig(74, 'محطات'), 0, 'nodes', 'PBF count (pyosmium)')
add('place_of_worship nodes', pbf['worship'], fig(73, 'دور عبادة (نقاط)'), 0, 'nodes', 'PBF count (pyosmium)')
add('aerodrome nodes', pbf['aerodrome'], fig(63, 'مطارات'), 0, 'nodes', 'PBF count (pyosmium)')
add('village nodes', pbf['village'], fig(81, 'village'), 0.7, 'nodes', 'PBF count (pyosmium)', 'a few villages fall outside the governorate polygons')
add('mosque buildings', pbf['mosque'], fig(73, 'مباني موسومة مسجد'), 0.5, 'ways', 'PBF count (pyosmium)')

# --- lengths: same extract, independent haversine over pyosmium's own location index
add('total road length', pbf['road_km'], fig(11, 'الإجمالي') or kpis.get('كم طرق'), 0.8, 'km',
    'PBF lengths (pyosmium locations + own haversine)',
    'the app assigns each way to one governorate, so the sum over governorates is a little below the national total')
add('residential road length', pbf['res_km'], fig(11, 'residential'), 0.8, 'km', 'PBF lengths (pyosmium locations)')
add('track length', pbf['track_km'], fig(11, 'track'), 0.8, 'km', 'PBF lengths (pyosmium locations)')
add('main road length', pbf['major_km'], fig(12, 'رئيسية'), 0.8, 'km', 'PBF lengths (pyosmium locations)')
add('canal length', pbf['canal_km'], fig(55, 'canal'), 0.8, 'km', 'PBF lengths (pyosmium locations)')
add('railway length', pbf['rail_km'], fig(60, 'الإجمالي'), 0.8, 'km', 'PBF lengths (pyosmium locations)')

# --- shapefile package: a separate file generated 4 hours later, so a small drift is expected
add('building count (shapefile)', shp['buildings'], fig(29, 'مباني'), 1.0, 'buildings',
    'shapefile package (2026-12-26T04:21Z)', 'different snapshot: the shapefile package was rebuilt about four hours after the PBF')
add('building footprint (shapefile)', shp['buildings_km2'], fig(29, 'مساحة السطح الكلية'), 4.0, 'km²',
    'shapefile package (2026-12-26T04:21Z)', 'footprint areas differ slightly because the shapefile package is a later, simplified build')

# --- page consistency: the governorate table must add up to the national figure
rows = re.findall(r'<tr><td>([^<]+)</td><td class="num">([\d,\.]+)</td><td class="num">([\d,\.]+)</td>', html)
if rows:
    s = sum(num(r[2]) or 0 for r in rows)
    nat = num(kpis.get('كم طرق'))
    if nat:
        rel = abs(s - nat) / nat * 100
        checks.append({'figure': 'governorate table sums to the national road figure', 'independent': round(nat, 1),
                       'app_printed': round(s, 1), 'difference': round(abs(s - nat), 1),
                       'difference_pct': round(rel, 4), 'tolerance_pct': 0.5, 'unit': 'km',
                       'source': 'app page itself (27 governorate rows vs the national KPI)',
                       'ok': rel <= 0.5, 'note': 'the gap is the road length outside all governorate polygons'})

passed = sum(1 for c in checks if c['ok'])
res = {
    'generated': '2026-12-26',
    'pbf': {'file': 'egypt-latest.osm.pbf', 'bytes': 179625163, 'md5': '6c94bdb165180769cd202a4096f9d5e9',
            'data_up_to': '2026-12-25T21:21:35Z', 'replication_sequence': 7430858},
    'shapefile': {'file': 'egypt-latest-free.shp.zip', 'bytes': 298023430, 'generated': '2026-12-26T04:21:00Z'},
    'method': ('Independent recomputation with no shared code with the build pipeline: tag counts and lengths come from '
               'the PBF through pyosmium (its own reader and its own node location index) with a separately written '
               'haversine; the building figures also come from the Geofabrik shapefile package read with pyshp. The app '
               'values are read from the DOM of the single HTML file rendered in headless Chrome, i.e. exactly what the '
               'page prints.'),
    'checks': checks, 'total': len(checks), 'passed': passed, 'failed': len(checks) - passed,
}
json.dump(res, open(out_path, 'w'), ensure_ascii=False, indent=1)
print('checks', len(checks), 'passed', passed, 'failed', len(checks) - passed)
for c in checks:
    if not c['ok']:
        print('FAIL', c['figure'], c['independent'], c['app_printed'], c.get('difference_pct'))
