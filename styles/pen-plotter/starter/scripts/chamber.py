"""Perform a production's chord chart on sampled chamber instruments."""
from pathlib import Path
import struct
import subprocess
import numpy as np
import soundfile as sf

def vlq(value):
    result=[value & 127]
    while value>127:
        value >>= 7
        result.append((value & 127)|128)
    return bytes(reversed(result))

def perform(config,clock,rate,duration):
    root=Path.cwd()
    bank=root/config['soundfont']
    parts=['piano','marimba','vibraphone','harp','glock','pizzicato','cello','viola']
    programs=[0,12,11,46,9,45,42,41]
    pans=[65,45,80,47,82,52,58,73]
    events=[]
    for ch,program in enumerate(programs):
        events.extend([(0,0,bytes([192+ch,program])),(0,0,bytes([176+ch,10,pans[ch]]))])
    def note(at,part,pitch,length,loudness):
        if at<0 or at>=duration-.05:return
        ch=parts.index(part);k=int(np.clip(pitch,27,100))
        events.extend([(round(at*960),2,bytes([144+ch,k,loudness])),
                       (round(min(at+length,duration-.015)*960),1,bytes([128+ch,k,0]))])
    key=config['key'];chords=config['chords'];mel=config['melody'];beat=60/config['tempo']
    roles=[x[6] for x in clock]
    start={r:roles.index(r)/30 for r in dict.fromkeys(roles)}
    for n in range(int(duration/(beat*.5))+1):
        t=n*beat*.5;r=roles[min(len(roles)-1,round(t*30))]
        chord=chords[(n//8)%len(chords)]
        degree=chord[[0,1,2,1,0,2,1,2][n%8]%len(chord)]
        top=mel[(n//2)%len(mel)]
        if r=='rack':
            if n==0:note(t,'cello',key-12,beat*4,48)
            if n in (7,11):note(t,'piano',key+12+degree,.72,58)
        elif r=='plan':
            note(t,'marimba',key+12+degree,.21,68 if n%4==0 else 53)
            if n%4==0:note(t,'pizzicato',key-12+chord[0],.36,69)
        elif r=='relief':
            if n%4==0:
                note(t,'viola',key+degree,beat*2.2,46)
                note(t,'cello',key-12+chord[0],beat*2.2,51)
            if n%2==0 and top is not None:note(t,'vibraphone',key+24+top,beat*1.3,53)
        elif r=='accent':
            if n%2==0:note(t,'pizzicato',key-12+degree,.32,62)
            if n%4==0 and top is not None:note(t,'glock',key+24+top,.4,48)
            if n%4 in (1,2):note(t,'harp',key+12+degree,.54,56)
        elif r=='profile':
            if n%2==0:note(t,'marimba',key+12+degree,.23,53)
            if n%4==0:note(t,'cello',key-12+chord[0],beat*2.1,46)
        elif r=='read':
            if t-start['read'] < (start['verdict']-start['read'])*.54:
                if n%2==0:note(t,'pizzicato',key+degree,.23,57)
        elif r=='verdict':
            if n%2==0 and top is not None:note(t,'piano',key+12+top,.56,63)
            if n%4==0:note(t,'cello',key-12+chord[0],beat*1.9,46)
    for offset,interval in enumerate([0,7,14]):
        note(start['card']+.05*offset,'piano',key+interval,2.4,61-offset*4)
    tempo=b'\x00\xff\x51\x03\x07\xa1\x20' # 500000 us per quarter, 480 PPQ => 960 ticks / second
    data=bytearray(tempo);last=0
    for tick,priority,cmd in sorted(events,key=lambda e:(e[0],e[1])):
        data+=vlq(tick-last)+cmd;last=tick
    data+=b'\x00\xff\x2f\x00'
    midi=root/'audio/score.mid'
    midi.write_bytes(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(data))+data)
    dest=root/'audio/chamber-performance.wav'
    subprocess.run(['fluidsynth','-ni','-q','-g','.65','-r',str(rate),'-F',str(dest),str(bank),str(midi)],check=True)
    samples,sr=sf.read(dest,always_2d=True);assert sr==rate
    out=np.zeros((round(duration*rate),2));length=min(len(out),len(samples))
    out[:length]=samples[:length]
    rms=np.sqrt(np.mean(out**2))
    return out*.041/max(.001,rms)
