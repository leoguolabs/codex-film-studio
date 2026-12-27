"""Exercise the shipped skill from a relocated install, outside the source tree."""
import json
from hashlib import sha256
from io import BytesIO
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile
from unittest.mock import patch

from frame_review.ffmpeg_gate import running_ffmpeg
import midcentury_frames
from new_film import create
from package_plugin import build, ROOT
from reproduction import seal


def file_hashes(directory):
    return {path.relative_to(directory): sha256(path.read_bytes()).hexdigest()
            for path in directory.rglob("*") if path.is_file()}


class InstalledPluginTests(unittest.TestCase):
    def test_restricted_process_list_still_allows_the_shared_lock(self):
        with patch("subprocess.check_output", side_effect=PermissionError):
            self.assertEqual(running_ffmpeg(), [])

    def test_archive_download_retries_and_preserves_only_verified_images(self):
        with tempfile.TemporaryDirectory() as temp:
            cache = Path(temp) / "cache"
            frames = Path(temp) / "frames"
            frames.mkdir()
            relative = Path("pip/000000.jpg")
            data = b"reference image fixture"
            digest = sha256(data).hexdigest()
            fixture = BytesIO()
            with zipfile.ZipFile(fixture, "w") as archive:
                archive.writestr(relative.as_posix(), data)
                for notice in midcentury_frames.ARCHIVE_NOTICES:
                    archive.writestr(notice, b"fixture")
            download = fixture.getvalue()
            with (patch.dict(os.environ, XDG_CACHE_HOME=str(cache)),
                  patch.object(midcentury_frames, "ARCHIVE_BYTES", len(download)),
                  patch.object(midcentury_frames, "ARCHIVE_SHA256", sha256(download).hexdigest()),
                  patch.object(midcentury_frames, "frame_inventory", return_value={relative: digest}),
                  patch.object(midcentury_frames.time, "sleep"),
                  patch.object(midcentury_frames, "urlopen") as request):
                request.side_effect = lambda *a, **kw: BytesIO(b"incomplete")
                with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                    midcentury_frames.resolve_missing_frames(frames)
                self.assertFalse(any(file.is_file() and file.name != ".download.lock"
                                     for file in cache.rglob("*")))
                self.assertEqual(request.call_count, 3)
                request.side_effect = lambda *a, **kw: BytesIO(download)
                sources = midcentury_frames.resolve_missing_frames(frames)
                self.assertEqual(sources[relative].read_bytes(), data)
                request.reset_mock()
                self.assertEqual(midcentury_frames.resolve_missing_frames(frames), sources)
                request.assert_not_called()
                sources[relative].write_bytes(b"damaged cache")
                midcentury_frames.resolve_missing_frames(frames)
                self.assertEqual(sources[relative].read_bytes(), data)
                request.assert_called_once()

    def test_distribution_and_every_style(self):
        with tempfile.TemporaryDirectory(prefix="film plugin ") as temp:
            work = Path(temp) / "empty workspace"
            work.mkdir()
            output = build(Path(temp) / "distribution")
            market = json.loads((output / "marketplace/.agents/plugins/marketplace.json").read_text())
            entry, = market["plugins"]
            package = output / "marketplace" / entry["source"]["path"]
            manifest = json.loads((package / "plugin.json").read_text())
            legacy = json.loads((package / ".codex-plugin/plugin.json").read_text())
            self.assertEqual(entry["name"], manifest["name"])
            self.assertEqual(legacy["version"], manifest["version"])
            ext = manifest["extensions"]["com.openai"]
            self.assertTrue(ext["requires_local_executor"])
            self.assertEqual(legacy["interface"], ext["interface"])
            for key in ("logo", "composerIcon"):
                self.assertTrue((package / ext["interface"][key]).is_file())
            archive = output / f"{manifest['name']}-{manifest['version']}.zip"
            frame_dir = Path("skills/codex-film/studio") / midcentury_frames.FRAMES
            self.assertEqual(midcentury_frames.frame_inventory(package / frame_dir),
                             midcentury_frames.frame_inventory(ROOT / midcentury_frames.FRAMES))
            with zipfile.ZipFile(archive) as z:
                self.assertIsNone(z.testzip())
                self.assertEqual({p for p in z.namelist() if Path(p).is_relative_to(frame_dir)},
                                 {(frame_dir / "files.json").as_posix()})
                self.assertEqual(set(z.namelist()), {
                    p.relative_to(package).as_posix() for p in package.rglob("*") if p.is_file()})
                for member in z.namelist():
                    self.assertFalse(set(Path(member).parts) & {
                        ".git", "node_modules", ".venv", ".env", "review", "media", "__pycache__"})
                install = Path(temp) / "relocated plugin"
                z.extractall(install)
            shutil.rmtree(output)
            tracked = subprocess.check_output(
                ["git", "ls-files", ".agents/skills/*-film/SKILL.md"], cwd=ROOT, text=True)
            expected = {Path(p).parent.name for p in tracked.splitlines()}
            guides = list((install / "skills").glob("*/SKILL.md"))
            self.assertEqual({p.parent.name for p in guides}, expected)
            for guide in guides:
                for link in re.findall(r"\]\(([^)]+)\)", guide.read_text()):
                    if "://" not in link:
                        target = (guide.parent / link.split("#")[0]).resolve()
                        self.assertTrue(target.is_relative_to(install.resolve()) and target.exists(), link)
            cels = install / "skills/night-shift-cels-film"
            staged = install / "skills/codex-film/studio/styles/night-shift-cels/starter"
            self.assertEqual(file_hashes(cels / "kit"), file_hashes(staged))
            self.assertEqual((cels / "STYLE.md").read_bytes(), (ROOT / "styles/night-shift-cels/STYLE.md").read_bytes())
            launcher = [sys.executable, str(install / "skills/codex-film/studio.py")]
            listed = subprocess.check_output([*launcher, "list"], cwd=work, text=True)
            missing = subprocess.run([*launcher, "doctor", "--style", "whiteboard"],
                                     cwd=work, env={**os.environ, "PATH": ""}, capture_output=True, text=True)
            self.assertNotEqual(missing.returncode, 0)
            self.assertIn("install Node.js 22+", missing.stderr)
            self.assertIn("ffprobe missing", missing.stderr)
            for name, needs_node in [("pixel-rpg", True), ("neon-tubes", True), ("phosphor-scope", False)]:
                result = subprocess.run([*launcher, "doctor", "--style", name], cwd=work,
                                        env={**os.environ, "PATH": ""}, capture_output=True, text=True)
                self.assertIn("ffprobe missing", result.stderr)
                self.assertEqual("node missing" in result.stderr, needs_node)
                self.assertNotIn("npm missing", result.stderr)
            catalog = json.loads((ROOT / "styles.json").read_text())
            studio = Path(subprocess.check_output([*launcher, "root"], cwd=work, text=True).strip())
            self.assertTrue(studio.is_relative_to(install.resolve()))
            self.assertEqual(json.loads((studio / "styles.json").read_text()), catalog)
            homepage_frames = json.loads((ROOT / "docs/readme/frames.json").read_text())["frames"]
            self.assertLessEqual({frame["style"] for frame in homepage_frames},
                                 {style["id"] for style in catalog["styles"]})
            for style in catalog["styles"]:
                with self.subTest(style=style["id"]), tempfile.TemporaryDirectory(dir=work) as isolated:
                    workspace = Path(isolated)
                    env = {**os.environ, "CODEX_FILM_STYLES_DIR": str(workspace / "registry"),
                           "XDG_CACHE_HOME": str(workspace / "cache")}
                    name = style["id"]
                    self.assertIn(name, listed)
                    fixture_frames = {}
                    if name == "midcentury-cartoon":
                        # Exercise the relocated launcher with a verified cache fixture.
                        # The shipped inventory and its hash were checked above.
                        path = Path("pip/000000.jpg")
                        data = b"reference image fixture"
                        digest = sha256(data).hexdigest()
                        inventory = json.dumps({"files": [{"path": path.as_posix(), "sha256": digest}]}).encode()
                        (install / frame_dir / "files.json").write_bytes(inventory)
                        resolver = studio / "scripts/midcentury_frames.py"
                        resolver.write_text(resolver.read_text().replace(
                            midcentury_frames.INVENTORY_SHA256, sha256(inventory).hexdigest()))
                        cache = workspace / "cache/codex-film-studio/midcentury-cartoon"
                        cache.mkdir(parents=True)
                        (cache / digest).write_bytes(data)
                        fixture_frames[path] = cache / digest
                    subprocess.run([*launcher, "new", name, "--style", name], cwd=workspace, env=env,
                                   stdout=subprocess.DEVNULL, check=True)
                    project = workspace / name
                    with patch.object(midcentury_frames, "resolve_missing_frames", return_value=fixture_frames):
                        source = create(name, name, output=workspace / "from-source")
                    if fixture_frames:
                        (source / "reference/frames/files.json").write_bytes(inventory)
                    self.assertEqual(file_hashes(project), file_hashes(source))
                    self.assertTrue((project / "STYLE.md").is_file())
                    self.assertTrue((project / "tools/tts/edge_voice.py").is_file())
                    if name == "midcentury-cartoon":
                        reference = project / "reference"
                        self.assertEqual((reference / "frames" / path).read_bytes(), data)
                        self.assertTrue((reference / "verify.py").is_file())
                    template = ROOT / style["template"]
                    files = subprocess.check_output(
                        ["git", "ls-files", "-z", "--", style["template"]], cwd=ROOT)
                    for item in files.decode().split("\0"):
                        if item:
                            self.assertTrue((project / (ROOT / item).relative_to(template)).is_file(), item)
                    if style["status"] == "renderer-ready":
                        renderer = "tools/runtime/build.py" if style.get("uses_shared_runtime", True) else style.get("renderer_entry", "engine/render.js")
                        self.assertTrue((project / renderer).is_file())
            bad = subprocess.run([*launcher, "new", "bad", "--style", "caption-news",
                                  "--output", str(install / "bad")], cwd=work, capture_output=True)
            self.assertNotEqual(bad.returncode, 0)
            self.assertFalse((install / "bad").exists())

            # A registered external kit resolves by alias from the relocated package.
            kit = Path(temp) / "personal style"
            (kit / "scripts").mkdir(parents=True)
            (kit / "SKILL.md").write_text("# Personal kit\n")
            (kit / "style.json").write_text(json.dumps({
                "id": "private-style", "name": "Private Style", "version": "1.2.3"}))
            (kit / "scripts/new_project.py").write_text(
                "from pathlib import Path\nimport sys\n"
                "destination = Path(sys.argv[1])\ndestination.mkdir()\n"
                "(destination / 'language.txt').write_text(sys.argv[3])\n")
            env = {**os.environ, "CODEX_FILM_STYLES_DIR": str(Path(temp) / "registry")}

            def invoke(*args, check=True):
                return subprocess.run([*launcher, *args], cwd=work, env=env,
                                      capture_output=True, text=True, check=check)

            caption = next(style for style in catalog["styles"] if style["id"] == "caption-news")
            for value in (caption["name_ja"], caption["name_hi"], caption["name_zh"],
                          "https://codexfilmstudio.top/styles/caption-news/showcase/#screening",
                          "https://codexfilmstudio.top/ja/?style=caption-news",
                          "https://leoguolabs.github.io/codex-film-studio/zh/?style=caption-news",
                          "https://leoguolabs.github.io/codex-film-studio/styles/caption-news/showcase/#film",
                          "https://github.com/leoguolabs/codex-film-studio/blob/main/styles/caption-news/STYLE.md"):
                self.assertEqual(json.loads(invoke("resolve", value).stdout)["id"], caption["id"])
            invoke("new", "default-project")
            self.assertTrue((work / "default-project/scripts/import_audio.py").is_file())
            bundle = seal(kit, work / "sample", {"style": caption["id"], "files": ["SKILL.md"]})
            invoke("new", "replay", "--replay-bundle", str(bundle))
            self.assertEqual((work / "replay/SKILL.md").read_bytes(), (kit / "SKILL.md").read_bytes())
            mismatch = invoke("new", "wrong", "--style", "whiteboard", "--replay-bundle", str(bundle), check=False)
            self.assertNotEqual(mismatch.returncode, 0)
            self.assertFalse((work / "wrong").exists())

            conflict = invoke("register", str(kit), "--alias", "Caption News", check=False)
            self.assertNotEqual(conflict.returncode, 0)
            invoke("register", str(kit), "--alias", "我的风格")
            url = "https://leoguolabs.github.io/codex-film-studio/?style=private-style"
            self.assertNotEqual(invoke("resolve", url, check=False).returncode, 0)
            style = json.loads(invoke("resolve", "我的风格").stdout)
            self.assertEqual(style["version"], "1.2.3")
            self.assertEqual(Path(style["skill"]), (kit / "SKILL.md").resolve())
            self.assertTrue(invoke("list").stdout.startswith("private-style"))
            invoke("new", "personal-film", "--style", "我的风格", "--language", "zh")
            self.assertEqual((work / "personal-film/language.txt").read_text(), "zh")
            invoke("unregister", "private-style")
            self.assertNotEqual(invoke("resolve", "我的风格", check=False).returncode, 0)
            self.assertTrue(kit.is_dir())
