# New Hologram HUD film

A `wireframe` takes local `vertices` as [x,y,z] triples and `edges` as pairs
of zero-based vertex indices. Set its screen centre with `x` and `y`,
`yaw`, `yawTo` and `pitch` in radians, and `scan: true` for a moving scan
band. Add a separate `projector` layer with a positive `radius` beneath
the subject. Each component can move independently in a group. For a scan that progressively reveals real wires, pass `scan: {axis: "y", range: [-90,90], startFrame: 0, endFrame: 48}`. Share that range across the parts. Set `origin` to the component’s translation in the model before projecting, and use `projectHudPoint(point, yaw, pitch)` from `lib/projection.mjs` for leaders, brackets and the loupe target. Add the same origin to that local point before projecting. Set headings and large results in bundled Rajdhani, telemetry in Share Tech Mono. The `heading` layer takes `text`, `size` and optional `tracking` for a widely spaced Rajdhani Light title. A `readout` layer takes `title`, `value`, `unit`, `detail`, `width` and `height`. Use `firstStableFrame(samples,{target,tolerance,holdFrames,startFrame})` from the projection module to resolve a value after consecutive measurements stay within the chosen tolerance. It returns the first qualifying frame, or `null` when the trace never settles. Set `divisions` on a projector for a graduated ellipse and `opacity` on individual wireframes to keep a locked component distinct from its housing.

In the independent project, run `npm ci` and `npm run doctor`. Fill
`content/production.json` with your frame rate, duration, shots and audio
(or set `silent: true`). Put the material layers inside each shot's `layers`
array. Use `npm run preview` for a timed excerpt and `npm run build` for
`media/film.mp4`. PRODUCTION.md documents the timeline, text, image and
group layers. Extend `src/scene.mjs` for subject-specific drawings.
