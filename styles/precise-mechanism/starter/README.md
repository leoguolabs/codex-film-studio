# Mechanism Atlas working kit

Author the mechanism in film.py. Use millimetres or a consistent drawing unit, Y upward. The sheet is 1920 × 1080, 24 fps. Replace the calibration ring with the exterior, cut shell, energy source, moving transmission and controlled load. Form holes as actual profiles with engine.profiles.extrude. The Plate camera is perspective. It accepts azimuth, elevation, vertical span, 3D target and the projected centre on the sheet.

Plate.draw(key, transform, colour, dye=(local_x,local_y,local_z,radius), hatch=0) sends the mesh to the depth and cel-shading passes. Omit dye for a solid colour. Set hatch on the small actual cut face mesh. Plate.shadow sets the footprint centre and two radii in world units. Atlas supplies a small figure line, projected dot leaders, English open captions, a headline and a ruled title block. For an extreme close-up verify every annotation against the image.

For a fluted cutter or twisted shaft, pass a counterclockwise radial cross-section to `engine.solid.twisted_profile(section, low, high, twist_degrees, steps)`. The returned closed triangle mesh contains both the raised lip and recessed faces. Register the mesh, its bearing axes and its index mark to the same shaft transform.

For toothed transmissions, `engine.profiles.involute_outline(teeth, module)` gives an external gear outline. With `internal=True` it describes the opening to subtract from an annular blank. For an internal mesh, the distance between shafts is the difference between the pitch radii. Register the phase and verify the flanks over a whole tooth cycle.

Install requirements.txt with Python 3.11. Confirm the geometry and camera by exporting stills. Give content/narration.json a voice, speed and lines. Each line takes text, an optional speak override, hold (seconds after speech) and caption (one or two strings). Run python scripts/voice.py --models PATH pointing at kokoro-v1.0.onnx and voices-v1.0.bin. Reuse retained WAVs by running without --models. Read the measured content/cues.json before assigning shot times. Edit content/music.json with a notes array of [instrument, time, MIDI pitch, duration, level, pan] using harp, bass, mallet, bell or bow. Put exact contact times in content/sound.json as events. Set master_lufs to -14 and voice_over_music_db to 11. The CC0 recordings and source credits are in engine/samples.

Run python scripts/mix.py, python scripts/render.py --still 1 4, then python scripts/render.py --quality 1.15 --output media/film.mp4. The renderer creates frames first and uses the shared waiting lock for the FFmpeg encode. The --range FIRST END option exports a half-open excerpt with its own matching audio. Retain the script, measured cues, takes, mix and model with the MP4.

Plan and review contact sound with [Giving a mechanism its sound](SOUND.md).
