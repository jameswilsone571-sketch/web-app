import json, time, sys; sys.path.insert(0,'qa')
from fetch_commons import api
titles=[]; cont=None
for i in range(120):
    p={'action':'query','list':'categorymembers','cmtitle':'Category:Images from Unsplash','cmlimit':'500','cmtype':'file','format':'json'}
    if cont: p['cmcontinue']=cont
    try: r=api(p)
    except Exception as e:
        print('err',e); time.sleep(20); continue
    if 'error' in r: print(r['error']['code']); time.sleep(10); continue
    titles+= [m['title'] for m in r['query']['categorymembers']]
    cont=r.get('continue',{}).get('cmcontinue')
    if not cont: break
    time.sleep(0.4)
json.dump(titles,open('qa/unsplash_titles.json','w'))
print(len(titles))
