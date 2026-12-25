# Whiteboard studio

This is the editable whiteboard template from
[Codex Film Studio](https://github.com/leoguolabs/codex-film-studio).

Start with the repository's [setup and sample rebuild instructions](https://github.com/leoguolabs/codex-film-studio#rebuild-the-whiteboard-sample).
`content/narration.json` and `src/film.mjs` hold the featured example.

The original sample narration and timing are available from the Release;
use the repository's `scripts/fetch_demo.py --edition short` to download them. For new narration,
import recordings or WAVs from your preferred TTS tool with `scripts/import_audio.py`.

From the library root, run `python3 scripts/serve_styles.py --port 8246` and
open [the local Whiteboard page](http://127.0.0.1:8246/styles/whiteboard/studio/index.html#screening).
An independent copy made with `new_film.py` includes the player assets and can
use `python3 scripts/serve.py` from the project directory.
