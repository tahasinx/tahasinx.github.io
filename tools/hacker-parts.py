# Cuts the home page picture into the parts face.js moves: python hacker-parts.py <out folder> <picture.png>
from PIL import Image,ImageDraw,ImageFilter
import numpy as np, sys
N=244;S=8;src=Image.open(sys.argv[2]).convert('RGBA');A=np.array(src).astype(float);H,W=A.shape[:2]
def mask(*polys,circ=None):
    m=Image.new('L',(W*S,H*S));d=ImageDraw.Draw(m)
    for p in polys:d.polygon([(x*S,y*S) for x,y in p],fill=255)
    if circ:x,y,r=circ;d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=255)
    return np.array(m.resize((W,H),Image.BOX))/255.
B=mask([(72,40),(80,48.5),(84.5,60),(88.8,66.8),(69,63.5)],circ=(51,35.5,38.6))
HD=mask([(60,-5),(260,-5),(260,146),(234,147),(222,170),(205,185),(189,192),(184.5,189.4),(174,190.4),(152,190.4),(142.5,189.4),(138,192),(124,189),(106,178),(94,162),(88,146),(60,143)])
HD=np.clip(HD-B,0,1)
yy,xx=np.mgrid[:H,:W]
def fill(layer,hole,ok,reach):
    ys,xs=np.nonzero(ok)
    for y,x in zip(*np.nonzero(hole)):
        k=(ys-y)**2+(xs-x)**2;i=k.argmin()
        layer[y,x]=A[ys[i],xs[i]] if k[i]<reach**2 else 0
    return layer
solid=A[...,3]>240
# head, continued under the tail of the bubble
head=A.copy();head[...,3]*=HD
hole=(B>.02)&(xx>70)&(yy>38)&(yy<72);edge=77+(64-yy)*9/24.;q=xx-edge
t=np.zeros_like(A);t[...,3]=255*np.clip(q+1,0,1);blue=np.clip(q-3.4,0,1)[...,None];t[...,:3]=np.array([60,91,157])*blue
old=HD*(A[...,3]/255.);head[hole]=np.where((B[hole]>.5)[:,None],t[hole],np.concatenate([A[hole][:,:3]*(1-B[hole])[:,None]+t[hole][:,:3]*B[hole][:,None],np.maximum(old[hole]*255,t[hole][:,3]*B[hole])[:,None]],1))
# what is on the face, and the face without it
skin=np.array([255,204,110.]);inner=mask([(103,92),(112,84),(150,78),(176,80),(200,82),(212,92),(219,103),(224,128),(222,150),(205,168),(165,181),(120,168),(103,148),(99,128),(100,104)])>.5
pure=A[~(A[...,:3].sum(2)<450)&inner][:,:3];skin=np.median(pure,axis=0);print('skin',skin)
diff=(np.abs(A[...,:3]-skin).sum(2)>26)&inner
m=Image.fromarray((diff*255).astype('uint8')).filter(ImageFilter.MaxFilter(5));fm=np.array(m.filter(ImageFilter.GaussianBlur(.6)))/255.
for box in((106,101,151,129),(172,101,218,129)):fm[box[1]:box[3],box[0]:box[2]]=np.maximum(fm[box[1]:box[3],box[0]:box[2]],diff[box[1]:box[3],box[0]:box[2]])
wide=np.array(m.filter(ImageFilter.MaxFilter(5)))>0;head[...,:3][wide]=skin
d=Image.new('L',(W*S,H*S));D=ImageDraw.Draw(d)
for cx in(128,195):D.pieslice([(cx-19)*S,(104-20.6)*S,(cx+19)*S,(104+20.6)*S],0,180,fill=255)
e=np.array(d.resize((W,H),Image.BOX))/255.
feat=A.copy();feat[...,:3]=feat[...,:3]*(1-e[...,None])+255*e[...,None];feat[...,3]=255*np.maximum(fm,e)
bub=A.copy();bub[...,3]*=B
hole=(HD>.02)|(B>.02);body=fill(A.copy(),hole&(yy>172)&(xx>145)&(xx<182),solid&~hole&(yy>190),14);body[(yy<=172)|(hole&((xx<=145)|(xx>=182)))]=0
b=src.getchannel('A').getbbox();off=((N-(b[2]-b[0]))//2-b[0],N-(b[3]-b[1])-b[1]);print('offset',off)
o=Image.new('RGBA',(N*5,N));v=Image.new('RGBA',(N*5,N),(52,120,58,255))
for i,l in enumerate([A,body,head,feat,bub]):
    im=Image.fromarray(np.clip(l,0,255).astype('uint8'));c=Image.new('RGBA',(N,N));c.paste(im,off);o.paste(c,(i*N,0));v.alpha_composite(c,(i*N,0))
    if i==0:c.save(sys.argv[1]+'/hacker.webp',lossless=True,method=6)
o.save(sys.argv[1]+'/hacker-parts.webp',lossless=True,method=6);pass
