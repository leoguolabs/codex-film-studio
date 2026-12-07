# Print a new film

On macOS install Python 3.11+, Swift/WebKit, FluidSynth, FFmpeg and the Python packages in requirements.txt. Work in an independent copy. Supply the new film in film.json and film.js. The blank kit contains no production art.

The film JSON needs a title, a duration in seconds on the 24 fps grid, a Kokoro voice ID, and lines with at (seconds), text, and optional speak, caption, speed. A vertical bar in caption sets a line break. The score needs bpm, roots (bass MIDI pitches per eight beats), motif (semitone intervals), and optional breaks as pairs of seconds. Events use at, kind (stamp, flip, drag, pop), optional gain and pan in [-1,1]. Set paths to a Kokoro ONNX model and voices via --models DIRECTORY containing kokoro-v1.0.onnx and voices-v1.0.bin. Run python sound.py --soundfont /path/to/licensed.sf2. This saves local takes and stems. Once recorded, a retained score.wav and the matching takes allow mixing without a soundfont or voice model.

Implement draw(stage,t,film) in film.js. Each call should begin a fresh camera through stage.begin({x,y,zoom,rot}), draw with stage.pop, and optionally return {cell,off,mask,age}. The stage uses a centered camera in 1920×1080 page units. Inside stage.screen(fn), 0,0 is the top left. stage.tiles(camera,pitch,(i,j)=>...) translates to each visible cell. stage.label(x,y,title,detail,options) prints an English caption card in screen coordinates. The exposure program prints the spoken slip once. Use fill, over, spot, black, line, outline and text on the bundled printer. Use SVG path strings with M/L/H/V/C/S/Q/Z only, or pass an array of vertices; use closed:true on polygon outlines. Save and restore before transforming. Draw undercast, rim, notch, crease and highlight where the subject needs them. Skip micro-detail in distant grids.

Run python render.py --frames 0,24,72 --cache proof and inspect the JPEGs. Run python render.py --output Film.mp4 --cache final-frames for all frames and audio. Use a fresh cache after changing art, sound timing or captions. The exposure worker uses a local macOS WebKit canvas. The FFmpeg wrapper waits for other FFmpeg processes and shares the film studio advisory lock. Deliver the independent directory with film.js, film.json, engine, fonts, source chart, accepted takes, mix, SRT and MP4. Frame caches may be regenerated.

For the release soundtrack, use the recorded-sound workflow in STYLE.md. The relative music path points to the full performance decoded as stereo audio. Each region specifies source_in, source_out and at in seconds and optional fade_in and fade_out lengths. Each contact specifies action, frame (zero-based at 24 fps), source, mark, lead and tail in source seconds, peak_db, and optional speed, pan and lowpass. List a ride as pairs of matching time and db arrays in film seconds. Supply at least one music region and one recorded contact. Keep the right to distribute each recording with the film. The score-only and effects-only WAVs use the film timeline.

Use `fronts` on the returned print effects to advance each ink across the
page. Supply up to four entries in red, yellow, blue, black order. Each accepts
`normal: [x,y]`, `position` measured along its unit normal, and optional
`softness` in page units. Null entries leave the ink fully deposited.
`stage.turn(progress,width,height,front,back,thickness)` draws a rigid print
turning around its local vertical centreline. Translate the stage to the pivot
first. For a flying object, `flight(t,start,end,from,to,lift)` returns its
centre in page coordinates, including its parabolic height above the chord.
Narration lines may name an existing project-relative WAV in `recording`.
A recorded sound edit accepts optional `mix_lufs` and `ceiling_db` targets.
Use `mix_rides` with the same time/db arrays as score rides for scene-level dynamics before final normalization.
List any additional texture, illustration or nested picture module paths in `film.json` under `picture_inputs` so resumable renders track those assets too.
