# Directing a musical line track

## Find the visual rules

Read a moving passage at native presentation timestamps. Measure the ground colour away from the drawing, the rail width at several angles and the rider’s height relative to the frame. Enlarge the rider once to distinguish a sleeve from a scarf, or a runner from its supporting rail. Recheck the resulting design at normal size. A detail that disappears there cannot carry the story.

A very small change in grey or in the thickness of a long rail changes the entire image. Decode reference and candidate through the same colour conversion when comparing them. Use the same analysis size for both. Preserve an untouched full-resolution view for silhouettes, line joins and cloth. Measure held frames during clear movement, where compression noise and the end hold can be distinguished from animation cadence.

## Design the route with the score

Choose the musical phrases that can carry the action. Keep the editable note or onset times. Place a catch, a reversal, a split or the end stop on an identifiable attack. Leave time for the eye to read the intention before that attack. Quiet bars can support a long coast. The empty space in a rest can be the whole point of a jump. Record the performance’s tempo changes in the same timebase used to draw the route.

Follow the [shared slope and landing method](../../methods/physical-continuity.md#slopes-free-flight-and-timed-landings) to calculate each catch and verify its contact frame. Build the track in world coordinates. Give a rail a start, a contact surface, a tangent at each end and a fixed location. Measure the absolute contact angles before and after a request for steeper terrain. Mix sustained descents with readable uphill approaches. Choose gravity in consistent world units, integrate its component along the rail with rolling resistance and drag, and carry the exit velocity into flight. Compute the next station from the exit position, velocity, gravity and time until the musical catch. Fit its entry tangent to the arriving blade. Let the tangential speed continue across contact and let a spring absorb the incoming normal speed. A small rebound can change the departure angle. Open rails can push through a bend only while the required normal force stays positive. Adjust the grade or curvature if a bend needs to pull the sled into the track. Give the audience time to see where the next surface catches the blade. A few closed shapes or a barline can carry more information than a full background.

For a damped tongue, one reproducible compression curve uses the incoming normal speed `c` relative to the resting tongue, contact duration `T` and restitution `0 < e ≤ 1`. Let `u = elapsed / T` during contact. In the direction into the tongue, set `q = e c T [(1 − u) − (1 − u)^(1 + 1/e)]`. It starts at zero with speed `c`, returns to zero at release with speed `−e c`, and dissipates part of the normal impact energy when `e < 1`. Add that release motion to the runner’s velocity along the exit tangent. Use the same displacement to draw the tongue and the supported runner.

Draw the runner, seat and supports separately from the rider. Connect the torso, elbows, knees and boots. Compress the knees on impact, stretch into a catch and give the body its own trajectory if it loses the sled. A short chain anchored at the neck can trail, swing over the head on a flip and settle after the stop. Use finite link lengths. At a story-critical touch, solve the hand against the actual handle in world space and check the reach before contact.

Follow the moving mass with a damped camera. Check both signed velocities through a reversal. Let speed move the rider away from the centre and smoothly limit tracking lag on long descents. Keep both actors legible when the sled and rider part. Decide which object continues to lead the frame. Rejoin lanes at the end when the subject calls for it.

## Make an audible accent visible

Measure the leading edge of a transient in the recorded or rendered PCM. Short-window spectral flux across bass, middle and treble helps separate a new attack from a loud held note. A score can identify which notes form a phrase. Reverb, instrument attack envelopes, speech and codec priming can move or obscure the corresponding waveform edge. During dialogue, an aligned voice stem can be removed for measurement. Write down which signal supplied each timestamp.

Choose which accents deserve a body-sized response before laying out the track. Test the opening motif, the loudest attacks, and the busiest passage. Repeated ornaments can run across a row of short sprung tongues. A sustained chord can carry a longer vault. Scale the change of pose or travel with the performance so a listener can follow the phrase with the picture alone. Give consecutive landing surfaces enough room for the whole blade. Show the catch inside the camera window on the steepest descent.

Quantize an intended impact to the nearest attainable *display time* of a new animation pose. Validate the exported file in the other direction: take a short window around the actual audio edge and find the first visible contact from decoded pixels. For a sprung rail, locate the blade at the resting contact station on arrival, then measure the deflection on the following frames. A finite-mass spring can begin compressing at zero displacement. Distinct parts of the runner, such as the nose and rear upright, help distinguish a real arrival from a coincident dark line. Inspect the blade and the tongue together when adjacent rails cross. Check the full blade contour on the last pose before each catch. An overhanging rail can meet the toe before the sled centre reaches the intended station. Shorten the entry to leave a visible gap before the attack and support the underside at the attack. A connected-pixel test between the rail and a distinct runner feature can distinguish those two frames in the final encode. Count missed musical accents as well as measuring timing error on the hits. A full-speed review copy with a scrolling waveform and separate audio and visual marks makes the result easy to challenge.

## Check what the viewer sees

Divide both films at corresponding actions. Map progress within these intervals using decoded timestamps and retain both directions so the longer film also has a row for every frame. Compare ground tone, rail coverage, coloured landmark position, screen space occupied by drawing, and the pattern of updates and holds. Treat a missing landmark as missing data. Keep the full image next to the isolated measurement.

Inspect consecutive frames across launches, catches and changes of direction. Enlarge the shoe, blade and track at contact. Track the contact point against the drawn surface and check clearance from the incoming tongue. Use world coordinates to measure acceleration at successive airborne samples and continuity at each catch. With two separated bodies, check both ballistic paths. In the encoded image, inspect the steepest descent, the fastest crest and the final brake. Inspect the first and last decoded samples. Compare the first presented impact frame with the actual note attack after tempo changes and verify that audio survived the final encode. Record which checks used measurements, which used visible images and whether the mix was auditioned. Keep the inspected movie hash alongside its review.

## Exhibit the ride on a scrollable score

Export the blade contour, rail deflection, joint positions and loose cloth from one passage of the finished animation. Map scroll distance to a time in that passage and draw its recorded pose. Returning to the same time should return the same contact and scarf position. Leave clear paper around the type as high rails sweep past. Provide a still opening for reduced motion and a direct link to the film.

For a landing the viewer can inspect, crop consecutive presented frames around the first visible blade contact. Pair them with the waveform decoded from the same final movie. Centre the strip on contact, mark the measured instrument attack separately, and let a pointer or arrow key advance one frame at a time. Keep the music player and both film editions from playing over one another.

## Picture and sound together

Mark the musical pickup, downbeat, suspension and cadence on the same clock as the run.
Keep the lead visible through the change of slope. Let the object reach contact at speed
and recover across the following notes. If a musical attack moves, place the physical
sound on the contact and edit the accompaniment around that evidence.

## A shot to try

Find a gesture with a clear high point and a distinct landing. Let the line rise into the high point, leave a small interval of air, and place the landing exactly on the corresponding note.

## Between shots

Let five ribbons of the staff open on successive subdivisions. Match the pitch of the departing track to the first slope beyond the bar line.
