# Spotting the drawing by ear

Play the locked picture once at ordinary speed. Mark when the nib bears down, a joint seats, paper lifts off its support, or a stamp first leaves ink. Step across each contact and write down the first frame that shows it. A camera move or a piece of lettering can pass in silence. If two parts miss, let the handle travel and preserve the gap.

## Choose the take

Record or license close sounds of the materials on screen. Useful takes include a graphite phrase with real pauses, several folds of paper, dry friction in a joint, and a stop against a wooden support. Retain the uncropped take, its source and licence in the film project. Mark an audible landmark inside each excerpt. For a short tap, use the first physical attack. For rubbing or writing, choose the first loaded stroke and retain its approach. A graphite phrase can cover a run of marks without repeating a short scratch on a timer.

## Place it on the picture

Set the frame rate in `content/foley.json`. Each item in `cues` accepts the following fields.

| Field | Meaning |
| --- | --- |
| `file` | Path to a mono or stereo take inside the project |
| `source`, `contact` | Source in and out in seconds, and the audible landmark between them |
| `frame` | Zero-based picture frame that lines up with that landmark |
| `peak_dbfs`, `pan` | Level of this excerpt and its stereo placement, from −1 left to +1 right |
| `speed`, `highpass`, `lowpass`, `fades` | Optional playback rate, filter cutoffs in hertz and fade lengths in seconds |

The mixer keeps any lead-in before the marked frame. Let continuous travel extend across the cut if the same part keeps moving. Use separate excerpts for the drag of paper, the loaded stop and its release. A close-up can carry more grain. Take level and brightness down as the view widens. A short body impact and a quieter material tail can share one contact.

## Hear it in context

Run `python scripts/sound.py --foley-only` and compare the isolated stem with picture at normal speed. Check one strong contact frame by frame. Fold the mix to mono and check the words on both sides of the contact. Keep repeated strokes irregular and leave air where the mechanism stops. Adjust the excerpt or its envelope if the attack masks a consonant. Give the tail room to finish. Reopen the exported movie and verify the timing, the quiet interval and the last decay. Retain the cue sheet, takes, isolated effects and measurement of the final audio.
