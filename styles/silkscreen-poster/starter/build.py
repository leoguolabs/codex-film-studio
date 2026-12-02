"""Render full-resolution print frames, then acquire the shared FFmpeg lock."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import sys

def main():
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('--out',default='film.mp4')
    a.add_argument('--cache',default='frames')
    a.add_argument('--jobs',type=int,default=3)
    a.add_argument('--stills',help='Comma-separated frame numbers')
    args=a.parse_args()
    film=json.loads(Path('content/film.json').read_text())
    count=round(film['duration']*24)
    if film.get('fps',24)!=24 or not film['stops'] or film['stops'][0]['at']!=0:
        raise ValueError('Supply 24 fps stops beginning at zero.')
    if args.stills:
        ranges=[(int(s),int(s)+1) for s in args.stills.split(',')]
    else:
        ranges=[(n,min(n+72,count)) for n in range(0,count,72)]
    def draw(pair):
        subprocess.run(['node','render.mjs',args.cache,*map(str,pair)],check=True)
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        list(pool.map(draw,ranges))
    if not args.stills:
        subprocess.run([sys.executable,'scripts/ffmpeg_serial.py','--','-hide_banner','-loglevel','error','-y',
          '-framerate','24','-i',str(Path(args.cache)/'%05d.jpg'),'-i','audio/mix.wav',
          '-vf','scale=out_color_matrix=bt709','-c:v','libx264','-preset','fast','-threads','4','-crf','16',
          '-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
          '-c:a','aac','-b:a','224k','-t',str(count/24),'-movflags','+faststart',args.out],check=True)

if __name__=='__main__':
    main()
