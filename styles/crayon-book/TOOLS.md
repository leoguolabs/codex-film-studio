# Crayon Picture Book · executable package

Create with `python3 scripts/new_film.py NAME --style crayon-book`.
Run `npm ci` then `npm run proof` inside the external project.

| Module | Public tools |
| --- | --- |
| `lib/book-camera.mjs` | `bookCamera` |
| `lib/book-motion.mjs` | `bookMotion`, `leafStrips` |
| `lib/contours.mjs` | `roundCorners` |
| `lib/desk.mjs` | `deskTexture`, `shadeSpread` |
| `lib/leaf-raster.mjs` | `rasterizeLeaf` |
| `lib/material.mjs` | `registerWaxFont`, `W`, `C`, `clamp`, `ease`, `paperTexture`, `Wax`, `composite` |
| `lib/performance.mjs` | `performance`, `reachArm` |
| `lib/page.mjs` | `createSheet`, `pageStudy` |
| `lib/scene.mjs` | `drawStyle` |

The runtime handles frame export, accepted audio import, mixing, captions and
encoded-file checks. `src/scene.mjs` is the story extension point.
`content/production.json` is intentionally empty. Read `PRODUCTION.md` in the
created project for the executable contract. The source font inventory, hashes
and license paths are in `starter/fonts/manifest.json`.

Material diagnostics exercise tools; they do not reproduce a prior story.
Use an external sealed source bundle for original-sample reconstruction.
See [reproduction](../../methods/reproduction.md).

`page-turn` layers connect the retained projected leaf geometry and rasterizer
to the executable timeline. Supply declared `frontFile`/`backFile` images,
`x`/`y` hinge, `width`/`height`, local `start`/`end` frames, optional `curl` and
`profile` (`rounded` or `hinge`). The source-page image stays attached to the
curved sheet; occlusion and face selection follow its projected strips.

Use `npm run doctor`, `npm run preview -- --start 0 --end 96 --width 640`, `npm run build`, `npm run verify -- media/film.mp4` and `npm run serve` in the independent project. Frame ranges use the production FPS. Original-source availability and rebuild scope are listed independently in [the capability table](https://github.com/leoguolabs/codex-film-studio/blob/main/styles/README.md#capabilities--能力与网页).

## Drawing on a sheet

Set a shot's `page` to an object containing `width`, `marks` and an optional
`wash` and `camera`. The sheet has a 16:9 aspect ratio and defaults to 1280
drawing units wide. `layers` can hold titles, images, groups of overlays or a
top-level page turn above it. Existing shots with only `layers` use their
original renderer.

- A `line` mark takes `points`, `stroke`, `width` and optional `draw`.
  A `form` closes its points and adds `fill`, `angle` (radians), `pressure`
  (0–1), `tip`, `overrun`, and a separate `colour` interval. Use
  `stroke: null` for an unoutlined form. Coordinates, tip and line widths
  are page units. `seed` fixes the pressure pattern on the form. `knockout`
  clears earlier pigment underneath a coloured foreground shape.
- Timing pairs are shot-local frame numbers. At the first frame no distance
  has been drawn. At the second frame the pass is complete. An omitted
  `draw` shows the finished mark immediately. `colour` defaults to `draw`.
- Set `reserve: true` on a mark to lay transparent wax. A later reserve
  with `carve: true` lifts wax along its path. Ordinary coloured wax also
  repels the brush according to its deposited coverage.
- A wash takes `bounds: [x,y,width,height]`, optional polygon `points`,
  `draw: [start,finish]`, `bands`, `seed` and RGB `transmission` in 0–1.
  Alternating passes overlap and granulate on the paper. Use a held camera
  when the audience needs to follow the wet edge.
- `camera: {x,y,zoom}` centres on a page point. Zoom 1 frames the sheet
  for a 16:9 output. A narrower or taller output crops to cover its frame.
  The camera samples the page after the wax and water have interacted.
- The profile's `page.reliefGain` adjusts the visible paper in this pass.
  For a custom composition, `createSheet(profile)` returns a reusable
  `paint(page, localFrame)` function. It reuses its canvas on the next call.
  Copy a finished image before drawing a second page for a book turn.

Run `node scripts/check_wax_page.mjs` in the project for the dry, wet and
seek checks. Inspect the diagnostic with `npm run proof`, then review the
same stages with the production's actual drawings, camera and sound.

## Timing an actor

Build a sampler once with `performance({channel: [[frame, value], ...]})`.
Call the returned function with the shot-local frame. Channel names and units
belong to the actor. For instance, a neck angle can be in radians and a hand
target in page units. Each channel holds its first and last values outside
its time range. Equal consecutive values hold a pose for that interval.

`reachArm(shoulder, target, upper, fore, bend)` solves a two-link arm in
the plane of the drawing. Positions are point pairs, lengths are positive and
`bend` selects one of the two elbow positions with +1 or −1. Draw the sleeve
through the returned `elbow` to `hand`. Hold the same bend side across a reach.
The `reachable` flag reports whether the arm can actually touch the target.

Run `node scripts/check_performance.mjs` for curve and contact geometry.
Inspect silhouette, timing, balance and hand shape in an authored action clip.

## Keeping a head on model

Use the shared registered face model in `tools/runtime/face-model.mjs` for
recurring illustrated heads. The generated project's `PRODUCTION.md` gives the
asset and pose contract. Use a whole head for each authored view and registered
local cels for eyelids or mouth changes. Put the pivot where the skull joins the
neck. Draw the hand above the head only when the action calls for that occlusion.
Run `node scripts/check_face_model.mjs` in a fresh project. Its asymmetric
calibration shapes test registration, expression bounds and camera transforms.
Use the actual cast for the shot and motion review.

For a registered cast, the normal full build requires `face_review` samples
and a calibrated threshold, then checks the encoded movie before delivery. Use head placements after
the final camera transform. Keep intentional hand overlap in the sample labels
and inspect the paired drawing before adjusting a threshold.
