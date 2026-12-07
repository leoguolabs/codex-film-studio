"""Shared source inlined in each Agensi renderer. Python 3.9+, Pillow 10+, FFmpeg."""
import argparse
from bisect import bisect_right
from functools import lru_cache
import json
import math
import os
from pathlib import Path
import random
import shutil
import subprocess
import tempfile

from PIL import Image, ImageChops, ImageColor, ImageDraw, ImageFont


def clamp(value, lo=0.0, hi=1.0):
    return max(lo, min(hi, value))


def ease(value):
    value = clamp(value)
    return value * value * (3 - 2 * value)


def mix(a, b, t):
    return a + (b - a) * t


def tint(a, b, t):
    aa = ImageColor.getrgb(a) if isinstance(a, str) else a
    bb = ImageColor.getrgb(b) if isinstance(b, str) else b
    return tuple(round(mix(x, y, t)) for x, y in zip(aa, bb))


def move(points, dx=0, dy=0):
    return [(x + dx, y + dy) for x, y in points]


def partial(points, portion):
    if not points or portion <= 0:
        return points[:1]
    if portion >= 1:
        return points
    lengths = [math.hypot(b[0]-a[0], b[1]-a[1]) for a, b in zip(points, points[1:])]
    left = sum(lengths) * portion
    result = [points[0]]
    for a, b, length in zip(points, points[1:], lengths):
        if length > left:
            result.append((mix(a[0], b[0], left/length), mix(a[1], b[1], left/length)))
            break
        result.append(b)
        left -= length
    return result


class Canvas:
    """Drawing coordinates are always 960 by 540, independent of export size."""
    def __init__(self, image):
        self.image = image
        self.draw = ImageDraw.Draw(image)
        self.k = image.width / 960

    def coords(self, points):
        return [(round(x*self.k), round(y*self.k)) for x, y in points]

    def line(self, points, ink, width=2):
        if len(points) > 1:
            self.draw.line(self.coords(points), fill=ink, width=max(1, round(width*self.k)), joint="curve")

    def poly(self, points, ink):
        if len(points) >= 3:
            self.draw.polygon(self.coords(points), fill=ink)

    def box(self, bounds, ink):
        x, y, xx, yy = bounds
        self.draw.rectangle(self.coords([(x, y), (xx, yy)]), fill=ink)

    def oval(self, bounds, ink):
        x, y, xx, yy = bounds
        self.draw.ellipse(self.coords([(x, y), (xx, yy)]), fill=ink)

    def dot(self, x, y, r, ink):
        self.oval((x-r, y-r, x+r, y+r), ink)

    def skin(self, shape, fill, edge=None, width=2, dx=0, dy=0):
        points = move(shape.points, dx, dy)
        if shape.closed:
            if fill is not None:
                self.poly(points, fill)
            if edge is not None:
                self.line(points + points[:1], edge, width)
        else:
            self.line(points, edge or fill, max(width, shape.weight))

    def pattern(self, shape, ink, kind, spacing=9):
        if not shape.closed:
            return
        mask = Image.new("1", self.image.size)
        ImageDraw.Draw(mask).polygon(self.coords(shape.points), fill=1)
        tile = pattern_mask(self.image.size, kind, spacing)
        self.image.paste(ink, mask=ImageChops.logical_and(mask, tile))


@lru_cache(maxsize=20)
def pattern_mask(size, kind, spacing):
    mask = Image.new("1", size)
    d = ImageDraw.Draw(mask)
    k = size[0]/960
    step = max(2, round(spacing*k))
    if kind == "hatch":
        for x in range(-size[1], size[0], step):
            d.line((x, 0, x+size[1], size[1]), fill=1, width=max(1,round(k)))
    else:
        r = max(1, round(step*0.19))
        for y in range(0, size[1], step):
            for x in range((y//step % 2)*(step//2), size[0], step):
                d.ellipse((x-r,y-r,x+r,y+r),fill=1)
    return mask


def grid(c, step, ink, dots=False):
    for x in range(32, 932, step):
        if dots:
            for y in range(83, 455, step):
                c.dot(x, y, 1, ink)
        else:
            c.line([(x,83),(x,455)], ink, 1)
    if not dots:
        for y in range(83, 455, step):
            c.line([(32,y),(928,y)], ink, 1)


class Shape:
    def __init__(self, source):
        self.ink = source.get("ink", 0)
        self.weight = source.get("weight", 4)
        kind = source["kind"]
        self.closed = kind != "line"
        if kind in ("ellipse", "rect"):
            x, y, xx, yy = source["box"]
            if xx <= x or yy <= y:
                raise ValueError("shape box needs increasing coordinates")
            if kind == "rect":
                points = [(x,y),(xx,y),(xx,yy),(x,yy)]
            else:
                points = [(mix(x,xx,(1+math.cos(i*math.tau/72))/2),
                           mix(y,yy,(1+math.sin(i*math.tau/72))/2)) for i in range(72)]
        elif kind in ("polygon", "line"):
            points = source["points"]
        else:
            raise ValueError("unknown shape kind: " + str(kind))
        if len(points) < (3 if self.closed else 2) or self.ink not in range(4) or not 0 < self.weight <= 64:
            raise ValueError("invalid points, ink or line weight")
        if not all(len(p)==2 and all(math.isfinite(v) for v in p) for p in points):
            raise ValueError("shape points must be finite pairs")
        self.base = points
        self.pivot = source.get("pivot", [sum(p[i] for p in points)/len(points) for i in range(2)])
        self.keys = source.get("keys", [[0,0,0,1,0]])
        if not self.keys or any(len(key)!=5 or not all(math.isfinite(v) for v in key)
                                or not 0<=key[0]<=1 or key[3]<=0 for key in self.keys):
            raise ValueError("key format: [fraction, dx, dy, positive scale, degrees]")
        self.times = [key[0] for key in self.keys]
        if self.times != sorted(set(self.times)):
            raise ValueError("key times must increase")
        self.start, self.end = source.get("visible", [0,1])
        if not 0 <= self.start < self.end <= 1:
            raise ValueError("visible must be an increasing range in 0..1")
        self.travel = source.get("travel")
        if self.travel is not None and (self.closed or len(self.travel) != 2 or
                not 0 <= self.travel[0] < self.travel[1] <= 1):
            raise ValueError("travel needs an open line and an increasing range in 0..1")
        self.detail = source.get("detail", False)
        self.points = []

    def pose(self, t):
        idx = bisect_right(self.times, t)
        a = self.keys[max(0,idx-1)]
        b = self.keys[min(idx,len(self.keys)-1)]
        u = ease((t-a[0])/(b[0]-a[0])) if b[0]>a[0] else 0
        dx,dy,s,angle = (mix(a[i],b[i],u) for i in range(1,5))
        co,si = math.cos(math.radians(angle))*s,math.sin(math.radians(angle))*s
        px,py = self.pivot
        self.points = [(80+px+dx+(x-px)*co-(y-py)*si, 102+py+dy+(x-px)*si+(y-py)*co)
                       for x,y in self.base]
        return self


@lru_cache(maxsize=256)
def font(size, face, override, cjk):
    files = [override] if override else []
    if cjk:
        files += ["/System/Library/Fonts/STHeiti Light.ttc",
                  "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
                  "C:/Windows/Fonts/msyh.ttc"]
    names = {"sans":("Arial Bold.ttf","DejaVuSans-Bold.ttf","arialbd.ttf"),
             "serif":("Georgia.ttf","DejaVuSerif.ttf","georgia.ttf"),
             "mono":("Courier New Bold.ttf","DejaVuSansMono-Bold.ttf","consolab.ttf")}
    mac,linux,windows = names[face]
    files += ["/System/Library/Fonts/Supplemental/"+mac, linux, "C:/Windows/Fonts/"+windows]
    for file in files:
        try:
            return ImageFont.truetype(file,size)
        except OSError:
            if override and file == override:
                raise ValueError("cannot read the supplied font")
    raise ValueError("install a system font or supply --font")


def label(c, text, y, size, face, ink, override, max_width=864):
    if not text:
        return
    nonlatin = any(ord(ch)>0x2e7f for ch in text)
    for pt in range(size, 13, -1):
        chosen = font(max(1,round(pt*c.k)),face,override,nonlatin)
        if chosen.getlength(text) <= max_width*c.k:
            c.draw.text(c.coords([(48,y)])[0],text,font=chosen,fill=ink,anchor="lm",stroke_width=0)
            return
    raise ValueError("shorten title/caption to fit a single line")


def render(spec, output, audio, font_path, encoder):
    width = spec.get("width",1280)
    fps = spec.get("fps",24)
    if width not in (640, 960, 1280, 1920) or not isinstance(fps,int) or not 12 <= fps <= 60:
        raise ValueError("width must be 640, 960, 1280 or 1920; FPS must be 12..60")
    height = width*9//16
    scenes = []
    for shot in spec["scenes"]:
        duration = shot["seconds"]
        if not math.isfinite(duration) or not 0 < duration <= 600:
            raise ValueError("each shot needs 0 < seconds <= 600")
        shapes = [Shape(item) for item in shot["shapes"]]
        if not shapes:
            raise ValueError("each shot needs artwork in shapes")
        scenes.append((shot,shapes,max(1,round(duration*fps))))
    if not scenes:
        raise ValueError("add at least one scene")
    bg, fg, accent, face, inks = DESIGN
    paper = Canvas(Image.new("RGB",(width,height),bg))
    ground(paper)
    if not output.parent.is_dir() or output.suffix.lower() != ".mp4":
        raise ValueError("choose an MP4 inside an existing project directory")
    if output.exists():
        raise ValueError("output already exists; choose a new filename")
    cmd = [encoder,"-hide_banner","-loglevel","error","-nostdin","-y",
           "-f","rawvideo","-pix_fmt","rgb24","-s",f"{width}x{height}","-r",str(fps),"-i","pipe:0"]
    if audio:
        cmd += ["-i",str(audio),"-map","0:v:0","-map","1:a:0","-af","apad","-c:a","aac","-b:a","160k"]
    cmd += ["-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p",
            "-threads","2","-t",str(sum(n for _,_,n in scenes)/fps),"-movflags","+faststart"]
    # Stage on the destination filesystem, then publish only a complete encode.
    with tempfile.TemporaryDirectory(dir=output.parent) as scratch:
        staged = Path(scratch)/"film.mp4"
        process = subprocess.Popen(cmd+[str(staged)],stdin=subprocess.PIPE)
        try:
            for shot, shapes, count in scenes:
                text_layer = Image.new("RGBA",paper.image.size)
                titles = Canvas(text_layer)
                label(titles,shot.get("title",spec.get("title","")),48,39,face,fg,font_path)
                label(titles,shot.get("caption",""),493,27,"sans",fg,font_path)
                for frame in range(count):
                    t = frame/max(1,count-1)
                    active = [shape.pose(t) for shape in shapes if shape.start <= t <= shape.end]
                    canvas = Canvas(paper.image.copy())
                    paint(canvas,active,t)
                    # Keep drawings away from text even when they leave the stage.
                    for top,bottom in [(0,78),(457,540)]:
                        region = (0,round(top*canvas.k),width,round(bottom*canvas.k))
                        canvas.image.paste(paper.image.crop(region),region)
                    canvas.image.paste(text_layer,mask=text_layer.getchannel("A"))
                    process.stdin.write(canvas.image.tobytes())
            process.stdin.close()
            if process.wait() != 0:
                raise RuntimeError("FFmpeg could not finish the MP4")
            try:
                os.link(staged,output)
            except FileExistsError:
                raise
            except OSError:
                # FAT/exFAT cannot create hard links. Reserve the name exclusively.
                with output.open("xb"):
                    pass
                try:
                    os.replace(staged,output)
                except OSError:
                    output.unlink()
                    raise
        finally:
            if process.poll() is None:
                process.kill()
                process.wait()


def main():
    parser = argparse.ArgumentParser(description="Render a Film Studio scene document to H.264 MP4")
    parser.add_argument("project",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--audio",type=Path,help="optional recording or prepared mix")
    parser.add_argument("--font",help="path to a font covering the film's script")
    parser.add_argument("--ffmpeg",default="ffmpeg",help="FFmpeg executable name or path")
    args = parser.parse_args()
    encoder = shutil.which(args.ffmpeg)
    if not encoder:
        parser.error("FFmpeg is required; use --ffmpeg to select its executable")
    try:
        spec = json.loads(args.project.read_text(encoding="utf-8"))
        render(spec,args.output,args.audio,args.font,encoder)
    except (OSError,ValueError,KeyError,TypeError,RuntimeError,IndexError) as exc:
        parser.exit(1,f"Render failed: {exc}\n")


def outline(shape):
    return shape.points + (shape.points[:1] if shape.closed else [])


def cross(c,x,y,r,ink):
    c.line([(x-r,y),(x+r,y)],ink,1)
    c.line([(x,y-r),(x,y+r)],ink,1)


def frame_line(c,box,ink,width=1):
    x,y,xx,yy = box
    c.line([(x,y),(xx,y),(xx,yy),(x,yy),(x,y)],ink,width)


def registration(c,ink):
    for x in (38,922):
        for y in (96,442):
            cross(c,x,y,8,ink)
