# Art Deco

Original Canvas 2D drawing tools for a lacquer-and-brass animated film. This is a material and figure toolkit, not a completed scene generator. A new subject needs its own drawings, blocking, narration, camera and score.

## Reference and scope

The visual reference is LemoLab's [Art Deco film, Midnight at the Starlight Hotel](https://github.com/lemomo-ai/lemo-opuscar/releases/download/films/art-deco.mp4), from [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar), CC BY 4.0. The reference is landscape; vertical productions must restage depth, scale and safe areas. The toolkit is independently authored and imports no upstream renderer or animation code.

The reference's characteristic combination is precise metallic linework, warm faceted figures, stepped architecture, spatial camera movement, causal physical comedy and jazz orchestration. Gold captions on a dark background alone do not reproduce it.

## Drawing system

- Base: black lacquer `#0D0B09`; deepest black `#060504`.
- Metal: dark brass `#6F5220`, gold `#C9A24B`, warm highlight `#F3D98B`, narrow hot edge `#FFF4D2`.
- Paper: ivory `#F2E8D5`. Paper and faces retain a light endpoint; do not shade them to black.
- Accent: burgundy `#8E1B2E` and emerald `#1D6B57`.
- Form: hard directional planes with a restrained airbrush gradient. Continuous thin lit edges have a slightly wider dark undercut. Avoid a thick uniform cartoon outline.
- Structure: stepped arches with a circular crown, sunbursts, fans and chevrons belong to architecture and props. Do not repeat the same decorative border behind every shot.
- Type: Limelight for short display titles, Poiret One for fine inscriptions, Josefin Sans for readable captions. Load actual fonts before rendering; retain their OFL notices.

## Figures and physical action

Use a slender roughly seven-head silhouette, fitted clothing, small brass fastenings, warm two-plane skin, curved brows, almond eyes and a single nose stroke. Acting needs a changing pose or expression, not only translation of a static character.

Use 12 pose updates/second for slower articulated motion such as walking, and distinct poses on consecutive 24 fps frames for quick forehead sweeps. The camera, lighting and export run at 24 fps. Keep breathing restrained. Draw continuous sleeves with rounded elbows, visible cuffs and simple finger/thumb marks. Hands must reach and remain attached to the prop they operate. Author shoulder, elbow, wrist and body placement together; reject elongated arms used to reach an impossible target. Check foot planting in both close view and pullback.

## Camera and timing

Use a real projective camera for rooms, floors, towers and overhead patterns. Foreground and background must change scale at different rates. A long scene should contain an observable setup, action and result. Add short insert cuts when a small detail causes the next event.

Characteristic transitions include center-opening cartouches, hinged brass doors with perspective shortening, circular prop match cuts, architectural cutaways, and an oblique composition resolving into an overhead radial pattern. Do not put the same door transition between every pair of shots. Use direct cuts for facial reactions and causal detail inserts.

Sequential bulbs ignite individually, briefly peak above their settled brightness, then decay over about 0.18 seconds. Glows are restrained local light, not a uniform bloom over the frame. Searchlights, reflections and material sheens move independently of rigid geometry.

The fourth argument of `line(context, points, width, phaseOrColor)` accepts a
numeric time for travelling brass or a CSS colour for a fixed lacquer edge.
Keep practical-light and upholstery lines separate from the metal highlights.

## Sound and captions

Compose original piano/clarinet/strings/muted-brass jazz or an equivalent period ensemble. Map accents, steps, switches, turns and impacts to integer timeline frames. Narration needs space in the orchestration. Normalize voices consistently, duck the music smoothly, and check both integrated loudness and true peak after mixing.

The default caption sits on a narrow lacquer cartouche with a stepped brass
rule. Keep faces, physical contact and instrument readings clear of the lower
caption area while blocking the portrait frame.

Caption intervals come from the actual accepted audio, not equal fractions of a shot. Keep clauses short, remain inside the vertical safe area, and do not leave a spoken caption over a long music-only passage. Original provider WAVs, request hashes and repair history stay in the production.

## Acceptance

1. Retain the actual reference film and its provenance in the production.
2. Decode every reference and output frame; store indices, timestamps and complete contact-sheet coverage.
3. Map output shots to relevant reference shot classes. Different stories are not compared by matching global elapsed time.
4. Inspect all declared frame ranges, then inspect faces, hands, typography, occlusion and transition boundaries at native size. Record observed defects and repairs.
5. Verify normal-speed encoded playback, seeking, ending, audio intelligibility and caption timing separately.
6. Freeze the material system and make a new story with it. Record its own review; an earlier successful film does not validate a new film.

Palette, edge and frame-difference metrics help locate discrepancies. They do not constitute a perceptual similarity percentage or proof of exact style equivalence. State the actual inspection resolution and the limits of listening access.

Profile walking is available through `person(..., {pose: "walk", turn: -1 | 1})`. Use it for lateral travel; keep camera targets on the traveling subject through large scale changes. A close hand insert must have a continuous sleeve extending into the character or beyond the frame.

Portrait inserts should retain recognizable architecture with shallow depth of field. Render the background to an offscreen layer, blur that layer, and keep the face and clothing edges sharp. Metallic fasteners use directional or radial highlights without the light halo used for electric bulbs.

Faces use a curved cheek and jaw enclosing one clipped shadow plane. Keep the upper eyelid stronger than the lower contour; make surprise, concern and determination visibly distinct. A hand-to-headgear reaction needs shoulder anticipation, an elbow bend and a wrist that remains connected when drawn in front of the head. The toolkit's `consider` pose exposes that action through `action` from zero to one.

Ivory fans retain a light outer edge, scalloped folds, fine brass ribs and a double pivot. A radial arrangement can pair each large outward-facing fan with a small inward-facing fan, then add faint counter-rotating inner rings. Derive the portrait camera fit from the projected outer fan envelopes at every tilt, including the magnified near side. Fitting pivot positions alone can still crop the petals. Inspect the transition into and out of the formation as well as the overhead endpoint.

Mechanical inserts need a physical setting: mounting depth, cast shadows, visible fasteners and a supporting floor or plinth. Shade cylindrical brass across its diameter; a long gradient along the whole path makes a tube read as a flat ribbon. `brassTube(context, points, width)` provides a restrained wall shadow and a transverse highlight for each straight segment. Add elbows or bolted flanges over junctions in the production drawing. Place traveling light pulses by cumulative path distance so speed remains continuous across unequal segment lengths. Check feet against the chosen floor height and put a dark cartouche behind any label that crosses equipment edges.

For stationary effort, `person(..., {planted: true, bodyLean: radians, handTargets})` rotates the torso about the pelvis while keeping the feet fixed. Hand targets are measured in the unrotated local body coordinates and compensate for that lean. Keep each shoulder-to-wrist distance within 210 local units for the two 105-unit arm segments. Shape discrete pulls with anticipation, peak and release, and align each peak with the relevant action word; constant sinusoidal drift does not communicate repeated effort.

Separate cool exterior darkness from localized warm glazing and lamps. Give architecture front and side planes; project the thickness of arches through the same camera as their openings. Use sparse distant silhouettes behind the foreground skyline and broken horizontal reflections below lit waterfronts. `lightBeam(context, from, to, nearWidth, farWidth, {color, strength})` draws a clipped, fading light cone; animate its direction independently of buildings and keep its opacity low. It is a stylized lighting layer, not a physical volumetric simulation. For interiors, pair a roof shaft with a restrained floor pool and cast shadows. Check foreground planters and furnishings against the figure's feet through the whole camera move, keeping walkways visibly clear.

Build portrait reactions from distinct beats: anticipation, a quick gesture, a change in gaze or expression, then release. `reactionActing(time, progress, {beat, greenUniform})` supplies timed poses for `listen`, `concern`, `remember`, `discover` and `relief`; spread its result into `person` options. Use these as story cues, not continuous idle motion. The discovery gesture supplies explicit `elbowSides` for a natural bend; keep inverse-kinematic wrist targets within reach and inspect them through every close-insert boundary.

For radial formations, derive each fan or leaf axis from the projected center-to-pivot vector with `projectedRadialAngle(project, x, z)`. A world-space angle is not a screen-space rotation: the overhead camera can reverse its vertical component. `radialFloor` adds alternating dark wedges and concentric brass rings through the same projection. `radialBeat` supplies staggered opening and normalized polar arrival curves. The score BPM remains a compatible argument; the calibrated travel follows shot progress so the final arrangement is duration-independent. Quantize the initial staggered opening at 12 fps; sample the shallow synchronized overhead pulse at the 24 fps delivery rate while camera and slow rotation remain continuous. Keep conservative petal envelopes inside the portrait frame at every tilt, and review consecutive opening/closing cycles rather than one attractive endpoint.

An overhead center emblem belongs below foreground figures and should foreshorten with the floor; drawing it last at a fixed circular scale can conceal faces during the tilt. Leaves may accept an optional `{base, light}` material as the final `leaf` argument. For a dark radial stage, a pale jade highlight (`#d5d1a4`) over `#627b4e` retains green identity while separating the silhouette from black lacquer. Keep this choice local to the shot and recheck neighboring scenes for unchanged materials.

Keep the exposed neck short relative to the face height in both frontal and profile drawings. When moving the head, move head-contact wrists by the same amount and verify the full gesture, including release. Shallow open-eye arches and an upward closed-eye curve support the reference cartoon expression; use a brief closed-eye beat for relief instead of holding one smile throughout a long reaction.

The neck has a rounded lower edge overlapping the collar, a narrow lit side and a hard shadow plane. Drawing it behind the tunic can hide this curve and leave a short rectangle. Keep head width independent of height; when narrowing it, adjust earphone and forehead-contact wrists horizontally. A clipped cheek highlight, shallow warm lower-eyelid shadow and long single-stroke nose bridge complete the face material. Inspect frontal reactions and both profile directions after changing these proportions.

Give a radial phrase a final arrangement: after opening and paired movement, gather adjacent sectors and move one pair to two distances along a common radius. Let the inward pair settle open while the outer apertures continue their shallow pulse, reduce inner echoes, and fade any center ornament before an inward fan crosses it. `radialBeat` returns `resolve` for this final phase. Verify that inward travel preserves the projected outward axis, keeps both fan pivots joined, and leaves the whole formation inside the frame.

Portrait reactions use `expression: 1` to narrow both eyelids for determination, clip the iris to the visible eye opening, strengthen the brow angle and give relief a small open smile with a light upper edge. `expression: 0` retains the quieter drawing for other scenes. Time a forehead touch and release in seconds, so a longer narration does not stretch a brief reaction into a prolonged pose. Check the surprise-to-determination change, hand release and smile at normal speed as well as on enlarged frames.

For an emphatic forehead reaction, `foreheadSweep: true` with `pose: "consider"` rotates the upper arm across the chest and above the head before contact. `action` runs this path forward from 0 to 1 and backward for release. Both limb segments retain their lengths throughout the arc. The quick crossing, diagonal, overhead and contact poses advance on consecutive 24 fps frames, followed by a contact hold; slower body animation can remain at 12 updates/second. `reactionActing` supplies this sweep for concern, recollection and the green-uniform relief beat, with a small opposite torso lean to keep the wide elbow inside a portrait composition. Inspect the intermediate crossing poses, not just the contact endpoint; allow brief face occlusion during the sweep and keep the expression readable during the hold.

A spoken passage may continue across a brief reaction, a causal prop insert and the character's next action. Avoid stretching a portrait to the full narration interval. Author internal cuts on integer frames, keep sound and caption timing continuous, and map each cut separately to the appropriate reference shot class. Inspect the first and last source frame of each class so a neighboring shot does not enter the comparison by an inclusive-boundary mistake. Retain only the gesture beats that remain readable at normal speed; inspect both sides of every new boundary and any outgoing transition that reuses the final frame.

Fit a reaction to the full gesture envelope, including the glove beyond its wrist target. Check every intermediate pose on a wider transparent canvas before cropping to the delivery aspect ratio; a bounds test on an already cropped image cannot detect lost pixels. Keep this fit stable across the shot so the correction does not introduce a zoom during the gesture.

Give reaction backgrounds a lighting progression. `portraitLighting(context, time, {resolved, origin})` applies cool negative fill on the left and suppresses a bright foreground floor. With `resolved: true`, a warm right-side glow and three restrained diagonal cones separate a discovery or relief beat from a darker concern beat. Draw this layer after the defocused set and before the sharp figure; keep the face's hard shadow plane and the metal edges readable. `origin` locates the principal source above the frame. Cones drift slowly in seconds, independently of the character's pose updates. Inspect both the close insert and its adjacent cuts: an attractive isolated light pattern does not establish continuity or reference equivalence.

Resolve a radial phrase to a fixed arrangement, independent of its duration. `radialBeat` aligns two pivots on the upper radius and leaves alternating wider and narrower gaps between the other sectors. Scale all radii proportionally when adapting the ring size; adding a constant changes the inward pair's proportions. `radialMotionTime(time, progress)` decelerates secondary rotation between 72% and 92% of the phrase and then holds. Apply it to the floor, echoes and leaf sway; fade echoes completely during the arrival. Check the actual petal envelopes and upper pivot visibility, and retain a stable formation before the next cut while outer apertures continue. A stationary coordinate alone does not prove a stationary picture when other layers still move.

For paired overhead fans, preserve the gap around a dark, finely outlined center. `fanPair(context, radius, opening, {tilt, fixture, layer})` separates the outward and inward roots, draws thin support curves and gives the ivory folds a darker root with restrained facet highlights. Draw `layer: 'surfaces'` for each group, then `layer: 'details'` for each group so inward fans and center caps remain visible when neighboring large fans overlap. The default `layer: 'all'` draws an isolated pair. `fixture: true` retains a small lamp core inside the dark socket. `fanFigure(context, x, y, scale, tilt, rotation, opening)` draws a slender ivory stage silhouette and returns the raised fan anchor; attach the pair at that returned position. It is a shallow drawn transition into the overhead cap, not a full three-dimensional body. Inspect the oblique-to-overhead sequence for hand contact, face visibility and layer changes; a correct endpoint does not validate the intervening poses. Ordinary `fan` drawings retain their earlier material unless `{folded: true}` is explicitly passed.

Keep the oblique stage and overhead formation as two distinct views. `radialTilt(progress, {cut: .328})` holds a shallow stage angle before cutting directly to plan view. Before that cut, draw upright single fans with raised anchors and mirrored left-side profiles; the small inward fan and center cap are revealed only overhead. The initial `radialBeat` opening is staggered at 12 updates per second. After the cut, `radialFanOpening` adds shallow synchronized aperture cycles, and continues through final grouping for the outer fans. Only the inward pair resolves fully open. A fixed outer-annulus measurement over 58 consecutive reference frames found an approximately 12.43-frame period and a visible ivory footprint ranging from 72% to 100% of its maximum. This footprint is an image-space calibration cue, not a directly measured hinge angle or perceptual similarity score. The default normalized phrase has 11.6625 cycles and 28% aperture depth; adapt its phase and period to the intended shot, and inspect the resulting silhouette changes at delivery frame rate. Temporal equivalence still requires visual review. For a twelve-part ring, use a permutation that reaches all twelve opening orders. Add sparse stars and cool beams behind the stage where the reference calls for them. Compare the adjacent cut frames and the final formation, including the continuing outer aperture cycles. Position settling and aperture settling are separate controls. In the reference arrival, overlapping fan groups can reduce bright area substantially without deeper hinge closure; inspect isolated sectors before interpreting a whole-ring area change.

Calibrate radial travel from visible pivot centers, separately from the fan footprint. The initial ring turns clockwise; adjacent groups accelerate in opposite directions, overlap and cross, then two groups move inward along different paths. Piecewise polar curves capture this arrival, including a brief angular redistribution, while the radius expands from about 328 to 380 reference pixels. An eight-cap phase fit over the early overhead interval estimates 1.074 degrees per reference frame; occluded arrival points remain interpolated estimates. Adapt these curves to normalized shot progress and the chosen sector count. Do not treat cap-candidate detection as a verified identity track or turn geometric agreement into a perceptual percentage. Inspect the full crossings and cut boundaries in each new subject.

Calibrate fan size against the pivot orbit, not the full image width. In the reference final formation, the large fan radius is about 0.40 of the outer pivot-ring radius; the farther upper group is about 0.87 of the nearer group. Preserve those ratios when adapting the camera fit. `radialBeat` returns `scale` for the smaller inward group. Folded ivory surfaces grade from a warm dark root through ochre to a pale outer edge; rib width scales with the fan radius (about 1.2%). Keep the floor radius near 1.75 times the final outer pivot radius to retain breathing room. Color samples are diagnostic and may include ribs, overlap and compression; inspect the full form and continuous motion before accepting a match. Apply the same proportion rules to a new subject, while checking its own silhouette and material.

For the oblique fan stage, keep the fan radius near one quarter of the visible figure height. Incline its straight edge toward the raised hand, mirror the inclination on the opposite side, and keep the grip close enough for a short diagonal arm reach. Flare the dress hem while preserving the narrow shoulders and waist. Use softly glowing flat lamp discs and restrained overlapping cones; repeated bright bulb cores change the stage character. One translucent eight-fan inner ring, at about half the early outer pivot radius, preserves the source nesting without crowding the center. Divide floor-circle radii proportionally into quarters and retain a readable spoke hierarchy. Inspect the full staggered opening, hand contact, overlapping silhouettes and the direct overhead cut.

In the upright stage, keep the near and far raised-arm contours close enough to read as one fine diagonal silhouette; broad separation changes the pose even when the grip is connected. Resolved portrait lighting should show a clear warm right-side lift against a dark cool side. Tune the background key separately from the sharp figure, preserve the darker concern state, and compare both subjects at native resolution before rendering.

In a portrait stage, anchor the lamp row near the upper edge (about 6.5% of frame height), extend its cool cones beyond the lower edge, and keep the floor and figures together in the lower middle of the composition. A near-black blue set separates warm ivory and brass from the cool beams. Use sparse luminous stars only when the setting calls for them. `stageLighting` provides this background independently of the stage objects; keep the direct overhead cut and check every object envelope after repositioning.

Clothing needs a brighter colored plane beside a clearly shaded plane; a dark gradient across the whole torso can flatten the figure against lacquer. Use the same four-tone cloth palette for the torso and continuous sleeves, with a narrow hard division. Keep brass seams and fasteners readable at delivery scale, but check them against the source so heavier trim does not become a cartoon outline. Inspect both near portraits and smaller moving figures, including transitions that reuse the previous shot.

Fabric piping uses a single warm band without the engraved dark undercut used on rigid metal. `clothTrim(context, points, width)` draws this band; `garmentPanel(context, points, greenUniform)` supplies the two-plane cloth fill for tapered inserts. `clothSleeve(context, jointPoints, width, greenUniform)` shades each limb segment across its own width, overlaps round elbow seams and changes its light balance continuously with orientation. Order joint points from the shoulder toward the wrist. Reuse these materials in close hand inserts as well as full figures, while keeping cuffs, buttons and shoulder fittings metallic. Inspect the shoulder caps, elbow overlap, hat edges and wrist connections through complete gesture sweeps; a portrait still alone cannot reveal a moving seam defect.

Finish with fine temporal monochrome grain. Apply it to the luma plane after explicit RGB-to-YUV conversion, retain legal signal levels, and use a fixed seed for reproducibility. Calibrate on flat native-resolution regions of the encoded reference and remeasure after delivery compression; raw noise strength is not the surviving texture amplitude. Inspect faces, thin gold edges and caption lettering at native size, then watch motion for excessive shimmer. Bind the finishing profile to each encoded file and apply the same profile to the second subject.

## Picture and sound together

Carry one pool of warm light across the stepped recesses while the performer holds a
clear profile. Ask for an ensemble with a low velvet register and one bright solo voice.
Keep the solo out of the spoken phrase. Let the mechanism turn audibly in the gap and
allow the last glint on metal to outlive its ring.

## A shot to try

Compose a narrow band of brass between two deep blacks. Move the reflection down a bevel and carry it across a hinge just as the silhouette turns. Hold the lacquer still so that the glint describes the surface.

## Between shots

Open a brass fan from the foot of the image. Centre a doorway on the spine and let the first moving highlight continue along its jamb.
