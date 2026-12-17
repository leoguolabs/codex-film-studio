# Foley for needle-cut animation

Watch the moving shot with the score muted. Mark the drawing on which the needle first bites, the object changes direction, or two surfaces touch. Use the projection frame number at the film's playback rate. On twos, check the first frame that shows the changed drawing. A camera move or a bright speck can pass in silence.

Choose a recording with the right weight and texture. A metal point can begin with one small tap, continue as a granular drag and fade as pressure lifts. Choose a different contact for a flexible sheet, a hard stop or a wet surface. Take several gestures from different parts of the recording. For a return or echo, reuse the outgoing gesture with less level and a narrower band. Match its delay to the picture when the scene represents a signal diagrammatically.

Listen to the source excerpt and mark its audible bite. Keep the approach before that mark. Align the bite to the contact frame and preserve the natural tail. Thin and lower a distant sound. Let movement travel a modest distance in stereo so it still reads in mono. Where several layers meet, choose one that carries the contact and tuck the others underneath.

## Cue sheet

Copy `foley-template.json` into the production. Set `foley_sheet` in `film.json` to its relative path. Supply a `fps` value matching the projected film and a `cues` array. Each cue carries the following fields.

| Field | Meaning |
| --- | --- |
| `label`, `file` | Action and relative path to the production's recording |
| `frame` | Zero-based frame of contact |
| `source_seconds` | Start and end in the source file |
| `anchor_seconds` | Audible contact in the same source time coordinates |
| `speed` | Playback rate multiplier |
| `band_hz` | Low and high edges of the useful frequency band |
| `fades_seconds` | Attack and release lengths of the excerpt after retiming |
| `peak_dbfs`, `pan` | Peak before stereo placement and position from −1 to +1 |

Run `python sound.py` after adding the narration takes. It writes the effects stem and full mix. Keep source titles, creators, licences, source offsets and any transformations with the production.

## Playback checks

Solo the effects and play across the join from the preceding shot. Check for a cut-off scrape, a repeated identical attack or a tail that survives a visual stop. Then play the same passage with voice and score, in stereo and mono. Listen for both the spoken consonant and the material contact. If they mask each other, adjust the competing band or lower the score through the contact. Decode the release encode, check headroom and the ending, and record which checks involved listening.
