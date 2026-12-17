"""Build cached drawings first. Start one serialized FFmpeg encode after rendering."""
import argparse, json, math, subprocess, sys
from pathlib import Path
import cv2
from emulsion import Plate, smooth
from scene import draw

ROOT=Path(__file__).resolve().parent

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--still',type=float)
    ap.add_argument('--out',type=Path)
    ap.add_argument('--first',action='store_true')
    args=ap.parse_args()
    cfg=json.loads((ROOT/'film.json').read_text())
    clock=15
    caps=json.loads((ROOT/'captions.json').read_text()) if (ROOT/'captions.json').exists() else []
    def picture(n):
        t=n/clock
        p=Plate(n);draw(p,t,cfg)
        for cue in caps:
            if cue['start']<=t<cue['end']:
                p.text(cue['text'],90,963,39,(238,224,198),reveal=1-(1-min(1,(t-cue['start'])/.29))**3)
        return cv2.cvtColor(p.finish(),cv2.COLOR_RGB2BGR)
    out=ROOT/'media';out.mkdir(exist_ok=True)
    if args.still is not None:
        path=args.out or out/'study.jpg';path.parent.mkdir(parents=True,exist_ok=True)
        if not cv2.imwrite(str(path),picture(round(args.still*clock))):raise OSError(path)
        return
    if not (ROOT/'audio/mix.wav').is_file():raise SystemExit('Build audio/mix.wav first.')
    # The archive needs no still cache to rebuild.
    cache=out/'drawings';cache.mkdir(exist_ok=True)
    count=round(cfg['duration']*clock)
    if count<=0 or abs(count/clock-cfg['duration'])>1e-6:raise ValueError('Set a positive duration on the drawing clock.')
    for n in range(count):
        if not cv2.imwrite(str(cache/f'{n:05d}.jpg'),picture(n),[cv2.IMWRITE_JPEG_QUALITY,96]):raise OSError(cache)
    name=args.out or out/('first-encode.mp4' if args.first else 'film.mp4')
    if args.first and name.exists():raise FileExistsError(name)
    name.parent.mkdir(parents=True,exist_ok=True)
    pending=name.with_name('.'+name.stem+'.rendering.mp4')
    subprocess.run([sys.executable,str(ROOT/'ffmpeg_serial.py'),'-hide_banner','-loglevel','warning','-y','-framerate','15','-i',str(cache/'%05d.jpg'),'-i',str(ROOT/'audio/mix.wav'),'-vf','fps=30,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,noise=alls=7:allf=t+u','-frames:v',str(2*count),'-c:v','libx264','-threads','4','-preset','fast','-crf','19','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',str(pending)],check=True)
    pending.replace(name)
if __name__=='__main__':main()
