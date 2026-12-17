"""Render a frame-spotted effects stem for an atlas film."""
import argparse
import json
from pathlib import Path

import soundfile as sf
from material_foley import recorded_effects


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sheet", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--timing", type=Path, default=Path("content/cues.json"))
    args = parser.parse_args()
    sheet = json.loads(args.sheet.read_text())
    timing = json.loads(args.timing.read_text())
    fps = timing.get("fps", 24)
    frames = timing["frames"]
    if sheet["fps"] != fps or frames <= 0:
        parser.error("Cue sheet and picture must share a valid frame clock.")
    for cue in sheet["cues"]:
        if type(cue["frame"]) is not int or not 0 <= cue["frame"] < frames:
            parser.error(f"Contact frame outside the picture: {cue['frame']}")
    stem = recorded_effects(args.sheet.parent, sheet, frames / fps)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    sf.write(args.output, stem, 48000, subtype="PCM_24")


if __name__ == "__main__":
    main()
