# Direct a two-ink inquiry

Choose one event that a witness and a surviving document describe differently. Make a floor plan. Position the observer, witness, light source and disputed object before cutting the scene. Build the room and its lighting for this production.

After the first render, install PyAV and NumPy for the picture scan. These commands use production-local movie names.

```sh
python -m pip install av numpy
python scripts/scan_stream.py reference.mp4 reference.csv
python scripts/scan_stream.py first-cut.mp4 first-cut.csv
python scripts/pair_frames.py reference.csv first-cut.csv shot-ranges.json comparison
```

Fill the blank `shot-ranges.json` before pairing. Give each entry a `role`, a `reference` interval and an `output` interval. Use zero-based start and exclusive end frames. In each stream the ordered intervals must cover all presented frames. Keep the sheets, thumbnails and notes in this production directory.

Listen to the first footfall, a hand touching evidence and the turn of the page with the picture running. Keep the music performance, dialogue and physical effects on separate tracks.
