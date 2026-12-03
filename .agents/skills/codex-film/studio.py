#!/usr/bin/env python3
"""Locate the installed studio and prepare an independent film workspace."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
INSTALLED = (HERE / "studio/styles.json").is_file()
ROOT = HERE / "studio" if INSTALLED else HERE.parents[2]
PACKAGE = HERE.parents[1] if INSTALLED else ROOT


def select_python():
    """macOS may put its system Python ahead of an installed production Python."""
    if sys.version_info >= (3, 11):
        return
    for minor in range(15, 10, -1):
        candidate = shutil.which(f"python3.{minor}")
        if candidate:
            probe = subprocess.run(
                [candidate, "-c", "import sys; print(sys.executable); sys.exit(sys.version_info < (3, 11))"],
                capture_output=True, text=True)
            if probe.returncode == 0:
                python = probe.stdout.strip()
                os.environ["PATH"] = str(Path(python).parent) + os.pathsep + os.environ.get("PATH", "")
                os.execv(python, [python, *sys.argv])


def lightbox_python():
    """Select an interpreter supported by the pinned narration backend."""
    candidates = [sys.executable, *(shutil.which(f"python3.{minor}") for minor in (13, 12, 11))]
    if shutil.which("uv"):
        lookup = subprocess.run(["uv", "python", "find", ">=3.11,<3.14"],
                                capture_output=True, text=True)
        if lookup.returncode == 0:
            candidates.append(lookup.stdout.strip())
    for candidate in dict.fromkeys(filter(None, candidates)):
        result = subprocess.run([candidate, "-c",
                                 "import sys; print(sys.executable); "
                                 "sys.exit(not ((3, 11) <= sys.version_info < (3, 14)))"],
                                capture_output=True, text=True)
        if result.returncode == 0:
            return result.stdout.strip()
    raise SystemExit("Voice preparation requires Python 3.11, 3.12 or 3.13.")


def doctor(style):
    minimum = 22 if style == "whiteboard" else 20
    problems = []
    if os.name == "nt":
        problems.append("Use WSL2 on Windows. The production and review scripts use POSIX tools.")
    if sys.version_info < (3, 11):
        problems.append("Install Python 3.11+ with venv and run this launcher with it.")
    media = [("ffmpeg", "install FFmpeg with libx264 and AAC"),
             ("ffprobe", "install the FFmpeg tools including ffprobe")]
    if style in {"scratch-film", "visual-investigation", "city-symphony", "countdown", "line-cutaway", "scale-zoom", "vintage-collage", "popup-storybook"}:
        build_tools = []
    elif style == "silhouette-rhythm":
        if sys.platform != "darwin":
            problems.append("The silhouette renderer requires macOS WebKit and the Swift toolchain.")
        build_tools = [("swiftc", "install the Xcode command-line tools"),
                       ("fluidsynth", "install FluidSynth for the MIDI score")]
    elif style == "bauhaus-shapes":
        build_tools = [("fluidsynth", "install FluidSynth for the MIDI score")]
    elif style == "pop-art":
        if sys.platform != "darwin":
            problems.append("The screen-print exposure worker requires macOS WebKit.")
        build_tools = [("swift", "install the Xcode command-line tools"),
                       ("fluidsynth", "install FluidSynth for the MIDI score")]
    elif style == "workbench-clay":
        if sys.platform != "darwin":
            problems.append("The miniature renderer requires a macOS Metal device.")
        build_tools = [("swiftc", "install the Xcode command-line tools")]
    else:
        build_tools = [("node", f"install Node.js {minimum}+ with npm (Node 24 is used in CI)"),
                       ("npm", "install npm with Node.js")]
    for name, hint in build_tools + media:
        exe = shutil.which(name)
        if not exe:
            problems.append(f"{name} missing: {hint}.")
            continue
        command = [exe]
        if style in {"dark-keynote", "assembly-line-diagram", "city-symphony", "countdown", "ink-wash", "papercut-red", "paper-lantern", "shadow-puppet", "sketchnote", "line-cutaway", "scale-zoom", "vintage-collage", "risograph"} and name == "ffmpeg":
            gate = ROOT / "styles" / style / "starter/scripts/ffmpeg_serial.py"
            command = [sys.executable, str(gate), "--"]
        if style in {"scratch-film", "bauhaus-shapes", "silhouette-rhythm", "pop-art"} and name == "ffmpeg":
            command = [sys.executable, str(ROOT / f"styles/{style}/starter/ffmpeg_serial.py"), "--"]
        if style == "popup-storybook" and name == "ffmpeg":
            command = [sys.executable, str(ROOT / "styles/popup-storybook/starter/engine/ffmpeg_serial.py"), "--"]
        proc = subprocess.run([*command, "-version" if name.startswith("ff") else "--version"],
                              capture_output=True, text=True)
        version = proc.stdout.splitlines()[:1]
        print(f"{name}: {version[0] if version else exe}")
        if proc.returncode:
            problems.append(f"{name} failed to start: {hint}.")
        elif name == "node" and (not version or not version[0].lstrip("v").split(".")[0].isdigit()):
            problems.append(f"Could not read Node version: {hint}.")
        elif name == "node" and int(version[0].lstrip("v").split(".")[0]) < minimum:
            problems.append(f"Old Node.js: {hint}.")
        if name == "ffmpeg" and not proc.returncode:
            encoders = subprocess.run([*command, "-hide_banner", "-encoders"], capture_output=True, text=True)
            needed = {"libx264", "aac"}
            found = {parts[1] for line in encoders.stdout.splitlines() if len(parts := line.split()) >= 2}
            if encoders.returncode or not needed <= found:
                problems.append("Install an FFmpeg build with the libx264 and AAC encoders.")
    if problems:
        raise SystemExit("\n".join(problems))
    print(f"Python {sys.version.split()[0]} at {sys.executable}")


def prepare(project):
    project = project.resolve()
    if project == PACKAGE or PACKAGE in project.parents or not (project / "STYLE.md").is_file():
        raise SystemExit("Select a generated production project outside the plugin.")
    style = None
    if (project / "lib/expose.js").is_file() and (project / "lib/post.js").is_file() and (project / "content/film.json").is_file():
        style = "night-shift-cels"
    elif (project / "engine/pop.js").is_file() and (project / "stage.js").is_file():
        style = "pop-art"
    elif (project / "engine/glyphs.json").is_file() and (project / "engine/ink.js").is_file() and (project / "engine/stage.js").is_file():
        style = "assembly-line-diagram"
    elif (project / "engine/riso.js").is_file() and (project / "engine/studio.js").is_file():
        style = "risograph"
    elif (project / "engine/sheet.js").is_file() and (project / "engine/paper.js").is_file():
        style = "blueprint"
    elif (project / "engine/sky.js").is_file() and (project / "engine/stage.js").is_file():
        style = "silhouette-rhythm"
    elif (project / "emulsion.py").is_file() and (project / "sound.py").is_file():
        style = "scratch-film"
    elif (project / "plate.py").is_file() and (project / "sound.py").is_file():
        style = "bauhaus-shapes"
    elif (project / "engine/stage.metal").is_file():
        style = "workbench-clay"
    elif (project / "engine/comp.js").is_file() and (project / "engine/ink.js").is_file():
        style = "ink-wash"
    elif (project / "lib/stage.mjs").is_file() and (project / "content/score.json").is_file() and (project / "package.json").is_file() and json.loads((project / "package.json").read_text()).get("name") == "dark-keynote":
        style = "dark-keynote"
    elif (project / "scripts/desk.py").is_file() and (project / "scripts/render.py").is_file():
        style = "visual-investigation"
    elif (project / "stage.py").is_file() and (project / "printmaking.py").is_file():
        style = "vintage-collage"
    elif (project / "stage.py").is_file() and (project / "guide.py").is_file():
        style = "scale-zoom"
    elif (project / "engine/book.py").is_file() and (project / "content/book.json").is_file():
        style = "popup-storybook"
    elif (project / "engine/plate.py").is_file() and (project / "engine/solid.py").is_file():
        style = "line-cutaway"
    elif (project / "engine/note.mjs").is_file():
        style = "sketchnote"
    elif (project / "engine/theatre.js").is_file():
        style = "shadow-puppet"
    elif (project / "engine/box.js").is_file():
        style = "paper-lantern"
    elif (project / "engine/paper.mjs").is_file() and (project / "scripts/mix.py").is_file():
        style = "papercut-red"
    elif (project / "scripts/countdown.py").is_file():
        style = "countdown"
    elif (project / "scripts/print_look.py").is_file():
        style = "city-symphony"
    elif (project / "scripts/import_audio.py").is_file():
        style = "whiteboard"
    if (project / "puppet.js").is_file() and (project / "paper.js").is_file():
        style = "spy-titles"
    doctor(style)

    def run(cmd):
        subprocess.run(cmd, cwd=project, check=True)

    if (project / "package-lock.json").is_file():
        run(["npm", "ci"])
        if ((style == "risograph" and not os.environ.get("RISO_CHROMIUM")) or
                (style == "night-shift-cels" and not os.environ.get("CEL_RENDER_BROWSER"))):
            run(["npx", "playwright-core", "install", "chromium"])
        scripts = json.loads((project / "package.json").read_text()).get("scripts", {})
        if "setup-renderer" in scripts:
            run(["npm", "run", "setup-renderer"])
        if "doctor" in scripts:
            run(["npm", "run", "doctor"])
    if style is not None:
        python = lightbox_python() if style in {"scratch-film", "dark-keynote", "assembly-line-diagram", "blueprint", "spy-titles", "pop-art", "silhouette-rhythm", "bauhaus-shapes", "paper-lantern", "shadow-puppet", "sketchnote", "line-cutaway", "scale-zoom", "vintage-collage", "popup-storybook", "risograph"} else sys.executable
        if style == "night-shift-cels" and shutil.which("uv"):
            preferred = subprocess.run(["uv", "python", "find", "3.11"], capture_output=True, text=True)
            if preferred.returncode == 0:
                python = preferred.stdout.strip()
        run([python, "-m", "venv", ".venv"])
        env_python = str(project / ".venv/bin/python")
        if style in {"scratch-film", "dark-keynote", "night-shift-cels", "assembly-line-diagram", "pop-art", "silhouette-rhythm", "bauhaus-shapes", "paper-lantern", "shadow-puppet", "sketchnote", "line-cutaway", "scale-zoom", "vintage-collage", "popup-storybook"} and shutil.which("uv"):
            run(["uv", "pip", "install", "--python", env_python, "-r", "requirements.txt"])
        else:
            run([env_python, "-m", "pip", "install", "-r", "requirements.txt"])
    elif not (project / "package-lock.json").is_file():
        print("Read STYLE.md and the project README for authoring and renderer requirements.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("root")
    commands.add_parser("list")
    catalog = json.loads((ROOT / "styles.json").read_text())
    ids = [s["id"] for s in catalog["styles"]]
    commands.add_parser("doctor").add_argument("--style", choices=ids)
    commands.add_parser("prepare").add_argument("project", type=Path)
    new = commands.add_parser("new")
    new.add_argument("name")
    new.add_argument("--style", required=True, choices=ids)
    new.add_argument("--output", type=Path)
    new.add_argument("--replay-bundle", type=Path)
    args = parser.parse_args()
    if args.command == "root":
        print(ROOT)
    elif args.command == "doctor":
        doctor(args.style)
    elif args.command == "prepare":
        prepare(args.project)
    else:
        cmd = [sys.executable, str(ROOT / "scripts/new_film.py")]
        if args.command == "list":
            cmd.append("--list")
        else:
            output = args.output or Path.cwd() / args.name
            if not INSTALLED and not args.output and Path.cwd().resolve().is_relative_to(ROOT):
                output = ROOT.parent / f"{ROOT.name}-projects" / args.name
            if PACKAGE == output.resolve() or PACKAGE in output.resolve().parents:
                parser.error("Choose a project destination outside the installed plugin.")
            cmd.extend([args.name, "--style", args.style, "--output", str(output)])
            if args.replay_bundle:
                cmd.extend(["--replay-bundle", str(args.replay_bundle)])
        subprocess.run(cmd, check=True)


if __name__ == "__main__":
    try:
        select_python()
        main()
    except subprocess.CalledProcessError as exc:
        sys.exit(f"Command failed ({exc.returncode}): {exc.cmd}. Check the error above, then retry.")
