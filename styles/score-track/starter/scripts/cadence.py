"""Report displayed holds in an explicitly selected moving interval."""
import argparse
import json
from collections import Counter
import av
import numpy as np

def inspect(path,start,end):
    with av.open(path) as source:
        stream=source.streams.video[0]
        stream.thread_type='AUTO'
        source.seek(int(start*av.time_base), backward=True)
        prev=None
        flags=[]
        for frame in source.decode(stream):
            t=float(frame.pts*stream.time_base)
            if t>=end:break
            a=frame.reformat(width=480,height=270,format='gray').to_ndarray().astype('int16')
            if t>=start and prev is not None:
                flags.append(bool(np.mean(abs(a-prev)>12) < .000055))
            prev=a
    if not flags:raise ValueError('No adjacent displayed frames in this interval')
    patterns=Counter(''.join('H' if v else 'M' for v in flags[i:i+3]) for i in range(0,len(flags)-2,3))
    return dict(start_s=start,end_s=end,comparisons=len(flags),hold_fraction=sum(flags)/len(flags),
                three_frame_groups=patterns,first_72=''.join('H' if v else 'M' for v in flags[:72]))
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video');parser.add_argument('start',type=float);parser.add_argument('end',type=float)
    args=parser.parse_args()
    if not 0<=args.start<args.end:parser.error('Choose a nonnegative increasing interval')
    print(json.dumps(inspect(args.video,args.start,args.end),indent=2))
