"""Decode every presentation frame and preserve a searchable image index."""
from pathlib import Path
import sys, csv, json, hashlib
import av
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import maximum_filter, gaussian_filter
def scan(source,out):
    out.mkdir(parents=True,exist_ok=True)
    frames=out/'atlases'
    frames.mkdir(exist_ok=True)
    overview=[]
    rows=[]
    prev=None
    with av.open(str(source)) as container:
        stream=container.streams.video[0]
        expected=stream.frames
        stream.thread_type='AUTO'
        for i,f in enumerate(container.decode(stream)):
            # Area-average the native image. Exclude the reserved subtitle strip from statistics.
            small=f.reformat(width=320,height=180,format='rgb24',interpolation='AREA').to_ndarray()
            rgb=small[:153].astype('float32')
            y=rgb@np.array([.2126,.7152,.0722],dtype='float32')
            lit=y>48
            peak=(maximum_filter(y,3)==y)&(y>66)
            detail=np.abs(y-gaussian_filter(y,1.6))
            warm=np.mean(rgb[:,:,0][lit]-rgb[:,:,2][lit]) if lit.any() else 0
            delta=0 if prev is None else np.abs(y-prev).mean()
            row=[i,float(f.time),float(y.mean()),np.mean(y<24),np.mean(y>96),np.mean(peak),float(detail.mean()),float(warm),float(delta)]
            rows.append(row);prev=y
            if i%64==0:
                sheet=Image.new('RGB',(160*8,104*8),'#1d2423');draw=ImageDraw.Draw(sheet)
            x=(i%8)*160;y0=(i%64//8)*104
            im=Image.fromarray(small)
            sheet.paste(im.resize((160,90),Image.Resampling.LANCZOS),(x,y0))
            draw.text((x+2,y0+90),str(i),fill='#c4bca4')
            if i%64==63:sheet.save(frames/f'{i//64:03}.jpg',quality=90)
            if i%150==45:overview.append((i,im))
    if len(rows)%64:sheet.save(frames/f'{i//64:03}.jpg',quality=90)
    if expected and len(rows)!=expected: raise ValueError((len(rows),expected))
    header='frame,seconds,mean_y,dark_fraction,bright_fraction,point_peaks,detail,warm_gap,frame_delta'.split(',')
    with (out/'frames.csv').open('w') as fp:
        writer=csv.writer(fp);writer.writerow(header);writer.writerows(rows)
    summary=Image.new('RGB',(320*4,198*((len(overview)+3)//4)),'#181c1c');draw=ImageDraw.Draw(summary)
    for j,(idx,im) in enumerate(overview):
        x=j%4*320;y=j//4*198;summary.paste(im,(x,y));draw.text((x+4,y+181),f'{idx}  /  {rows[idx][1]:.2f}s',fill='white')
    summary.save(out/'overview.jpg',quality=92)
    quant=np.percentile(np.array(rows)[:,2:],[5,50,95],axis=0)
    result=dict(file=source.name,sha256=hashlib.sha256(source.read_bytes()).hexdigest(),frames=len(rows),p05_median_p95={k:a.tolist() for k,a in zip(header[2:],quant.T)})
    (out/'stats.json').write_text(json.dumps(result,indent=2))
    print(result)
if __name__=='__main__':scan(Path(sys.argv[1]),Path(sys.argv[2]))
