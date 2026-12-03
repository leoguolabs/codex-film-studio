"""Find a continuous excerpt in a longer edit with the same crop, frame size ratio and cadence."""
import argparse
import csv
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np

def extract(path, start, end, regions):
    cap = cv2.VideoCapture(str(path))
    count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = cap.get(cv2.CAP_PROP_FPS)
    stop = count if end is None else end
    if not cap.isOpened() or not 0 <= start < stop <= count:
        raise ValueError(f"Invalid frame range or unreadable source: {path}")
    cap.set(cv2.CAP_PROP_POS_FRAMES, start)
    values = []
    for n in range(start, stop):
        ok, frame = cap.read()
        if not ok:
            raise IOError(f"Could not decode frame {n} of {path}")
        small = cv2.resize(frame, (64,36), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY).astype(np.float32)
        parts = [gray[y0:y1,x0:x1].ravel() for x0,y0,x1,y1 in regions]
        pixels = np.concatenate(parts)
        pixels -= pixels.mean()
        values.append(pixels / max(1.,np.linalg.norm(pixels)))
    cap.release()
    return fps, np.stack(values)

def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream,'sha256').hexdigest()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('excerpt_source',type=Path)
    p.add_argument('long_source',type=Path)
    p.add_argument('output',type=Path)
    p.add_argument('--frames',nargs=2,type=int,required=True,metavar=('START','END'),help='Half-open range in the short edit')
    p.add_argument('--region',nargs=4,action='append',type=int,metavar=('LEFT','TOP','RIGHT','BOTTOM'),help='Rectangle on a 64 by 36 comparison grid. May be repeated.')
    args=p.parse_args()
    regions=args.region or [[0,0,64,36]]
    if any(not(0<=x0<x1<=64 and 0<=y0<y1<=36) for x0,y0,x1,y1 in regions):
        p.error('Each region must have positive area inside the 64 by 36 grid.')
    short_fps,clip=extract(args.excerpt_source,*args.frames,regions)
    long_fps,episode=extract(args.long_source,0,None,regions)
    if abs(short_fps-long_fps)>.001 or len(episode)<len(clip):
        p.error('The source must be at least as long as the selected excerpt, at the same frame rate.')
    positions=len(episode)-len(clip)+1
    scores=np.zeros(positions,np.float64)
    for i, feature in enumerate(clip):
        scores+=np.einsum('ij,j->i',episode[i:i+positions],feature)
    scores/=len(clip)
    best=int(np.argmax(scores))
    alternatives=scores.copy()
    alternatives[max(0,best-len(clip)+1):min(positions,best+len(clip))]=-np.inf
    alt=int(np.argmax(alternatives))
    args.output.mkdir(parents=True,exist_ok=True)
    with (args.output/'matched-frames.csv').open('w') as stream:
        writer=csv.writer(stream);writer.writerow(['excerpt_frame','source_frame','masked_luma_correlation'])
        for i,feature in enumerate(clip):
            writer.writerow([args.frames[0]+i,best+i,float(np.dot(feature,episode[best+i]))])
    report={'excerpt_sha256':sha(args.excerpt_source),'source_sha256':sha(args.long_source),
            'source_frames_searched':len(episode),'fps':long_fps,'excerpt_range':args.frames,
            'source_range':[best,best+len(clip)],'regions_64x36':regions,'mean_correlation':scores[best],
            'best_nonoverlapping_start':alt if np.isfinite(alternatives[alt]) else None,
            'nonoverlapping_mean':float(alternatives[alt]) if np.isfinite(alternatives[alt]) else None,
            'review':'Inspect the actor, set, incoming characters and any graphic overlays on both sides. A strong match can still contain a re-edited foreground.'}
    (args.output/'match.json').write_text(json.dumps(report,indent=2)+'\n')
    print(f'Best continuous source interval [{best}, {best+len(clip)})')
if __name__=='__main__':
    main()
