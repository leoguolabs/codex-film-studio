# Scoring the water

Request an instrumental performance in Google Gemini's Create music tool. Describe the characters' pace, the instruments that trade a phrase and the phrase that resolves at the end. Download or retain the actual playable performance and the prompt. Decode the entire audio stream to a lossless working file in `audio/gemini/`. Keep the original download in the external production. Audition a continuous passage that lasts as long as the picture and puts the arrival of a phrase near the last gesture. Measure its start in source seconds. Listen across the beginning and the ending of the cut.

Work from field recordings. For a large displacement, mark blade or body entry, the push and the trailing run of water in the same take. Smaller drops can complete an exit. For a tiny object use a close droplet or a fine dry fibre, filtered for scale. Credit any enlarged substitute sound. Give the ensemble a quiet location bed. Alternate short passages from a take as the action repeats. Leave still poses quiet. Pan from the visible contact position and leave the speech in the middle.

## Recorded edit

Run `python sound.py` after the English takes and `content/cues.json` exist. The recorded mix reads `audio/edit.json`. It writes aligned voice, score, effects, premaster and stereo master WAVs. Audio edits use 48 kHz. Picture cues use a 30 fps clock.

| Field | Unit and purpose |
| --- | --- |
| score_file, score_sha256 | File inside audio/gemini and its 64-character SHA-256 digest |
| score_start, fade_in, fade_out | Seconds into the performance, and opening and closing fade durations in seconds |
| score_rms_db, speech_duck_db | Music level in dBFS RMS and positive gain reduction under speech |
| music_gain | Ordered pairs of film time in seconds and relative gain in dB |
| beds | Each entry gives source id, start in source seconds, highpass and lowpass in Hz, rms_db and a gain curve |
| contacts | Each entry gives source id, start and contact in absolute source seconds, duration in seconds, target frame, peak_db in dBFS, pan from −1 to +1, width from 0 to 1, highpass and lowpass in Hz, and fade_in and fade_out in seconds |

Keep each source in `audio/field/`. List its id, file, SHA-256, author, title, original URL and license in `audio/field/credits.json` as a JSON array. Mark the first audible impact within each excerpt. The mixer moves that point to the target picture frame, leaving the approach and decay on either side. Solo the effects, the music, then the mix in mono and stereo. Check whether the listener can distinguish a stroke, a release and the main weight-bearing contact. Verify the decoded AAC, English lines and all picture packets after a sound-only remux.
