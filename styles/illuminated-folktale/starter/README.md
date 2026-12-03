# Lay out the folktale

Choose the action the audience needs to see twice, first as a gesture and then through its effect on the landscape. Draw a view wide enough to establish where the actor stands. Make a second thumbnail close enough to read the eyes or fingers.

Enter one row per shot in [the shot sheet](shot-sheet.csv). Set the frame rate for the production before assigning the frame numbers. The first frame is inclusive and the end frame is exclusive. Mark a hand, a foot or a prop against coordinates in the painting so the contact survives a camera move. Write the sound that begins on the contact frame and decide how much decay should carry into the next shot.

Record the voice, draw the characters and scenery, and write the camera and sound cues in the independent production. Use the shared picture-review tools copied with the project. Compare the beginning, middle and end of the action at the delivery size, then play it through with sound.

For a painted cutout in Python, install Pillow in the external project and import the helpers in `painted_stage.py`. Trace the support in the original painting using `PaintedPath`. Use `planted_step(travel, stride, phase)` to derive each foot's local horizontal offset and lift from the distance the body has travelled. Add the offset to its world position and sample the painted support at that coordinate. Apply any deflection to the painted support and the contact together.

Keep two attachment marks on each transparent cel, for example a hip and the sole. Use the same `Camera` to crop the painting and project the desired attachment points, then call `place_cel(canvas, cel, drawing_anchors, screen_targets)`. It scales and turns the artwork between both marks. A held prop uses the performer's transformed grip until release. A hanging prop uses the support in the painting from the release frame onward. Compare both poses on that frame before rendering the close shot.

For an impact that changes exposure, call `print_exposure` on the composed picture with the moving material's own mask. It retains the other artwork in carbon and paper. The `pale` flag gives the corresponding pale exposure, and an optional registered grayscale grain image treats 128 as neutral. Schedule the exposures and their holds at the delivery frame rate.

For a close strike, pass the painted rim, striker and both sides of its travel to `Camera.frame_points`. Specify the delivery size, pixel margin and maximum magnification. Inspect the lip and the striking tip together on the contact frame.
