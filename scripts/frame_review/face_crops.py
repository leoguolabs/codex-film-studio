#!/usr/bin/env python3
"""Compare registered cast masters with actual encoded frames in the same head coordinates."""
import argparse
import json
import math
from pathlib import Path
import tempfile

from PIL import Image, ImageChops, ImageDraw, ImageStat

try:
    from .ffmpeg_gate import run
except ImportError:
    from ffmpeg_gate import run


def registered_master(root, model, expression):
    with Image.open(root/model['file']) as image:
        x,y,w,h = model.get('crop',(0,0,*image.size))
        head = image.convert('RGBA').crop((x,y,x+w,y+h))
    if expression and expression != 'neutral':
        cel = model['expressions'][expression]
        with Image.open(root/cel['file']) as source:
            image = source.convert('RGBA')
            for px,py,pw,ph in cel['windows']:
                head.alpha_composite(image.crop((x+px,y+py,x+px+pw,y+py+ph)),(px,py))
    return head


def paired(head, frame, matrix, size):
    a,b,c,d,e,f = matrix
    sx,sy = math.hypot(a,b),math.hypot(c,d)
    if not all(map(math.isfinite,matrix)) or min(sx,sy)<=0 or abs(sx/sy-1)>2e-4 or abs(a*c+b*d)>2e-4*sx*sy:
        raise ValueError('The supplied face-to-frame registration contains stretch or shear')
    w,h = head.size
    factor=size/max(w,h)
    ow,oh=max(1,round(w*factor)),max(1,round(h*factor))
    head=head.resize((ow,oh),Image.Resampling.LANCZOS)
    # PIL maps destination coordinates to the source image.
    restore=(a*w/ow,c*h/oh,e,b*w/ow,d*h/oh,f)
    observed=frame.transform((ow,oh),Image.Transform.AFFINE,restore,Image.Resampling.BICUBIC)
    within=Image.new('L',frame.size,255).transform((ow,oh),Image.Transform.AFFINE,restore,Image.Resampling.NEAREST)
    valid=ImageChops.multiply(head.getchannel('A').point(lambda a:255 if a>240 else 0),within)
    expected=head.convert('RGB')
    ref=ImageStat.Stat(expected,valid);got=ImageStat.Stat(observed,valid)
    if ref.count[0]<50:raise ValueError('Too little visible artwork for a face comparison')
    n=sum(ref.count);x,y=sum(ref.sum),sum(got.sum);xx,yy=sum(ref.sum2),sum(got.sum2)
    # The squared RGB difference gives the cross product without a numeric-array dependency.
    difference=sum(ImageStat.Stat(ImageChops.difference(expected,observed),valid).sum2)
    cross=(xx+yy-difference)/2-x*y/n
    variance=max(0,xx-x*x/n)*max(0,yy-y*y/n)
    correlation=cross/math.sqrt(variance) if variance else 0.0
    return head,observed,correlation


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('film',type=Path);ap.add_argument('samples',type=Path)
    ap.add_argument('--project',type=Path,default=Path.cwd())
    ap.add_argument('--out',type=Path,required=True);ap.add_argument('--min-correlation',type=float)
    args=ap.parse_args();root=args.project.resolve();plan=json.loads((root/'content/production.json').read_text())
    models={m['id']:m for m in plan['face_models']};samples=json.loads(args.samples.read_text())
    if not samples:raise ValueError('Select actual film frames for comparison')
    frames=sorted(set(s['frame'] for s in samples))
    if not all(type(f) is int and 0<=f<plan['duration_frames'] for f in frames):raise ValueError('Frame outside source timeline')
    columns=3;tile=150;cell=(tile*2+14,tile+38);rows=math.ceil(len(samples)/columns)
    sheet=Image.new('RGB',(columns*cell[0],rows*cell[1]),'#f2e9d8');pen=ImageDraw.Draw(sheet);report=[]
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp);selector='+'.join(f'eq(n\\,{i})' for i in frames)
        run(['-v','error','-i',str(args.film),'-an','-vf','select='+selector,'-fps_mode','vfr',str(folder/'%05d.png')])
        paths={f:folder/f'{i+1:05}.png' for i,f in enumerate(frames)}
        for i,s in enumerate(samples):
            master=registered_master(root,models[s['model']],s.get('expression','neutral'))
            with Image.open(paths[s['frame']]) as src:
                head,actual,score=paired(master,src.convert('RGB'),s['matrix'],tile)
            x=(i%columns)*cell[0];y=(i//columns)*cell[1]
            sheet.paste(head,(x+3+(tile-head.width)//2,y+3+(tile-head.height)//2),head.getchannel('A'))
            sheet.paste(actual,(x+tile+9+(tile-actual.width)//2,y+3+(tile-actual.height)//2))
            pen.text((x+4,y+tile+4),f"{s['model']}  /  {s.get('label',s.get('expression','neutral'))}  /  f{s['frame']}",fill='#342b3a')
            pen.text((x+4,y+tile+18),'master                         encoded',fill='#754f41')
            report.append({k:v for k,v in s.items() if k!='matrix'}|{'correlation':round(score,5)})
    args.out.parent.mkdir(parents=True,exist_ok=True)
    sheet.save(args.out);args.out.with_suffix('.json').write_text(json.dumps(report,indent=2)+'\n')
    minimum=min(s['correlation'] for s in report)
    print(f'{len(report)} registered comparisons; lowest correlation {minimum:.4f}. Inspect the images for anatomy and occlusion.')
    if args.min_correlation is not None and minimum<args.min_correlation:raise SystemExit(1)


if __name__=='__main__':main()
