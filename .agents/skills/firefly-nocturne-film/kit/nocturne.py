"""Stable point geometry and a five-plane linear-light lens. Coordinates in HD pixels."""
import math
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 60
FONT = Path(__file__).resolve().parent / 'fonts' / 'InstrumentSerif.ttf'
cv2.setNumThreads(2)

def ease(t, a, b):
    u=np.clip((t-a)/(b-a),0,1)
    return u*u*(3-2*u)

def trajectory(t, keys):
    """Smooth scalar or vector poses, using seconds since the first frame."""
    for (a,start),(b,end) in zip(keys,keys[1:]):
        if t<b:
            amount=ease(t,a,b)
            return np.asarray(start)*(1-amount)+np.asarray(end)*amount
    return np.asarray(keys[-1][1])

def path_points(nodes, n, rng, thickness=1.3):
    """Sample an open polyline in proportion to distance."""
    nodes=np.asarray(nodes,dtype='float32')
    dist=np.r_[0,np.cumsum(np.linalg.norm(np.diff(nodes,axis=0),axis=1))]
    pos=rng.uniform(0,dist[-1],n)
    return np.stack([np.interp(pos,dist,v) for v in nodes.T],axis=1)+rng.normal(0,thickness,(n,2))

def silhouette(nodes, n, rng, rim=.61, grain=1.6):
    """Return persistent rim then interior points for a closed outline."""
    nodes=np.asarray(nodes,dtype='float32')
    edge=path_points(np.vstack([nodes,nodes[0]]),round(rim*n),rng,grain)
    remain=n-len(edge)
    if not remain:return edge
    origin=np.floor(nodes.min(axis=0))-2
    local=np.rint(nodes-origin).astype('int32')
    hi=local.max(axis=0)+3
    mask=np.zeros((hi[1],hi[0]),np.uint8)
    cv2.fillPoly(mask,[local],255)
    y,x=np.where(mask)
    ids=rng.integers(0,len(x),remain)
    return np.vstack([edge,origin+np.stack([x[ids],y[ids]],1)+rng.random((remain,2))])

def letters(text,n,size,rng,origin=(0,0)):
    font=ImageFont.truetype(str(FONT),size)
    box=font.getbbox(text)
    im=Image.new('L',(box[2]-box[0]+4,box[3]-box[1]+4))
    ImageDraw.Draw(im).text((2-box[0],2-box[1]),text,font=font,fill=255)
    mask=np.array(im)>96
    spacing=max(.7,(mask.sum()/n)**.5*.9)
    while True:
        y,x=np.mgrid[:im.height:spacing,:im.width:spacing]
        x=np.clip(x.ravel()+rng.uniform(-.32,.32,x.size)*spacing,0,im.width-1)
        y=np.clip(y.ravel()+rng.uniform(-.32,.32,y.size)*spacing,0,im.height-1)
        ok=mask[y.astype(int),x.astype(int)]
        if ok.sum()>=n:break
        spacing*=.9
    sites=np.stack([x[ok],y[ok]],1)
    return np.asarray(origin)+sites[rng.choice(len(sites),n,replace=False)]

def cloud(xy,energy,focus,color):
    """Each row keeps its index through time: x, y, linear energy, focus, R, G, B."""
    pts=np.empty((len(xy),7),np.float32)
    pts[:,:2]=xy
    pts[:,2]=energy
    pts[:,3]=focus
    pts[:,4:]=color
    return pts

def gather(old,new,t,a,b,delays,arc):
    """Transport the same points through a staggered arc. arc and delays are fixed per ID."""
    u=ease(t, a+delays, b+delays)[:,None]
    result=old*(1-u)+new*u
    result[:,:2]+=arc*np.sin(np.pi*u)
    result[:,3]+=.8*np.sin(np.pi*u[:,0])
    return result

class Lens:
    def __init__(self,width=1920):
        self.w=width
        self.h=round(width*9/16)
        self.scale=width/1920
        # Full-HD blur radii are converted into pixels on each pyramid plane.
        self.levels=[(1,1.0,1.0),(2,2.1,1.55),(2,4.8,2.7),(4,10.5,5.2),(8,23.,10.)]
        self.lut=(255*(1-np.exp(-np.arange(65536)/4096))**(1/2.2)+.5).astype('uint8')
        self.base=np.linspace([.00017,.00032,.00049],[.00030,.00059,.00040],self.h,dtype='float32')[:,None,:]

    def expose(self,points,previous=None):
        xy=points[:,:2]
        if previous is not None:
            motion=(xy-previous[:,:2])*.5
            length=np.linalg.norm(motion,axis=1)
            motion[length>180]=0
            samples=np.clip(np.ceil(length*self.scale/1.4),1,16).astype(int)
            ids=np.repeat(np.arange(len(xy)),samples)
            phase=(np.arange(len(ids))-np.repeat(np.cumsum(samples)-samples,samples)+.5)/samples[ids]-.5
            xy=xy[ids]+motion[ids]*phase[:,None]
            pts=points[ids]
            strength=pts[:,2]/samples[ids]
        else:
            pts=points
            strength=pts[:,2]
        xy=xy*self.scale
        focus=np.clip(pts[:,3],0,4)
        rgb=pts[:,4:]*strength[:,None]*self.scale**2
        near=np.floor(focus).astype(int)
        fract=focus-near
        total=None
        for i in reversed(range(5)):
            div,sigma,gain=self.levels[i]
            height,width=math.ceil(self.h/div),math.ceil(self.w/div)
            weight=(near==i)*(1-fract)+(np.minimum(near+1,4)==i)*fract
            weight+=.16*((np.minimum(near+2,4)==i)*(1-fract)+(np.minimum(near+3,4)==i)*fract)
            x,y=(xy/div).T
            keep=(weight*strength>1e-6)&(x>=0)&(x<width-1)&(y>=0)&(y<height-1)
            x,y=x[keep],y[keep]
            ix,iy=x.astype(int),y.astype(int)
            dx,dy=x-ix,y-iy
            base=iy*width+ix
            ids=np.concatenate((base,base+1,base+width,base+width+1))
            fractions=np.concatenate(((1-dx)*(1-dy),dx*(1-dy),(1-dx)*dy,dx*dy))
            colors=rgb[keep]*(weight[keep]*gain/div**2)[:,None]
            plane=np.zeros((height*width,3),np.float32)
            np.add.at(plane,ids,np.tile(colors,(4,1))*fractions[:,None])
            sigma=max(.42,sigma*self.scale/div)
            kernel=2*max(1,round(2.7*sigma))+1
            plane=cv2.GaussianBlur(plane.reshape(height,width,3),(kernel,kernel),sigma)
            if total is not None:plane+=cv2.resize(total,(width,height),interpolation=cv2.INTER_LINEAR)
            total=plane
        ids=np.clip((total*11+self.base)*4096,0,65535).astype(np.uint16)
        return self.lut[ids]

def subtitle(pixels,text):
    if not text:return pixels
    image=Image.fromarray(pixels)
    factor=image.width/W
    font=ImageFont.truetype(str(FONT),round(43*factor))
    draw=ImageDraw.Draw(image)
    draw.text((image.width/2,image.height*.927),text,anchor='mm',font=font,fill='#dacfb4',
              stroke_width=max(1,round(factor)),stroke_fill='#151812')
    return np.asarray(image)
