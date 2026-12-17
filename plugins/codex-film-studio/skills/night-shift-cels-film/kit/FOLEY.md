# Spotting sound on held cels

At normal speed, mark the actions a viewer should hear. Step through the drawing changes. Write down the first frame a sole bears weight, two pieces meet, or a moving part reaches its stop. A held drawing can sustain room tone or a ringing tail. A new exposure needs a new attack only when the object makes one.

Choose recordings by material and distance. A close mechanism can have finger contact, friction as the part moves, and a short hard stop. An exposed room can cut to a muffled version of the same outside ambience. For a passing body, follow its position and apparent size. Give an unpowered glide time to pass in quiet. Use several strokes from a take for repeated motions, preserving differences in pressure and decay.

Copy licensed recordings into the production and enter the cues in content/foley.json. For each cue supply:

| Field | Meaning |
| --- | --- |
| label, file | Audible action and project-relative recording path |
| frame | Zero-based picture frame for the acoustic landmark |
| source | Start and end of the excerpt in source seconds |
| contact | Source time of the actual impact or maximum air displacement inside the excerpt |
| peak_dbfs | Peak level of this cue before summing |
| speed, pan | Optional playback ratio and stereo position from −1 to +1 |
| highpass, lowpass, fades | Optional filter cutoffs in Hz and attack/release lengths in seconds |

Use the film's frame rate. Mark the acoustic landmark inside each recording before aligning it to the drawing. Keep enough audio before the mark for the approach and after it for the material to ring. Keep the author's name, title, source URL, license and edit notes with the recording. Run `python scripts/material_foley.py` to audition audio/effects.wav while spotting. The starter mixer reads the same cue sheet when you build the full soundtrack.

Check an isolated effects pass against picture, then replay those timecodes in the full mix and in mono. Check the closest contact, the quietest line beneath movement and one held pose. If a voice gets buried, reduce the competing layer over that phrase. Record which checks used playback and which used meters or transcription.

If a good solo take disappears under the score, compare the passage with the effects enabled and muted at the same monitor setting. A short, gradual dip in the competing music can expose the attack while the surrounding phrase carries on. Check that the music recovers naturally between gestures.
