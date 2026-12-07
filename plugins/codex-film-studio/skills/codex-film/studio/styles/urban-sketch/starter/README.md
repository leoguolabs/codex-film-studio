# Render an original pen-and-wash page

Edit `src/film.js`. Export W, H, duration (seconds), sources (arrival origins with x,y,t,v and optional R), paint(page), camera(t), action(ctx,t,{wet,cam}), optionally edge(x,y) (positive inside) and spatter (RGB). A 3200–4500 px sheet gives room to move. Camera z is calculated for a 1920-wide picture. The world moves on ones. For the figures quantize pose and boil to floor(t*12); anchor props with the returned projected hand.

Import helpers from `engine/stage.js`. page.line(points,{at,dur,w,smooth,alpha,over,wob}) records the draw time of each stroke. page.wash(points,hex,{a,j,edge,dx,dy}) paints the colour layer. page.clear(points) reserves white and removes distant ink. page.pigment is a Canvas2D context. Engine exports include ellipse, spline, foliage, dab, figure, drawPrims, handwrite, penStroke, drawPen, sketchShape, ease and cameraPath. Each camera key is [second,cx,cy,z,rollRadians]. figure(look,pose,{x,y,S,yaw},{seed,boil}) returns primitives and hand.L / hand.R. Supply RGB arrays for skin,top,bottom,hair and shoe, with optional pants, hairLong and sleeve. Pose.handR and handL are 3D targets relative to the ground in body-height units. drawPrims(ctx,prims,{color,ink}) accepts 0..1, and ink can be a per-primitive progress callback. Use a stagger when drawing a new person. handwrite(ctx,text,x,y,size,progress,{font:'Reenie'}) writes a field note; Caveat is the default.

`python3 scripts/render.py --stills 0.5,4,10 --out stills` prints a local URL. Open it in a WebGL2 browser. It deposits one JPEG per time. For the full movie use `python3 scripts/render.py --out media/film.mp4` and open the new URL. The browser renders each frame offline and submits it to the local compiler. The encoder waits for other FFmpeg processes. All drawings and accepted audio stay in the project.

For the supplied music and voice tool install requirements.txt, FluidSynth and FFmpeg. Put a licensed General MIDI bank in instruments/GeneralUser-GS.sf2 with its license, or pass --bank. Supply English speech through Kokoro ONNX 1.0 with matching voices-v1.0.bin. Pass --models to select the model directory. Retain accepted takes. Write sound.json with duration, bpm, lines ([{at,text}]), voice (Kokoro ID), key-independent chords (one per 3/4 bar, an empty list for rests, otherwise [bass MIDI note, upper notes...]), lead ([absolute beat,length in beats,MIDI note,velocity]), instruments (three zero-based GM programs), and foley ([kind,seconds,duration,gain,pan]). Kinds are pen, brush, rub, step, water, tap, air. Music and Foley can also be authored separately. Run `python3 scripts/audio.py`; it exports WAV stems, mix and English SRT. Leave time for the measured speech. Supply the accepted audio/mix.wav before the final encode.

For commissioned music and recorded object sounds, follow [Score the street action](SOUND.md).

For the opening portrait, pass the array returned by `figure` directly to
`drawFigureInInk(ctx, actor, progress, colour)` from `engine/performance.js`.
Its return value is the visible nib position in page coordinates, or null once
the stroke sequence ends. Apply the paper camera once to both nib and figure.
When two hands hold a circular object, `circleBetweenGrips(actor.hand.R,
actor.hand.L, radius, side)` locates its centre from the actual projected
hands. Choose a reachable pose, register the support to the final rim, then
keep the object on that support as the performer withdraws. Inspect the frame
before contact and the first frame on the support.

Check the full bounds of the final inscription against the painted edge with
`isClearPaper(edge, [left,top,right,bottom], clearance)`. Include the ink height,
descenders and the second line in those bounds. Inspect the encoded final hold
at playback size and move any lettering that crosses the spatter.
