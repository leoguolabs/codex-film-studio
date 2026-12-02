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

For a walk through a frozen scene, install NumPy, Pillow and ModernGL in the
production environment. Use a local OpenGL 3.3 context (set GL_BACKEND=egl on a
headless Linux host with EGL). Build your own geometry in metres with
`geometry.Mesh`, then register it once with `optics.Camera.add(name, mesh)`.
Set `indoor=True` and place `key` at the actual interior light. Set `center`
and `radius` to enclose the set for the shadow pass. At each frame call
`camera.shot(name, eye, target, fov, grade)` with the observer's new position.
The renderer resolves depth, surface normals, shadows and two inks before
upscaling. Keep the witness, gripping fingers and evidence fixed in world
coordinates during the move. Use the same mesh for the casebook evidence plate.

Typeset each evidence page at print size. Use `folio.turn_leaf` with separate
front and reverse images and a fixed spine position. Match a recorded page sound
to the turn. Preserve the dynamic contrast between walking, witness voices on
darkness, the printed reveal and the end card. Measure both integrated loudness
and loudness range on the encoded film.
