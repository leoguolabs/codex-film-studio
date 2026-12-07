"""Mix three full-length stems on the picture clock. Music yields smoothly to speech."""
import argparse
from pathlib import Path
import numpy as np
import soundfile as sf


def stereo(path):
    data, rate = sf.read(path, always_2d=True)
    if data.shape[1] == 1:
        data = np.repeat(data, 2, axis=1)
    if data.shape[1] != 2 or not np.isfinite(data).all():
        raise ValueError(f"Expected finite mono or stereo PCM in {path}")
    return data, rate


def speech_envelope(voice, rate):
    hop = max(1, round(.02 * rate))
    signal = np.max(np.abs(voice), axis=1)
    padded = np.pad(signal, (0, (-len(signal)) % hop))
    rms = np.sqrt(np.mean(padded.reshape(-1, hop) ** 2, axis=1))
    db = 20 * np.log10(np.maximum(rms, 1e-8))
    activity = np.clip((db + 47) / 17, 0, 1)
    # Anticipate consonants by two blocks, and breathe back up over a few syllables.
    upcoming = np.maximum.reduce([np.pad(activity, (0, 2))[i:i+len(activity)] for i in range(3)])
    envelope = np.empty_like(upcoming)
    level = 0.
    for i, target in enumerate(upcoming):
        tau = .035 if target > level else .32
        level = target + (level - target) * np.exp(-hop / (rate * tau))
        envelope[i] = level
    return np.interp(np.arange(len(voice)), np.arange(len(envelope))*hop, envelope)


def mix(voice_path, score_path, foley_path, out, music_db=-2., duck_db=7.5, foley_db=0.):
    voice, sr = stereo(voice_path)
    music, music_sr = stereo(score_path)
    foley, foley_sr = stereo(foley_path)
    if not len(voice) or sr != music_sr or sr != foley_sr or music.shape != voice.shape or foley.shape != voice.shape:
        raise ValueError("Align all three stems at sample zero with identical sample rates and durations")
    if duck_db < 0:
        raise ValueError("Duck depth must be nonnegative")
    envelope = speech_envelope(voice, sr)
    mixed = voice + music * (10 ** ((music_db - duck_db * envelope) / 20))[:, None]
    mixed += foley * 10 ** (foley_db / 20)
    peak = np.max(np.abs(mixed))
    sf.write(out, mixed * min(1., .96 / max(peak, 1e-9)), sr, subtype='PCM_24')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('voice', 'score', 'foley', 'out'):
        parser.add_argument('--'+name, type=Path, required=True)
    parser.add_argument('--music-db', type=float, default=-2.)
    parser.add_argument('--duck-db', type=float, default=7.5)
    parser.add_argument('--foley-db', type=float, default=0.)
    args = parser.parse_args()
    mix(args.voice, args.score, args.foley, args.out, args.music_db, args.duck_db, args.foley_db)
