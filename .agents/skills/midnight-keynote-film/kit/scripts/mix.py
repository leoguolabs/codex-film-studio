"""Render a 24 fps cue sheet to dry voice, mallets, contacts and a stereo master."""
import json
from pathlib import Path
from math import gcd
from recorded_contacts import spot_recording
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import gaussian_filter1d

ROOT = Path(__file__).resolve().parents[1]
RATE = 48000
FPS = 24

def place(track, frame, samples, gain, pan):
    start = round(frame * RATE / FPS)
    if start < 0 or start >= len(track):
        raise ValueError(f'Cue starts outside the picture at frame {frame}')
    length = min(len(samples), len(track) - start)
    if samples.ndim == 1:
        angle = (np.clip(pan, -1, 1) + 1) * np.pi / 4
        samples = samples[:, None] * np.array([np.cos(angle), np.sin(angle)])
    track[start:start+length] += samples[:length] * gain

def load_pcm(path):
    wave, rate = sf.read(path)
    factor = gcd(rate, RATE)
    return resample_poly(wave, RATE // factor, rate // factor, axis=0)

def tone(event):
    kind = event['kind']
    frequency = 440 * 2 ** ((event['midi'] - 69) / 12)
    length = float(event.get('seconds', 1.1 if kind == 'mallet' else .12))
    t = np.arange(round(length * RATE)) / RATE
    decay = length / (5 if kind == 'mallet' else 6)
    carrier = np.sin(2*np.pi*frequency*t)
    partial = np.sin(2*np.pi*frequency*(3.99 if kind == 'mallet' else 2.02)*t)
    return (1-np.exp(-t*850)) * (carrier*np.exp(-t/decay) + .27*partial*np.exp(-3*t/decay))

def main():
    config = json.loads((ROOT/'content/score.json').read_text())
    frames = int(config['frames'])
    if frames < 1:
        raise SystemExit('Set frames to the duration of your picture, then author score events.')
    count = frames * (RATE // FPS)
    music, contacts, voice = (np.zeros((count,2)) for _ in range(3))
    duck = np.zeros(frames * 8)
    for event in config['events']:
        if event['kind'] == 'marked-contact':
            spot_recording(contacts, ROOT, event, FPS, RATE)
            continue
        if event['kind'] not in ('mallet','tick','recording'):
            raise ValueError('Use mallet, tick, recording or marked-contact for the event kind')
        pcm = load_pcm(ROOT/event['wav']) if event['kind']=='recording' else tone(event)
        track = music if event.get('stem', 'music' if event['kind']=='mallet' else 'contacts') == 'music' else contacts
        place(track, event['frame'], pcm, event['gain'], event.get('pan', 0))
    voice_file = ROOT/'audio/cues.json'
    for cue in json.loads(voice_file.read_text()) if voice_file.exists() else []:
        pcm = load_pcm(ROOT/cue['wav'])
        start = cue['start'] * FPS
        if start + len(pcm)*FPS/RATE > frames:
            raise ValueError(f"Voice {cue['id']} exceeds the picture")
        place(voice, start, pcm, cue.get('gain', 1), cue.get('pan', 0))
        duck[max(0,round(start*8)-12):round((start+len(pcm)*FPS/RATE)*8)+18] = 1
    envelope = np.interp(np.arange(count), np.arange(len(duck))*RATE/(FPS*8), gaussian_filter1d(duck,6))
    music *= (1-.48*envelope[:,None])
    contacts *= (1-.25*envelope[:,None])
    master = music + contacts + voice
    peak = np.max(np.abs(master))
    if peak == 0:
        raise SystemExit('The authored mix is silent. Add a cue before exporting.')
    gain = min(1,.87/peak)
    (ROOT/'audio').mkdir(exist_ok=True)
    for name,signal in [('music',music),('contacts',contacts),('voice',voice),('mix',master)]:
        sf.write(ROOT/'audio'/(name+'.wav'),signal*gain,RATE,subtype='PCM_24')

if __name__ == '__main__':
    main()
