"""Stage 1 of the independent check: recompute figures from the shapefile package.

Writes data/shp_figs.json. Split into two stages so each run stays short:
  python3 verify_shp.py roads      -> roads + buildings
  python3 verify_shp.py areas      -> landuse + water + rail + waterways + places
"""
import json, math, sys, zipfile, io, os

ROOT = os.path.dirname(os.path.abspath(__file__))
SHPZIP = os.path.join(ROOT, 'egypt-shp.zip')
OUT = os.path.join(ROOT, 'data', 'shp_figs.json')
R = 6371008.8


def hav(pts):
    s = 0.0
    for i in range(len(pts) - 1):
        lon1, lat1 = pts[i][0], pts[i][1]
        lon2, lat2 = pts[i + 1][0], pts[i + 1][1]
        p1, p2 = math.radians(lat1), math.radians(lat2)
        dp = p2 - p1
        dl = math.radians(lon2 - lon1)
        a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
        s += 2 * R * math.asin(math.sqrt(a))
    return s


def sph_area(ring):
    a = 0.0
    for i in range(len(ring) - 1):
        lon1, lat1 = ring[i][0], ring[i][1]
        lon2, lat2 = ring[i + 1][0], ring[i + 1][1]
        a += math.radians(lon2 - lon1) * (2 + math.sin(math.radians(lat1)) + math.sin(math.radians(lat2)))
    return abs(a * R * R / 2)


def reader(zf, layer):
    import shapefile
    names = [n for n in zf.namelist() if n.startswith(layer) and n.endswith('.shp')]
    base = names[0][:-4]
    return shapefile.Reader(shp=io.BytesIO(zf.read(base + '.shp')),
                            shx=io.BytesIO(zf.read(base + '.shx')),
                            dbf=io.BytesIO(zf.read(base + '.dbf')))


def rings_of(shape):
    pts = shape.points
    if not pts:
        return []
    parts = list(shape.parts) + [len(pts)]
    return [pts[parts[i]:parts[i + 1]] for i in range(len(parts) - 1)]


def stage_roads():
    res = {}
    with zipfile.ZipFile(SHPZIP) as zf:
        rd = reader(zf, 'gis_osm_roads_free_1')
        fields = [f[0] for f in rd.fields[1:]]
        fi = fields.index('fclass')
        tot = r = tr = mj = 0.0
        n = 0
        for sr in rd.iterShapeRecords():
            n += 1
            fc = sr.record[fi]
            pts = sr.shape.points
            L = hav(pts) if pts and len(pts) > 1 else 0.0
            tot += L
            if fc == 'residential':
                r += L
            elif fc == 'track':
                tr += L
            elif fc in ('motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link',
                        'secondary', 'secondary_link', 'tertiary', 'tertiary_link'):
                mj += L
        res['roads_features'] = n
        res['roads_total_km'] = round(tot / 1000, 3)
        res['roads_residential_km'] = round(r / 1000, 3)
        res['roads_track_km'] = round(tr / 1000, 3)
        res['roads_major_km'] = round(mj / 1000, 3)
        del rd
        bd = reader(zf, 'gis_osm_buildings_a_free_1')
        nb = 0
        area = 0.0
        for sr in bd.iterShapeRecords():
            nb += 1
            for ring in rings_of(sr.shape):
                if len(ring) >= 4:
                    area += sph_area(ring)
        res['buildings'] = nb
        res['buildings_km2'] = round(area / 1e6, 3)
    return res


def stage_areas():
    res = {}
    with zipfile.ZipFile(SHPZIP) as zf:
        lu = reader(zf, 'gis_osm_landuse_a_free_1')
        fields = [f[0] for f in lu.fields[1:]]
        fi = fields.index('fclass')
        fa = ma = 0.0
        for sr in lu.iterShapeRecords():
            fc = sr.record[fi]
            if fc not in ('farmland', 'military'):
                continue
            a = sum(sph_area(rr) for rr in rings_of(sr.shape) if len(rr) >= 4)
            if fc == 'farmland':
                fa += a
            else:
                ma += a
        res['farmland_km2'] = round(fa / 1e6, 3)
        res['military_km2'] = round(ma / 1e6, 3)
        del lu
        wa = reader(zf, 'gis_osm_water_a_free_1')
        ar = 0.0
        for sr in wa.iterShapeRecords():
            ar += sum(sph_area(rr) for rr in rings_of(sr.shape) if len(rr) >= 4)
        res['water_km2'] = round(ar / 1e6, 3)
        del wa
        rw = reader(zf, 'gis_osm_railways_free_1')
        rl = 0.0
        for sr in rw.iterShapeRecords():
            if sr.shape.points and len(sr.shape.points) > 1:
                rl += hav(sr.shape.points)
        res['railway_km'] = round(rl / 1000, 3)
        del rw
        ww = reader(zf, 'gis_osm_waterways_free_1')
        fields = [f[0] for f in ww.fields[1:]]
        fi = fields.index('fclass')
        can = 0.0
        for sr in ww.iterShapeRecords():
            if sr.record[fi] == 'canal' and sr.shape.points and len(sr.shape.points) > 1:
                can += hav(sr.shape.points)
        res['canal_km'] = round(can / 1000, 3)
        del ww
        pl = reader(zf, 'gis_osm_places_free_1')
        fields = [f[0] for f in pl.fields[1:]]
        fi = fields.index('fclass')
        c = {}
        for sr in pl.iterShapeRecords():
            fc = sr.record[fi]
            c[fc] = c.get(fc, 0) + 1
        res['places_total'] = sum(c.values())
        res['places_village'] = c.get('village', 0)
    return res


if __name__ == '__main__':
    stage = sys.argv[1]
    cur = {}
    if os.path.exists(OUT):
        cur = json.load(open(OUT))
    if stage == 'roads':
        cur.update(stage_roads())
    else:
        cur.update(stage_areas())
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(cur, open(OUT, 'w'), indent=1)
    print(json.dumps(cur, indent=1))
