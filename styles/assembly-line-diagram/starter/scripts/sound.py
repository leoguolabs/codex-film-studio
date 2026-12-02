"""Mix retained speech, an editable chamber ostinato, and contact cues on the picture clock."""
from pathlib import Path
import json, math
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from scipy.ndimage import gaussian_filter1d
from material_foley import recorded_effects
ROOT=Path(__file__).resolve().parents[1]
SR=48000
timeline=json.loads((ROOT/'content/cues.json').read_text())
score=json.loads((ROOT/'content/score.json').read_text())
length=timeline['frames']*SR//24
out=ROOT/'audio'; out.mkdir(exist_ok=True)
speech=np.zeros(length,np.float32); music=np.zeros((length,2),np.float32); foley=np.zeros_like(music)
def put(track,signal,time,pan=0):
    idx=round(time*SR)
    if idx<0: signal=signal[-idx:]; idx=0
    n=min(length-idx,len(signal))
    if n<=0:return
    if track.ndim==1:track[idx:idx+n]+=signal[:n]
    else:track[idx:idx+n]+=signal[:n,None]*np.sqrt([(1-pan)/2,(1+pan)/2])
for cue in timeline['cues']:
    samples,sr=sf.read(ROOT/cue['wav'])
    if samples.ndim>1:samples=samples.mean(axis=1)
    gcd=math.gcd(sr,SR);samples=resample_poly(samples,SR//gcd,sr//gcd)
    active=samples[np.abs(samples)>.015]
    gain=min(2.0,.145/max(.01,np.sqrt(np.mean(active**2))))
    put(speech,samples*gain,cue['start'])
rng=np.random.default_rng(37)
def note(midi,dur,kind):
    t=np.arange(round(dur*SR))/SR;w=2*np.pi*440*2**((midi-69)/12)
    if kind=='bass':
        return (np.sin(w*t)+.52*np.sin(2*w*t)+.19*np.sin(3*w*t))*np.exp(-7*t)*(1-np.exp(-140*t))
    if kind=='reed':
        env=np.minimum(1,t/.07)*np.minimum(1,(dur-t)/.11)
        return env*(np.sin(w*t+.025*np.sin(32*t))+.22*np.sin(3*w*t)+.055*np.sin(5*w*t))
    return (np.sin(w*t)+.37*np.exp(-3*t)*np.sin(2.75*w*t)+.22*np.exp(-5*t)*np.sin(5.4*w*t))*np.exp(-3.8*t)*(1-np.exp(-300*t))
beat=60/score['bpm']; bass=score['bass']; melody=score['melody']; assert bass and melody,'Author the two score phrases'
end=length/SR
for b in range(math.ceil(end/beat)):
    t=b*beat
    if b%2==0:put(music,note(bass[(b//2)%len(bass)],.58,'bass')*.087,t,-.27)
    pitch=melody[b%len(melody)]
    if pitch:put(music,note(pitch,.83,'bell')*.087,t+.014,.24)
    if b%4==3 and pitch:put(music,note(pitch-12,.42,'reed')*.025,t+beat/2,-.12)
    if b%2:put(music,note(bass[(b//2)%len(bass)]+19,.32,'bell')*.026,t+beat*.48,-.42)
sheet_file=ROOT/'content/foley.json'
sheet=json.loads(sheet_file.read_text()) if sheet_file.exists() else None
if sheet and sheet['cues']:
    foley=recorded_effects(ROOT,sheet,length/SR,SR)
else:
    for event in score['events']:
        t=event.get('time')
        if t is None:t=timeline['cues'][event['cue']]['start']+event.get('offset',0)
        tone=event.get('kind','clack'); level=event.get('gain',.16)
        for i in range(event.get('count',1)):
            when=t+i*event.get('period',beat)
            if tone in ('bell','bass','reed'):wave=note(event.get('midi',76),event.get('length',.95),tone)
            else:
                dur=.36 if tone=='whirr' else .085; u=np.arange(round(SR*dur))/SR
                noise=sosfilt(butter(2,3800 if tone=='click' else 1250,fs=SR,output='sos'),rng.normal(size=len(u)))
                wave=(noise*(.65+.35*np.cos(2*np.pi*28*u))+.27*np.sin(2*np.pi*(125 if tone=='clack' else 275)*u))*np.exp(-u*(11 if tone=='whirr' else 53))
            put(foley,wave*level,when,event.get('pan',0))
# Open a little space for speech; maintain the pulse through station changes.
block=480
rms=np.sqrt(np.mean(np.pad(speech,(0,(-len(speech))%block)).reshape(-1,block)**2,axis=1))
duck=np.interp(np.arange(length)/block,np.arange(len(rms)),gaussian_filter1d(np.clip(rms/.065,0,1),8))
music*=((1-.40*duck)*np.minimum(1,np.arange(length)[::-1]/(SR*.70)))[:,None]
mix=music+foley+speech[:,None]*.86
gain=min(1.23,.92/max(.01,np.max(abs(mix))))
for name,data in [('speech',speech),('score',music),('effects',foley),('mix',mix*gain)]:
    sf.write(out/(name+'.wav'),data,SR,subtype='PCM_16')
print('seconds',end,'peak',float(abs(mix*gain).max()))
