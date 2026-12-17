"""Render an authored scene at 60 fps. Save stills for look development."""
import argparse
import subprocess
import sys
from pathlib import Path
from PIL import Image
import numpy as np
from nocturne import Lens,FPS,subtitle
import scene

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('output',type=Path)
    ap.add_argument('--width',type=int,default=1920)
    ap.add_argument('--still',type=float)
    ap.add_argument('--start',type=float,default=0)
    ap.add_argument('--end',type=float,default=scene.DURATION)
    args=ap.parse_args()
    if Path(__file__).with_name("lens.dylib").exists():
        from metal_lens import MetalLens
        lens=MetalLens(args.width)
    else:
        lens=Lens(args.width)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    def paint(t,points,prev):
        return subtitle(lens.expose(points,prev),scene.caption(t))
    if args.still is not None:
        t=args.still
        Image.fromarray(paint(t,scene.state(t),scene.state(t-1/FPS))).save(args.output)
        return
    first,last=round(args.start*FPS),round(args.end*FPS)
    if last<=first:raise ValueError("Empty picture interval")
    guard=Path(__file__).with_name("ffmpeg_serial.py")
    arguments=[sys.executable,str(guard),'--','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{lens.w}x{lens.h}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(args.output)]
    prev=scene.state((first-1)/FPS)
    with subprocess.Popen(arguments,stdin=subprocess.PIPE) as pipe:
        for i in range(first,last):
            points=scene.state(i/FPS)
            if points.shape!=prev.shape:raise ValueError("Particle ID count changed")
            pipe.stdin.write(paint(i/FPS,points,prev).tobytes())
            prev=points
            if i%240==0:print(f'{i}/{last}',flush=True)
        pipe.stdin.close()
        if pipe.wait():raise RuntimeError("Picture encoder failed")
if __name__=='__main__':main()
