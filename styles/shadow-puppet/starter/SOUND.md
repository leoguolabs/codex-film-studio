# Giving a shadow stage its sound

Spot the picture with the English voice playing. Write the frame of first contact, the moment weight transfers, and the release. A character that barely touches a surface may make its strongest impression in silence. Decide which single movement the audience should hear in each shot.

## Music

For a Gemini score, open Create music and choose Instrumental. Give the piece a pace, players, a phrase ending and one or two places to recede. Specify the physical sounds reserved for the stage. Keep the downloaded provider original, its title, prompt and checksum in the production. A video with cover artwork can contain the original audio. Fit the selected source span to the film as one performance where possible. Preserve the final cadence and pitch. Leave headroom before time stretching. Ride the music down gently ahead of the voice and physically important contacts.

## Material Foley

Choose recordings with enough lead-in and decay. Keep author, title, source, licence, changes and file hash. Mark the attack **inside the recording**. A file may start many frames before the wood first catches. Align that internal mark to the picture at the final playback speed. Alternate real takes where several comparable impacts are visible. A stationary limb needs no repeated ticks. Skin, cord and carved wood have different friction and weight. Keep a metal strike as one acoustic event with its recorded decay. Record any pitch or playback-speed change used to suggest another scale.

Place a light, continuous environment behind the stage. Give the near action a clearer attack and a modest position in stereo. Ride running water or fabric movement over its actual travel, with a second perspective only where the scene warrants it. Keep space around the smallest gesture. Check the action, the audio-only stem and the preceding quiet at normal speed.

## Rebuild and review

The optional recorded-sound path uses `scripts/material_mix.py`, FFmpeg and Rubber Band. Prepare the normal voice tracks with `scripts/sound.py`. When `sound/cues.json` exists, the sound command reads its score and Foley after preparing the voice. The required score properties are source filename relative to `sound/`, start and duration in source seconds, target RMS in dBFS, speech duck in dB, and a list of [film seconds, gain dB] points. Set `master_gain_db` for the complete mix. Each Foley cue names a file under `sound/field/`, a picture frame at 24 fps, source start and length, level in dBFS, stereo pan, filter band in Hz and attack/release fades. Optional fields are playback speed, stereo width, RMS level reference and source attack offset in seconds relative to the chosen excerpt.

Render voice, fitted score, effects and the full-length mix against the same zero. Listen on headphones and in mono. Check the actual AAC for the quiet line, contact count, masking, low-end weight, decay, loudness and true peak. Report which checks were performed by a listener or by software. For a sound-only revision, compare every video packet and timestamp in both full-resolution masters. A public screening should offer the actual release mix and independently playable score and Foley with recording credits.
