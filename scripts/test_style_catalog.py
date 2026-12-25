"""Integration checks for the catalog, isolated projects and local media routes."""
from http.server import ThreadingHTTPServer
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from feature_media import read_screening
from new_film import ROOT, create
from serve_styles import handler_for, resolve_resource
from update_style_index import render, render_readme_gallery, replace_block


class CatalogTests(unittest.TestCase):
    def test_every_style_has_one_catalog_entry_with_real_capabilities(self):
        catalog = json.loads((ROOT / "styles.json").read_text())
        entries = catalog["styles"]
        ids = [s["id"] for s in entries]
        self.assertEqual(len(ids), len(set(ids)))
        reel = json.loads((ROOT / "catalog/desk-reel.json").read_text())
        self.assertCountEqual(reel["transitions"], ids)
        self.assertEqual([cut["id"] for cut in reel["cuts"]], reel["transitions"])
        sources = {cut["id"]: cut["source"] for cut in reel["cuts"]}
        for style in entries:
            preset = style["transition"]
            self.assertTrue(0 < preset["durationMs"] < 1000 * reel["secondsPerCut"])
            self.assertTrue(preset["inks"])
            self.assertTrue(preset["shape"])
        self.assertEqual(set(ids), {p.name for p in (ROOT / "styles").iterdir() if p.is_dir()})
        self.assertFalse(any((ROOT / "methods" / slug).exists() for slug in ids))
        for entry in entries:
            with self.subTest(style=entry["id"]):
                self.assertIn(entry["status"], catalog["statuses"])
                self.assertEqual(entry["guide"], f"styles/{entry['id']}/STYLE.md")
                for key in ["guide", "prompt", "template"]:
                    self.assertTrue((ROOT / entry[key]).exists(), key)
                if entry.get('preview'):
                    self.assertTrue((ROOT / entry['preview']).is_file())
                    self.assertTrue((ROOT / entry['preview_zh']).is_file())
                    self.assertIn(entry['preview_kind'], ['frame', 'schematic'])
                    if entry['preview_kind'] == 'frame':
                        frames = json.loads((ROOT / 'docs/readme/frames.json').read_text())['frames']
                        source = next(item for item in frames if item['style'] == entry['id'])
                        image = ROOT / source['image']
                        self.assertEqual(hashlib.sha256(image.read_bytes()).hexdigest(), source['image_sha256'])
                self.assertTrue(entry["capabilities"]["project_creation"])
                self.assertIn(entry['capabilities']['original_source'], ['public-inputs-and-repository','public-source-bundle','local-source-bundle','unavailable','not-audited'])
                self.assertIn(entry['capabilities']['sample_rebuild'], ['full','clip','not-yet-revalidated'])
                if entry["capabilities"]["published_film"]:
                    self.assertEqual(len(entry["showcases"]), 1)
                    screening = entry["showcases"][0]
                    self.assertEqual(screening["access"], "release")
                    self.assertEqual(screening["anchor"], "screening")
                    page = Path(screening["page"])
                    feature = read_screening(ROOT / page, screening)
                    video = feature["src"]
                    if not video.startswith("https://"):
                        video = (page.parent / video).as_posix()
                    self.assertEqual(sources[entry["id"]], video)
                    for title in ("title", "title_zh", "title_ja", "title_hi"):
                        self.assertTrue(screening[title].strip())
                if entry["capabilities"]["published_demo"]:
                    self.assertEqual(entry["status"], "demo-ready")
                    self.assertTrue((ROOT / entry["demo"]).is_file())
                if entry["capabilities"]["scene_renderer"]:
                    self.assertTrue((ROOT / entry["template"] / entry.get("render_script", "scripts/render.mjs")).is_file())
                for page in entry.get("showcases", []):
                    self.assertTrue((ROOT / page["page"]).is_file())
                    if page["access"] == "local":
                        self.assertIn(f'/_projects/{page["id"]}/', (ROOT / page["page"]).read_text())
        self.assertEqual((ROOT / "styles/README.md").read_text(), render(catalog))
        for filename, language in [('README.md', 'en'), ('README.zh-CN.md', 'zh'),
                                   ('README.ja.md', 'ja'), ('README.hi.md', 'hi')]:
            document = (ROOT / filename).read_text()
            self.assertEqual(document, replace_block(document, 'style-atlas', render_readme_gallery(catalog, language)))

    @patch("midcentury_frames.resolve_missing_frames", return_value={})
    def test_all_styles_create_independent_projects_without_showcases(self, _resolve_frames):
        entries = json.loads((ROOT / "styles.json").read_text())["styles"]
        with tempfile.TemporaryDirectory() as temp:
            for entry in entries:
                with self.subTest(style=entry["id"]):
                    output = Path(temp) / entry["id"]
                    result = create("fresh-film", entry["id"], output=output)
                    self.assertEqual(result, output.resolve())
                    self.assertTrue((result / "STYLE.md").is_file())
                    self.assertTrue((result / "prompt.txt").is_file())
                    self.assertTrue((result / "methods/transition.mjs").is_file())
                    self.assertEqual(json.loads((result / "transition.json").read_text()),
                                     entry["transition"])
                    self.assertFalse((result / "showcase").exists())
                    for name in ["README.md", "reference-adaptation.md", "media-selection.md",
                                 "revision-delivery.md", "WORKFLOW.md", "REVIEW.md"]:
                        method = result / "methods" / name
                        self.assertTrue(method.is_file(), name)
                        for link in re.findall(r"\]\(([^)]+)\)", method.read_text()):
                            if not link.startswith(("https://", "http://", "#")):
                                self.assertTrue((method.parent / link.split("#")[0]).exists(), (name, link))
                    self.assertTrue((result / "tools/frame_review/ffmpeg_gate.py").is_file())
                    if entry["template_kind"] == "blank":
                        for name in ["README.md", "WORKFLOW.md", "REVIEW.md", "METHOD.md"]:
                            self.assertTrue((result / name).is_file(), name)
                            for link in re.findall(r"\]\(([^)]+)\)", (result / name).read_text()):
                                if not link.startswith(("https://", "http://", "#")):
                                    self.assertTrue((result / link.split("#")[0]).exists(), (name, link))
                        self.assertTrue((result / "tools/frame_review/audit_frames.py").is_file())
                        self.assertFalse(any(result.rglob("*.mp4")))
                        self.assertFalse(any(result.rglob("*.wav")))
                    marker = result / "user-note.txt"
                    marker.write_text("preserve me")
                    with self.assertRaises(FileExistsError):
                        create("fresh-film", entry["id"], output=output)
                    self.assertEqual(marker.read_text(), "preserve me")

    def test_command_lists_styles_and_preserves_method_alias(self):
        listing = subprocess.run([sys.executable, str(ROOT / "scripts/new_film.py"), "--list"],
                                 text=True, capture_output=True, check=True)
        for entry in json.loads((ROOT / "styles.json").read_text())["styles"]:
            self.assertIn(entry["id"], listing.stdout)
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp) / "film"
            result = subprocess.run([sys.executable, str(ROOT / "scripts/new_film.py"),
                                     "film", "--method", "art-collage", "--output", str(output)],
                                    text=True, capture_output=True, check=True)
            self.assertIn("deprecated", result.stderr)
            self.assertTrue((output / "lib/paper.mjs").is_file())


class ShowcaseServerTests(unittest.TestCase):
    def test_local_edition_mount_only_serves_listed_room_files(self):
        with tempfile.TemporaryDirectory() as temp:
            root, room = Path(temp) / "library", Path(temp) / "room"
            root.mkdir()
            room.mkdir()
            (root / "styles.json").write_text(json.dumps({"styles": [{"id": "proof"}]}))
            files = ["index.html", "clip.mp4", "frame.webp"]
            for name in files + ["private.wav"]:
                (room / name).write_bytes(bytes(range(100)))
            film = {"style": "proof", "id": "short", "title": "Test",
                    "video": "clip.mp4", "poster": "frame.webp", "notes": "internal"}
            manifest = {"version": 1, "films": [film], "files": files}
            (room / "edition.json").write_text(json.dumps(manifest))
            server = ThreadingHTTPServer(('127.0.0.1', 0), handler_for(root, edition_root=room))
            worker = threading.Thread(target=server.serve_forever, daemon=True)
            worker.start()
            try:
                origin = f'http://127.0.0.1:{server.server_port}'
                with urlopen(origin + '/catalog-availability.json') as response:
                    info = json.load(response)['edition']
                self.assertEqual(info['styles']['proof'][0]['id'], 'short')
                self.assertNotIn('internal', json.dumps(info))
                self.assertNotIn('files', info)
                url = origin + '/_edition/'
                with urlopen(Request(url + 'clip.mp4', headers={'Range': 'bytes=5-8'})) as response:
                    self.assertEqual(response.status, 206)
                    self.assertEqual(response.read(), bytes(range(5, 9)))
                # Even an allowed file can be replaced after the server starts.
                (room / 'frame.webp').unlink()
                (room / 'frame.webp').symlink_to(room / 'private.wav')
                for name in ('frame.webp', 'private.wav', 'edition.json', '%2e%2e/library/styles.json'):
                    with self.subTest(name=name), self.assertRaises(HTTPError) as failure:
                        urlopen(url + name)
                    self.assertEqual(failure.exception.code, 404)
                    failure.exception.close()
            finally:
                server.shutdown()
                server.server_close()
                worker.join()

    def test_local_media_ranges_and_path_boundaries(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp) / "library"
            project = Path(temp) / "retained-project"
            root.mkdir(); project.mkdir()
            (project / "clip.mp4").write_bytes(bytes(range(100)))
            (project / "outside").symlink_to(Path(temp))
            (Path(temp) / "reference.mp4").write_bytes(b"reference")
            (project / "reference.mp4").symlink_to(Path(temp) / "reference.mp4")
            catalog = {"styles": [{"showcases": [{"id": "film", "access": "local",
                                                   "project": "../retained-project",
                                                   "linked_files": ["reference.mp4"]}]}]}
            (root / "styles.json").write_text(json.dumps(catalog))
            self.assertIsNone(resolve_resource('/_projects/film/../secret', root, catalog))
            self.assertIsNone(resolve_resource('/_projects/film/outside/library/styles.json', root, catalog))
            self.assertIsNone(resolve_resource('/_projects/unknown/clip.mp4', root, catalog))
            self.assertIsNone(resolve_resource('/.git/config', root, catalog))
            self.assertEqual(resolve_resource('/_projects/film/reference.mp4', root, catalog),
                             (Path(temp) / 'reference.mp4').resolve())
            server = ThreadingHTTPServer(('127.0.0.1', 0), handler_for(root))
            worker = threading.Thread(target=server.serve_forever, daemon=True)
            worker.start()
            try:
                url = f'http://127.0.0.1:{server.server_port}/_projects/film/clip.mp4'
                for value, expected in [('bytes=10-19', bytes(range(10, 20))),
                                        ('bytes=-3', bytes(range(97, 100)))]:
                    with urlopen(Request(url, headers={'Range': value})) as response:
                        self.assertEqual(response.status, 206)
                        self.assertEqual(response.read(), expected)
                with self.assertRaises(HTTPError) as failure:
                    urlopen(Request(url, headers={'Range': 'bytes=200-'}))
                self.assertEqual(failure.exception.code, 416)
                failure.exception.close()
            finally:
                server.shutdown(); server.server_close(); worker.join()


if __name__ == '__main__':
    unittest.main()
