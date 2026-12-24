# Direct the soundtrack on the picture clock

Pick the moment the viewer needs to hear. Play the shot without sound, then
with dialogue alone. Find the frame where the hand takes the weight, the
wheel catches, the water moves or the last light goes out. Decide which
other sounds should recede. Keep the contact visible through its attack.
Leave enough of the next shot for the consequence to register.

For a new production, use OpenAI Sound through the installed
`generate-audio` skill when available. Check its current voice, duration,
saving and recovery instructions before recording. Respect the user's
choice of service, voice, language and supplied recordings. An exact
replay uses the audio in the released source bundle. For a remaster,
make a new edition in the external production and keep the original intact.

## Four independently editable tracks

| Track | What to request | What to listen for |
| --- | --- | --- |
| Voice | Audition the voice with the language, pitch range and pace of the scene in mind. Use one `extend_audio` performance per speaker with the selected `voice_id`, a clean dry microphone and the exact script in timed transcript rows. | Names, quantities, negation, breath, interruptions, pace and the listener's reaction. Hear two consecutive lines together before committing to a cast. |
| Music | Use `generate_audio` for a dedicated instrumental recording. Name tempo, ensemble, dramatic turn and the last note's release. Give the piece timed sections for a reveal or a rest. | Music that accidentally contains speech, extra hits, distracting solos, gaps, abrupt endings and masking. Check the last release with the end card visible. |
| Ambience | Record the place or request a separate stereo location with `generate_audio`. Give distance, perspective and duration. Keep recognisable foreground events out of a repeating bed. | Stable room tone, stereo width, voices in the background, unwanted music and seams. Carry the place across a reverse angle. |
| Foley | Record the prop or request isolated actions with `generate_audio`. Specify surface, approach, impact, weight, distance, decay and time between takes. | The first audible contact inside each take, the number of impacts and the time needed for the material to stop ringing. Discard unrelated sounds. |

Use the same selected voice for subsequent passages by that speaker.
Split a long delivery between thoughts and move its local timestamps to
zero for recording. Preserve the start offset on the film clock. Leave
slack for breaths on both sides. Listen to the reassembled exchange and
adjust the edit before locking captions and mouths. A speech recogniser can
locate a potential misread. Check the word against the actual recording.

Keep long scores in movements or follow the skill's continuation procedure
for a continuous take. The reference and new audio share a duration limit.
Retain the original WAV and matching private continuation file together.
Never check those files, job receipts, credentials or temporary links into
the library. Keep a private source log with the brief, rights, recording
name, checksum, measured duration and chosen source intervals. Label
generated sound and any substituted materials accurately. For failed or
unknown jobs, use the service's recovery instructions and disclose a missing
track. An earlier soundtrack must never leak into the new master.

## Edit retained WAVs

The optional [mixer](sound_mix.py) works offline with mono or stereo signed
PCM or floating-point WAV recordings. Copy the [empty plan](sound-plan.example.json)
into the production. Set the exact frame rate as an integer or fraction such
as `24000/1001`, and set `frames` to the number of output frames. Count from
frame zero. Compute the sample clock from the whole frame number to avoid
rounding drift. At a variable frame rate, conform the picture and its cues to
one verified constant-rate timeline first.

Each entry in `clips` describes one edit. File paths are relative to the plan.

| Field | Meaning |
| --- | --- |
| `file`, `bus`, `frame` | Recorded WAV, one of `voice`, `music`, `ambience`, `foley`, and the integer frame for the sync point. |
| `in`, `out`, `hit` | Source seconds. Start inclusive, end exclusive. Default to the whole recording and sync its first selected sample. Set `hit` to the measured attack to keep the lead-in. |
| `speed`, `trim` | Playback ratio from 0.25 to 4. Keep voices at 1. Set `trim` to true only for an intentional cut at the beginning or end of the picture. |
| `fade` | Attack and release seconds in an array. Leave the transient clear and fade a loop before it repeats. |
| `pan` | Start and end positions in an array from −1 to +1. This folds the source to mono before equal-power panning. Omit for natural stereo. Voices are centred by default. |
| `lufs`, `peak_db`, `gain_db` | Choose loudness for substantial lines or phrases and peak level for short contacts. Use at most one reference level. Apply any additional gain in dB afterwards. |

Set `sha256` to a mapping from each retained file path to its checksum.
The mix report also returns the measured hashes. Use `duck_db` for the
positive depth of the music dip under actual speech. Set it to zero for a
manual ride. Each point of `music_db` is a pair of film seconds and gain in
dB, ordered by time. The curve holds its first and last values beyond the
points. Try making the accompaniment quieter just before an important
contact. Check that the return waits for the release.

From a production with a copied `methods/` folder, install the optional
dependencies in the project's environment, then run the editor.

```sh
python -m pip install -r methods/sound-requirements.txt
python methods/sound_mix.py sound-plan.json mix-v1
```

Use a dedicated destination for each revision. The editor writes 48 kHz
stereo 16-bit `voice.wav`, `music.wav`, `ambience.wav`, `foley.wav` and
`mix.wav` plus the placement and level report `mix.json`. It applies common
gain control to the four tracks. They sum to the master within PCM rounding.
The optional `target_lufs` is a programme target. The sample ceiling
`ceiling_db` leaves headroom for encoding. Both are starting values.
Measure loudness and true peak again on the delivery codec.

## Picture, mix and review

For a locked picture map only the approved video stream and the new mix.
Where the style has an encoder guard, run the commands through that guard.
Keep any requested subtitle tracks and verify their timing separately.

```sh
ffmpeg -n -i picture.mp4 -i mix-v1/mix.wav -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart film-v1.mp4
ffmpeg -v error -xerror -i film-v1.mp4 -f null -
ffmpeg -hide_banner -nostats -i film-v1.mp4 -vn \
  -af ebur128=peak=true:framelog=verbose -f null -
```

For a picture revision check the light on the material, silhouette at small
size, quiet backgrounds, moving edges, fine lettering and uninterrupted
action. Recheck each affected sync frame after a speed or camera change.
Compare stills at the same frame and play through the cut at normal speed.
Check both channels and a mono fold, especially fragile consonants, low
resonances and the quietest line. Record visual inspection, listening,
transcript checks and measured results separately. See
[material Foley](material-foley.md), [music continuity](music-continuity.md)
and [review](REVIEW.md).
