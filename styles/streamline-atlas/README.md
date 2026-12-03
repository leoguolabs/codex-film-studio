# Drawing a new chart

Explore the two engraved plates, both films and their recorded sound in [Wind & Water](https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=en) · [风眼与潮汐](https://leoguolabs.github.io/codex-film-studio/styles/streamline-atlas/showcase/index.html?lang=zh).

Use Python 3.11 and the packages in requirements.txt. Supply your own scene.py with FPS, FRAMES and picture(t), which returns a PIL RGB image. Place your authored or sourced terrain and velocity data in the production. For a flat map use a north-up uint8 RGB array and its (west,south,east,north) bounds in consistent planar units. A few thousand pixels across preserves shore detail. Use layered contours, hatching and fine double coastlines.

Build a float32 grid of east/north vector pairs, with north at row zero, sampled from the source data or stated model. Use chart.camera(center, span, tilt, heading) and chart.engrave(plate, bounds, grid, grid_bounds, H, span, t, breaks). Five ascending speed breaks use six ink colours. The defaults produce 1920 × 1080. Keep tilt below 70 degrees. Breaks, wind units and the printed legend must agree. Use chart.project for ground anchors, chart.label, chart.cartouche and chart.caption for type. Draw land markings below the paths and important readings above. For close views, generate the field grid around the current viewport with generous margins.

Render a proof with python render.py --still 0. Run python render.py --jobs 3 for the numbered high-quality frames. Supply a 48 kHz audio/mix.wav, then run python render.py --movie. The included gate waits for other FFmpeg processes before encoding. Keep accepted audio and source inputs available for offline rebuilds.
