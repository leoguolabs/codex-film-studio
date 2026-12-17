"""Master a 48 kHz stereo PCM mix to an integrated target using a linked look-ahead limiter."""
import argparse,math
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d
from scipy.signal import lfilter
def integrated(x):
    # Two standard 48 kHz K-weighting stages followed by EBU-style block gating.
    x=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0)
    x=lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],x,axis=0)
    power=(x*x).sum(axis=1);blocks=np.array([power[i:i+19200].mean() for i in range(0,len(x)-19199,4800)])
    energies=blocks[blocks>10**((-70+.691)/10)]
    return -.691+10*np.log10(np.mean(energies[energies>energies.mean()*.1]))
def limit(x):
    # Millisecond-linked peaks; lead the attack by 5 ms, recover over 100 ms.
    peak=np.max(np.abs(x),axis=1);pad=(-len(peak))%48
    peaks=np.pad(peak,(0,pad)).reshape(-1,48).max(axis=1)
    nearby=maximum_filter1d(peaks,11,mode='nearest');target=np.minimum(1,.82/np.maximum(.0001,nearby));g=1.
    for i,desired in enumerate(target):
        g=min(desired,1-(1-g)*math.exp(-.001/.1));target[i]=g
    gain=np.interp(np.arange(len(x)),np.arange(len(peaks))*48,target)
    return x*gain[:,None]
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('input',type=Path);p.add_argument('output',type=Path);p.add_argument('--lufs',type=float,default=-14.1);args=p.parse_args()
    source,rate=sf.read(args.input,always_2d=True)
    if rate!=48000 or source.shape[1]!=2:raise ValueError('Supply a 48 kHz stereo mix')
    gain=args.lufs-integrated(source)
    for _ in range(4):
        result=limit(source*10**(gain/20));level=integrated(result);delta=args.lufs-level
        if abs(delta)<.12:break
        gain+=delta
    sf.write(args.output,result,rate,subtype='PCM_24')
    print(f'Mastered {level:.2f} LUFS, sample peak {20*np.log10(abs(result).max()):.2f} dBFS')
