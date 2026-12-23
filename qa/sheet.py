import sys, glob, os
from PIL import Image, ImageDraw
def sheet(files, out, cols=6, w=300, h=240):
    rows=(len(files)+cols-1)//cols
    s=Image.new('RGB',(cols*w, rows*h),(255,255,255))
    for i,f in enumerate(files):
        im=Image.open(f).convert('RGB')
        r=max(w/im.width, h/im.height)
        im=im.resize((int(im.width*r)+1,int(im.height*r)+1))
        x=(im.width-w)//2; y=(im.height-h)//2
        im=im.crop((x,y,x+w,y+h))
        d=ImageDraw.Draw(im); name=os.path.basename(f)[:-4]; d.rectangle([0,0,len(name)*7+10,18],fill=(0,0,0)); d.text((5,3),name,fill=(255,255,255))
        s.paste(im,((i%cols)*w,(i//cols)*h))
    s.save(out,quality=82)
if __name__=='__main__':
    sheet(sorted(glob.glob(sys.argv[1])), sys.argv[2])
