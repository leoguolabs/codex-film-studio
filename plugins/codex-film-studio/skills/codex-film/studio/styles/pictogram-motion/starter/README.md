# Build an English sign film

Use Node 20 or later, Python 3.11, FFmpeg and an English Kokoro ONNX model and voice bank. Run npm ci and install requirements.txt in a virtual environment. Supply KOKORO_MODEL and KOKORO_VOICES for new speech. Keep audio/take-*.wav and their JSON receipts for offline rerenders. Native macOS speech dependencies can use espeak-ng.

Fill film.json. duration is seconds at 24 fps. channel is the top-left identifier; ticks defaults to 12. Each shot needs at (seconds), id and hue (navy, teal, sky, coral, ink, yellow). Give each a seed, clock, chapter and state where appropriate. Optional fields include spread (typically .35–.9), density (.35–.55), set (round or angular), speed (row drift), stage [cx,cy,r], bands (true for sliced entrance), wipe (rows, cols, split, slide, quarter or flip), blur (array of local-time intervals), hud, and hit (sound at entry). The incoming wipe spans the 0.12 seconds before the cut through 0.26 after it. For a type composition supply lines (array), sub, tag, kicker, x, y (first baseline), px, subPx and maxWidth. Keep the hero and column apart. A chapter band or wall needs its own composition.

Implement paint(ctx,shot,localSeconds,kit) in draw.mjs. The pattern has already been drawn. Coordinates use the 1920 × 1080 plate, custom art is drawn in full canvas coordinates, then title, HUD and captions are added. Kit exposes P (current palette), PAL, CREAM, INK, E, inv, mix, rgba, clamp, lerp, hash; disc(ctx,x,y,r,color), ring(ctx,x,y,r,width,color), seg(ctx,[x,y],[x,y],width,color), rrect(ctx,x,y,w,h,r,color), poly(ctx,points,color), label(ctx,text,x,y,size,color,align='left',face='mono'), stage(ctx,x,y,r,P,t), and t for absolute seconds. P.t contains five colours, P.fg the contrasting type. Raw Canvas2D paths, clips and transforms can draw any new symbol. Avoid huge drawing loops beyond visible bounds. Draw grounded wide shots with architectural rails or floors; a wall or belt should truly fill the camera, using its full range of scale. Keep motion consistent across a cut.

cues contains {at,say,lead,voice,speed}. Use a short upper English cue and the precise spoken sentence below it. Default voice bf_emma, speed .94. For longer sentences use a shorter take or supply more time. The editor measures each take and rejects overlap. score takes bpm, seed, chords (array of four-beat harmonies, each [bassMidi,upperMidi,upperMidi,upperMidi]), rests (second intervals) and events, each [seconds,kind,midiPitch,gain,pan]. Kinds are click, roll, slide, brush, hiss, ring, thump and snap. Compose the chords, meters of activity and accents around the action.

Run python build.py --audio-only, inspect audio/timed.json, then node render.mjs START END directory for a frame proof. Frame ranges are half open. Run python build.py --picture-only --out title.mp4 for the final encode. python build.py --out title.mp4 builds both stages. node render.mjs requires npm ci. The encoder guard waits for running FFmpeg jobs. Inspect real title, action, silence and end frames. Keep the original first MP4 when performing an independent style trial.

Measure the encoded AAC, particularly the first percussive transient. If the codec raises its true peak above the intended ceiling, set score.headFade to a short fade duration in seconds and recheck. Keep a quiet interval around an important short spoken instruction; reduce the material accents at the source if they cover its consonants.

For the release mix, follow [Scoring a moving sign](SOUND.md). Keep draft percussion separate from the retained performance and the recorded contacts.

For shared props, define a pose with x, y, angle (radians) and scale. Draw
under `kit.withPose(ctx, pose, draw)` and locate wrist contact points with
`kit.socket(pose, localX, localY)`. `kit.limb(shoulder, target, upper, lower,
bend)` resolves a joint and the reachable end without stretching the segments.
An imported narration cue can set `recording` to a project-relative WAV.
The sound edit accepts optional `mix_ride_db` time/gain pairs before the loudness master.
