"""Mix a continuous recorded score and frame-spotted material Foley with the retained voice stem."""
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

RATE = 48000


def read_clip(path, start, duration, speed=1.0):
    with sf.SoundFile(path) as source:
        source.seek(round(start * source.samplerate))
        count = round(duration * source.samplerate)
        data = source.read(count, dtype="float32", always_2d=True)
        if len(data) != count:
            raise ValueError(f"Source excerpt exceeds {path.name}")
        effective_rate = round(source.samplerate * speed)
    divisor = math.gcd(RATE, effective_rate)
    return signal.resample_poly(data, RATE // divisor, effective_rate // divisor, axis=0)


def gain_curve(time, points):
    times, levels = zip(*points)
    return 10 ** (np.interp(time, times, levels) / 20)


def envelope(size, attack, release):
    curve = np.ones(size, dtype="float32")
    for seconds, target in ((attack, curve), (release, curve[::-1])):
        n = min(size, round(seconds * RATE))
        if n > 0:
            target[:n] *= .5 - .5 * np.cos(np.linspace(0, np.pi, n))
    return curve


def render(root):
    settings = json.loads((root / 'sound/cues.json').read_text())
    timeline = json.loads((root / 'timeline.json').read_text())
    length = round(timeline['duration'] * RATE)
    time = np.arange(length) / RATE
    audio = root / 'audio'
    voice, sample_rate = sf.read(audio / 'voice.wav', always_2d=True, dtype='float32')
    if sample_rate != RATE or voice.shape != (length, 2):
        raise ValueError("Voice and picture timelines differ")
    music = settings['music']
    audio_command = [sys.executable, str(root / 'scripts/ffmpeg_serial.py'), '--', '-hide_banner', '-loglevel', 'error', '-y']
    with tempfile.TemporaryDirectory() as temp:
        src, dst = (Path(temp) / f'{n}.wav' for n in ('source','fit'))
        subprocess.run(audio_command + ['-i', str(root / 'sound' / music['file']), '-ss', str(music['start']), '-t', str(music['seconds']), '-vn', '-af', 'volume=-6dB', '-ar', str(RATE), '-ac', '2', '-c:a', 'pcm_s24le', str(src)], check=True)
        subprocess.run(['rubberband','-q','-3','--centre-focus','-D',str(timeline['duration']),str(src),str(dst)],check=True)
        fitted, sr = sf.read(dst,always_2d=True,dtype='float32')
    if sr != RATE or abs(len(fitted)-length) > 128:
        raise ValueError("Score fit did not reach the picture endpoint")
    score = np.zeros_like(voice)
    score[:min(len(fitted),length)] = fitted[:length]
    rms = np.sqrt(np.mean(score**2))
    score *= (10**(music['rms_db']/20)) / max(rms, 1e-6)
    voice_ride = np.zeros(length)
    for cue in timeline['voice']:
        at, end = cue['at'], cue['end']-.23
        shape = np.interp(time, [at-.42,at+.02,end,end+.68],[0,1,1,0])
        voice_ride = np.maximum(voice_ride, shape)
    music_gain = gain_curve(time, music['rides']) * 10**((music['duck_db'] * voice_ride)/20)
    score *= (music_gain * envelope(length,.12,.38))[:,None]
    effects = np.zeros_like(voice)
    for c in settings['foley']:
        raw = read_clip(root/'sound/field'/c['file'], c['start'], c['seconds'], c.get('speed',1.0))
        lo,hi = c['band']
        filt = signal.butter(2,[lo,hi],btype='bandpass',fs=RATE,output='sos')
        tone = signal.sosfilt(filt,raw,axis=0)
        mid = tone.mean(axis=1)
        side = (tone[:,0]-tone[:,-1]) * .5 * c.get('width',.25)
        stereo = np.stack((mid+side,mid-side),axis=1)
        stereo *= np.sqrt([1-c['pan'],1+c['pan']])
        level = np.sqrt(np.mean(stereo**2)) if c.get('reference')=='rms' else np.max(np.abs(stereo))
        stereo *= (10**(c['db']/20)) / max(1e-6, level)
        stereo *= envelope(len(stereo), *c['fades'])[:,None]
        begin = round(c['frame']/24*RATE - c.get('attack_offset',0)*RATE/c.get('speed',1.0))
        if begin < 0:
            stereo,begin = stereo[-begin:],0
        samples = min(len(stereo),length-begin)
        if samples > 0:
            effects[begin:begin+samples] += stereo[:samples]
    if 'master_ride_db' in settings:
        from scipy.ndimage import maximum_filter1d
        mix = voice + score + effects
        ride = gain_curve(time, settings['master_ride_db']) * 10**(settings['master_gain_db']/20)
        ceiling = 10**(settings.get('peak_dbfs', -1.5)/20)
        peaks = maximum_filter1d(np.max(np.abs(mix*ride[:,None]), axis=1), size=961)
        master_envelope = (ride*np.minimum(1,ceiling/np.maximum(peaks,1e-12)))[:,None]
        for name, stem in [('voice-mix',voice),('score',score),('foley',effects),('mix',mix)]:
            sf.write(audio/f'{name}.wav',stem*master_envelope,RATE,subtype='PCM_24')
        return
    mix = voice + score + effects
    for name, data in [('score',score),('foley',effects),('premaster',mix)]:
        if np.max(abs(data))>=.999:
            raise ValueError(f"{name} would clip before mastering")
        sf.write(audio/f'{name}.wav',data,RATE,subtype='PCM_24')
    gain = settings['master_gain_db']
    chain = f'volume={gain}dB,alimiter=limit=0.845:attack=4:release=90:level=false:latency=1'
    temp = audio/'.sound-master.wav'
    subprocess.run(audio_command+['-i',str(audio/'premaster.wav'),'-af',chain,'-ar',str(RATE),'-c:a','pcm_s24le',str(temp)],check=True)
    temp.replace(audio/'mix.wav')


if __name__ == '__main__':
    render(Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1])
