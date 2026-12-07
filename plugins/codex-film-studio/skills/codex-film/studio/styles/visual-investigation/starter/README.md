# Evidence desk kit

Use Python with Pillow. Import Desk from scripts/desk.py. Call plate with a Pillow image and an (x, y, width, height) box. Place a tag immediately above it. Author the timing and editing for the new source record. Each Desk.image is a 1920 × 1080 RGB frame. Pipe the frames to the serial FFmpeg wrapper with matching frame rate and dimensions, and mux the conformed audio. The fonts and their OFL licences are included.

Use the returned plate view to put a ring or leader on an observed source pixel.
For a moving magnification, decode one frame and send that same image to both
plates. `detail_region(image.size, observed_point, source_width, plate_aspect)`
selects an in-bounds enlargement. Pass it to `plate(..., source_box=region)`.
Call `view.point(observed_point)` on each plate to register both ends of a
leader. Check `view.visible(point)` before drawing an annotation. For a scan,
pass the word bounds in original page pixels to `highlight(view, bounds, progress)`.
The quote font is available as `face='quote'`.

Drive a displayed source clock from the decoded frame timestamp. Label replay
and omitted intervals. Keep the clock and the source frame on the same time
basis. On the final evidence map, link the source, its enlargement, the
measured interval and the finding. Keep the closing credits on a separate beat.

Use `python scripts/levels.py voice.wav score.wav final.mp4` to measure each
recording and the encoded export. In a Python mix, `levels.gain_db(path, lufs=target)`
returns the gain for a voice or score, and `peak_dbtp=target` works for a brief
recorded key strike. Use separate targets for the foreground and bed, ride them
through the sound-only holds, then remeasure the final MP4 and its quiet passages.
