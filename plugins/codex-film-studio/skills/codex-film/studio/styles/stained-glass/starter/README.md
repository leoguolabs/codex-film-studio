# Build a glass-window film

Copy this directory to an empty production. Edit film.json and film.js. Render on macOS with Swift, WebKit/WebGL2, Python, NumPy, SciPy, SoundFile, Kokoro ONNX and FFmpeg. The renderer uses a local embedded canvas. It stores individual 1280×720 frames at 24 fps. Use an empty or new --cache when the art changes.

film.json takes title, duration in seconds, camera as [[time,[worldX,worldY,zoom]],...], and light as [[time,phase],...] with 0/1/2/3/4 denoting dawn, noon, afternoon, dusk and night. Lancet centres are −510, −170, 170, 510. Wide framing is around [0,170,.5], single panels around [centre,210,1.36], and a detail near [centre,actionY,2.8]. Leave the stage in darkness for a few frames as the beam opens. In state(t,film), set each lancet to {draw(P,i){...},bars:[heights]}. Inside draw, x is local about the centre, y runs from −320 to +640, with about 220 units of useful width. Render both transmission and opaque geometry via P.piece(path,COL.gold,{id:3,lead:4,matW:6,wash:.3,paint:g=>{...}}). Give every separate piece a stable integer id. Path2D, smooth, ellipse, circle, brush, line, the palette COL and paint helpers live in engine/glass.js. P.save()/restore()/translate()/scale()/rotate() update both layers. Draw details with P.piece instead of unpaired canvas outlines. roundel(P,0,-150,65,COL.sky,id) in engine/window.js draws a framed medallion. Place a newly drawn emblem inside it. Use P.surf(path, colour) for opaque iron.

Use daylight, keys, ray, paneTime and floorView from engine/day.js. In the floor shot choose a camera position based on the projected subject: X = paneCentre + localX + (900−subjectY)×s.sx; Z = (900−subjectY)×s.sz. floorView(s,X,Z,zoom) changes the view to the flagstones. The projection reverses orientation. Pick a broad enough framing at the entry and follow the projected centre. For a luminous source use s.pts=[[worldX,worldY,radius,strength,[r,g,b]],...]. To carve the stone, s.inscription=[[text,size,offsetY],...], s.gild=0…1 and s.sweep=[worldX,width,intensity,806]. Compose an ending in the returning wide and at the carved inscription. A scar or a few soldering sparks should follow a real change in the subject.

Set lines to [[startSeconds,spokenEnglish],...]. Keep each line under about 65 characters and test its width. Set notes and effects to arrays of [seconds,instrument,MIDI pitch,duration,amplitude,optional stereo pan]. Instruments are organ, recorder, harp, bell, glass, slide and crack. Compose a distinct phrase with breaths and cadences. Optional silences are [[start,end],...]. Set KOKORO_MODEL and KOKORO_VOICES to the local Kokoro v1 ONNX and voice bank. Run python sound.py. It retains the takes, timings and separate stereo stems. Future picture edits can use these files without the voice service. Write English titles and captions.

Run python render.py --frames 18,120,240 --cache checks, inspect the pictures, then python render.py --cache frames-v1 --output first-cut.mp4. The encoder waits for active FFmpeg processes. For a blind transfer, archive the initial movie before any comparison. Retain the project, voice and mix, and verify the full encoded video.

For a Gemini score, generate an instrumental for each film in Google Gemini. Retain the original audio-bearing file and its prompt. Conform the music to the locked picture and leave space for the voice and glass contacts. Preserve the voice and Foley stems, copy the video stream into the new master, and check its timed video-packet hashes and the encoded loudness.

For a raised sill, table or metal object, set `state.receivers` to a function
taking a surface painter. Call `top(height, contours, colour)` with room-space
[X,Z] vertices and `front(depth, contours, colour)` with [X,H] vertices, in
painter's order. Inner contours cut holes. A top samples the same current pane
and sun direction as the floor. The opaque front receives room light.
For imported voice takes, give `film.json` one local path per line in
`voice_files` (null selects synthesis). Use `recorded_notes` and
`recorded_effects` for [start seconds, WAV path, gain] entries.
Set `mastered_mix` to true to retain a previously mastered mix’s dynamics during encoding.
