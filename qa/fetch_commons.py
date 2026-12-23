import json, urllib.request, urllib.parse, sys, time, os, io, re
from PIL import Image
UA={'User-Agent':'WEBDesignPrototype/1.0 (https://arena.ai; UI mockup) python-urllib/3'}
def api(params):
    url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=25))
def search(q,n=20):
    r=api({'action':'query','generator':'search','gsrsearch':q,'gsrnamespace':'6','gsrlimit':str(n),
           'prop':'imageinfo','iiprop':'url|size|extmetadata|mime','iiurlwidth':'1280','format':'json'})
    if 'error' in r:
        time.sleep(8)
        r=api({'action':'query','generator':'search','gsrsearch':q,'gsrnamespace':'6','gsrlimit':str(n),
           'prop':'imageinfo','iiprop':'url|size|extmetadata|mime','iiurlwidth':'1280','format':'json'})
        if 'error' in r: raise RuntimeError(r['error'].get('code'))
    pages=r.get('query',{}).get('pages',{})
    out=[]
    for p in sorted(pages.values(), key=lambda x:x.get('index',0)):
        ii=p.get('imageinfo',[{}])[0]
        if ii.get('mime')!='image/jpeg' or ii.get('width',0)<1200: continue
        em=ii.get('extmetadata',{})
        lic=em.get('LicenseShortName',{}).get('value','?')
        out.append({'title':p['title'],'lic':lic,'thumb':ii.get('thumburl'),'page':ii.get('descriptionurl'),
                    'artist':re.sub('<[^>]+>','',em.get('Artist',{}).get('value','?')).strip()[:60]})
    return out
def fetch(queries, outdir, per=5):
    os.makedirs(outdir,exist_ok=True)
    mf=os.path.join(outdir,'meta.json')
    meta=json.load(open(mf)) if os.path.exists(mf) else {}
    for key,q in queries.items():
        try: res=search(q)
        except Exception as e:
            print(key,'ERR',e); time.sleep(20); continue
        # prefer public domain / CC0
        res.sort(key=lambda x: 0 if re.search(r'CC0|Public domain',x['lic']) else 1)
        got=0
        for x in res:
            if got>=per: break
            try:
                data=urllib.request.urlopen(urllib.request.Request(x['thumb'],headers=UA),timeout=25).read()
                im=Image.open(io.BytesIO(data)).convert('RGB')
                im.save(f'{outdir}/{key}_{got}.jpg',quality=90)
                meta[f'{key}_{got}']=x; got+=1
                time.sleep(0.7)
            except Exception as e:
                print('   dl err',e); time.sleep(5)
        print(key,got,[ (x['lic']) for x in res[:per]])
        json.dump(meta,open(mf,'w'),indent=1)
        time.sleep(2)
if __name__=='__main__':
    fetch(json.loads(sys.argv[1]), sys.argv[2], int(sys.argv[3]) if len(sys.argv)>3 else 5)
