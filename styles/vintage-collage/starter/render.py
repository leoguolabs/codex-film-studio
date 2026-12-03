import argparse,json,subprocess,sys,os,tempfile
from pathlib import Path
import skia
from PIL import Image
import film
from stage import Desk,captions
from sound import make_voice,soundtrack

root=Path(__file__).resolve().parent
os.chdir(root)
ap=argparse.ArgumentParser()
ap.add_argument('mode',choices=['audio','still','movie']);ap.add_argument('--time',type=float,default=4)
ap.add_argument('--width',type=int,default=1280);ap.add_argument('--out',type=Path)
ap.add_argument('--models',type=Path,default=Path.home()/'.cache/lightbox-voice')
args=ap.parse_args()
cfg=film.DATA
if not cfg['lines']:raise SystemExit('Author the film and its timed lines in film.py first.')
if args.mode=='audio':
    cues = make_voice(cfg, args.models)
    if (root / 'audio/score-edit.json').exists():
        sys.path.insert(0, str(root / 'scripts'))
        from recorded_mix import render
        render(root, rebuild_voice=True)
    else:
        soundtrack(cfg, cues)
    sys.exit()
cues=json.loads((root/'audio/cues.json').read_text()) if (root/'audio/cues.json').exists() else []
w=args.width;h=w*9//16
surface=skia.Surface(w,h);c=surface.getCanvas();c.scale(w/1280,h/720)
def frame(t):
    desk=Desk(c); c.save(); desk.base(); film.draw(desk,t); c.restore(); captions(desk,t,cues)
    return surface.makeImageSnapshot().toarray(colorType=skia.ColorType.kRGBA_8888_ColorType)
if args.mode=='still':
    out=args.out or Path('proof.png');out.parent.mkdir(parents=True,exist_ok=True)
    Image.fromarray(frame(args.time)).convert('RGB').save(out);sys.exit()
if not cues or not (root/'audio/mix.wav').is_file():raise SystemExit('Generate audio first.')
out=args.out or Path('media/film.mp4');out.parent.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
    dest=Path(tmp)/'film.mp4'
    cmd=[sys.executable,'scripts/ffmpeg_serial.py','--','-nostdin','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',f'{w}x{h}','-r','24','-i','pipe:0','-i','audio/mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-c:a','aac','-b:a','256k','-metadata:s:a:0','language=eng','-movflags','+faststart',str(dest)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for f in range(round(cfg['duration']*24)):
            proc.stdin.write(frame(f/24))
        proc.stdin.close()
        if proc.wait():raise SystemExit('Video encoding failed.')
    os.replace(dest,out)
print(out)
