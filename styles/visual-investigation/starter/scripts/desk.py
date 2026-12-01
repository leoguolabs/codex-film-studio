"""Pillow drawing primitives on a 1920 by 1080 editorial evidence desk."""
from functools import lru_cache
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont, ImageOps

BG, PANEL, RULE = '#0b0c0e', '#141619', '#2e3238'
WHITE, DIM, RED, PAPER, INK = '#eceae4', '#8b9097', '#ff4a2e', '#e4e0d4', '#1d1d1b'
FONTS = Path(__file__).resolve().parents[1] / 'fonts'

@lru_cache(maxsize=120)
def font(size, face='body'):
    names = {'body':'Barlow-Medium.ttf','bold':'Barlow-Bold.ttf','mono':'IBMPlexMono-Regular.ttf'}
    return ImageFont.truetype(str(FONTS / names[face]),size)

def ramp(time,start,end):
    return max(0,min(1,(time-start)/(end-start)))

class Desk:
    def __init__(self):
        self.image = Image.new('RGB',(1920,1080),BG)
        self.draw = ImageDraw.Draw(self.image)

    def text(self,xy,words,size=28,color=WHITE,face='body',anchor='la'):
        self.draw.text(xy,words,font=font(size,face),fill=color,anchor=anchor)

    def tag(self,xy,words):
        x,y = xy
        self.draw.rectangle((x,y+6,x+6,y+20),fill=RED)
        self.text((x+16,y),words,21,DIM,'mono')

    def dashed(self,a,b,color=RED,dash=7,space=6,width=2,fraction=1):
        dx,dy=b[0]-a[0],b[1]-a[1]
        length=math.hypot(dx,dy)
        if not length: return
        limit=length*max(0,min(1,fraction))
        for n in range(0,math.ceil(limit),dash+space):
            m=min(limit,n+dash)
            self.draw.line((a[0]+dx*n/length,a[1]+dy*n/length,a[0]+dx*m/length,a[1]+dy*m/length),fill=color,width=width)

    def plate(self,source,rect,focus=(.5,.5),flash=0):
        x,y,w,h=map(round,rect)
        im=ImageOps.fit(source,(w,h),method=Image.Resampling.BILINEAR,centering=focus)
        if flash>0: im=Image.blend(im.convert('RGB'),Image.new('RGB',im.size,'white'),min(1,flash))
        self.image.paste(im,(x,y))
        self.draw.rectangle((x,y,x+w-1,y+h-1),outline=RULE)

    def ring(self,xy,r,progress=1):
        x,y=xy
        if progress>0: self.draw.arc((x-r,y-r,x+r,y+r),-110,-110+round(355*min(1,progress)),fill=RED,width=3)

    def caption(self,line):
        self.draw.text((960,990),line,anchor='mm',fill=WHITE,font=font(36,'bold'),stroke_width=2,stroke_fill=BG)
