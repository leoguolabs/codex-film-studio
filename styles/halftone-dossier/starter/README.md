# New Halftone Dossier film

Use a `screen` layer for a filled polygon with an ink-dot screen. Supply local
`points`, a `fill`, an optional outline `stroke`, dot colour `ink` and dot
`pitch` in pixels (at least 2). A `stamp` takes `text`, `size`, `ink` and a
shot-local `contactFrame`. Anchor it with `x`, `y` and optional `rotation`.
Its first visible impression falls on the contact frame. Set `tool: true` to lower the rubber block and lift it from the impression. An optional `dot-wipe` grows to cover the full page at its local `contactFrame` and reopens over the following half of its `duration` frames. Across a cut, continue the same timing in the next shot.

Begin an exhibit with a full-frame `case-paper` layer. Set `plate` to `cream`, `cobalt` or `navy`. It carries the fold, paper mottling and two angled dot fields. A `case-headline` at the left uses registered serif lettering, with optional `delay` in frames and `dark: true` for a light impression on dark ink. Reserve the right half for the illustrated witness and an exhibit number. Position a `case-caption` at the bottom center with a short `text` and an optional verbatim `emphasis` phrase. Finish the composition with `print-grain` so paper speckle crosses the subject, type and ink together.

In the independent project, run `npm ci` and `npm run doctor`. Fill
`content/production.json` with your frame rate, duration, shots and audio
(or set `silent: true`). Put the material layers inside each shot's `layers`
array. Use `npm run preview` for a timed excerpt and `npm run build` for
`media/film.mp4`. PRODUCTION.md documents the timeline, text, image and
group layers. Extend `src/scene.mjs` for subject-specific drawings.
