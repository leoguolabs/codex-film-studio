"""Build from editable sources. A separate Node process bounds each frame batch."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
p=argparse.ArgumentParser()
p.add_argument('--audio-only',action='store_true')
p.add_argument('--picture-only',action='store_true')
p.add_argument('--out',default='film.mp4')
p.add_argument('--workers',type=int,default=2)
opt=p.parse_args()
f=json.loads(Path('film.json').read_text())
frames=round(f['duration']*24)
assert frames and f['shots'] and f['shots'][0]['at']==0
if not opt.picture_only:
    import sound
    sound.build(f)
if opt.audio_only:sys.exit()
with tempfile.TemporaryDirectory(prefix='pictogram-frames-',dir=ROOT) as temp:
    def batch(start):
        subprocess.run(['node','render.mjs',str(start),str(min(frames,start+32)),temp],check=True)
    with ThreadPoolExecutor(max_workers=opt.workers) as pool:
        list(pool.map(batch,range(0,frames,32)))
    output=Path(opt.out)
    temp_out=output.with_name(output.stem+'.partial.mp4')
    fade_seconds=float(f['score'].get('headFade',0))
    fade=['-af',f'afade=t=in:st=0:d={fade_seconds}'] if fade_seconds>0 else []
    subprocess.run([sys.executable,'ffmpeg_serial.py','--','-hide_banner','-loglevel','error','-y',
                    '-framerate','24','-i',temp+'/%05d.jpg','-i','audio/mix.wav',
                    '-vf','scale=out_color_matrix=bt709,format=yuv420p,noise=alls=2:allf=t+u',
                    '-c:v','libx264','-threads','4','-crf','17','-preset','veryfast',
                    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
                    *fade,'-c:a','aac','-b:a','256k','-metadata:s:a:0','language=eng','-movflags','+faststart','-shortest',str(temp_out)],check=True)
    os.replace(temp_out,output)

