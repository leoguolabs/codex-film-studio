"""Print a time-addressable double-exposure film and mux its retained sound."""
import argparse, json, math, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'lib'))
from develop import Stage

def text_plate(size,cue,font_path):
    im=Image.new('RGBA',size); d=ImageDraw.Draw(im); w,h=size
    if not cue:return im
    x,y=cue.get('pos',[.06,.905]);x*=w;y*=h
    for row in cue['rows']:
        font=ImageFont.truetype(str(font_path),max(9,round(row.get('size',.025)*h)))
        color=tuple(row.get('rgb',[240,235,222]))
        text=row['text']; spacing=row.get('spacing',0)*w
        length=font.getlength(text)+max(0,len(text)-1)*spacing
        left=x-length if cue.get('align')=='right' else x
        baseline=y+font.getmetrics()[0]
        for c in text:
            d.text((left+1,baseline+1),c,font=font,fill=(10,10,13,155),stroke_width=max(1,round(w/1800)),stroke_fill=(10,11,12,85),anchor='ls')
            d.text((left,baseline),c,font=font,fill=(*color,255),anchor='ls')
            left+=font.getlength(c)+spacing
        y+=row.get('leading',.038)*h
    return im

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--width',type=int,default=1920);ap.add_argument('--still',type=float)
    ap.add_argument('--out',type=Path,required=True);ap.add_argument('--start',type=float,default=0);ap.add_argument('--end',type=float)
    args=ap.parse_args()
    film=json.loads((root/'film.json').read_text());fps=film['fps']
    if not film['shots']:raise SystemExit('Author film.json and supply the photographic inputs first.')
    size=(args.width,round(args.width*9/16/2)*2);stage=Stage(root,size)
    captions=[]
    cues=root/'content/cues.json'
    if cues.exists():
        for i,c in enumerate(json.loads(cues.read_text())):
            cap={'from':c['start'],'to':c['end'],'rows':[{'text':t} for t in c['caption']]}
            cap.update(film.get('captionStyle',{}).get(c['id'],{})); captions.append(cap)
    captions+=film.get('titles',[])
    cap_images={id(c):text_plate(size,c,root/'fonts/InstrumentSerif.ttf') for c in captions}
    empty=text_plate(size,None,None)
    def render(t):
        c=next((c for c in captions if c['from']<=t<c['to']),None)
        alpha=min(1,max(0,(t-c['from'])/c.get('fade',.18)),max(0,(c['to']-t)/.16)) if c else 0
        return stage.expose(film['shots'],t,cap_images[id(c)] if c else empty,alpha)
    args.out.parent.mkdir(exist_ok=True,parents=True)
    if args.still is not None:
        Image.frombytes('RGB',size,render(args.still)).save(args.out);return
    start=round(args.start*fps);stop=round((args.end or film['duration'])*fps)
    cmd=[sys.executable,str(root/'scripts/ffmpeg_serial.py'),'--','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{size[0]}x{size[1]}','-r',str(fps),'-i','pipe:0','-ss',str(start/fps),'-i',str(root/film['mix']),'-map','0:v','-map','1:a','-t',str((stop-start)/fps),'-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',str(args.out)]
    proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    try:
        for i in range(start,stop):
            proc.stdin.write(render(i/fps))
            if i%240==0:print('Printed frame',i,flush=True)
    finally:
        proc.stdin.close()
        code=proc.wait()
    if code:raise SystemExit(code)
if __name__=='__main__':main()
