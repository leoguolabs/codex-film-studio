# Start a musical track

Choose a recording, a journey and the object that has to arrive. Mark the attacks in the actual performance. Sketch a quiet first descent and the last support before laying out the intermediate rails. Build the rider and the world-space course in this working copy.

Read the included STYLE.md for spring contact and flight. Run `python scripts/cadence.py movie.mp4 start_seconds end_seconds` on a moving passage to measure repeated displayed frames. Install PyAV and NumPy for this optional diagnostic. The score, route, voice and renderer belong to the new production.

Install NumPy and OpenCV to use the world-space drawing and spring tools.
In `track.py`, build the first rail with `make_rail`. Mark attacks in the
recorded performance and choose their presentation poses with `pose_at_attack`.
Pass their pose times, desired exit angles in radians and strengths to
`solve_course`. Sample `course_state` with the starter followed by the solved
rails and their ordered start times. Use its position and tangent for the
blade, then use the same rail's displacement for the visible tongue. A world
point translated to the camera once can be drawn with `ink.Pen`. Draw the
subject's own blade contour, rider, cloth and receiving point. Check the entire
runner against the approach, the first contact frame and the final support.

Use `receiving_surface` with the *preceding displayed pose's* world-space blade
contour and the usable front length of the new blade. This trims a receiving
rail before it crosses the runner a frame early. Check the first dark connection
in the encoded picture and the attack in the final mix. If orchestration moves
the audible attack, choose the closest displayed pose again and rebuild the
course from those times.

Stream the displayed BGR frames through `encode.write_picture` to retain
a neutral grey ground and tag the Rec.709 matrix and transfer. Supply the
output dimensions and exact rational display rate; include every hold. Mux
the accepted score and dialogue into that locked picture.
