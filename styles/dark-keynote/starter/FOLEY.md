# Sound for a keynote interface

Play the shot once with speech and mark the few changes that deserve a sound. Step through those changes at the project frame rate. A pointer pressing down, objects starting to move, objects meeting a stop and the panel disappearing can happen on four different frames. Choose the frame the audience can see. Group a dense field into a few audible landings. Let the last one establish that the operation has finished.

Choose a material for each family. Try short wood or a finger tap for a tactile control, a lightly damped metal fitting for a register lock, and a brief cloth or paper movement for withdrawal. A light pass can play silently. Cut several real attacks or change the source region and pressure as the distance changes. Keep edges softer on background objects. Save the clearest attack and a short quiet lead-in for the decisive operation.

Record the owner, source URL, licence, filename, modifications and hash for each take in the production. Keep only material you can redistribute in a downloadable project. In the waveform mark the entry, the first audible contact and the end of the decay. Keep the approach if the picture gives it room. The contact should remain registered when the take changes speed.

## Mix a marked recording

In the project's content/score.json add events with kind `marked-contact`. Each event supplies `frame` (zero based), `wav` (relative source path), `source_in`, `source_contact`, `source_out` (seconds in the original take), and `peak_dbfs` (peak before panning). Optional fields include `speed`, `pan` (−1 to 1), `lowpass_hz`, `fade_in_ms` and `fade_out_ms`. The mixer places the marked contact on its picture frame. The approach may start earlier. Read the script's boundary error if the tail crosses the end of the film.

## Check the exported sound

Solo the effects over picture. Check the first audible attack against the marked frame and let the tail finish before the next foreground event. Play dialogue with the music and effects, paying attention to the ends of words and clustered clicks. Reduce the competing layer or thin the group. Check the fold-down to mono and the encoded mix for loudness, true peak and speech intelligibility. Keep separate music, effects and speech stems, the cue sheet and the source credits. Record measured results and any listening notes separately.
