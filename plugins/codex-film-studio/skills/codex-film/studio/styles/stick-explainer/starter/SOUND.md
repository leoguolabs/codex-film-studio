# Scoring a line of people

Read a silent pass first. Mark the frame where hands make contact, the foot finishes taking weight and the two ends of a line meet. A camera move deserves a sound only if it reveals a change in the rule. Leave some actions quiet.

For a requested Gemini score, open Create music, ask for an instrumental, and download the playable audio. Write a short brief for each film describing the instruments, space under the voice and the ending. Retain the untouched download, prompt, track title, provider, source duration and SHA-256 in the production. If Gemini returns prose, generate a playable take before editing.

Listen for musical phrases. Choose the opening, hand-off and cadence from the downloaded performance. For a shorter source, join phrases at compatible beats and preserve the last note. Keep overlapping source and film windows and their fades in the edit. Listen with the English narration, back the music away from consonants, and give the cadence room after the last line.

Use a dry skin or cloth contact for a squeeze, a short sole sound for weight landing and a distinct small knock for a material change. Pan from the on-screen contact. A silent vacancy gains its location from the footsteps around it. Keep the recorded takes, their credits and licenses with the frame cue sheet.

Copy the example contract to sound-edit.json and fill it with your own assets and cues. Run python sound.py mix with the retained line takes. The renderer reads source audio, exports score, effects, voice and mix to audio/, and applies speech ducking to the music in the film. Publish separate score and effects auditions. For a picture-locked revision, remux with video stream copy, compare the ordered compressed picture packets, measure the encoded audio and test the actual public chapter, caption, solo tracks and ending.

Each music window has in, out and source (seconds), with optional fade_in and fade_out (seconds). The windows jointly cover the film. Each entry in takes specifies file, in, out and band (two cutoff frequencies in Hz). Each contact uses the take name, zero-based frame at 60 fps, pan from −1 to +1 and db for its pre-pan peak. voice_gain is a linear multiplier. bed_db and duck_db are gain changes in decibels.
