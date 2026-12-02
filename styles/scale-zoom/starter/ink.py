"""Opaque vector drawing on a 1280 × 720 design plane. Coordinates are logical pixels."""
from contextlib import contextmanager
from functools import lru_cache
from pathlib import Path
import math
import skia

NIGHT,N2,N3,MIST='#1d2052','#252a63','#30367c','#9298d4'
BLUE,BD,MINT,MD='#4d7cfe','#3a5fd9','#3fd8ae','#22b38c'
CORAL,CD,SUN,SD,CREAM,CS='#ff6b5e','#e14b45','#ffc84a','#f2a12f','#fff4e2','#f0dcc0'

def measured_pixels(metres, width_m):
    """Length in logical pixels before the scale camera is applied."""
    if not math.isfinite(width_m) or width_m<=0 or not math.isfinite(metres) or metres<0:
        raise ValueError('A measured length must be finite, with a positive field width')
    return 1280*metres/width_m

def clamp(x): return min(1,max(0,x))
def ease(x):
    x=clamp(x)
    return x*x*(3-2*x)
def ramp(t,a,b): return ease((t-a)/(b-a))
def mix(a,b,u): return a+(b-a)*u
def spring(t):
    t=max(0,t)
    return 1-math.exp(-8*t)*(math.cos(13*t)+8/13*math.sin(13*t))

@lru_cache(8192)
def paint(color,w=0):
    p=skia.Paint(Color=0xff000000|int(color[1:],16),AntiAlias=True)
    if w:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(w);p.setStrokeCap(skia.Paint.kRound_Cap);p.setStrokeJoin(skia.Paint.kRound_Join)
    return p

@lru_cache(128)
def font(size,weight):
    face=skia.Typeface.MakeFromFile(str(Path(__file__).parent/'fonts/Jost.ttf'))
    args=skia.FontArguments()
    coord=skia.FontArguments.VariationPosition.Coordinate(int.from_bytes(b'wght','big'),weight)
    coords=skia.FontArguments.VariationPosition.Coordinates([coord])
    position=skia.FontArguments.VariationPosition(coords)
    args.setVariationDesignPosition(position)
    f=skia.Font(face.makeClone(args),size);f.setSubpixel(True)
    return f

class Sheet:
    def __init__(self,canvas): self.c=canvas
    @contextmanager
    def layer(self,x=0,y=0,s=1,sy=None,angle=0):
        self.c.save();self.c.translate(x,y);self.c.rotate(angle);self.c.scale(s,s if sy is None else sy)
        try: yield self
        finally: self.c.restore()
    @contextmanager
    def clipped(self,path):
        self.c.save();self.c.clipPath(path,doAntiAlias=True)
        try: yield self
        finally: self.c.restore()
    def box(self,x,y,w,h,col,r=0):
        if w>0 and h>0:self.c.drawRoundRect(skia.Rect.MakeXYWH(x,y,w,h),r,r,paint(col))
    def oval(self,x,y,rx,ry,col,stroke=0):
        if rx>0 and ry>0:self.c.drawOval(skia.Rect.MakeXYWH(x-rx,y-ry,rx*2,ry*2),paint(col,stroke))
    def dot(self,x,y,r,col,stroke=0):self.oval(x,y,r,r,col,stroke)
    def line(self,x1,y1,x2,y2,col,w): self.c.drawLine(x1,y1,x2,y2,paint(col,w))
    def path(self,d,col,w=0): self.c.drawPath(path(d),paint(col,w))
    def cutout(self,outline,holes,col):
        """Fill a silhouette with apertures that show the actual scene behind it."""
        shape=path(outline)
        for hole in holes:
            shape=skia.Op(shape,path(hole),skia.PathOp.kDifference_PathOp)
        self.c.drawPath(shape,paint(col))
    def poly(self,pts,col):
        p=skia.Path();p.addPoly(pts,True);self.c.drawPath(p,paint(col))
    def text(self,x,y,s,size,col=CREAM,weight=600,align='left'):
        f=font(size,weight);w=f.measureText(s)
        x-=w if align=='right' else w*.5 if align=='center' else 0
        self.c.drawString(s,x,y,f,paint(col))
        return w
    def halo(self,x,y,rx,ry):
        self.oval(x,y,rx,ry,N2);self.oval(x,y,rx*.84,ry*.84,N3)
    def ball(self,x,y,r,base,shade):
        self.dot(x,y,r,shade)
        with self.clipped(circle_path(x,y,r)):self.dot(x-r*.15,y-r*.12,r,base)
    def spark(self,x,y,r,col):
        with self.layer(x,y,r):self.path('M 0 -1 Q .09 -.09 1 0 Q .09 .09 0 1 Q -.09 .09 -1 0 Q -.09 -.09 0 -1 Z',col)

def circle_path(x,y,r):
    p=skia.Path();p.addCircle(x,y,r);return p

@lru_cache(4096)
def path(d):
    """Small absolute SVG path reader for M L Q C Z, spaces or commas allowed."""
    import re
    a=iter(re.findall(r'[MLQCZ]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?',d));p=skia.Path()
    for op in a:
        if op=='Z':p.close();continue
        n={'M':2,'L':2,'Q':4,'C':6}[op]
        getattr(p,{'M':'moveTo','L':'lineTo','Q':'quadTo','C':'cubicTo'}[op])(*[float(next(a)) for _ in range(n)])
    return p
