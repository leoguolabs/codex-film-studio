"""Pair exact frame indices within predeclared shot-function intervals. Includes both directions."""
import csv,json
from pathlib import Path
import numpy as np

def pair(rdir,odir,roles,out):
    out.mkdir(parents=True,exist_ok=True)
    spec=json.loads(roles.read_text())
    A=np.genfromtxt(rdir/'frames.csv',delimiter=',',names=True)
    B=np.genfromtxt(odir/'frames.csv',delimiter=',',names=True)
    names=list(A.dtype.names[2:])
    def run(source,target,source_key,target_key,name):
        records=[]
        for start,end,role in spec[source_key]:
            ids=np.where((source['seconds']>=start-1e-7)&(source['seconds']<end-1e-7))[0]
            choices=[np.where((target['seconds']>=a-1e-7)&(target['seconds']<b-1e-7))[0] for a,b,k in spec[target_key] if k==role]
            if not choices or any(len(seg)==0 for seg in choices):
                raise ValueError(f"Missing comparison frames for {role}")
            for ii,i in enumerate(ids):
                phase=ii/max(1,len(ids)-1)
                candidates=[]
                for seg in choices:
                    pos=round(phase*(len(seg)-1))
                    span=max(2,round(.12*len(seg)))
                    candidates.extend(seg[max(0,pos-span):min(len(seg),pos+span+1)])
                # A local frame can shift within its corresponding action; dark pauses cannot match the title scene.
                cand=np.array(candidates)
                diffs=np.column_stack([target[k][cand]-source[k][i] for k in names])
                scale=np.array([9,.17,.043,.009,2.8,9,2.2])
                dist=np.sqrt(np.mean((diffs/scale)**2,axis=1))
                best=dist.argmin()
                records.append([int(i),int(cand[best]),role,round(float(dist[best]),5),*np.round(diffs[best],5)])
        records.sort()
        if [r[0] for r in records]!=list(range(len(source))):raise ValueError("Every frame must have exactly one role")
        with (out/(name+'.csv')).open('w') as fp:
            w=csv.writer(fp);w.writerow(['frame','paired_frame','role','distance',*['target_minus_source_'+k for k in names]]);w.writerows(records)
        return records
    forward=run(B,A,'film','reference','film-to-reference')
    reverse=run(A,B,'reference','film','reference-to-film')
    (out/'links.json').write_text(json.dumps({'film':[r[1] for r in forward],'reference':[r[1] for r in reverse]},separators=(',',':')))
    def report(rows):
        return {k:{'frames':len(items),'median_distance':round(float(np.median([r[3] for r in items])),3),'worst':max(items,key=lambda r:r[3])[:4]} for k in dict.fromkeys(r[2] for r in rows) if (items:=[r for r in rows if r[2]==k])}
    result={'film_frames':len(B),'reference_frames':len(A),'directions':{'film_to_reference':report(forward),'reference_to_film':report(reverse)},'distance_units':'Normalized feature differences for review ordering. No perceptual identity percentage.'}
    (out/'comparison.json').write_text(json.dumps(result,indent=2))
    print(len(B),len(A))
if __name__=='__main__':
    import sys
    pair(*(Path(p) for p in sys.argv[1:]))
