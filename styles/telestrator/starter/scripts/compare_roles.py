"""Match all decoded frames by editorial role and progress through each interval."""
import argparse,csv,json,hashlib,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw

def rows(folder):
    with (folder/'frames.csv').open() as f:return list(csv.DictReader(f))
def pair(a,b,first,second,groups,out):
    out.mkdir(exist_ok=True,parents=True)
    fields=['role',first,second,'source_time','paired_time','luma_difference','saturation_difference','edge_density_difference','frame_delta_difference']
    result=[]
    for role,(start,end),(other,stop) in groups:
        if end<=start or stop<=other:raise ValueError(role)
        for n in range(start,end):
            peer=other+round((n-start)*(stop-other-1)/max(end-start-1,1))
            r,s=a[n],b[peer]
            result.append([role,n,peer,r['time'],s['time']]+[round(float(r[k])-float(s[k]),6) for k in ['luma','saturation','edge_density','frame_delta']])
    assert sorted(row[1] for row in result)==list(range(len(a))), 'input time line must be covered exactly once'
    result.sort(key=lambda row:row[1])
    with (out/(first+'-to-'+second+'.csv')).open('w') as f:
        writer=csv.writer(f);writer.writerow(fields);writer.writerows(result)
    return result
def match(ref,film,cues,out):
    ar,br=rows(ref),rows(film)
    spec=json.loads(cues.read_text());ab=spec['reference_to_output'];ba=spec.get('output_to_reference') or [[name,b,a] for name,a,b in ab]
    fwd=pair(ar,br,'reference','output',ab,out);rev=pair(br,ar,'output','reference',ba,out)
    stats=[]
    for role,_,_ in ab:
        if any(s['role']==role for s in stats):continue
        tagged=[r for r in fwd if r[0]==role];m=np.array([r[5:] for r in tagged])
        stats.append({'role':role,'reference_frames':len(tagged),'mean_ref_minus_output':dict(zip(['luma','saturation','edge_density','motion_delta'],m.mean(axis=0).round(4).tolist()))})
    for src,tar,rr,stem in ((ref,film,fwd,'from-reference'),(film,ref,rev,'from-output')):
        for start in range(0,len(rr),120):
            subset=rr[start:start+120]
            sheet=Image.new('RGB',(12*122,math.ceil(len(subset)/12)*78),'#19201c');d=ImageDraw.Draw(sheet)
            for i,row in enumerate(subset):
                x=i%12*122;y=i//12*78
                for j,(folder,k) in enumerate(((src,row[1]),(tar,row[2]))):
                    with Image.open(folder/'frames'/f'{k:05}.jpg') as im:sheet.paste(im.resize((61,35),Image.Resampling.LANCZOS),(x+j*61,y+18))
                d.text((x+1,y+53),str(row[1])+' / '+str(row[2]),fill='#d4ddce')
            (out/stem).mkdir(exist_ok=True);sheet.save(out/stem/f'{start:04}.jpg',quality=88)
    report={'reference':json.loads((ref/'report.json').read_text())['sha256'],'output':json.loads((film/'report.json').read_text())['sha256'],'reference_frames':len(fwd),'output_frames':len(rev),'roles':stats,'method':'Every decoded frame paired by its editorial function and inclusive first/last position in that interval. Signed deltas are source minus peer. Source and output are paired separately for full coverage. These feature differences do not measure a percentage of perceptual likeness.'}
    (out/'comparison.json').write_text(json.dumps(report,indent=2));print(len(fwd),len(rev))
if __name__=='__main__':
    import sys
    match(*(Path(v) for v in sys.argv[1:]))

