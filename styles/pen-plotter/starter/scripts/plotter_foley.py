"""Render recorded carriage, nib and rack contacts against the plotted machine clock."""
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import gaussian_filter1d


def frame_runs(values):
    start = 0
    for i in range(1, len(values) + 1):
        if i == len(values) or values[i] != values[start]:
            yield start, i, values[start]
            start = i


def render_foley(clock, bank_path, sample_rate=48000, fps=30):
    """Bank assets are trimmed mono recordings at the project sample rate."""
    bank_path = Path(bank_path)
    bank = json.loads(bank_path.read_text())
    samples = {}
    for role in ('travel', 'paper', 'jaw', 'touch'):
        takes = []
        for name in bank[role]:
            sample, rate = sf.read(bank_path.parent / name, always_2d=True)
            if rate != sample_rate or len(sample) < 2:
                raise ValueError(f'Invalid recording rate or length: {name}')
            takes.append(sample.mean(axis=1))
        if not takes:
            raise ValueError(f'Missing recorded {role} take')
        samples[role] = takes

    frame_time = np.arange(len(clock)) / fps
    count = round(len(clock) * sample_rate / fps)
    t = np.arange(count) / sample_rate
    position = np.array([row[:2] for row in clock])
    speed = np.clip([row[4] for row in clock], 0, 280)
    shot = np.array([row[6] for row in clock])
    op = np.array([row[7] for row in clock])
    down = np.array([bool(row[3]) and row[5] >= 0 for row in clock])
    # The renderer can hold the same plot time for a reading beat. Its
    # instantaneous velocity then stays nonzero even though the carriage is parked.
    same = np.linalg.norm(np.diff(position, axis=0), axis=1) < .015
    held = np.r_[False, same] & np.r_[same, False]
    speed[held | (shot == 'card')] = 0
    bus = np.zeros((count, 2))
    cues = []
    perspective = dict(rack=1, plan=.76, relief=.44, swap=1, accent=.98,
                       profile=.76, read=.56, verdict=.69)
    hits = {'jaw': 0, 'touch': 0}
    for first, last, view in frame_runs(shot):
        if view == 'card':
            continue
        start = round(first * sample_rate / fps)
        stop = round(last * sample_rate / fps)
        times = t[start:stop]
        section = slice(first, last)
        velocity = np.interp(times, frame_time[section], speed[section])
        pan = np.clip((np.interp(times, frame_time[section], position[section, 0]) - 297) / 950, -.32, .32)
        stereo = np.stack((np.sqrt((1-pan)/2), np.sqrt((1+pan)/2)), axis=1)
        mono = np.zeros(len(times))
        moving = np.sqrt(np.minimum(velocity / 220, 1))
        ink = ((op[section] == 'ink') & down[section] & ~held[section]).astype(float)
        ink = np.interp(times, frame_time[section], ink)
        for label, gate, level, rate_base in [('travel', moving, .024, .78),
                                               ('paper', ink * moving, .064, .82)]:
            take = samples[label][first % len(samples[label])]
            # The prepared source has a crossfaded seam. Keep its irregular texture
            # through a stroke while its read speed follows the real carriage.
            read = ((first * 3907 + np.cumsum(rate_base + .38 * moving)) % len(take))
            material = np.interp(read, np.arange(len(take)), take, period=len(take))
            mono += material * gaussian_filter1d(gate, sample_rate * .003) * level

        last_touch = -fps
        for a, b, action in frame_runs(op[section]):
            f = first + a
            if action == 'grip':
                event = 'jaw'
                f += (b - a) // 2
                gain = .105 if view in ('rack', 'swap') else .075
            elif action == 'drop' and b < last - first and op[first+b] == 'ink':
                # The drop starts in mid-air. Find the first true down sample.
                candidates = np.flatnonzero(down[f:first+b+1])
                if not len(candidates):
                    continue
                f += int(candidates[0])
                if f - last_touch < fps * .26:
                    continue
                last_touch = f
                event, gain = 'touch', .040
            else:
                continue
            pick = hits[event] % len(samples[event])
            hits[event] += 1
            take = samples[event][pick]
            offset = round(f * sample_rate / fps) - start
            length = min(len(take), len(mono)-offset)
            if length > 0:
                mono[offset:offset+length] += gain * take[:length]
                cues.append(dict(frame=f, shot=str(view), event=event, take=bank[event][pick]))
        # Give perspective cuts a short physical decay without carrying paper
        # friction onto the next shot. The title card remains silent.
        edge = min(round(.009*sample_rate), len(mono)//2)
        if edge:
            ramp = np.linspace(0, 1, edge)
            mono[:edge] *= ramp
            mono[-edge:] *= ramp[::-1]
        bus[start:stop] = mono[:, None] * stereo * perspective.get(view, .75)
    return bus, cues
