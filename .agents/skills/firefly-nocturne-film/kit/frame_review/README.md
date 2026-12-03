# Compare all presentation frames

Install PyAV, SciPy, NumPy and Pillow in the review environment. Run the following commands from this directory, with new output directories for each revision.

```sh
python measure.py source.mp4 reference
python measure.py film.mp4 production
python pair.py reference production roles.json pairs
python contact_atlases.py reference production pairs
```

The first two commands decode every picture, record its presentation timestamp and build numbered visual atlases. Their seven measurements use the top 153 rows of a 320 × 180 area-averaged view to keep subtitles from dominating. Dark and bright area use Rec.709 luma thresholds of 24 and 96 on a 0–255 scale. Inspect the original full frame for type, contacts and focus.

Provide roles.json after the independent film has been sealed. It must contain a "reference" array and a "film" array. In each, list consecutive intervals as [startSeconds, endSeconds, shotFunction]. Start at zero and end at the exact duration. Use the same vocabulary of functions for both films, with no gaps or overlaps. A function may occur several times. The matcher admits nearby phases within corresponding intervals, logs signed feature deltas and writes both directions. Pair sheets label every entry. Inspect the worst pairs and motion around the handoff at native speed. Keep objective coverage and perceptual observations separate.
