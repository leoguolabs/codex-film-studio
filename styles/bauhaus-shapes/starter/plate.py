"""Drafting on an opaque 1920 by 1080 print. All distances are design pixels."""
from contextlib import contextmanager
from functools import lru_cache
from pathlib import Path
import math

import cv2
import numpy as np
import skia

W, H, FPS = 1920, 1080, 30
PAPER, INK, BLUE = '#F8F7F3', '#161C3A', '#2138C8'
GREEN, YELLOW, TINT = '#0E9F7A', '#F4E04D', '#D5DCEE'

def unit(t, a, b):
    return min(1., max(0., (t-a)/(b-a)))

def ease(t, a, b):
    k = unit(t, a, b)
    return k*k*(3-2*k)

def land(t, a, b):
    k = unit(t, a, b)-1
    return 1+2.12*k**3+1.12*k**2

def mix(a, b, k):
    return a+(b-a)*k

def rolling_point(start, baseline, radius, radians, local_point):
    """Map a point on a clockwise wheel rolling to the right on a horizontal line."""
    dx, dy = local_point
    c, s = math.cos(radians), math.sin(radians)
    return (start + radius*radians + c*dx - s*dy,
            baseline - radius + s*dx + c*dy)


def notch_contact(vertex, slope, radius):
    """Circle centre and both points of tangency in a symmetric upward-opening V."""
    if slope <= 0 or radius <= 0:
        raise ValueError('A V-seat needs a positive slope and circle radius')
    x, y = vertex
    factor = math.hypot(1, slope)
    offset = radius*slope/factor
    return (x, y-radius*factor), (x-offset, y-slope*offset), (x+offset, y-slope*offset)


# Compensation for full-range 4:2:0 encoding of flat spot inks.
PRINT={PAPER:'f9f7f4',INK:'171b3a',BLUE:'2238c9',GREEN:'0f9e7a',YELLOW:'f4df4d',TINT:'d5dcee'}

@lru_cache(128)
def pen(col, width=0):
    p = skia.Paint(Color=0xff000000|int(PRINT.get(col,col[1:]),16), AntiAlias=True)
    if width:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(width)
        p.setStrokeJoin(skia.Paint.kRound_Join)
    return p

@lru_cache(512)
def typeface(size, weight):
    base = skia.Typeface.MakeFromFile(str(Path(__file__).parent/'fonts/Jost.ttf'))
    arg = skia.FontArguments()
    axis = skia.FontArguments.VariationPosition.Coordinate(int.from_bytes(b'wght','big'),weight)
    coords = skia.FontArguments.VariationPosition.Coordinates([axis])
    pos = skia.FontArguments.VariationPosition(coords)
    arg.setVariationDesignPosition(pos)
    f = skia.Font(base.makeClone(arg),size)
    f.setSubpixel(True)
    f.setLinearMetrics(True)
    return f

def width(s, size, weight=600, track=0):
    f = typeface(size,weight)
    if track:
        return sum(f.measureText(ch) for ch in s) + max(0,len(s)-1)*track
    return f.measureText(s)

class Plate:
    def __init__(self, canvas):
        self.c = canvas

    @contextmanager
    def pose(self,x=0,y=0,scale=1,angle=0):
        self.c.save()
        self.c.translate(x,y)
        self.c.rotate(angle)
        self.c.scale(scale,scale)
        try: yield
        finally: self.c.restore()

    @contextmanager
    def registered(self, world, screen, scale=1, angle=0):
        """Keep a point on the print at a specified screen point as the camera moves."""
        with self.pose(*screen, scale, angle):
            self.c.translate(-world[0], -world[1])
            yield

    @contextmanager
    def clip(self,x,y,w,h):
        self.c.save()
        self.c.clipRect(skia.Rect.MakeXYWH(x,y,w,h))
        try: yield
        finally: self.c.restore()

    def box(self,x,y,w,h,col):
        if w>0 and h>0: self.c.drawRect(skia.Rect.MakeXYWH(x,y,w,h),pen(col))

    def dot(self,x,y,r,col,stroke=0):
        if r>0: self.c.drawCircle(x,y,r,pen(col,stroke))

    def poly(self,points,col,stroke=0):
        if len(points)<2: return
        path=skia.Path()
        path.addPoly(points,not stroke)
        self.c.drawPath(path,pen(col,stroke))

    def line(self,x1,y1,x2,y2,col=INK,w=2):
        self.c.drawLine(x1,y1,x2,y2,pen(col,w))

    def cross(self,x,y,col=INK,r=12):
        self.line(x-r,y,x+r,y,col); self.line(x,y-r,x,y+r,col)

    def arc(self,x,y,r,start,sweep,col=INK,w=3):
        if r>0 and abs(sweep)>.001:
            self.c.drawArc(skia.Rect.MakeXYWH(x-r,y-r,2*r,2*r),start,sweep,False,pen(col,w))

    def txt(self,s,x,y,size,weight=600,col=INK,track=0,align='left'):
        f=typeface(size,weight)
        span=width(s,size,weight,track)
        x-=span*{'left':0,'center':.5,'right':1}[align]
        if track:
            for ch in s:
                self.c.drawString(ch,x,y,f,pen(col))
                x+=f.measureText(ch)+track
        else:
            self.c.drawString(s,x,y,f,pen(col))
        return span

    def rise(self,s,x,y,size,t,start,weight=800,col=INK,track=-3,stagger=.045):
        for i,ch in enumerate(s):
            k=ease(t,start+i*stagger,start+i*stagger+.31)
            advance=width(ch,size,weight)
            if k:
                with self.clip(x-size*.12,y-size*1.06,advance+size*.28,size*1.13):
                    self.txt(ch,x,y+(1-k)*size, size,weight,col)
            x+=advance+track
        return x

    def guides(self,segments,t,draw_at=0,retract_at=1.e6,col=INK,w=2):
        for i,(x1,y1,x2,y2) in enumerate(segments):
            delay=i*.055
            tail=ease(t,retract_at+delay,retract_at+delay+.58)
            tip=ease(t,draw_at+delay,draw_at+delay+.62)
            if tip>tail:
                self.line(mix(x1,x2,tail),mix(y1,y2,tail),mix(x1,x2,tip),mix(y1,y2,tip),col,w)

    def title(self,word,companion,meaning,t,x=128,base=330,disc_index=None):
        self.box(mix(-440,-40,land(t,.58,1.22)),base-234,392,392,YELLOW)
        pos=x
        for i,ch in enumerate(word):
            at=1.72+i*.065
            if i==disc_index:
                r=69
                k=land(t,at-.12,at+.39)
                if k>0:self.dot(pos+r,mix(-95,base-r,k),r,GREEN)
                pos+=2*r+5
            else:
                pos=self.rise(ch,pos,base,196,t,at)
        with self.clip(x,base+12,1550*ease(t,2.24,3.03),156):
            self.txt(companion,x+4,base+145,108,300,track=15)
        self.rise(meaning,x+8,base+231,39,t,2.78,650,INK,1,.008)

    def nested(self,x,y,r,angle,layers):
        """(fraction of outer radius, ink) from outside in, tangent at one rim point."""
        a=math.radians(angle)
        for frac,col in layers:
            d=r*(1-frac)
            self.dot(x+d*math.cos(a),y+d*math.sin(a),r*frac,col)

    def caption(self,t,cue):
        top,bottom=cue['caption']
        block=72+max(width(top,36,700,.8),width(bottom,31,500,.25))
        left=W-block
        self.box(left,952,block,128,PAPER)
        k=ease(t,cue['start'],cue['start']+.25)
        self.box(left,H-128*k,8,128*k,GREEN)
        self.txt(top,left+37,1003,36,700,track=.8)
        self.txt(bottom,left+37,1050,31,500,track=.25)

@lru_cache(3)
def grain(w,h):
    rng=np.random.default_rng(11)
    y,x=np.ogrid[:h,:w]
    x=x*W/w; y=y*H/h
    drift=cv2.resize(rng.uniform(-1,1,(29,49)).astype('float32'),(w,h),interpolation=cv2.INTER_CUBIC)
    fibre=.5*np.sin(.013*x+.0035*y+np.sin(.002*y)*3)+.5*np.sin(.0021*x-.011*y)
    tooth=5.5*(rng.random((h,w))-.5+.14*fibre+.22*drift)
    return np.repeat(np.rint(tooth).astype(np.int8)[:,:,None],3,axis=2)

def frame(draw,t,cues,w=W):
    h=w*9//16
    surface=skia.Surface(w,h)
    canvas=surface.getCanvas()
    canvas.clear(pen(PAPER).getColor()); canvas.scale(w/W,h/H)
    stage=Plate(canvas)
    with stage.pose(): draw(stage,t)
    for cue in cues:
        if cue['start']<=t<cue['end']:
            stage.caption(t,cue)
            break
    im=surface.makeImageSnapshot().toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)
    return cv2.add(im[:,:,:3],grain(w,h),dtype=cv2.CV_8U)
