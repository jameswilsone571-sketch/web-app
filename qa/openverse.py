import json, urllib.request, urllib.parse, sys, time
UA={'User-Agent':'WEBDesignPrototype/1.0 (mockup) python-urllib'}
def search(q, source=None, n=8, lic='cc0,pdm'):
    p={'q':q,'license':lic,'page_size':str(n),'mature':'false'}
    if source: p['source']=source
    url='https://api.openverse.org/v1/images/?'+urllib.parse.urlencode(p)
    r=json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=25))
    return r.get('results',[]), r.get('result_count')
if __name__=='__main__':
    for q in sys.argv[1:]:
        res,c=search(q)
        print('==',q,c)
        for x in res:
            print('  ',x['source'],x.get('width'),x.get('height'),x['license'],(x.get('title') or '')[:60], x['url'][:120])
        time.sleep(1.5)
