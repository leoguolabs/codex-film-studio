"""Build the Agensi edition, with one independently runnable script per style."""
import argparse
import ast
from pathlib import Path
import re
import zipfile

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[1]


def build(output):
    guide = (SOURCE / "SKILL.md").read_text()
    styles = re.findall(r"· `([a-z0-9-]+)` \|", guide)
    if len(styles) != 20 or set(styles) != {p.stem for p in (SOURCE/"styles").glob("*.py")}:
        raise ValueError("the guide must enumerate exactly the twenty renderer sources")
    files = {"SKILL.md":guide, "references/scene-format.md":(SOURCE/"scene-format.md").read_text(),
             "LICENSE.txt":(ROOT/"LICENSE").read_text()}
    engine = (SOURCE/"renderer.py").read_text()
    for style in styles:
        if not (ROOT/"styles"/style/"STYLE.md").is_file():
            raise ValueError(f"unregistered source style {style}")
        treatment = (SOURCE/"styles"/f"{style}.py").read_text()
        program = (engine + "\n\n" + treatment +
                   '\n\nBG, FG, ACC, FACE, INKS = DESIGN\n\nif __name__ == "__main__":\n    main()\n')
        ast.parse(program)
        if len(program.encode()) > 20_000:
            raise ValueError(f"script exceeds Agensi's recommended logic size: {style}")
        files[f"renderers/{style}.py"] = program
    output.parent.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(output,"x",compression=zipfile.ZIP_DEFLATED) as archive:
        for name, body in sorted(files.items()):
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info,body,compress_type=zipfile.ZIP_DEFLATED)
    print(f"{len(styles)} styles, {len(files)} files, {output.stat().st_size:,} bytes")


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output",type=Path)
    build(parser.parse_args().output)
