# Make a Foldout Manual film

Copy or initialize a fresh project, then supply the geometry and performance in subject.js. The sheet engine draws native-resolution isometric illustrations with a reversible clock. Each cell has its upper-left sheet coordinates, start time, length in seconds and draw(g, localSeconds). Its 1280 × 720 local bounds clip the illustration. Neighbouring cells remain visible during travel. Camera keys contain seconds, sheet x and y of the view centre, and magnification. A fifth value of 'cut' jumps at that key. Give the last wide shot a labelled footer outside the cells. Start the camera over a specific point inside the opening drawing.

engine/iso.js queues primitives onto makeView({cx,cy,s}), with y up in centimetres. Call view.flush(g) after the geometry. Box coordinates are opposite corners. Set a layer explicitly when panels occlude inset hardware. The person(view, pose) rig accepts a fresh look object with shirt, pants, hair, shoes and skin hex colours, optional bun and scale, at:[x,z], face in degrees and two wrist targets in world units. Feet, lean, head and crouch control balance. Use the detailed hand(view,{tipAt,dir,palm,pose,frame}) within a clipped inset. In sheet.js, parts(g,x,y,[[count,drawIcon]],itemWidth,height) and lens(g,spot,cx,cy,r,drawInside) take ordinary canvas drawing callbacks. Use new geometry in every subject.

Set duration in both content/drawing.json and narration.json. In narration set lines to objects with id, at (seconds), text, and optional caption array of exact line fragments. Use the full sentence for a one-line caption. Measured cue ends and SRT come from scripts/voice.py. In sound.json, parts are MIDI instruments with name, program (0–127), notes of [absolute seconds, duration, MIDI pitch, velocity]. Effects are [time, kind, seconds, amplitude, pan from -1 to 1]. Kinds include slide, pencil, roll, click, tick, drop, cap, spring and stamp. Rests are start/end pairs.

Use a standalone Node distribution for the native canvas addon on macOS.

With Node, Python 3.11, FFmpeg, eSpeak NG and FluidSynth installed, run from this project:

    npm ci
    python -m pip install -r requirements.txt
    python scripts/voice.py --models /path/to/kokoro-model-directory
    python scripts/sound.py --bank /path/to/GeneralUser-GS.sf2
    node scripts/render.mjs 0,45,120 review/stills
    node scripts/render.mjs
    python scripts/encode.py

Keep the instrument licence with any delivered bank. Voice generation uses kokoro-v1.0.onnx and voices-v1.0.bin. Once audio/takes exists, voice.py reuses accepted recordings. Rendering also works offline from content/cues.json and audio/mix.wav. The frame renderer produces 1920 × 1080 at 30 fps and accepts a comma-separated frame selection or all. Encoding and mastering share the host FFmpeg queue. The film appears at media/film.mp4. Check actual close-up hand placement, text cropping, held poses, fast pans, and the final sheet at output size.

## Compare complete films

After sealing an independent first encode, install requirements-review.txt. From the project, use the following commands with the reference MP4 and the new master:

    python scripts/frame_audit.py scan /path/to/reference.mp4 review/reference
    python scripts/frame_audit.py scan media/film.mp4 review/production
    python scripts/compare_manuals.py review/map.json

Author map.json beside the scan folders. Set scan to the production folder name and out to the comparison folder name. Set segments to an array of [action name, reference start frame, reference end frame, production start frame, production end frame]. Use exclusive end frames and cover both films exactly once. Match the function of the picture, allowing actions to occur in a different order. Inspect the numbered pairs and their role boundaries. Each direction has its own CSV. The sheets place the reference above the new frame and show every new frame. Ink, paper, signal colour and motion measurements help locate differences for inspection.

For sliding parts, paper catches and slowing mechanisms, use the recorded contact sheet and review steps in [Sound for a printed assembly](SOUND.md).

An optional cell `unfold: {edge, start, end}` opens the printed page around its left, right, top or bottom edge in global film time. Use `hand(view, {contact: {point, normal}, ...})` to bring the visible index pad to a surface, with the normal directed out of the part.

To use the same fingers in the full figure and a close detail, set a per-arm `person` callback in `drawHand`. It receives the view, solved arm and skeleton. Draw the detailed hand at `arm.W` with `forearm: false` so the figure supplies its sleeve.
