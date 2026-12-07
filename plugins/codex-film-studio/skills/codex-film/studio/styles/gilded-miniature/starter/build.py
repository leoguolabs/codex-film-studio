"""Draw independent frame batches, then encode after any active FFmpeg has finished."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import sys

def main():
    opts = argparse.ArgumentParser()
    opts.add_argument('--out', default='film.mp4')
    opts.add_argument('--cache', default='frames')
    opts.add_argument('--jobs', type=int, default=2)
    opts.add_argument('--stills', help='Comma-separated frame numbers')
    args = opts.parse_args()
    movie = json.loads(Path('film.json').read_text())
    n = round(movie['duration'] * 30)
    starts = [int(v) for v in args.stills.split(',')] if args.stills else range(0, n, 12)
    def draw(a):
        end = a + 1 if args.stills else min(n, a + 12)
        subprocess.run(['node', 'render.js', args.cache, str(a), str(end)], check=True)
    with ThreadPoolExecutor(max_workers=args.jobs) as executor:
        list(executor.map(draw, starts))
    if not args.stills:
        subprocess.run([sys.executable,'ffmpeg_serial.py','--','-hide_banner','-loglevel','error','-y','-framerate','30','-i',str(Path(args.cache)/'%05d.jpg'),'-i','audio/mix.wav','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-t',str(n/30),'-movflags','+faststart',args.out],check=True)
if __name__=='__main__':
    main()
