"""Vector phosphor screen. All positions and beam widths use a 1920 × 1080 glass."""
from functools import lru_cache
from pathlib import Path
import math

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1920, 1080
ROOT = Path(__file__).resolve().parent
cv2.setNumThreads(2)
Y, X = np.ogrid[-1:1:complex(H), -1:1:complex(W)]
field = np.clip(1 - .63 * X**2 - .78 * Y**2, 0, 1)**2
rng = np.random.default_rng(2718)
grain = rng.normal(0, .75, (H, W))
BASE = np.stack([np.clip(k * field + grain + 1, 0, 255) for k in (10, 19, 5)], axis=2).astype('uint8')
del field, grain
FONTS = {'serif':'Newsreader.ttf', 'italic':'Newsreader-Italic.ttf','mono':'IBMPlexMono-Regular.ttf', 'math':'STIXTwoText.ttf'}

def ease(a, b, t):
    f = float(np.clip((t-a)/(b-a), 0, 1))
    return f*f*(3-2*f)

@lru_cache(maxsize=64)
def face(kind, size):
    return ImageFont.truetype(str(ROOT/'fonts'/FONTS[kind]),size)

@lru_cache(maxsize=256)
def letters(s, size, kind):
    font = face(kind, size)
    box = font.getbbox(s, anchor='lt')
    im = Image.new('L', (max(1,box[2]-min(box[0],0)+4), max(1,box[3]+4)))
    ImageDraw.Draw(im).text((2-min(box[0],0),1), s, font=font, fill=255, anchor='lt')
    return np.asarray(im)

def _ramp(knots):
    return np.array([np.interp(np.arange(256), [p[0] for p in knots], [p[1][i] for p in knots]) for i in (2,1,0)],np.uint8).T.reshape(256,1,3).copy()
GREEN = _ramp([(0,(0,0,0)),(20,(5,23,11)),(65,(22,81,44)),(120,(55,144,91)),(182,(102,212,145)),(223,(147,248,181)),(255,(224,255,232))])
GOLD = _ramp([(0,(0,0,0)),(130,(136,97,39)),(255,(255,210,122))])

class Glass:
    def __init__(self):
        self.trace = np.zeros((H,W),np.uint8)
        self.amber = np.zeros_like(self.trace)
        self.type = np.zeros_like(self.trace)

    def line(self, pts, level=195, width=2, amber=False):
        pts=np.asarray(pts,dtype=np.float64)
        if len(pts)<2:return
        path=np.rint(np.clip(pts,-20000,20000)*16).astype(np.int32)
        cv2.polylines(self.amber if amber else self.trace,[path],False,int(level),width,cv2.LINE_AA,4)

    def tip(self,x,y,r=6,level=255,amber=False):
        cv2.circle(self.amber if amber else self.trace,(round(x*16),round(y*16)),round(r*16),int(level),-1,cv2.LINE_AA,4)

    def text(self,s,x,y,size=26,kind='mono',level=160,reveal=1,amber=False):
        if not s or reveal<=0:return
        mask=letters(str(s),size,kind)
        end=min(mask.shape[1],round(mask.shape[1]*reveal))
        x,y=round(x),round(y)
        a,b=max(0,-x),max(0,-y)
        end,bot=min(end,W-x),min(mask.shape[0],H-y)
        if end<=a or bot<=b:return
        dest=(self.amber if amber else self.type)[y+b:y+bot,x+a:x+end]
        np.maximum(dest,cv2.convertScaleAbs(mask[b:bot,a:end],alpha=level/255),out=dest)
        if 0<reveal<1:
            lit=np.flatnonzero(mask[:,max(0,end-1)]>70)
            if len(lit):self.tip(x+end,y+lit[-1],2.6,245,amber)

    def grid(self,origin=(960,540),spacing=(110,110),axes=True):
        """Pass the projected world origin and screen spacing of one real division."""
        x0,y0=origin
        sx,sy=spacing
        for vertical,step,origin_px,limit in [(True,sx,x0,W),(False,sy,y0,H)]:
            if step<8:raise ValueError('Refine or coarsen the division before drawing')
            locations=np.rint(np.arange(origin_px%step,limit,step)).astype(int)
            locations=locations[locations<limit]
            if vertical:self.trace[::5,locations]=29
            else:self.trace[locations,::5]=29
        if axes and 0<=y0<H:
            self.line([(0,y0),(W,y0)],30,1)
            for x in np.arange(x0%(sx/5),W,sx/5):self.line([(x,y0-4),(x,y0+4)],47,1)
        if axes and 0<=x0<W:
            self.line([(x0,0),(x0,H)],24,1)
            for y in np.arange(y0%(sy/5),H,sy/5):self.line([(x0-4,y),(x0+4,y)],35,1)

    def caption(self,s,detail=''):
        if not s:return
        # Reserve a lower-left text well, proportional to the typeset lines.
        end=min(W,max(letters(s,36,'serif').shape[1],letters(detail,28,'italic').shape[1])+156)
        roi=self.trace[920:1042,91:end]
        cv2.multiply(roi,.21,dst=roi)
        self.line([(115,945),(115,1025)],82,1)
        self.text(s,137,944,36,'serif',182)
        self.text(detail,137,996,28,'italic',134)

    def display(self):
        # Two blur radii retain the thin, sharp beam inside a wider shoulder.
        small=cv2.resize(self.trace,(W//4,H//4),interpolation=cv2.INTER_AREA)
        near=cv2.GaussianBlur(small,(0,0),1.25)
        far=cv2.GaussianBlur(small,(0,0),5.5)
        glow=cv2.resize(cv2.addWeighted(near,.95,far,1.28,0),(W,H))
        text_halo=cv2.resize(cv2.GaussianBlur(cv2.resize(self.type,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),1.2),(W,H))
        ink=cv2.addWeighted(self.type,1,text_halo,.22,0)
        result=cv2.add(BASE,cv2.applyColorMap(cv2.max(ink,cv2.add(self.trace,glow)),GREEN))
        if cv2.countNonZero(self.amber):
            pale=cv2.GaussianBlur(cv2.resize(self.amber,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),1.8)
            result=cv2.add(result,cv2.applyColorMap(cv2.add(self.amber,cv2.resize(pale,(W,H))),GOLD))
        return result

def shutdown(frame,u):
    if u<=0:return frame
    if u>=1:return np.zeros_like(frame)
    height=max(2,round(H*(1-ease(0,.55,u))))
    width=max(2,round(W*(1-ease(.43,.95,u))))
    result=np.zeros_like(frame)
    y,x=(H-height)//2,(W-width)//2
    result[y:y+height,x:x+width]=cv2.resize(frame,(width,height),interpolation=cv2.INTER_AREA)
    if u>.36:cv2.line(result,(x,H//2),(x+width,H//2),(138,224,161),1,cv2.LINE_AA)
    return result
