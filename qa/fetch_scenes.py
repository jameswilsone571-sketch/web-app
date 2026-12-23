import json, urllib.request, urllib.parse, sys, time, os, io
from PIL import Image
sys.path.insert(0,'qa')
from openverse import search, UA
Q = {
 'club':'night club lights','neonbar':'neon bar','cafe':'cafe interior evening','pub':'pub fairy lights',
 'books':'books coffee table','pier':'brighton pier','gig':'concert stage lights','candles':'candles cocktail bar',
 'nye':'sparklers celebration night','climb':'climbing wall holds','dinner':'dinner party table friends',
 'pasta':'fresh pasta homemade','studio':'music studio synthesizer','cinema':'cinema neon sign','mountain':'hiking mountain lake',
 'rail':'clothing rack vintage','dog':'happy dog portrait','dj':'dj mixer','controller':'game controller',
 'camera':'film camera vintage','plants':'house plants window','sea':'sea waves sunset','garden':'vegetable garden harvest',
}
os.makedirs('qa/scenes',exist_ok=True)
meta={}
for key,q in Q.items():
    try:
        res,_=search(q, n=12)
    except Exception as e:
        print(key,'ERR',e); time.sleep(10); continue
    got=0
    for i,x in enumerate(res):
        if got>=6: break
        if (x.get('width') or 0)<700: continue
        u=x['url']
        try:
            data=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20).read()
            im=Image.open(io.BytesIO(data)).convert('RGB')
            if min(im.size)<400: continue
            im.thumbnail((1400,1400))
            fn=f'qa/scenes/{key}_{got}.jpg'
            im.save(fn,quality=90)
            meta[f'{key}_{got}']={'url':u,'source':x['source'],'license':x['license'],'title':x.get('title'),'creator':x.get('creator'),'page':x.get('foreign_landing_url')}
            got+=1
        except Exception as e:
            pass
    print(key, got)
    time.sleep(3)
json.dump(meta,open('qa/scenes/meta.json','w'),indent=1)
