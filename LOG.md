# LOG — OpenStreetMap Egypt extract

All times local (Africa/Cairo, UTC+2), 2026-12-26.

## 1. Source and download
- Fetched the Geofabrik Egypt page and confirmed the current files: `egypt-latest.osm.pbf` 179,625,163 bytes, last modified 2026-12-26T00:16:37Z, and the free shapefile package 298,023,430 bytes, generated 2026-12-26T04:21Z.
- `egypt-updates/state.txt` gives the data cut-off: `timestamp=2026-12-25T21:21:35Z`, `sequenceNumber=7430858`.
- Downloaded the PBF and checked its MD5 against the server's `.md5` file: `6c94bdb165180769cd202a4096f9d5e9` — match.
- Downloaded the shapefile package as a second, independent copy of the same region for the verification step.

## 2. Parsing the extract
- Counted the file: 21,546,568 nodes, 2,436,937 ways, 6,912 relations.
- Pass 1 stored all node coordinates in numpy arrays (ids sorted, verified monotonic).
- Pass 2 collected the 27 governorate relations (`admin_level=4`) and assembled their boundary ways into polygons with shapely (`polygonize` + `unary_union`, inner rings subtracted).
- Checked the boundaries: the 27 polygons sum to 1,072,890 km², exactly the area of the OSM country polygon, so there are no overlaps and no gaps. The Halaib Triangle (23,793 km²) is inside the OSM country polygon.
- Passes 3–9 walked every way in id ranges (the sandbox limits one run to two minutes, so the work was chunked and merged). Each way was measured and assigned to the governorate containing its midpoint.
- A separate pass counted road junctions: 382,684 nodes shared by three or more highway ways.

## 3. Aggregation and snapshot
- Per governorate: roads by class with length, naming, bridge/tunnel/one-way/surface/speed/lane coverage; buildings by type with footprint area and floor/name/address coverage; land use, natural land, leisure and amenity areas; waterway, railway and aeroway lengths; POI counts in nine categories; settlement points and tagged population.
- Snapshot written to `data/snapshot.json` (about 500 KB) with 27 governorates, 3,055 settlement points, simplified boundary rings for the map, and the source metadata.

## 4. The app
- Single HTML file: hand-written SVG charts and map, no libraries, no network calls.
- Six screens, Arabic and English with RTL and a configurable default language, a collapsed plain explanation on every card, CSV export.
- 102 numbered analyses in nine sections, each with computed figures, the formula with real numbers, the assumption and a conclusion drawn from the figures.

## 5. Errors found and fixed
1. **Road classes were coded with a bare index instead of a name table entry**, so the first build reported "sand" and "beach_resort" as road classes. Fixed by giving each class its own table entry and re-running the extraction.
2. **Land-use and natural areas were assigned by midpoint.** Giant polygons crossing Egypt's borders were counted whole in one governorate: military land came out at 6,248 km² instead of 1,932, and Cairo appeared as the largest farming governorate in the country. Fixed by clipping every polygon to the governorate boundaries (geometric intersection) and declaring the part that falls outside Egypt (4,389.7 km² of land use, 86,353.9 km² of natural land).
3. **The composite ranking (analysis 102) had its direction reversed**, so the weakest governorates came out on top. Fixed by inverting the rank.
4. **Chart labels did not render** because the page's right-to-left direction was inherited by the SVG text. Fixed by forcing `direction: ltr` on the charts.

## 6. Verification
- Independent recomputation with no shared code: tag counts and lengths from the PBF through pyosmium's own reader and location index with a separately written haversine; building counts and footprints from the shapefile package through pyshp; all compared with the values printed by the rendered page in headless Chrome.
- Result: 20 of 20 checks match. The largest gap is the canal length (0.55%), explained by ways whose midpoint falls outside every governorate.
- Self-test in the browser: every screen, every control, every select, every map click and all 102 analyses in both languages — zero JavaScript errors, zero analyses missing a figure, formula, conclusion or explanation.

## 7. What could not be verified
- The shapefile package was generated about four hours after the PBF, so its building count differs by 0.6% (389,558 against 387,062). The app uses the PBF; the shapefile is used only for this cross-check.
- No external population register was used, so nothing in the app is per capita. Only 116 of 3,055 settlements carry a population tag.
- Governorate areas come from OSM boundaries, not from official administrative figures; the two differ (Giza 38,240 km² in OSM against about 13,184 km² published, Matruh 165,864 against about 212,112).
