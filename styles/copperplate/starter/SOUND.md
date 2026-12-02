# Scoring a copperplate proof

Start with the final picture clock. Mark the frame where the point bites, the paper lifts, the loupe arrives, the wash touches the sheet and the tissue settles. Decide which of those actions deserves the foreground. Reserve a short rest before colour when the drawing holds.

## Record the score

When Gemini music is requested, use Gemini’s **Create music** tool. Describe the specimen, the movement of its lines, the instrumental colours, the available space under the voice and the musical ending. Ask for an instrumental take. Download the returned audio or video. Keep the original file, exact prompt, generation date and SHA-256 with the production. If the reply gives a plan, wait for the player or generate a playable take. Each new subject gets its own performance.

Decode the audio stream at 48 kHz in stereo with the project’s serialized FFmpeg wrapper. Keep the original. Record the source ranges that cover the introduction, the observation and the last phrase. A visual hold is a good place to leave silence and re-enter on a fresh musical phrase. Preserve the release of the closing chord.

## Place real material on the picture

Choose recordings appropriate to the visible surface. For a steel point use friction plus a short metal attack. For the proof use a sheet lifting off a surface. Make the loupe landing shorter and quieter than the first pull. Light brush contact can carry the wash. Save each source file, creator, public source, licence and hash with the production. List any object used to stand in for another material.

Write `content/foley-edit.json` with the picture `fps` and a `cues` array. Each cue gives the action name, zero-based picture `frame`, project-relative `file`, `source` interval in seconds, audible `contact` within that interval and `peak_dbfs`. Optional `speed`, `pan`, highpass and lowpass frequencies and two fade durations shape the contact. The frame aligns to the audible contact inside the recording. Its approach may start earlier.

## Rebuild and check

Add `content/sound-edit.json` to use the recording edit through `python scripts/sound.py`. Without a recording edit the chamber-score workflow remains available. The following illustrates a short edit. Replace the paths, times, fades and levels with the new film’s choices.

```json
{
  "score": {
    "file": "audio/gemini/edit-source.flac",
    "rms_dbfs": -24,
    "segments": [
      {"source": [1, 7], "at": 0.25, "fades": [0.2, 0.5]},
      {"source": [12, 15], "at": 7.25, "fades": [0.3, 0.6]}
    ]
  },
  "foley_sheet": "foley-edit.json",
  "speech_duck_db": 8
}
```

For a revision, set `voice_file` to a lossless, picture-length copy of the approved narration. A new film can use the takes in `content/cues.json`. The music and Foley WAVs are auditions. The mix lowers the score around each spoken cue. Run `python scripts/master.py` for the delivery master. For a sound-only revision, mux this master with the approved picture using `-c:v copy` through the serialized wrapper. Keep earlier independent first encodes sealed.

Decode the exported film. Compare the picture packet hashes, timestamps and frame count against the picture master. Check captions, narration timing, dialogue against the loudest contact, the pause and end decay, and the final AAC loudness and true peak. Listen on speakers or headphones when available and record the actual review scope. Update the editable package, movie, audition stems, hashes and any public players that refer to them.
