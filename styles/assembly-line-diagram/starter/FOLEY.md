# Sound at the workbench

Spot the film at picture speed, then step through each contact. Write down what moves, what it touches, and the first frame that produces a sound. A shaft can turn quietly for several seconds. Give the audience one contact they can follow into the next room.

## Find the sound inside the take

Choose a recording with the right material and gesture. A mechanism can need three excerpts: an engagement, free travel and a release. A long friction stroke needs its actual changing pressure. Listen for the leading edge inside the recording. Keep the approach before it and enough decay after it. Save the source, creator, license, URL and the excerpt you used. Identify any material substituted for the object on screen.

In `content/foley.json`, give each cue its picture `frame`, source `file` relative to the project, `source` range in seconds, and `contact` time within the original file. The renderer aligns this sample to the marked frame after applying `speed`. Set `peak_dbfs` for that particular gesture. A small `pan` follows its position. Optional `highpass`, `lowpass` and `fades` in seconds shape the cut. When an isolated spike hides a sustained rasp, set an optional `body_dbfs` below the peak ceiling. This raises the active body and rounds only the loudest samples. Keep short strikes free to ring.

## Carry the sound through the cut

On a close-up, let the scrape change pressure or the struck part ring. As the camera retreats, lower its level, narrow its stereo position or soften the upper frequencies. Stop the friction when the parts separate. Give repeated contact a physical reason for its rate. When the load changes, choose another region of the same take. Let a held room go quiet when its job is done.

## Check it on the picture clock

Run `python scripts/material_foley.py` to audition the effects on their own as soon as the picture timing exists. Run `python scripts/sound.py` with the authored picture cues, score and recordings. A populated Foley sheet supplies the effects stem. Solo that stem at the first contact, fastest passage, release and final hold. Then play those passages in the full mix at speaking volume, including in mono. If a contact disappears, make space near it in the score or shorten competing tails before raising the whole stem. Listen to the encoded film as well as the working WAV. Preserve the voice, music, effects, source cuts and final mix separately.
