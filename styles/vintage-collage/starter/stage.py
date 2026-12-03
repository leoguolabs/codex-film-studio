"""A camera over paper, with cached presswork and raised printed pieces."""
from functools import lru_cache
from contextlib import contextmanager
from pathlib import Path
import math
import zlib
import numpy as np
import skia
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage
from printmaking import fbm, torn, paper_texture

ROOT = Path(__file__).resolve().parent
PAPER, IVORY, INK = '#ecdfc2','#f6eedb','#221c17'
TEAL, RUST, GOLD, BLUE = '#2f7f7a','#c65f3a','#e1ab3b','#2f5d8c'
FONTS = {'type':'CourierPrime-Bold.ttf','serif':'IMFeENrm28P.ttf','italic':'IMFeENit28P.ttf','caps':'IMFeENsc28P.ttf'}
SAMPLING = skia.SamplingOptions(skia.FilterMode.kLinear,skia.MipmapMode.kLinear)
def rgb(h): return tuple(bytes.fromhex(h.strip('#')))
def stable(s): return zlib.crc32(str(s).encode())
def clamp(x): return min(1.,max(0.,x))
def ease(x):
    x=clamp(x)
    return x*x*(3-2*x)
def land(x):
    x=clamp(x)-1
    return 1+2.35*x**3+1.35*x*x
def stepped(t): return math.floor(t*12+.0001)/12
def image(pil):
    return skia.Image.fromarray(np.asarray(pil.convert('RGBA')),colorType=skia.ColorType.kRGBA_8888_ColorType).makeRasterImage()
@lru_cache(500)
def asset(name):
    return image(Image.open(ROOT/name))
@lru_cache(8)
def table(seed=6):
    h,w=800,1420
    value=1+.91*(paper_texture(h,w,seed=seed,fibers=1700)-1)
    return image(Image.fromarray(np.uint8(np.clip(value[:,:,None]*np.array([229,216,186]),0,255))))
@lru_cache(500)
def stock(w,h,color,shape='rect',seed=1):
    """Bake a torn rectangular, round or irregular sheet and its exposed fibres."""
    w,h=max(18,int(w)),max(18,int(h))
    mask=Image.new('L',(w,h));d=ImageDraw.Draw(mask)
    if shape=='disc': d.ellipse((5,5,w-6,h-6),fill=255)
    elif shape in ('bank', 'ribbon'):
        # A hand-torn sheet bends across the table. Keep the ragged fibre
        # treatment below shared with the small chips and discs.
        xs=np.linspace(3,w-4,49)
        ys=h*(.54-.29*np.sin(np.pi*(xs/w-.22))+.075*np.sin(2*np.pi*xs/w))
        upper=[(round(x),round(y)) for x,y in zip(xs,ys)]
        lower=[(w-4,h-4),(3,h-4)] if shape=='bank' else [(round(x),round(y+h*.19)) for x,y in zip(xs[::-1],ys[::-1])]
        d.polygon(upper+lower,fill=255)
    elif shape=='wedge': d.polygon([(4,5),(w-5,4),(w-6,h*.77),(w*.68,h*.8),(w*.32,h-6),(w*.16,h*.89),(5,h*.94)],fill=255)
    else: d.rectangle((4,4,w-5,h-5),fill=255)
    body,fringe=torn(np.asarray(mask)>0,rough=2.15 if min(w,h)>100 else 1.1,seed=seed,amp=.51)
    mottling=fbm(h,w,scales=(1.8,6,18),weights=(.27,.36,.37),seed=seed+8)
    col=rgb(color)*(1+.055*mottling[:,:,None])
    a=np.maximum(body,fringe*.94)
    mix=np.clip(fringe*.94-body,0,1)/np.maximum(a,.001)
    col=col*(1-mix[:,:,None])+np.array(rgb(IVORY))*mix[:,:,None]
    return Image.fromarray(np.uint8(np.clip(np.dstack([col,a*255]),0,255)))
@lru_cache(450)
def paper(w,h,color,shape='rect',seed=1):
    return image(stock(w,h,color,shape,seed))
@lru_cache(60)
def font(size,face='type'):return ImageFont.truetype(str(ROOT/'fonts'/FONTS[face]),int(size))
@lru_cache(620)
def slip(words,size=28,face='type',ground=IVORY,ink=INK):
    f=font(size,face); box=f.getbbox(words or ' '); asc,desc=f.getmetrics()
    w=max(22,math.ceil(f.getlength(words))+max(19,round(size*.72)))
    h=max(25,round(size*1.34)+8)
    im=stock(w,h,ground,'rect',stable((words,size))%10000).copy()
    d=ImageDraw.Draw(im);d.text((w/2,h/2-1),words,fill=rgb(ink),anchor='mm',font=f,stroke_width=0)
    return image(im)
def clipped_print(pil,mask,ink=INK,margin=4):
    """Cut and re-ink a scanned detail inside an authored silhouette mask."""
    g=np.asarray(pil.convert('L'),float);a=np.asarray(mask.convert('L'))/255.
    lo,hi=np.percentile(g[a>.5],[3,94])
    tone=np.clip((hi-g)/max(1,hi-lo),0,1)*a
    edge=ndimage.maximum_filter(a,size=2*margin+1)
    lay=np.array(rgb(IVORY))*(1-tone[:,:,None])+np.array(rgb(ink))*tone[:,:,None]
    return Image.fromarray(np.uint8(np.clip(np.dstack([lay,edge*255]),0,255)))
def halftone(pil,ink=INK,step=6):
    g=np.asarray(pil.convert('L'),float);lo,hi=np.percentile(g,[3,97])
    k=np.clip((hi-g)/max(1,hi-lo),0,1)
    y,x=np.indices(g.shape);u=(.94*x+.342*y)/step;v=(-.342*x+.94*y)/step
    screen=(np.cos(2*np.pi*u)+np.cos(2*np.pi*v))*.25+.5
    coverage=np.clip((k-screen)*6+.5,0,1)
    return Image.fromarray(np.uint8(np.array(rgb(IVORY))*(1-coverage[:,:,None])+np.array(rgb(ink))*coverage[:,:,None]))
def print_point(img,point,x,y,w=None,rot=0,flip=1,pin=None):
    """Map a source pixel to the desk so a separate hand and its print share a grip."""
    scale=1 if w is None else w/img.width()
    px,py=pin if pin is not None else (img.width()/2,img.height()/2)
    dx=(point[0]-px)*scale*flip
    dy=(point[1]-py)*scale
    angle=math.radians(rot)
    return x+dx*math.cos(angle)-dy*math.sin(angle), y+dx*math.sin(angle)+dy*math.cos(angle)

class Desk:
    def __init__(self,c):self.c=c
    def put(self,img,x,y,w=None,rot=0,lift=0,flip=1,shadow=True,*,pin=None,back=None):
        """Place a source-space pin on the desk. The centre is the default pivot."""
        w=img.width() if w is None else w
        if w<=.01 or abs(flip)<.002:return
        scale=w/img.width()
        px,py=pin if pin is not None else (img.width()/2,img.height()/2)
        reverse=back is not None and flip<0
        face=back if reverse else img
        face_pin_x=img.width()-px if reverse else px
        width_scale=-flip if reverse else flip
        rect=skia.Rect.MakeXYWH(-face_pin_x*scale,-py*scale,w,img.height()*scale)
        def impression(dx,dy,paint):
            self.c.save()
            try:
                self.c.translate(x+dx,y+dy);self.c.rotate(rot);self.c.scale(width_scale,1)
                self.c.drawImageRect(face,rect,SAMPLING,paint)
            finally:self.c.restore()
        if shadow:
            # Light remains on the desk while the cut-out rotates or turns over.
            for dx,dy,blur,opacity in [(1.7+lift*.7,2.4+lift,1.5+lift*.4,77),(.5,1,0,92)]:
                paint=skia.Paint(AntiAlias=True)
                paint.setColorFilter(skia.ColorFilters.Blend(skia.ColorSetARGB(opacity,58,44,30),skia.BlendMode.kSrcIn))
                if blur:paint.setImageFilter(skia.ImageFilters.Blur(blur,blur))
                impression(dx,dy,paint)
        impression(0,0,skia.Paint(AntiAlias=True))
    def base(self):
        self.put(table(),640,360,1430,shadow=False)
    def field(self,x,y,w,h,color,shape='rect',rot=0,seed=1):
        self.put(paper(w,h,color,shape,seed),x,y,w,rot,shadow=False)
    def label(self,s,x,y,size=25,face='type',bg=IVORY,fg=INK,rot=0,lift=0):
        self.put(slip(s,size,face,bg,fg),x,y,rot=rot,lift=lift)
    def ransom(self,s,x,y,t,size=66,delay=.095):
        """Place a row of individually cut, uneven letters at measured centres."""
        chips=[];colors=[(IVORY,INK),(INK,IVORY),(PAPER,INK),(GOLD,INK),(TEAL,IVORY)]
        for i,char in enumerate(s):
            if char==' ':chips.append((None,size*.32));continue
            bg,fg=colors[(i*7+2)%5];im=slip(char,size+(i%3)*2,('caps','serif','italic','type')[i%4],bg,fg)
            chips.append((im,im.width()*.83))
        left=x-sum(v for _,v in chips)/2
        for i,(im,advance) in enumerate(chips):
            phase=(stepped(t)-delay*i)/.29
            if im and phase>=0:
                fly=1-land(phase);self.put(im,left+advance/2,y-82*fly+4*math.sin(5*i),rot=4.5*math.sin(i*3.3+2)-fly*15,lift=abs(fly)*8)
            left+=advance
    def line(self,pts,color=INK,width=1.4):
        path=skia.Path();path.moveTo(*pts[0])
        for xy in pts[1:]:path.lineTo(*xy)
        self.c.drawPath(path,skia.Paint(Color=skia.Color(*rgb(color)),AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=width))
    @contextmanager
    def aperture(self,center,radius,focus=(640,360),scale=1,rotation=0):
        """Draw the incoming desk inside a hole registered to its focal point."""
        if radius<0 or scale<=0:raise ValueError('Invalid print aperture')
        self.c.save()
        try:
            hole=skia.Path();hole.addCircle(*center,radius)
            self.c.clipPath(hole,doAntiAlias=True)
            self.c.translate(*center);self.c.rotate(rotation);self.c.scale(scale,scale)
            self.c.translate(-focus[0],-focus[1])
            yield
        finally:self.c.restore()

    def camera(self,x=640,y=360,zoom=1,rotation=0):
        self.c.translate(640,360);self.c.scale(zoom,zoom);self.c.rotate(rotation);self.c.translate(-x,-y)
def captions(d,t,cues):
    for q in cues:
        if q['at']<=t<q['until']:
            # One language on tactile slips. Type to reveal, hold the full line.
            lines=q.get('caption',q['text']).split('|')
            remaining=int((t-q['at'])*44)+2
            for i,line in enumerate(lines):
                light_paper = q.get('paper', False) or i == 1
                chip=slip(line,23,'type',IVORY if light_paper else INK,INK if light_paper else IVORY)
                n=min(len(line),max(0,remaining));remaining-=len(line)
                if not n:continue
                y=672-(len(lines)-1-i)*36
                d.c.save();d.c.clipRect(skia.Rect.MakeXYWH(48,y-27,18+(chip.width()-18)*n/len(line),60))
                d.put(chip,48+chip.width()/2,y,rot=-.28,shadow=False);d.c.restore()
            return
