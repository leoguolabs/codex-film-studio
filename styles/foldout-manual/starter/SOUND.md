# Sound for a printed assembly

Spot the picture before building the effects stem. Mark the first frame a surface bears weight, a tongue passes an edge, or a moving part reaches its stop. Leave step numbers, arrows and verdict marks quiet. A close-up of the same action can change the perspective while one physical contact produces one onset.

For a sliding board, cut a short grainy approach and a separate, blunt seat. Shorten the scrape as the gap closes. For stiff paper, keep a little fibre movement before the fold catches and use a thin, dry release. A small rotor can take a soft fingertip brush and a decelerating run of rubbing contacts. Space them from the drawn rotation, widen their spacing and let them fade as the rotor slows. A printed picture travelling on a part inherits the sound of the moving part. Leave quiet after the last contact.

Retain each licensed recording with its author, source, licence and checksum. Solo the excerpt and locate its audible contact within the source. In `content/foley.json`, set `fps` to the film rate and add one entry per audible movement. Source times are seconds measured from the start of the file. Each entry uses these fields.

- `file` relative to the project, `source` as [start, end] and `contact` inside that interval.
- `frame` as a zero-based picture frame. The renderer places the recorded contact on that frame and keeps the preceding approach, including at a changed playback `speed`.
- `peak_dbfs` and optional `pan` from -1 to +1, `highpass` / `lowpass` in Hz and `fades` as [in, out] seconds.

Run the existing sound command. A populated sheet supplies the effects stem. The original procedural cue list still works on older projects. Start with the texture under the picture, then balance it under the actual speech. A distant contact should be softer and darker than the close one. Bring the music down locally if a quiet but important contact is masked. Test the isolated effects, the mono fold and the encoded soundtrack. For an audio-only revision, compare the ordered video-packet hashes and timestamps with the accepted picture.
