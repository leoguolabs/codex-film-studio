# Direct the soundtrack from the picture

Give each new film a fresh instrumental performance. In Gemini’s **Create music** tool, describe the ensemble, the dramatic change, the space needed for the voice and how the last phrase should resolve. Select Instrumental when offered. Wait for a playable track, download it, decode it, and save the prompt, conversation link, generator, original file and SHA-256 in the production. A text arrangement is an incomplete generation. The track title, instruments, tempo and key belong to the new story.

Spot the picture at its native frame rate. Mark a shoe meeting the floor, a piece of type settling, the start and end of a freeze, and the first drawing on which the prop answers. Choose which contacts deserve a sound. Use separate credited recordings of paper, shoes, wood or cloth. Trim the leading air, vary the takes, and place the contact in stereo according to the picture. For an identifiable pitched prop, build its fundamental and decaying partials separately from its brief material impact. Save the source and licence for each recording.

Cut the performance in musical phrases. Use a stop in the action as an edit point into a later phrase and land the actual recorded cadence on the last title. Settle the voice first, tuck the score under individual sentences, and make more room for the prop's answer. Listen to what happens before and after each stop. Set the amount and duration of silence from the new film.

## Render an external performance

Decode the accepted music to stereo WAV. Author `content/sound-edition.json` with paths relative to that file. Film-frame intervals include the first frame and exclude the last. Each score edit starts at an absolute time in the original performance. Material takes should begin at their audible attacks. A minimal shape for the edit is shown below. Replace every illustrative value and supply the actual inputs.

```json
{
  "fps": 24, "frames": 72,
  "music_file": "../audio/source/accepted.wav",
  "cues_file": "cues.json",
  "music_gain_db": -8, "speech_duck_db": -8,
  "edits": [{"frames": [0, 72], "source_seconds": 1.5, "attack": 0.02, "release": 0.10}],
  "materials": {"card": "../audio/source/card-take.wav"},
  "effects": [{"frame": 36, "sound": "card", "peak_db": -18, "pan": 0.2, "seconds": 0.15}],
  "stops": [], "object_windows": []
}
```

Run `python scripts/sound.py` from the production root. It reads the new edition and writes 48 kHz music, effects, dry voice and full mix WAVs under `audio/`. A previously accepted voice stem can be supplied as `voice_file`. Otherwise the mixer uses the timed takes in `cues_file`. A pitched cue uses `hz` in place of `sound`. A `stops` entry is a pair of frames and silences both music and effects. An `object_windows` entry uses `frames` and a negative `db` to lower the music around a foreground sound. Render a material-only audition and compare it with the final mix.

For a sound revision, mux the new mix with the accepted video stream using the serialized FFmpeg wrapper and stream copy. Compare video packet hashes **and** timestamps, check duration, true peak, speech intelligibility and the critical prop onset in the decoded MP4. For a published film, switch the feature, score player and effects player together, credit the actual sources, then play all three from the public page.
