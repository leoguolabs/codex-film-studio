# Making a plate

Copy the kit into a new production. Draw in a 1920 × 1080 world at 24 fps. The engine and stage are plain Canvas modules. Use `npm ci` and `npx playwright-core install chromium` for an offline build browser; `COPPERPLATE_CHROMIUM` may point to a local headless Chromium build. Install the Python requirements in a Python 3.11 environment. The retained WAV takes suffice for rebuilds.

## Drawing

Author `buildSubject({x,y,s})` in subject.js. Return `{ink, regions, focus}`. Put the centre around (960,570), the top below y=190 and the bottom above y=920. Each focus is an absolute `{x,y,r}`, radius typically 25–48. Each region is a shape with `{path,polys}`, obtainable from `B.ring(points)`, `B.ellipse(...)` or `B.shape(svgPath, B.xf(x,y,scale))`. Import B from engine/burin.js. Make one continuous gently bending stroke in `ol0` for the burin to follow; put contours in `ol`, form lines in `h1`, crossing in `h2`, pores in `h3`. Check the first stroke spans at least 120 world pixels. Engrave visible surfaces and their seams with B.hatch, B.stroke or B.contourHatch. Use exclusions to hide far-side strokes. A convincing form should already read at the monochrome hold.

For each microscopy insert, export `buildDetail(key)` returning its own `{ink,regions}` on a separate 1000-unit disc, origin (0,0), radius 500. Redraw the small structure at this enlarged scale, with its own neighbouring tissue and screen-direction continuity. Put a few broken oblique ruling lines behind it. Mark those strokes with the group `rule`. Null falls back to an enlargement of the actual drawing. A vignette can be supplied as `specimen.vignette(ctx,elapsed,coloured)` on the same original coordinates. Describe what the vignette shows on the plate. Only use a scale claim if calibrated.

## Picture and sound

Fill content/plate.json with English title, italic name, plate_no, series, details (focus, name, latin, note, optional seconds), colors (region, color, optional alpha), caption, vignette_label, end (film_title, style_name, imprint, byline, credits), and an original score root MIDI pitch, progression and motif in semitones. The first detail opens at 9.375 seconds. Its default span is 5.625 s, subsequent details 4.375 s. The total length is 25.625 s plus the detail spans. Inspect the overview, first tool contact, flying loupe and print close-up.

In content/narration.json supply the duration, English voice, and lines with id, at, text. Keep each cue inside the relevant event and leave reading time. `python scripts/voice.py --models /path/to/kokoro-models` records new takes and writes cues plus English.srt. Use a Kokoro v1 model and corresponding voices bank. Run `node scripts/render.mjs review/stills 0,68,180,280,485,700` for a partial calibration (use valid indices). Then run `node scripts/render.mjs frames`, `python scripts/sound.py` and `python scripts/encode.py`. The renderer writes content/timeline.json for the audio stage. Change the score for each new story. Turn down any cue competing with the spoken consonants. Preserve the authored source, takes, stems, captions and final video.

For a blind trial copy only this kit. Keep an immutable copy of the first encode before opening another film. Review the decoded result at the burin, peel, ink build, loupe, wash, complete plate and tissue. Track every frame using timestamps and shot roles in both directions when comparing different edits.

## Proof corrections

At frame zero and a second later, check that the freshly cut dark groove and its bright lip are visible behind the burin. Trace an actual bend if a straight cut runs under the shaft. Inspect at loupe scale for ink showing through a foreground part. Reserve some clear paper around a broad silhouette and let the pale base wash show paper between the hatches. Calibrate the uncoloured and coloured plate separately.

A detail can have a world-space waypoint [x,y] for its leader. Route the line above or beside the writing. The footer is cut after the final subtitle slip lifts. If the viewer has too little reading time, add `read_hold` in seconds to plate.json and adjust the narration duration to the resulting film length. The rolled tissue follows that hold. Check the whole frame sequence and the final encoded audio.

The mixer uses retained CC0 Versilian harp, bowed strings and pizzicato samples. Each file and its origin are listed in audio/instruments/sources.json. Supply an original motif and progression per film. Optional `score.cello` entries are [seconds, MIDI pitch, duration]. Keep the low instrument out of the pause before the wash.

For an instrumental score or a sound-only revision, follow [the recorded-score and Foley workflow](SOUND.md). Use the returned recording, align audible material contacts to picture frames and retain the final musical decay.

The first ol0 incision advances by measured distance along the supplied polyline. The tool, lip and shaving use the same position, and the finished incision stays still as the sheet lifts. Preserve the points that describe bends; a denser set of points on one section will keep the same cutting speed.
