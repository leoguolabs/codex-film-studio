# Draw and render

On a Mac with WebKit, install the Swift command-line tools, Python 3.11+ and FFmpeg. Install requirements.txt in a virtual environment. For a finished soundtrack, follow SOUND.md to retain a Gemini instrumental, mark the attacks in field recordings and write audio/edit.json. Run python sound.py after preparing the English takes. Accepted takes and audio/mix.wav suffice for a picture-only rebuild.

For a MIDI timing sketch, install FluidSynth and set FILM_SOUNDFONT to a licensed General MIDI soundfont. Edit film.json with duration in seconds, bpm, bars and hits. Each bar is [mode, bass MIDI note, upper notes...]. Available modes are bare, groove, drive, build, lift, air, hold, tail. Each spans four beats. Optional holds entries [seconds, durationSeconds, arrayOfMidiPitches] place the sustained string and vibraphone chord on the exact freeze frame. Choose the melody pitches, progression and orchestration for the new story. Hits are [seconds, kind, MIDI pitch, stereo position -1..1] with tap, strike, drop, ring, splash, swish or wash. The generated score.mid and stems are editable.

Fill content/narration.json with duration, voice, lang, speed and lines. Each line has id, at (seconds) and text. Run `python engine/voice.py --models /path/to/kokoro-model-directory` for fresh English takes. The directory holds kokoro-v1.0.onnx and voices-v1.0.bin. Run `python sound.py` to make the master. The pulls and consonants need time between lines. Listen to the mastered speech and the water beat. Retain the sidecar English.srt generated under media/.

In film.js export drawFrame(stage,t,film), t in seconds. Import helpers from ./engine/stage.js. Begin each frame with stage.begin({f,hor,ch,cx,cz,yaw}); use yaw=0 initially. f is focal length divided by frame height, hor is normalized horizon, ch is camera height, cx/cz its world position. x is right, y up, z away from the lens. stage.actor(x,y,z,size,facing,draw) calls draw(ctx) twice in local metres, with +y up, and clips the visible shape and reflection at water level. Use path(ctx,SVGpath), ellipse(ctx,x,y,rx,ry,rotation) and limb(ctx,arrayOfXY,width). Roots of floating subjects belong at or just above y=0. Pass 1 for the usual size and facing. For distant props, enlarge small details that explain the pose.

stage.ring(x,z,radius,opacity) and stage.bead(x,y,z,radius,opacity) draw water light. Use shared contact coordinates for the splash, travelling prop and a performer’s tip. Obtain the image with stage.finish({time,phase,sunX,sunY,radius,vertical,pulse,flash,rays}). time drives clouds and water. phase from 0 to 1 moves the sky to dusk. sunX and sunY are tangent angles, radius commonly .03–.065. To place a sun at screen position (u,v), use sunX=yaw+(u-.5)*1920/(1080*f), sunY=(hor-v)/f. Keep the selected lighting consistent within each tracking setup. vertical sets the steepness of the sky bands (1.2–1.6 wide, 2–2.7 telephoto). Pulse 0–.7 with fast decay on contacts. Return {image,type:ctx=>endCard(ctx,t,[[word,start],...],[credit,start])}; omit type except when the story calls for it. To blur a whip pass, blur only its few moving frames horizontally before compositing the end card.

The stage runs locally in a batch WebKit canvas. No login is required. Place additional drawing source in art/ and import it from film.js. Inspect selected frames with `python render.py --frames 0,15,90`. JPEGs are cached by drawing-source hash. Use `python render.py --output final.mp4` to render all frames and mux the retained master. The FFmpeg wrapper waits for other running jobs. Deliver the MP4, sources, score, cues and optional English subtitles. For independent practice, seal the first encode and its hash before any visual comparison.

Read SOUND.md in the production kit for Google Gemini scoring, recorded water and fibre contacts, the frame-based edit and stem checks.

Keep deck-relative feet, sockets and hands registered with `rigPoint(pose,x,y)`
and `rigSpace(ctx,pose,draw)`. The pose supplies x, y and angle in radians.
`pierced(ctx,outline,holes)` cuts openings in the current drawing while
preserving figures already painted behind it. `holdClock(t,start,end)` pauses
a shared action/water clock and resumes it continuously. A recorded sound
edit can specify `recording`, a project-relative performance path, and
optional `mix_gain` time/dB pairs. The source hash is checked for every path.
Use `hingedLimb(root,target,upper,lower,bend)` for fixed-length arm or leg joints, including folded and fully extended poses. A recorded edit may set `master.lufs`, `master.true_peak` and `master.lra` for its delivery.
Set `voice_from_cues` to true when individual takes own the dialogue edit. The mix then reconstructs the voice on every render, including after changing lines in an earlier wordless cut.
Use `master.aac_peak` for a peak ceiling measured after the 256 kbps AAC encode. The master adjusts only the offending time windows and measures again.
