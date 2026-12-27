import osmium, json, time, resource
PBF='egypt-latest.osm.pbf'
PRIM=['amenity','shop','tourism','office','healthcare','leisure','historic','aeroway','man_made','place','emergency','military','power','public_transport','craft']
pois=[]; tagged=0; t0=time.time()
class H(osmium.SimpleHandler):
    def node(self,n):
        global tagged
        tg=n.tags
        if not len(tg): return
        tagged+=1
        hit=None
        for k in PRIM:
            v=tg.get(k)
            if v: hit=(k,v); break
        if not hit:
            hv=tg.get('highway')
            if hv in ('bus_stop','traffic_signals','crossing','street_lamp','speed_camera','stop','give_way','elevator'): return
            if tg.get('barrier'): hit=('barrier',tg.get('barrier'))
            elif tg.get('railway'): hit=('railway',tg.get('railway'))
            elif hv: hit=('highway',hv)
            else: return
        loc=n.location
        pois.append((round(loc.lat,5),round(loc.lon,5),hit[0],hit[1],tg.get('name',''),tg.get('name:ar',''),tg.get('population',''),tg.get('place','')))
h=H(); h.apply_file(PBF)
print('tagged nodes',tagged,'poi rows',len(pois),'time',round(time.time()-t0,1))
json.dump(pois,open('work/pois.json','w'),ensure_ascii=False)
print('maxrss MB', resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024)
