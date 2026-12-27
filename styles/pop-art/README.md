# Print a new film

On macOS install Python 3.11+, Swift/WebKit, FluidSynth, FFmpeg and the Python packages in requirements.txt. Work in an independent copy. Supply the new film in film.json and film.js. The blank kit contains no production art.

The film JSON needs a title, a duration in seconds on the 24 fps grid, a Kokoro voice ID, and lines with at (seconds), text, and optional speak, caption, speed. A vertical bar in caption sets a line break. The score needs bpm, roots (bass MIDI pitches per eight beats), motif (semitone intervals), and optional breaks as pairs of seconds. Events use at, kind (stamp, flip, drag, pop), optional gain and pan in [-1,1]. Set paths to a Kokoro ONNX model and voices via --models DIRECTORY containing kokoro-v1.0.onnx and voices-v1.0.bin. Run python sound.py --soundfont /path/to/licensed.sf2. This saves local takes and stems. Once recorded, a retained score.wav and the matching takes allow mixing without a soundfont or voice model.

Implement draw(stage,t,film) in film.js. Each call should begin a fresh camera through stage.begin({x,y,zoom,rot}), draw with stage.pop, and optionally return {cell,off,mask,age}. The stage uses a centered camera in 1920×1080 page units. Inside stage.screen(fn), 0,0 is the top left. stage.tiles(camera,pitch,(i,j)=>...) translates to each visible cell. stage.label(x,y,title,detail,options) prints an English caption card in screen coordinates. The exposure program prints the spoken slip once. Use fill, over, spot, black, line, outline and text on the bundled printer. Use SVG path strings with M/L/H/V/C/S/Q/Z only, or pass an array of vertices; use closed:true on polygon outlines. Save and restore before transforming. Draw undercast, rim, notch, crease and highlight where the subject needs them. Skip micro-detail in distant grids.

Run python render.py --frames 0,24,72 --cache proof and inspect the JPEGs. Run python render.py --output Film.mp4 --cache final-frames for all frames and audio. Use a fresh cache after changing art, sound timing or captions. The exposure worker uses a local macOS WebKit canvas. The FFmpeg wrapper waits for other FFmpeg processes and shares the film studio advisory lock. Deliver the independent directory with film.js, film.json, engine, fonts, source chart, accepted takes, mix, SRT and MP4. Frame caches may be regenerated.

For a released film, see the score and recorded contact workflow in [STYLE.md](STYLE.md).

[A Little Push](https://codexfilmstudio.top/styles/pop-art/showcase/) · [轻轻一推](https://codexfilmstudio.top/styles/pop-art/showcase/?lang=zh)
