# Recording the paper theatre

Spot effects against the locked picture with the music muted. Step through a close shot and mark the first frame on which the edge separates, a fastener seats, or an object takes weight. Use the exposed puppet pose when its joints move on twos. A camera crossing a gutter, a printed label, and an unmoving pin can stay quiet.

| Visible action | Sound edit |
| --- | --- |
| A sheet lifts or tears | Start the quiet fibre rub while the hand is moving. Put the rip on the separating edge. Let it fall away when the edge clears. |
| A pin or stamp seats | Align one short, dry onset to contact. A heavier stamp can use a softer body underneath the same strike. Two audible knocks suggest two strikes. |
| A hand turns a crank | Read the return stroke from the picture. Cut different excerpts of one turning mechanism and follow the visible cadence. Carry water, wheels or another resulting sound as a separate layer. Fade each when its cause leaves the shot. |
| A vehicle or person passes | Identify approach, closest position and departure. Preserve the recording's change in distance and follow the screen direction. A far shot needs less high-frequency detail than a close-up. |

Cut from original recordings with traceable credits. Write the file, source in/out, audible contact within the take, picture frame, speed, gain, fades and perspective into the cue sheet. The renderer places the excerpt at `frame / fps - (contact - source_in) / speed`. Times are seconds except the zero-based frame. Keep the tail across a cut when the object remains audible there.

Copy the empty [cue sheet](content/foley.json) into the film. For each action add an entry with `file` (relative to the sheet), `frame`, `source` (two seconds values), `contact` and `peak_dbfs`. Optional keys include `speed`, `pan` (−1 to +1), `highpass`, `lowpass` (Hz) and `fades` (in and out in seconds). Run `python scripts/render_foley.py content/foley.json audio/foley.wav` after voice timing exists. A moving point source can use two pan endpoints in `travel`. For a recording dominated by one hard spike, `soften_db` rounds the transient before peak matching so the quieter material comes through. Leave this at zero for a clean metal strike. All layers start at picture frame zero.

Solo the effects at normal speed. Check that the number of visible contacts matches the number heard and that the loudest action belongs to the closest object. Play again with voice and music, then fold down to mono. Check a quiet line through the busiest effect, the stop between two movements and the last decay. Measure the final AAC separately. Record audible observations and meter readings separately. Keep source takes, credits, cue sheet and isolated effects with the edit.
