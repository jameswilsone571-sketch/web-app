import json, re, time, sys, io, os, urllib.request; sys.path.insert(0,'qa')
from fetch_commons import api, UA
from PIL import Image
T=json.load(open('qa/unsplash_titles.json'))
def find(s):
    s=s.lower()
    for t in T:
        core=t[5:].rsplit('.',1)[0]
        c=core.replace(' (Unsplash)','').lower()
        if c==s: return t
    for t in T:
        if s in t.lower(): return t
    return None
def run(wants, outdir):
    os.makedirs(outdir,exist_ok=True)
    mf=outdir+'/meta.json'; meta=json.load(open(mf)) if os.path.exists(mf) else {}
    titles={k:find(v) for k,v in wants.items()}
    miss=[k for k,v in titles.items() if not v]
    if miss: print('missing',miss)
    items=[(k,v) for k,v in titles.items() if v and not os.path.exists(f'{outdir}/{k}.jpg')]
    for i in range(0,len(items),25):
        batch=items[i:i+25]
        r=api({'action':'query','titles':'|'.join(v for k,v in batch),'prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':'1280','format':'json'})
        byt={p['title']:p for p in r['query']['pages'].values()}
        for k,v in batch:
            p=byt.get(v)
            if not p: print('nopage',k,v); continue
            ii=p['imageinfo'][0]
            for attempt in range(3):
                try:
                    data=urllib.request.urlopen(urllib.request.Request(ii['thumburl'],headers=UA),timeout=30).read()
                    im=Image.open(io.BytesIO(data)).convert('RGB'); im.save(f'{outdir}/{k}.jpg',quality=92)
                    em=ii.get('extmetadata',{})
                    meta[k]={'title':v,'page':ii.get('descriptionurl'),'license':em.get('LicenseShortName',{}).get('value'),'artist':re.sub('<[^>]+>','',em.get('Artist',{}).get('value','')).strip()}
                    break
                except Exception as e:
                    print('err',k,e); time.sleep(6)
            time.sleep(0.6)
        json.dump(meta,open(mf,'w'),indent=1)
    print('done',len(os.listdir(outdir))-1)
if __name__=='__main__':
    run(json.loads(sys.argv[1]), sys.argv[2])
