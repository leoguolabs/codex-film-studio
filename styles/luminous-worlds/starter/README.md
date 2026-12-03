# Luminous Worlds production

Place a `field` behind the action with `sky`, `horizon` and optional
`width` and `height`. Interleave authored image plates and vector shapes
with a `route`. Its `points` are the four local control points of a cubic
Bézier curve. The emitted marker follows that same curve from shot start
to end. Adjust `radius`, `stroke`, `width` and `emission` per route.
Use `tools/README.md` for full-frame analysis.

In the independent project, run `npm ci` and `npm run doctor`. Fill
`content/production.json` with your frame rate, duration, shots and audio
(or set `silent: true`). Put the material layers inside each shot's `layers`
array. Use `npm run preview` for a timed excerpt and `npm run build` for
`media/film.mp4`. PRODUCTION.md documents the timeline, text, image and
group layers. Extend `src/scene.mjs` for subject-specific drawings.

Use `plantedStep(distance, {stride, lift, offset})` from `lib/worlds.mjs`
to place a foot in ground coordinates along the direction of travel. Offsets
of 0 and 0.5 alternate the feet. Subtract the body displacement when drawing
in body coordinates. For a still pool, use `waterReflection` with a waterline,
vertical compression, opacity and a path callback enclosing the receiving
water. Draw the same world-space light or subject in its callback, inside
the same camera transform as the subject. Place ripples above the reflection.
