#!/usr/bin/env python3
"""Locate the installed studio and prepare an independent film workspace."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

import personal_styles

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
    raise SystemExit("Kokoro voice preparation requires Python 3.11, 3.12 or 3.13.")


def doctor(style):
    minimum = 22 if style == "whiteboard" else 20
    problems = []
    if os.name == "nt":
        problems.append("Use WSL2 on Windows. The production and review scripts use POSIX tools.")
    if sys.version_info < (3, 11):
        problems.append("Install Python 3.11+ with venv and run this launcher with it.")
    media = [("ffmpeg", "install FFmpeg with libx264 and AAC"),
             ("ffprobe", "install the FFmpeg tools including ffprobe")]
    if style in {"scratch-film", "countdown", "double-exposure", "city-symphony", "popup-storybook", "line-cutaway", "scale-zoom", "vintage-collage", "visual-investigation"}:
        build_tools = []
    elif style == "bauhaus-shapes":
        build_tools = [("fluidsynth", "install FluidSynth for the MIDI score")]
    elif style == "pop-art":
        if sys.platform != "darwin":
            problems.append("The print renderer uses WebKit on macOS.")
        build_tools = [("swift", "install the Xcode command-line tools"), ("fluidsynth", "install FluidSynth for MIDI sketches")]
    elif style == "silhouette-rhythm":
        if sys.platform != "darwin":
            problems.append("The silhouette renderer uses WebKit on macOS.")
        build_tools = [("swiftc", "install the Xcode command-line tools")]
    elif style == "stained-glass":
        if sys.platform != "darwin":
            problems.append("The stained-glass renderer uses WebKit on macOS.")
        build_tools = [("swift", "install the Xcode command-line tools")]
    elif style == "workbench-clay":
        if sys.platform != "darwin":
            problems.append("The miniature renderer requires a macOS Metal device.")
        build_tools = [("swiftc", "install the Xcode command-line tools")]
    else:
        build_tools = [("node", f"install Node.js {minimum}+ with npm (Node 24 is used in CI)"),
                       ("npm", "install npm with Node.js")]
    if style == "stick-explainer":
        build_tools.extend([("fluidsynth", "install FluidSynth for the score"),
                            ("espeak-ng", "install eSpeak NG for English narration")])
    for name, hint in build_tools + media:
        exe = shutil.which(name)
        if not exe:
            problems.append(f"{name} missing: {hint}.")
            continue
        command = [exe]
        if style in {"silhouette-rhythm", "stick-explainer"} and name == "ffmpeg":
            command = [sys.executable, str(ROOT / "styles" / style / "starter/ffmpeg_serial.py"), "--"]
        if style in {"assembly-line-diagram", "ink-wash", "papercut-red", "paper-lantern", "shadow-puppet", "line-cutaway", "sketchnote", "risograph", "scale-zoom", "vintage-collage"} and name == "ffmpeg":
            gate = ROOT / "styles" / style / "starter/scripts/ffmpeg_serial.py"
            command = [sys.executable, str(gate), "--"]
        if style == "stained-glass" and name == "ffmpeg":
            command = [sys.executable, str(ROOT / "styles/stained-glass/starter/ffmpeg_gate.py")]
        if style == "pop-art" and name == "ffmpeg":
            command = [sys.executable, str(ROOT / "styles/pop-art/starter/ffmpeg_serial.py"), "--"]
        if style == "bauhaus-shapes" and name == "ffmpeg":
            command = [sys.executable, str(ROOT / "styles/bauhaus-shapes/starter/ffmpeg_serial.py"), "--"]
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
    whiteboard = (project / "scripts/import_audio.py").is_file()
    native_clay = (project / "engine/stage.metal").is_file()
    ink_wash = (project / "engine/ink.js").is_file() and (project / "engine/comp.js").is_file()
    paper_cut = (project / "engine/paper.mjs").is_file() and (project / "scripts/replace_score.py").is_file()
    style = ("papercut-red" if paper_cut else "ink-wash" if ink_wash else
             "workbench-clay" if native_clay else "whiteboard" if whiteboard else None)
    if all((project / "engine" / file).is_file() for file in ("glyphs.json", "ink.js", "stage.js")):
        style = "assembly-line-diagram"
    if (project / "engine/theatre.js").is_file() and (project / "engine/carve.js").is_file():
        style = "shadow-puppet"
    if (project / "engine/box.js").is_file() and (project / "engine/post.js").is_file():
        style = "paper-lantern"
    if (project / "engine/book.py").is_file() and (project / "content/book.json").is_file():
        style = "popup-storybook"
    if (project / "engine/plate.py").is_file() and (project / "engine/lettering.py").is_file():
        style = "line-cutaway"
    if (project / "guide.py").is_file() and (project / "stage.py").is_file():
        style = "scale-zoom"
    if (project / "scripts/desk.py").is_file() and (project / "scripts/render.py").is_file():
        style = "visual-investigation"
    if (project / "printmaking.py").is_file() and (project / "stage.py").is_file():
        style = "vintage-collage"
    if (project / "engine/note.mjs").is_file():
        style = "sketchnote"
    if (project / "engine/riso.js").is_file():
        style = "risograph"
    if (project / "plate.py").is_file() and (project / "sound.py").is_file():
        style = "bauhaus-shapes"
    if (project / "engine/glass.js").is_file() and (project / "worker.swift").is_file():
        style = "stained-glass"
    if (project / "engine/pop.js").is_file() and (project / "stage.js").is_file():
        style = "pop-art"
    if (project / "engine/sky.js").is_file() and (project / "engine/stage.js").is_file():
        style = "silhouette-rhythm"
    if (project / "engine/sheet.js").is_file() and (project / "engine/paper.js").is_file():
        style = "blueprint"
    if (project / "puppet.js").is_file() and (project / "paper.js").is_file():
        style = "spy-titles"
    if (project / "rig.mjs").is_file() and (project / "LICENSE-rig.txt").is_file():
        style = "stick-explainer"
    if (project / "lib/expose.js").is_file() and (project / "lib/post.js").is_file():
        style = "night-shift-cels"
    if (project / "scripts/countdown.py").is_file():
        style = "countdown"
    elif (project / "emulsion.py").is_file():
        style = "scratch-film"
    elif (project / "lib/neutral.glsl").is_file():
        style = "double-exposure"
    elif (project / "lib/stage.mjs").is_file() and (project / "package.json").is_file():
        if json.loads((project / "package.json").read_text()).get("name") == "dark-keynote":
            style = "dark-keynote"
    doctor(style)

    def run(cmd):
        subprocess.run(cmd, cwd=project, check=True)

    if (project / "package-lock.json").is_file():
        run(["npm", "ci"])
        if style == "risograph" and not os.environ.get("RISO_CHROMIUM"):
            run(["npx", "playwright-core", "install", "chromium"])
        if style == "night-shift-cels" and not os.environ.get("CEL_RENDER_BROWSER"):
            run(["npx", "playwright-core", "install", "chromium"])
        scripts = json.loads((project / "package.json").read_text()).get("scripts", {})
        if "setup-renderer" in scripts:
            run(["npm", "run", "setup-renderer"])
        if "doctor" in scripts:
            run(["npm", "run", "doctor"])
    requirements = project / "requirements.txt"
    if requirements.is_file():
        needs_voice = "kokoro-onnx" in requirements.read_text(encoding="utf-8").lower()
        python = lightbox_python() if needs_voice else sys.executable
        run([python, "-m", "venv", ".venv"])
        run([str(project / ".venv/bin/python"), "-m", "pip", "install", "-r", "requirements.txt"])
    elif not (project / "package-lock.json").is_file():
        print("Read STYLE.md and the project README for authoring and renderer requirements.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("root")
    commands.add_parser("list")
    catalog = json.loads((ROOT / "styles.json").read_text())
    builtins = [{**style, "scope": "builtin"} for style in catalog["styles"]]
    ids = [s["id"] for s in builtins]
    commands.add_parser("doctor").add_argument("--style", choices=ids)
    commands.add_parser("prepare").add_argument("project", type=Path)
    commands.add_parser("resolve", help="Find a style by ID, name or personal alias").add_argument("style")
    personal = commands.add_parser("register", help="Register a trusted local personal style kit")
    personal.add_argument("kit", type=Path)
    personal.add_argument("--alias", action="append", default=[])
    commands.add_parser("unregister", help="Remove a personal registration").add_argument("style_id")
    new = commands.add_parser("new")
    new.add_argument("name")
    new.add_argument("--style", required=True)
    new.add_argument("--output", type=Path)
    new.add_argument("--replay-bundle", type=Path)
    new.add_argument("--language", help="Language for a personal style kit that accepts it")
    args = parser.parse_args()
    if args.command == "root":
        print(ROOT)
    elif args.command == "doctor":
        doctor(args.style)
    elif args.command == "prepare":
        prepare(args.project)
    elif args.command == "list":
        for style in personal_styles.registered():
            labels = ", ".join([style["name"], *style.get("aliases", [])])
            print(f"{style['id']} — {labels} (personal, v{style['version']})", flush=True)
        subprocess.run([sys.executable, str(ROOT / "scripts/new_film.py"), "--list"], check=True)
    elif args.command == "resolve":
        print(json.dumps(personal_styles.resolve(args.style, builtins), ensure_ascii=False))
    elif args.command == "register":
        style = personal_styles.register(args.kit, args.alias, builtins, PACKAGE)
        print(f"Registered {style['id']} v{style['version']}")
    elif args.command == "unregister":
        personal_styles.unregister(args.style_id)
    else:
        style = personal_styles.resolve(args.style, builtins)
        output = args.output or Path.cwd() / args.name
        if not INSTALLED and not args.output and Path.cwd().resolve().is_relative_to(ROOT):
            output = ROOT.parent / f"{ROOT.name}-projects" / args.name
        if output.expanduser().resolve().is_relative_to(PACKAGE):
            parser.error("Choose a project destination outside the installed plugin.")
        if style["scope"] == "personal":
            if args.replay_bundle:
                parser.error("Use the personal kit's instructions to replay its samples.")
            # Use the same safe project naming and destination rules as built-in styles.
            sys.path.insert(0, str(ROOT / "scripts"))
            from new_film import destination_for
            kit = Path(style["kit"])
            dest = destination_for(args.name, kit, output)
            cmd = [sys.executable, str(kit / "scripts/new_project.py"), str(dest)]
            if args.language:
                cmd.extend(["--language", args.language])
            subprocess.run(cmd, cwd=kit, check=True)
            if not dest.is_dir():
                raise ValueError(f"Personal style initializer did not create {dest}")
        else:
            if args.language:
                parser.error("Set the film language in the built-in project's brief.")
            cmd = [sys.executable, str(ROOT / "scripts/new_film.py"), args.name,
                   "--style", style["id"], "--output", str(output)]
            if args.replay_bundle:
                cmd.extend(["--replay-bundle", str(args.replay_bundle)])
            subprocess.run(cmd, check=True)


if __name__ == "__main__":
    try:
        select_python()
        main()
    except subprocess.CalledProcessError as exc:
        sys.exit(f"Command failed ({exc.returncode}): {exc.cmd}. Check the error above, then retry.")
    except (ValueError, OSError) as exc:
        sys.exit(str(exc))
