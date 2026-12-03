# Molecular Stage working project

Put the assembled coordinate files for your subject in this working project. Install the Python dependencies from requirements.txt. Run the surface baker on an assembled PDB model.

    python prepare_stage.py assembled.pdb surface.npz --model 1

The result contains atom identifiers, coordinates in ångströms, radii, approximate surface normals and exposure. Author the camera, motion and edit for your event using the style guide. Keep the structural endpoints and illustrative paths identifiable in the production credits.

Use `surface.align(mobile, reference)` on explicitly matched stable-domain
anchors. Transform row-vector coordinates with `points @ rotation + translation`
and rotate normals without translation. For an orthographic shot,
`surface.surface(background, points, radii, normals, exposure, colors,
origin=(cx, cy), pixels_per_angstrom=scale)` returns the RGB image and an
atom-index image. Its sphere intersections write depth per pixel. The optional
`section` plane uses the same camera z as the atom centres. The optional
`retained` mask keeps specified atoms whole in a labelled cutaway. Attach
leaders and a backbone inset to the same posed coordinates with `surface.project`.
Calculate a scale bar from the actual pixels per ångström of that panel.

Time spoken cues from each WAV duration. Use `python mix_stage.py edit.json mix.wav`
with the production's own `duration` in seconds, `voice` list (each item has
`file`, `start` in seconds and `lufs`), `score` object (`file`, `lufs`,
optional `duck_db`, `fade_in` and `fade_out` in seconds), `target_lufs` and
`peak_db` sample ceiling. Optional `rides_db` are ordered [seconds, gain dB]
pairs. Each stem is measured before mixing. Retain the source recordings and
silent picture until the decoded MP4 is checked for speech, dynamics and true peak.
