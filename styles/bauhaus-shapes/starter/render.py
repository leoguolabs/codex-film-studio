"""Render an authored film.py and mix.wav from this directory."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import cv2
from plate import frame, W, FPS
import film

root=Path(__file__).resolve().parent
p=argparse.ArgumentParser()
p.add_argument('output',type=Path)
p.add_argument('--width',type=int,default=W)
p.add_argument('--still',type=float)
args=p.parse_args()
cues=json.loads((root/'cues.json').read_text())
if args.still is not None:
    if not cv2.imwrite(str(args.output),frame(film.draw,args.still,cues,args.width)):
        raise OSError(args.output)
else:
    n=round(film.SECONDS*FPS); args.output.parent.mkdir(parents=True,exist_ok=True)
    tmp=args.output.with_name(args.output.stem+'.partial.mp4')
    cmd=[sys.executable,str(root/'ffmpeg_serial.py'),'--','-hide_banner','-loglevel','error','-y',
         '-f','rawvideo','-pix_fmt','bgr24','-s',f'{args.width}x{args.width*9//16}','-r',str(FPS),'-i','pipe:0',
         '-i',str(root/'audio/mix.wav'),'-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','17',
         '-vf','scale=out_color_matrix=bt601:out_range=pc,format=yuvj420p','-colorspace','bt470bg','-color_range','pc',
         '-c:a','aac','-b:a','256k','-metadata:s:a:0','language=eng','-t',str(n/FPS),'-movflags','+faststart',str(tmp)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for i in range(n):
            proc.stdin.write(frame(film.draw,i/FPS,cues,args.width).data)
        proc.stdin.close()
        if proc.wait():raise RuntimeError('Encoder failed')
    tmp.replace(args.output)
