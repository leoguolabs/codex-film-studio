"""Pillow drawing primitives on a 1920 by 1080 editorial evidence desk."""
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont

BG, PANEL, RULE = '#0b0c0e', '#141619', '#2e3238'
WHITE, DIM, RED, PAPER, INK = '#eceae4', '#8b9097', '#ff4a2e', '#e4e0d4', '#1d1d1b'
FONTS = Path(__file__).resolve().parents[1] / 'fonts'

@lru_cache(maxsize=120)
def font(size, face='body'):
    names = {'body':'Barlow-Medium.ttf','bold':'Barlow-Bold.ttf','mono':'IBMPlexMono-Regular.ttf','quote':'cormorant-italic.ttf'}
    return ImageFont.truetype(str(FONTS / names[face]),size)

def ramp(time,start,end):
    return max(0,min(1,(time-start)/(end-start)))

@dataclass(frozen=True)
class PlateView:
    """Map coordinates from the full source image into the displayed crop."""
    source_box: tuple
    rect: tuple

    def point(self, xy):
        left, top, right, bottom = self.source_box
        x, y, width, height = self.rect
        return (x + (xy[0] - left) * width / (right - left),
                y + (xy[1] - top) * height / (bottom - top))

    def visible(self, xy):
        left, top, right, bottom = self.source_box
        return left <= xy[0] < right and top <= xy[1] < bottom


def plate_view(source_size, rect, focus=(.5, .5), source_box=None):
    """Aspect-fill a bounded source region, keeping its source-to-screen transform."""
    sw, sh = source_size
    x, y, w, h = map(round, rect)
    l, t, r, b = source_box if source_box is not None else (0, 0, sw, sh)
    if not (0 <= l < r <= sw and 0 <= t < b <= sh and w > 0 and h > 0):
        raise ValueError("Supply a nonempty source region inside the image and a positive plate size")
    fx, fy = (v if 0 <= v <= 1 else .5 for v in focus)
    scale = min((r - l) / w, (b - t) / h)
    cw, ch = min(r - l, w * scale), min(b - t, h * scale)
    left, top = l + (r - l - cw) * fx, t + (b - t - ch) * fy
    return PlateView((left, top, min(r, left + cw), min(b, top + ch)), (x, y, w, h))


def detail_region(source_size, point, width, aspect):
    """Centre a detail on an observed source point, sliding it inside the image at an edge."""
    sw, sh = source_size
    if not (0 <= point[0] < sw and 0 <= point[1] < sh and width > 0 and aspect > 0):
        raise ValueError("A detail needs a visible source point and positive dimensions")
    w = min(width, sw, sh * aspect)
    h = w / aspect
    x = max(0, min(point[0] - w / 2, sw - w))
    y = max(0, min(point[1] - h / 2, sh - h))
    return x, y, min(sw, x + w), min(sh, y + h)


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

    def plate(self,source,rect,focus=(.5,.5),flash=0,*,source_box=None):
        view = plate_view(source.size, rect, focus, source_box)
        x, y, w, h = view.rect
        im = source.resize((w, h), Image.Resampling.BILINEAR, box=view.source_box)
        if flash>0: im=Image.blend(im.convert('RGB'),Image.new('RGB',im.size,'white'),min(1,flash))
        self.image.paste(im,(x,y))
        self.draw.rectangle((x,y,x+w-1,y+h-1),outline=RULE)
        return view

    def highlight(self, view, words_box, progress=1):
        """Wipe translucent ink over a phrase specified on the original page."""
        if progress <= 0:
            return
        left, top, right, bottom = words_box
        x0, y0 = view.point((left, top))
        x1, y1 = view.point((left + (right - left) * min(1, progress), bottom))
        x, y, w, h = view.rect
        region = (max(x, math.floor(x0)), max(y, math.floor(y0)),
                  min(x + w, math.ceil(x1)), min(y + h, math.ceil(y1)))
        if region[2] > region[0] and region[3] > region[1]:
            paper = self.image.crop(region)
            ink = Image.new('RGB', paper.size, RED)
            self.image.paste(Image.blend(paper, ink, .32), region)

    def ring(self,xy,r,progress=1):
        x,y=xy
        if progress>0: self.draw.arc((x-r,y-r,x+r,y+r),-110,-110+round(355*min(1,progress)),fill=RED,width=3)

    def caption(self,line):
        self.draw.text((960,990),line,anchor='mm',fill=WHITE,font=font(36,'bold'),stroke_width=2,stroke_fill=BG)
