# Scoring a moving sign

Spot the story once with only the picture and the English voice. Mark the first frame of a visible touch or release. A row wipe, a changing numeral and a printed arrow can all move in silence. Give an important physical action room between musical accents.

Commission one instrumental performance for each film. With Google Gemini, select Create music, submit an original brief describing the pulse, ensemble, turning point and ending, then save the playable output and the brief. Check the actual recording for words and unwanted incidental sounds. Record the source hash. Keep the intake private when the service receipt contains an account or conversation link.

Preserve the opening, the harmonic turn and the cadence. Pick an interior cut where the harmony, attack pattern and room sound agree, crossfade there, and fit the resulting phrase to the picture. Preserve the decay. Ride the music under speech and around the two or three most important touches.

Record the pictured material, or use a licensed recording and credit its author. Cut separate approaches, loaded contacts and releases from several takes. Record the source contact time and the picture frame in the cue sheet. The editor places the approach before that frame. A short blocked movement should sound shorter and duller than an uninterrupted stroke. Pan moderately in the direction of the object. Adjust the resonance for the material and camera distance. Keep the expansion from one shape to an abstract wall quiet unless the objects physically meet.

## Rebuild the recorded mix

Place project-owned sources in `audio/dub/`. Keep the recorded performance as a stereo WAV or FLAC, a credits ledger and the sound edit as `edit.json`. Each music segment is `[source start seconds, source end seconds, overlap with prior segment in seconds]`. Level rides are `[picture seconds, dB]`. The recorded mixer fits the joined performance to the picture at constant pitch. Use a source edit near the picture duration so this correction stays small.

A contact supplies `action`, `file`, `frame` at 24 fps, `region` in source seconds, `source_contact` in the same coordinates, playback `speed`, mono `peak_db`, `pan` from −1 to +1, `band_hz` and attack/release `fade_ms`. Use `sound-edit.example.json` as the input shape. Add the actual recordings and choose the values in the production. The toolkit contains no film-specific score or Foley.

Run `python build.py --audio-only` to rebuild from takes and recordings. The three stems are voice, score before speech ducking, and effects. The premaster adds all three with speech ducking. For review, listen to both the isolated contacts and the encoded movie at the same device setting. Check first touch, hard stop, release, re-entry, and the end of the musical tail. Report measured level, encoded true peak and speech-readback separately from any listening review.
