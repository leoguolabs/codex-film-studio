# Build a Midnight Keynote film

[Enter the scrolling star field](https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=en) · [进入滚动星空展厅](https://leoguolabs.github.io/codex-film-studio/styles/dark-keynote/showcase/index.html?lang=zh)

Run `npm ci` then `npm run proof` for the blank stage. Author the new film in scene.mjs. Export fps, frames, async prepare() and draw(frame). Draw to g from lib/stage.mjs at 1920 × 1080. The kit includes layer(), panel(), label(), box(), caret(), stage(), toast(), turn() and lightPass(). Its colour argument for glow and caret is a six-digit hex string. Use a fresh drawing for each new product. Cache objects with layer(); keep dynamic cue timing in the project.

For local English Kokoro recordings, install kokoro-onnx, soundfile and numpy. Supply the public Kokoro v1.0 ONNX and voice bank in one directory. Fill content/voice.json with objects containing id, text, voice, speed and start (seconds), then run `python scripts/voice.py MODEL_DIRECTORY`. audio/cues.json records measured durations and relative take paths. Mix retained takes, score and contacts on one clock into audio/mix.wav. Use the measured cue end for toast timing.

Run `node scripts/render.mjs still FRAME media/still.png` to check the composition and `npm run build -- media/film.mp4` for the full film. The encoder waits for other running FFmpeg processes. Retain the pictured actions, take timings, final AAC and native-size frames for review.

For a frame-addressed score, fill content/score.json with the total picture frames and your events. Each event has a frame, kind, linear gain and optional stereo pan from −1 to 1. A mallet or tick uses a MIDI note number and optional decay length in seconds. A recording uses its relative WAV path and a stem of music or contacts. Run `python scripts/mix.py` with NumPy, SciPy and SoundFile to mix these events and the measured narration into four stereo WAV files. Author the rhythm and pitches to the picture.

For material-based sound effects, follow FOLEY.md in the starter kit. The marked-contact event aligns the attack inside a recording to its picture frame.
