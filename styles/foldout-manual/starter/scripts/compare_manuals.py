"""Compare native frame ordinals within explicitly assigned narrative functions."""
import csv,json,hashlib,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
def frame_metrics(folder):
    base=list(csv.DictReader(open(folder/'frames.csv')))
    metrics=[]
    for row in base:
        i=int(row['frame'])
        rgb=np.array(Image.open(folder/'frames'/f'{i:05}.jpg').resize((240,135)),dtype=np.int16)
        r,g,b=rgb.transpose(2,0,1)
        yellow=(r>178)&(g>139)&(r-g<90)&(g-b>39)
        red=(r>100)&(r-g>45)&(r-b>42);blue=(b>77)&(b-r>30)&(b-g>13)
        bg=np.median(np.vstack([rgb[:4].reshape(-1,3),rgb[-4:].reshape(-1,3)]),axis=0)
        ink=rgb.mean(axis=2)<130
        metrics.append(dict(paper_r=bg[0],paper_g=bg[1],paper_b=bg[2],ink_area=ink.mean(),active_yellow=yellow.mean(),red=red.mean(),blue=blue.mean(),
             edge=float(row['edge_density']),motion=float(row['frame_delta'])))
    return metrics
def write_csv(p,data):
    with p.open('w') as f:
        w=csv.DictWriter(f,fieldnames=data[0]);w.writeheader();w.writerows(data)
def interpolate(i,lo,hi,ol,oh):
    return ol+round((i-lo)*(oh-ol-1)/max(1,hi-lo-1))
def pair(i,j,role,a,b):
    return dict(source_frame=i,paired_frame=j,role=role,**{'delta_'+k:round(float(b[k]-a[k]),6) for k in a})
def load_image(folder,i):
    with Image.open(folder/'frames'/f'{i:05}.jpg') as im:return im.resize((128,72),Image.Resampling.LANCZOS)
def main():
    specfile=Path(sys.argv[1]).resolve(); spec=json.loads(specfile.read_text()); root=specfile.parent
    src=root/spec.get('reference','reference');film=root/spec['scan'];out=root/spec['out'];out.mkdir(parents=True,exist_ok=True)
    (out/'sheets').mkdir(exist_ok=True);ra=frame_metrics(src);rb=frame_metrics(film)
    for folder,metrics in [(src,ra),(film,rb)]:write_csv(folder/'ink-paper-motion.csv',[dict(frame=i,**row) for i,row in enumerate(metrics)])
    fwd=[];back=[];stats=[]
    if 'segments' in spec:
        segments=spec['segments']
    else:
        shots=spec['boundaries']
        assert shots[0][1:]==[0,0] and shots[-1][1:]==[len(ra),len(rb)]
        segments=[[name,al,ah,bl,bh] for (name,al,bl),(_,ah,bh) in zip(shots,shots[1:])]
    for name,al,ah,bl,bh in segments:
        assert ah>al and bh>bl
        for i in range(bl,bh):
            j=interpolate(i,bl,bh,al,ah);fwd.append(pair(i,j,name,rb[i],ra[j]))
        for j in range(al,ah):
            i=interpolate(j,al,ah,bl,bh);back.append(pair(j,i,name,ra[j],rb[i]))
        row={'role':name,'source_start':al,'source_end_exclusive':ah,'film_start':bl,'film_end_exclusive':bh}
        for k in ra[0]:
            row['reference_'+k]=round(float(np.mean([x[k] for x in ra[al:ah]])),6)
            row['film_'+k]=round(float(np.mean([x[k] for x in rb[bl:bh]])),6)
        stats.append(row)
    fwd.sort(key=lambda row:row['source_frame']);back.sort(key=lambda row:row['source_frame'])
    assert [r['source_frame'] for r in fwd]==list(range(len(rb)))
    assert [r['source_frame'] for r in back]==list(range(len(ra)))
    write_csv(out/'film-to-reference.csv',fwd);write_csv(out/'reference-to-film.csv',back);write_csv(out/'by-function.csv',stats)
    for offset in range(0,len(rb),90):
        rows=fwd[offset:offset+90];sheet=Image.new('RGB',(1280,9*162),'#faf8f2');dr=ImageDraw.Draw(sheet)
        for k,r in enumerate(rows):
            i,j=r['source_frame'],r['paired_frame'];x=k%10*128;y=k//10*162
            sheet.paste(load_image(src,j),(x,y));sheet.paste(load_image(film,i),(x,y+72))
            dr.text((x+3,y+145),f'R{j:04}  F{i:04}',fill='#292826')
        sheet.save(out/'sheets'/f'{offset:05}.jpg',quality=88)
    evidence={k:json.loads((f/'report.json').read_text()) for k,f in [('reference',src),('film',film)]}
    (out/'coverage.json').write_text(json.dumps({k:{f:entry[f] for f in ['source','sha256','fps','width','height','declared_frames','decoded_frames']} for k,entry in evidence.items()},indent=2))
    (out/'mapping.json').write_text(json.dumps(spec,indent=2))
    print(len(ra),len(rb),out)
if __name__=='__main__':main()
