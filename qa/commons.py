import json, urllib.request, urllib.parse, sys, re
UA={'User-Agent':'WEBDesignPrototype/1.0 (https://arena.ai; prototype mockup) python-urllib'}
def api(params):
    url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=25))
def search(q, n=15, minw=900):
    r=api({'action':'query','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':'6','gsrlimit':str(n),
           'prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':'400','format':'json'})
    pages=r.get('query',{}).get('pages',{})
    out=[]
    for p in sorted(pages.values(), key=lambda x:x.get('index',0)):
        ii=p.get('imageinfo',[{}])[0]
        em=ii.get('extmetadata',{})
        lic=em.get('LicenseShortName',{}).get('value','?')
        artist=re.sub('<[^>]+>','',em.get('Artist',{}).get('value','?'))[:40]
        if ii.get('width',0)<minw: continue
        out.append((p['title'],ii.get('width'),ii.get('height'),lic,artist,ii.get('thumburl'),ii.get('url')))
    return out
if __name__=='__main__':
    for q in sys.argv[1:]:
        print('== ',q)
        for t,w,h,lic,artist,th,u in search(q):
            print(f'   {t[:90]} | {w}x{h} | {lic} | {artist}')
