"""Draw in 1920 x 1080 screen coordinates. Public colour arguments use RGB."""
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W,H=1920,1080
CREAM=(255,244,220)
TEAL=(28,188,164)
BLUE=(50,131,252)
RED=(248,63,40)
GOLD=(255,197,35)
INK=(12,11,13)
FONTS=Path(__file__).parent/'fonts'
cv2.setNumThreads(1)

def smooth(x):
    u=np.clip(x,0,1)
    return u*u*(3-2*u)

def oval(x,y,rx,ry,n=66):
    a=np.linspace(0,2*np.pi,n)
    return np.column_stack((x+rx*np.cos(a),y+ry*np.sin(a)))

def curve(points):
    """Sample a Catmull-Rom stroke through its authored control points."""
    p=np.asarray(points,float)
    if len(p)<3:return p
    a,b,c,d=np.vstack((p[0],p[:-2])),p[:-1],p[1:],np.vstack((p[2:],p[-1]))
    u=np.linspace(0,1,8,endpoint=False)[:,None,None]
    q=.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u)
    return np.vstack((q.transpose(1,0,2).reshape(-1,2),p[-1]))

def pixel(p):
    return np.rint(np.asarray(p)*16).astype(np.int32)

def polyline(im,p,col,width):
    if len(p)>1:cv2.polylines(im,[pixel(p)],False,tuple(map(int,col)),max(1,round(width)),cv2.LINE_AA,4)

def tone(c,k):
    return tuple(np.clip(np.array(c)*k,0,255).astype(int))

@lru_cache(4)
def stock(index):
    r=np.random.default_rng(740+index)
    grids=[cv2.resize(r.normal(0,1,(8,14)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC) for _ in range(2)]
    x,y=np.meshgrid(np.linspace(-1,1,W,dtype='f'),np.linspace(-1,1,H,dtype='f'))
    vig=1-.27*np.minimum(1,(x*x+y*y)/1.6)
    coarse=np.stack([25.1+3.8*grids[0]+2.3*grids[1],21.7+2.75*grids[0]+1.3*grids[1],21.9+3.35*grids[0]-1.3*grids[1]],axis=2)
    grain=r.normal(0,2,(H,W,1))
    return np.uint8(np.clip(coarse*vig[...,None]+grain,0,255))

@lru_cache(160)
def type_plate(text,size,face):
    font=ImageFont.truetype(str(FONTS/('PlexMono.ttf' if face=='mono' else 'Jost.ttf')),size)
    if face=='title':
        try:font.set_variation_by_axes([800])
        except (ValueError,OSError):pass
    box=font.getbbox(text,anchor='lt');w=max(1,box[2]-min(0,box[0])+8);h=box[3]+10
    im=Image.new('L',(w,h));ImageDraw.Draw(im).text((4,3),text,font=font,fill=255,anchor='lt')
    alpha=np.asarray(im).copy()
    r=np.random.default_rng(112+len(text))
    for i in range(max(4,h//3)):
        y=r.integers(0,h);m=np.zeros_like(alpha)
        cv2.line(m,(0,y),(w,int(y+r.uniform(-h*.3,h*.3))),int(r.uniform(18,105)),1,cv2.LINE_AA)
        alpha=cv2.subtract(alpha,m)
    if face=='title':
        # Parallel diagonal clearances leave the letter appearing cut into stock.
        for x in range(-h,w+2*h,max(5,size//10)):
            cv2.line(alpha,(x,0),(x-h//2,h),22,max(1,size//37),cv2.LINE_AA)
    return alpha

class Plate:
    def __init__(self,drawing):
        self.r=np.random.default_rng(16711+drawing*31)
        self.drawing=drawing
        self.im=stock(drawing%4).copy()

    def line(self,points,w=3,col=CREAM,a=1,reveal=1,hot=False):
        p=np.asarray(points,float)
        if len(p)<2 or reveal<=0:return
        if np.any(p.max(axis=0)<[-90,-90]) or np.any(p.min(axis=0)>[W+90,H+90]):return
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
        if s[-1]<.2:return
        end=s[-1]*min(1,reveal)
        t=np.linspace(0,end,max(2,min(2300,int(end/max(2.8,w))+1)))
        path=np.column_stack([np.interp(t,s,p[:,i]) for i in (0,1)])
        jitter=min(4,w*.55)
        for j in range(2 if w>=1.3 else 1):
            q=path+self.r.normal(0,max(.23,jitter*.33),path.shape)+self.r.uniform(-jitter,jitter,2)*j
            pen=w*(.78 if j==0 else .42)
            # Short gaps in each pass reveal slightly different edges of the cut.
            gaps=np.flatnonzero(self.r.random(len(q))<.014)
            start=0
            for stop in np.r_[gaps,len(q)]:
                polyline(self.im,q[start:stop],tone(col,a*(1 if j==0 else .84)),pen*self.r.uniform(.8,1.2))
                start=stop+self.r.integers(1,4)
        if w>2:
            for k in self.r.integers(0,len(path),int(end/100)):
                pt=path[k];pips=pt+self.r.normal(0,[w*.85,w*.6],(3,2))
                cv2.fillConvexPoly(self.im,pixel(pips),tuple(map(int,tone(col,a))),cv2.LINE_AA,4)
        if hot and reveal<1:self.spark(*path[-1],radius=36)

    def dark(self,p,col=INK):
        cv2.fillPoly(self.im,[pixel(p)],tuple(map(int,col)),cv2.LINE_AA,4)

    def hatch(self,points,col,gap=8,angle=-.95,strength=.85,width=2.4,cross=False):
        """Parallel needle runs through a polygon, preserving holes between runs."""
        p=np.asarray(points,float)
        if len(p)<3 or gap<1:return
        center=p.mean(0);v=np.array([np.cos(angle),np.sin(angle)]);n=np.array([-v[1],v[0]])
        uv=(p-center)@np.column_stack((v,n));a,b=uv,np.roll(uv,-1,axis=0)
        start=max(uv[:,1].min(),min((np.array([[0,0],[W,0],[0,H],[W,H]])-center)@n)-20)
        stop=min(uv[:,1].max(),max((np.array([[0,0],[W,0],[0,H],[W,H]])-center)@n)+20)
        level=start+self.r.uniform(0,gap)
        while level<stop:
            crossing=(a[:,1]>level)!=(b[:,1]>level)
            beg,end=a[crossing],b[crossing]
            if len(beg)>1:
                xs=np.sort(beg[:,0]+(level-beg[:,1])*(end[:,0]-beg[:,0])/(end[:,1]-beg[:,1]))
                for x0,x1 in zip(xs[::2],xs[1::2]):
                    p0=center+n*level+v*(x0-self.r.uniform(0,gap*.55))
                    p1=center+n*(level+self.r.uniform(-1,1))+v*(x1+self.r.uniform(0,gap*.55))
                    val=self.r.uniform(.5,1)*strength
                    cv2.line(self.im,tuple(pixel(p0)),tuple(pixel(p1)),tuple(map(int,tone(col,val))),max(1,int(width*self.r.uniform(.7,1.6))),cv2.LINE_AA,4)
            level+=gap*self.r.uniform(.68,1.32)
        if cross:self.hatch(p,col,gap*1.65,angle+.42,strength*.72,width*.56)

    def dye(self,points,col,width=20,strength=.65):
        p=np.asarray(points,float)
        if len(p)<2:return
        directions=np.gradient(p,axis=0)
        normals=np.column_stack((-directions[:,1],directions[:,0]))/np.maximum(.001,np.linalg.norm(directions,axis=1))[:,None]
        taper=.25+.75*np.sin(np.linspace(0,np.pi,len(p)))
        for off in np.linspace(-.5,.5,8):
            q=p+normals*(width*(off+self.r.uniform(-.07,.07))*taper)[:,None]
            polyline(self.im,q,tone(col,strength*self.r.uniform(.55,1)),width*.13)

    def light_field(self,x,y,rx,ry,color=BLUE,level=1):
        """A pool of transmitted light built from successive hatched ellipses."""
        for j in range(8):
            r=1-j*.11
            col=np.array(color)*(1-j/9)+np.array(CREAM)*(j/9)
            self.hatch(oval(x,y,rx*r,ry*r,58),col,gap=12-j*.8,angle=-.19+j*.74,
                       strength=level*(.17+.087*j),width=1.7+.09*j)
        self.hatch(oval(x,y,rx*.17,ry*.17,40),CREAM,gap=4.2,angle=.4,strength=.83*level,width=2.8)

    def spark(self,x,y,radius=28,col=CREAM):
        x,y=round(x),round(y);r=max(2,round(radius))
        exposures=[(1,.045),(.7,.09),(.4,.22),(.17,.8)]
        if radius>=26 and tuple(col)==CREAM:
            # Light is scattered beyond the moving tip where it breaks the emulsion.
            exposures=[(2.05,.12),(1.29,.23),(.78,.42),(.34,.66),(.16,1.)]
        for scale,amt in exposures:
            a=max(1,int(r*scale))
            x0=max(x-a,0);x1=min(x+a+1,W);y0=max(y-a,0);y1=min(y+a+1,H)
            if x1<=x0 or y1<=y0:continue
            yy,xx=np.ogrid[y0:y1,x0:x1];g=np.maximum(0,1-((xx-x)**2+(yy-y)**2)/a**2)
            roi=self.im[y0:y1,x0:x1]
            np.copyto(roi,np.minimum(255,roi+g[:,:,None]*np.array(col)*amt).astype('uint8'))
        cv2.circle(self.im,(x,y),max(1,r//12),(255,252,233),-1,cv2.LINE_AA)
        for _ in range(6):
            u=self.r.normal(0,r*.47,2);p=np.array([x,y])+u
            polyline(self.im,[p,p+u*.2],tone(col,self.r.uniform(.35,.85)),1)

    def text(self,text,x,y,size=38,col=CREAM,face='sans',reveal=1):
        alpha=type_plate(text,size,face)
        h,w=alpha.shape;x,y=round(x),round(y)
        right=min(W,x+int(w*np.clip(reveal,0,1)));bottom=min(H,y+h)
        left=max(0,x);top=max(0,y)
        if right<=left or bottom<=top:return
        a=alpha[top-y:bottom-y,left-x:right-x,None].astype('float32')/255
        area=self.im[top:bottom,left:right]
        area[:]=(1-a)*area+a*np.array(col)
        if face=='title' and 0<reveal<1:self.spark(right,y+h*.6,28)

    def finish(self):
        small=cv2.resize(self.im,(480,270),interpolation=cv2.INTER_AREA)
        halo=cv2.addWeighted(cv2.GaussianBlur(small,(0,0),2.2),.38,cv2.GaussianBlur(small,(0,0),6.4),.21,0)
        # Stock already includes the transmitted base exposure.
        halo=cv2.subtract(halo,(10,10,10,0))
        result=cv2.add(self.im,cv2.resize(halo,(W,H)))
        offset=np.float32([[1,0,.85*np.sin(self.drawing*1.7)],[0,1,1.02*np.cos(self.drawing*1.3)]])
        result=cv2.warpAffine(result,offset,(W,H),borderMode=cv2.BORDER_REPLICATE)
        for _ in range(470):
            x,y=self.r.integers(0,[W,H]);val=int(self.r.uniform(30,118))
            cv2.circle(result,(x,y),int(self.r.random()>.92),(val,val-2,val-6),-1,cv2.LINE_AA)
        for _ in range(63):
            p=self.r.uniform([0,0],[W,H]);d=self.r.normal(0,14,2)
            polyline(result,[p,p+d*.56+[1,0],p+d],(48,44,43),1)
        return result

