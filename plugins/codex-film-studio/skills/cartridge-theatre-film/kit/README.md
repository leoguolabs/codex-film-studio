# Cartridge Theatre production kit

Author the world and blocking in `film.mjs`. Node 20+ renders without a browser or npm dependencies. The `draw(fb,t,cue,frame)` entry receives seconds at 24 fps, an optional measured English line and a fresh native framebuffer. Return an object with `palette` (full, faded, gb4, nes, c16, c8, c4 or c2), optional integer `block`, `twist` in radians, ordered `flash` from 0 to 1 and optional `flood:{x,y,radius,to}`. Use `engine/px.js` for indexed lines, sprites and ordered bands. `engine/stage.mjs` adds polygons, ellipses, centred lettering and a 160×90 to 320×180 expander. `engine/ui.js` supplies a hand cursor, windows, battle message and timed portrait dialogue. Draw GB dialogue on the small framebuffer before expanding. Pass the time relative to the cue into `dialog`. Draw new sprites, 32-pixel portrait, foreground objects, environments and game screens. Uppercase headings can use the outlined pixel font. Reserve the press/advance prompt for a real decision or ending.

Fill `content/narration.json` with duration in seconds, voice name, language and lines with id, at, text and optional caption line array. Record with Kokoro ONNX 0.5 and the v1.0 model and voice bank. On this workstation `~/.cache/lightbox-voice` contains both model files. Retained takes rebuild without a neural model.

Fill `content/score.json` with sections. Each has at, end, bpm, mode (faded/handheld/eight/full/silence), melody (MIDI notes or null rests at half beats) and bass (MIDI notes on alternating beats). Add timed Foley as [seconds, "tri"/"pulse"/"noise", MIDI note, duration, gain, glide in semitones] entries in fx. silences holds pairs of seconds for real rests. Write an original tune with rests and variations and draw the action to the sound cues. Set target_lufs to -14.1 in score.json for a 48 kHz stereo delivery master with linked limiting. Select the miniature palettes inside an inventory with regions, a list of {x,y,w,h,palette} native-pixel rectangles. Keep coloured miniatures clear of animated window edges.

```sh
python scripts/voice.py --models ~/.cache/lightbox-voice
python scripts/mix.py
node scripts/frames.mjs proof.rgba 120
python scripts/render.py media/film.mp4
```

Voice needs kokoro-onnx, numpy and soundfile. Mixing needs numpy, scipy and soundfile. The render uses Node and FFmpeg on PATH. A proof is one raw RGBA frame, 320×180. Display it at an integer multiple with nearest neighbour. The renderer waits for live FFmpeg jobs and holds the shared advisory lock while encoding. Preserve accepted WAVs, English.srt, film.mjs, score.json and the first independent encode.
