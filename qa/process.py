import json, os
from PIL import Image, ImageEnhance
OUT='web-app/src/assets/photos'
os.makedirs(OUT, exist_ok=True)
def crop_save(src, name, w, h, fx=0.5, fy=0.5, q=78, sat=1.0):
    im=Image.open(src).convert('RGB')
    tr=w/h; r=im.width/im.height
    if r>tr: cw=int(im.height*tr); ch=im.height
    else: cw=im.width; ch=int(im.width/tr)
    x=int((im.width-cw)*fx); y=int((im.height-ch)*fy)
    im=im.crop((x,y,x+cw,y+ch)).resize((w,h), Image.LANCZOS)
    if sat!=1.0: im=ImageEnhance.Color(im).enhance(sat)
    im.save(f'{OUT}/{name}.webp','WEBP',quality=q,method=6)
P='photo-src/'
for n,src in [('priya1','priya1'),('sasha1','sasha1'),('niamh1','niamh1'),('kit1','kit1'),('amara1','amara1'),('jo1','jo1'),('frankie1','frankie1'),('elle1','elle1'),('juniper1','mei1'),('alex1','yasmin1')]:
    crop_save(P+src+'.jpg', n, 720, 900, q=80)
# second / third profile shots (4:5)
extra={'priya2':('qa/c1/pasta_0.jpg',0.5,0.5),'priya3':('qa/u1/coffee1.jpg',0.5,0.5),
 'sasha2':('qa/c1/synth_0.jpg',0.5,0.5),'sasha3':('qa/u1/vinyl2.jpg',0.5,0.5),
 'niamh2':('qa/u1/neon1.jpg',0.3,0.5),'niamh3':('qa/u1/cine1.jpg',0.5,0.5),
 'kit2':('qa/u2/mt8.jpg',0.6,0.5),'kit3':('qa/u1/climb3.jpg',0.55,0.5),
 'amara2':('qa/u1/rack3.jpg',0.5,0.5),'amara3':('qa/u1/cheers5.jpg',0.55,0.5),
 'jo2':('qa/u1/dog1.jpg',0.45,0.5),'jo3':('qa/u1/veg1.jpg',0.6,0.5),
 'frankie2':('qa/u1/dj3.jpg',0.45,0.5),'frankie3':('qa/u1/crowd1.jpg',0.5,0.5),
 'elle2':('qa/u1/cat1.jpg',0.75,0.5),'elle3':('qa/u1/game2.jpg',0.5,0.5),
 'alex2':('qa/u1/cam1.jpg',0.55,0.5),'alex3':('qa/u2/mt1.jpg',0.5,0.6),'alex4':('qa/u1/book2.jpg',0.3,0.5),
 'juniper2':('qa/u2/sea3.jpg',0.45,0.5)}
for n,(src,fx,fy) in extra.items():
    crop_save(src, n, 640, 800, fx, fy, q=74)
events={'ev_lucy':('qa/u3/red3.jpg',0.6,0.4),'ev_planet':('qa/u1/pub3.jpg',0.4,0.3),'ev_leeds':('qa/u1/pub4.jpg',0.5,0.5),
 'ev_birmingham':('qa/scenes/books_2.jpg',0.5,0.5),'ev_brighton':('qa/c1/brighton_4.jpg',0.2,0.5),'ev_bristol':('qa/scenes/gig_1.jpg',0.5,0.4),
 'ev_liverpool':('qa/u3/candle1.jpg',0.5,0.4),'ev_nye':('qa/u3/red5.jpg',0.4,0.4),'ev_climb':('qa/u1/climb1.jpg',0.4,0.5),
 'ev_roast':('qa/u1/dinner2.jpg',0.5,0.6),'ev_nights':('qa/c1/disco_1.jpg',0.5,0.4)}
for n,(src,fx,fy) in events.items():
    crop_save(src, n, 840, 560, fx, fy, q=72)
creators={'cr_supper':('qa/u1/dinner1.jpg',0.5,0.5),'cr_lavender':('qa/u1/vinyl3.jpg',0.5,0.5),'cr_thrift':('qa/u1/rack2.jpg',0.75,0.5),'cr_soil':('qa/u1/veg2.jpg',0.5,0.5)}
for n,(src,fx,fy) in creators.items():
    crop_save(src, n, 600, 750, fx, fy, q=72)
import glob
files=glob.glob(OUT+'/*.webp')
print(len(files), sum(os.path.getsize(f) for f in files)//1024,'KB')
# credits
used={**extra, **events, **creators}
metas={}
for d in ['qa/c1','qa/u1','qa/u2','qa/u3','qa/scenes']:
    m=json.load(open(d+'/meta.json'))
    for k,v in m.items(): metas[f'{d}/{k}.jpg']=v
lines=['# Photo credits','','All people photographs (member portraits) are AI-generated and depict fictional people.','All scenery/object photographs are public domain / CC0, via Wikimedia Commons and Openverse.','','| Asset | Title | Creator | Licence | Source |','|---|---|---|---|---|']
for n,(src,*_) in sorted(used.items()):
    v=metas.get(src,{})
    title=(v.get('title') or '').replace('File:','').replace('|','/')
    artist=(v.get('artist') or v.get('creator') or '').replace('|','/').replace('\n',' ')[:40]
    lic=v.get('license') or v.get('lic') or ''
    page=v.get('page') or v.get('url') or ''
    lines.append(f'| {n} | {title[:60]} | {artist} | {lic} | {page} |')
open('web-app/CREDITS.md','w').write('\n'.join(lines)+'\n')
