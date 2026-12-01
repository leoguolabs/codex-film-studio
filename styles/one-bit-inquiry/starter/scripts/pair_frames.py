"""Pair every decoded frame by shot phase in each direction (standard library)."""
import argparse
import csv
import json
import math
from pathlib import Path
from statistics import fmean

def read_stream(path):
    with path.open(newline='') as f:
        reader = csv.DictReader(f)
        if not {'frame', 'time'} <= set(reader.fieldnames or []):
            raise ValueError(f'Missing frame/time columns in {path}')
        rows = [{k: float(v) for k, v in r.items()} for r in reader]
    if not rows or any(row['frame'] != i for i, row in enumerate(rows)):
        raise ValueError(f'Expected a dense zero-based index in {path}')
    if any(a['time'] >= b['time'] for a, b in zip(rows, rows[1:])):
        raise ValueError(f'Expected increasing presentation times in {path}')
    if any(not math.isfinite(x) for row in rows for x in row.values()):
        raise ValueError(f'Non-finite measurement in {path}')
    return rows

def validate(shots, key, count):
    cursor = 0
    for shot in shots:
        start, end = shot[key]
        if type(start) is not int or type(end) is not int or start != cursor or not start < end <= count:
            raise ValueError(f'Invalid {key} interval in {shot}')
        cursor = end
    if cursor != count:
        raise ValueError(f'{key} covers {cursor} of {count} frames')

def pairs(shots, streams, source, target, fields, out):
    summaries = []
    with out.open('w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['role', source+'_frame', target+'_frame', source+'_time', target+'_time', *['delta_'+k for k in fields]])
        for shot in shots:
            a, b = shot[source]
            c, d = shot[target]
            errors = [[] for _ in fields]
            for i in range(a, b):
                # Centres of display intervals. Equal-length shots pair exactly by index.
                j = c + (2*(i-a)+1)*(d-c)//(2*(b-a))
                x, y = streams[source][i], streams[target][j]
                delta = [y[k]-x[k] for k in fields]
                writer.writerow([shot['role'],i,j,x['time'],y['time'],*[f'{v:.6f}' for v in delta]])
                for group, value in zip(errors, delta):
                    group.append(abs(value))
            summaries.append(dict(role=shot['role'],frames=b-a,mean_absolute_difference={k:round(fmean(v),6) for k,v in zip(fields,errors)}))
    return summaries

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ['reference','output','shots','directory']:
        parser.add_argument(name,type=Path)
    args=parser.parse_args()
    streams={key:read_stream(getattr(args,key)) for key in ['reference','output']}
    shots=json.loads(args.shots.read_text())
    for key, rows in streams.items(): validate(shots,key,len(rows))
    fields=[k for k in streams['reference'][0] if k not in ['frame','time'] and k in streams['output'][0]]
    if not fields: raise ValueError('No shared diagnostic fields')
    args.directory.mkdir(parents=True,exist_ok=True)
    result={}
    for source,target in [('reference','output'),('output','reference')]:
        name=f'{source}-to-{target}'
        result[name]=pairs(shots,streams,source,target,fields,args.directory/(name+'.csv'))
    (args.directory/'by-shot.json').write_text(json.dumps(result,indent=2)+'\n')
if __name__=='__main__': main()
