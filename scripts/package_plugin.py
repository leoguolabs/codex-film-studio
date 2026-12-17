#!/usr/bin/env python3
"""Build a Git marketplace and matching ZIP with on-demand reference images."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

from midcentury_frames import FRAMES, frame_inventory

ROOT = Path(__file__).resolve().parents[1]
SKILLS = Path(".agents/skills")
# These two repository links share the catalog's files. Install portable
# copies from the filtered staging tree, never follow links into the checkout.
SKILL_LINKS = {
    Path("night-shift-cels-film/STYLE.md"): Path("styles/night-shift-cels/STYLE.md"),
    Path("night-shift-cels-film/kit"): Path("styles/night-shift-cels/starter"),
}
LIBRARY_FILES = {
    "DIRECTOR.md", "TECHNIQUE.md", "LICENSE", "MEDIA-LICENSE.md", "styles.json",
    "scripts/new_film.py", "scripts/midcentury_frames.py", "scripts/fetch_demo.py", "scripts/fetch_source.py",
    "scripts/reproduction.py", "scripts/subset_whiteboard_font.py",
    "scripts/apply_midcentury_identity.py", "scripts/audit_identity_revision.py",
}


def write_zip(archive, package, files):
    with zipfile.ZipFile(archive, "w") as zipped:
        for path in files:
            info = zipfile.ZipInfo(path.relative_to(package).as_posix())
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            zipped.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)


def check_directory_limits(archive):
    with zipfile.ZipFile(archive) as zipped:
        entries = zipped.infolist()
        if (archive.stat().st_size > 100_000_000 or len(entries) > 5000
                or sum(e.file_size for e in entries) > 512 * 1024**2
                or any(e.file_size > 100 * 1024**2 or len(Path(e.filename).parts) > 20 for e in entries)):
            raise ValueError("OpenAI directory ZIP exceeds the upload size, entry or depth limits.")


def build(out):
    out = Path(out).resolve()
    if out == ROOT or ROOT in out.parents or out.exists():
        raise ValueError("Choose a new output directory outside the checkout.")
    manifest = json.loads((ROOT / "packaging/plugin.json").read_text())
    name, version = manifest["name"], manifest["version"]
    market = json.loads((ROOT / ".agents/plugins/marketplace.json").read_text())
    entry, = market["plugins"]
    if entry["name"] != name or entry["source"]["ref"] != f"plugin-v{version}":
        raise ValueError("Marketplace source must match the plugin name and version.")
    entry["source"] = {"source": "local", "path": f"./plugins/{name}"}
    catalog = json.loads((ROOT / "styles.json").read_text())
    style_ids = {s["id"] for s in catalog["styles"]}
    player_assets = {asset for style in catalog["styles"] for asset in style.get("player_assets", [])}
    # Git is needed only by maintainers. Ship tracked production resources, never
    # local provider settings, credentials, node_modules or generated projects.
    tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
    skill_names = {Path(item).parent.name for item in tracked
                   if Path(item).match(".agents/skills/*-film/SKILL.md")}
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as temp:
        stage = Path(temp) / "build"
        package = stage / "marketplace/plugins" / name
        skill = package / "skills/codex-film"
        studio = skill / "studio"

        def copy(src, dest):
            dest.parent.mkdir(parents=True, exist_ok=True)
            if src.is_symlink():
                raise ValueError(f"Plugin inputs must be regular files: {src}")
            shutil.copyfile(src, dest)

        for item in filter(None, tracked):
            path = Path(item)
            parts = path.parts
            if path.is_relative_to(FRAMES) and path != FRAMES / "files.json":
                continue
            if path.is_relative_to(SKILLS) and parts[2] in skill_names:
                relative = path.relative_to(SKILLS)
                if relative not in SKILL_LINKS:
                    copy(ROOT / path, package / "skills" / relative)
            elif (item in LIBRARY_FILES or item in player_assets or parts[0] in {"runtime", "methods"}
                  or item.startswith(("scripts/frame_review/", "scripts/tts/"))
                  or (len(parts) >= 3 and parts[0] == "styles" and parts[1] in style_ids
                      and parts[2] not in {"showcase", "tests"})):
                copy(ROOT / path, studio / path)
        for relative, target in SKILL_LINKS.items():
            link = ROOT / SKILLS / relative
            if not link.is_symlink() or link.resolve() != ROOT / target:
                raise ValueError(f"Unexpected skill link: {link}")
            installed = package / "skills" / relative
            if (studio / target).is_dir():
                shutil.copytree(studio / target, installed)
            else:
                copy(studio / target, installed)
        for skill_name in skill_names:
            guide = package / "skills" / skill_name / "SKILL.md"
            prefix = "studio/" if skill_name == "codex-film" else "../codex-film/studio/"
            text = guide.read_text(encoding="utf-8").replace("](../../../", f"]({prefix}")
            guide.write_text(text, encoding="utf-8")
        for entry in catalog["styles"]:
            template = studio / entry["template"]
            for field in ("renderer_entry", "render_script"):
                if entry.get(field) and not (template / entry[field]).is_file():
                    raise ValueError(f"Missing {entry['id']} {field}: {entry[field]}")
        for required in [skill / "SKILL.md", skill / "studio.py", skill / "personal_styles.py", skill / "personal-styles.md", studio / "scripts/new_film.py",
                         studio / FRAMES / "files.json", *(studio / asset for asset in sorted(player_assets)),
                         *(studio / s["guide"] for s in catalog["styles"]),
                         *(studio / s["template"] for s in catalog["styles"])]:
            if not required.exists():
                raise ValueError(f"Missing tracked input: {required.relative_to(package)}")
        frame_inventory(studio / FRAMES)
        copy(ROOT / "LICENSE", package / "LICENSE")
        media_license = (ROOT / "MEDIA-LICENSE.md").read_text().replace(
            "](styles/", "](skills/codex-film/studio/styles/")
        (package / "MEDIA-LICENSE.md").write_text(media_license, encoding="utf-8")
        copy(ROOT / "catalog/brand/studio-logo.svg", package / "assets/studio-logo.svg")
        copy(ROOT / "packaging/plugin.json", package / "plugin.json")
        copy(ROOT / "docs/plugin.md", package / "README.md")
        copy(ROOT / "docs/plugin-privacy.md", package / "PRIVACY.md")
        # Older Codex clients read the compatibility manifest. Generate it from
        # the portable source so listing text, version and paths stay in sync.
        legacy = {k: v for k, v in manifest.items() if k not in {"$schema", "extensions"}}
        ext = manifest["extensions"]["com.openai"]
        legacy.update(skills="./skills/", interface=ext["interface"],
                      requires_local_executor=ext["requires_local_executor"],
                      extensions={"com.openai": {"publication": ext["publication"]}})
        def write_json(path, data):
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        write_json(package / ".codex-plugin/plugin.json", legacy)
        write_json(stage / "marketplace/.agents/plugins/marketplace.json", market)
        files = sorted(path for path in package.rglob("*") if path.is_file())
        archive = stage / f"{name}-{version}.zip"
        write_zip(archive, package, files)
        check_directory_limits(archive)
        stage.rename(out)
    return out


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    print(build(parser.parse_args().output))
