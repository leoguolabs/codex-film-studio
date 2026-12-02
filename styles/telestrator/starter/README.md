# Make a sports breakdown

Use Node 20+, Python, FFmpeg and ffprobe. Run npm ci. Study your own source before selecting the contact frames and writing narration. Author scene.mjs exporting the integer frame count as frames and an async draw({x,ink,tv,img,t,n}) function. Work at 1920 × 1080. tv.sting(t, title, brand, deck), tv.bug(initials, show, mode), tv.score(left, score, right, minute), tv.board(), tv.type() and tv.sub() draw programme graphics. Use ink.ring(x,y,r,col,progress,t,{beam:true}), ink.marker(points,progress,col,width,{dash:[18,14],arrow:true}), ink.spot() and ink.tag(). img(path) loads and caches frame files. Use a cropped plate and its annotations inside the same transform. Validate the geometry for each angle.

Run node scripts/render.mjs scene.mjs renders [first] [exclusiveLast]. Rendered JPEGs are numbered from 00000. Build and retain the English audio mix and source ledger. Use python3 scripts/ffmpeg_serial.py -- -framerate 30 -i renders/%05d.jpg -i audio/mix.wav -c:v libx264 -pix_fmt yuv420p -crf 17 -c:a aac -b:a 192k -movflags +faststart -shortest final.mp4. Use the same guard for ALL FFmpeg operations so current encoders finish first. Check the encoded frame count against frames.

For a blind transfer copy this kit to a new working directory. Select a new sports question, find licensed genuine moving footage, verify facts and make the full first film before opening any reference film, gallery or other production. Keep the first export and its SHA-256. Afterward compare every decoded reference and output frame by shot role in both directions. Keep pairing indices, metrics, outliers and revision notes. Report machine coverage and which frames, sound and playback you actually inspected.

tv.dataCard(elapsed, options) draws the gridded timing page. Supply title, kicker, three rows of {label,detail,value}, the zero-based highlight row, and optionally a decoded image with a four-number source crop, caption and credit. The function measures the selected value before drawing its oval. For verification, copy the reference and output audits into a review workspace. scripts/compare_roles.py reads two frame_audit.py scan directories, a JSON interval map and an output directory. The map has reference_to_output and optional output_to_reference lists; each row contains a role, source half-open frame interval and counterpart half-open interval. Write the separate reverse map when the two edits reorder or reuse a function. The tool checks every source index, produces two CSVs and paired thumbnail sheets.

Use `cameraView(sourceRect, screenRect, {zoom, focus})` from
`engine/views.mjs` for every action plate or synchronized split. It preserves
aspect ratio. `view.paint(context, image)` draws the crop and
`view.point([sourceX, sourceY])` registers the foot, ball, or field marking
to it. Draw the ellipse in delivery coordinates after the crop, keeping its
line width consistent between magnifications. Label two cameras or two crops
according to the source. Read frame times from the original presentation timestamps.

For a pitch-to-overhead move, identify four fixed points on the same real plane.
`planeMap(sourceCorners, destinationCorners)` projects a source point at the
current camera pose. `paintPlane(context, image, sourceCorners, map)` draws the
corresponding photograph. Use that very map for the lines, anchors and chalk
which replace the picture. Label unsurveyed geometry as a diagram.
Supply optional sport-specific paths as the fifth argument to `tv.sting`.
Pass `{scoreVisible:true}` to `tv.sub` when the score strip shares its row.
