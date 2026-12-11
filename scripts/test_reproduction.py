"""Regression checks for the source-bundle trust boundary and executable kits."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import runpy
import types
from reproduction import seal, restore, inspect_bundle, relative, archive, acquire, sha
import io
import tarfile
import subprocess
import shutil
import struct
import sys
from new_film import ROOT, create

spec = importlib.util.spec_from_file_location('runtime_build', ROOT/'runtime/build.py')
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)


class ReproductionTests(unittest.TestCase):
    def test_encoded_face_review_requires_cast_coverage_and_valid_frame(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(build, 'ROOT', Path(tmp).resolve()):
            samples = build.ROOT / 'samples.json'
            plan = {'duration_frames': 8, 'face_models': [{'id': 'first'}, {'id': 'second'}],
                    'face_review': {'samples': samples.name, 'min_correlation': 0.8}}
            records = [{'model': 'first', 'frame': 0}, {'model': 'second', 'frame': 7}]
            samples.write_text(json.dumps(records))
            self.assertEqual(build.face_review_settings(plan), (samples, 0.8))
            samples.write_text(json.dumps(records[:1]))
            with self.assertRaisesRegex(ValueError, 'registered cast'):
                build.face_review_settings(plan)
            records[1]['frame'] = plan['duration_frames']
            samples.write_text(json.dumps(records))
            with self.assertRaisesRegex(ValueError, 'outside the film'):
                build.face_review_settings(plan)


    def test_executable_permissions_survive_archive_and_restore(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); source=root/'source'; source.mkdir()
            script=source/'build.sh'; script.write_text('#!/bin/sh\nprintf \"portable\\n\"\n'); script.chmod(0o775)
            bundle=seal(source,root/'bundle',{'style':'test','files':['build.sh']})
            self.assertTrue(inspect_bundle(bundle)['files'][0]['executable'])
            packed=archive(bundle,root/'source.tar.gz')
            with tarfile.open(root/'source.tar.gz') as tar:
                self.assertEqual(tar.getmember('project/build.sh').mode,0o755)
            acquired=acquire(root/'source.tar.gz',root/'unpacked',packed['sha256'])
            restored=restore(acquired,root/'restored')
            self.assertEqual((restored/'build.sh').stat().st_mode & 0o7777,0o755)
            self.assertEqual(subprocess.check_output([str(restored/'build.sh')]),b'portable\n')
            unsafe=root/'header-modes.tar.gz'
            with tarfile.open(root/'source.tar.gz') as src,tarfile.open(unsafe,'w:gz') as dst:
                for member in src:
                    member.mode=0o7777
                    dst.addfile(member,src.extractfile(member))
            safe=acquire(unsafe,root/'header-modes',sha(unsafe))
            self.assertEqual((safe/'project/build.sh').stat().st_mode & 0o7777,0o755)
            # Legacy v1 manifests remain accepted, with a safe non-executable default.
            manifest=inspect_bundle(bundle); del manifest['files'][0]['executable']
            (bundle/'reproduction-manifest.json').write_text(json.dumps(manifest))
            legacy=restore(bundle,root/'legacy')
            self.assertEqual((legacy/'build.sh').stat().st_mode & 0o7777,0o644)
            manifest['files'][0]['executable']='yes'
            (bundle/'reproduction-manifest.json').write_text(json.dumps(manifest))
            with self.assertRaises(ValueError):inspect_bundle(bundle)

    @unittest.skipUnless(shutil.which('ffmpeg'), 'requires FFmpeg')
    def test_delayed_audio_survives_a_buffered_input(self):
        # Reversing twice preserves the samples but holds the first frame until EOF.
        # This forces the delay filter to emit its leading silence before the cue is ready.
        clip = build.audio_clip_filters(start_sample=12000, gain=1)
        pcm = subprocess.check_output([
            'ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'aevalsrc=0.25:s=48000:d=0.125',
            '-af', f'areverse,areverse,{clip},apad,atrim=duration=0.5',
            '-ac', '1', '-f', 's16le', 'pipe:1',
        ])
        samples = [value for (value,) in struct.iter_unpack('<h', pcm)]
        self.assertEqual(len(samples), 24000)
        self.assertFalse(any(samples[:12000]))
        self.assertTrue(all(samples[12000:18000]))
        self.assertFalse(any(samples[18000:]))

    def test_python_and_javascript_output_dimensions_agree(self):
        vectors=[[1920,1080,w] for w in [2,320,480,640,720,1080,1920]]+[[1080,1920,720],[640,360,720]]
        js="import {outputDimensions} from './runtime/dimensions.mjs'; console.log(JSON.stringify("+json.dumps(vectors)+".map(v=>outputDimensions(...v))));"
        actual=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=ROOT))
        self.assertEqual(actual,[list(build.output_dimensions(*v)) for v in vectors])
        self.assertEqual(build.output_dimensions(1920,1080,720),(720,406))
        for width in [0,-2,721,True,1.5]:
            with self.assertRaises(ValueError):build.output_dimensions(1920,1080,width)

    def test_archive_roundtrip_checksum_and_traversal(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); source=root/'source'; source.mkdir()
            (source/'scene.mjs').write_text('export const frame = 12;')
            bundle=seal(source,root/'bundle',{'style':'test','files':['scene.mjs']})
            a=archive(bundle,root/'source.tar.gz')
            b=archive(bundle,root/'same.tar.gz')
            self.assertEqual(a['sha256'],b['sha256'])
            acquired=acquire(root/'source.tar.gz',root/'unpacked',a['sha256'])
            self.assertEqual(inspect_bundle(acquired),inspect_bundle(bundle))
            with self.assertRaises(ValueError):acquire(root/'source.tar.gz',root/'bad-hash','0'*64)
            with self.assertRaises(FileExistsError):archive(bundle,root/'source.tar.gz')
            for i,name in enumerate(['project/../../escape','project/../escape','project/.env']):
                attack=root/f'attack-{i}.tar.gz'
                with tarfile.open(attack,'w:gz') as tar:
                    info=tarfile.TarInfo(name); info.size=1;tar.addfile(info,io.BytesIO(b'x'))
                with self.assertRaises(ValueError):acquire(attack,root/f'bad-{i}',sha(attack))
            self.assertFalse((root/'escape').exists())

    def test_tampering_and_unlisted_files_cannot_restore(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); source=root/'source'; source.mkdir()
            (source/'scene.mjs').write_text('export const frame = 12;')
            bundle=seal(source,root/'bundle',{'style':'test','files':['scene.mjs']})
            restored=restore(bundle,root/'restored','test')
            self.assertEqual((restored/'scene.mjs').read_text(),(source/'scene.mjs').read_text())
            with self.assertRaises(FileExistsError):restore(bundle,restored)
            with self.assertRaises(ValueError):restore(bundle,root/'wrong-style','other')
            (bundle/'project/extra.txt').write_text('not in manifest')
            with self.assertRaises(ValueError):restore(bundle,root/'extra')
            (bundle/'project/extra.txt').unlink()
            (bundle/'project/scene.mjs').write_text('changed')
            with self.assertRaises(ValueError):restore(bundle,root/'changed')
            self.assertFalse((root/'changed').exists())

    def test_paths_and_symlinks_cannot_escape(self):
        for name in ['../outside','/absolute','a/../../escape','.env','node_modules/package.json','a\\b']:
            with self.subTest(name=name),self.assertRaises(ValueError):relative(name)
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);source=root/'source';source.mkdir();(root/'outside').write_text('private')
            (source/'linked').symlink_to(root/'outside')
            with self.assertRaises(ValueError):seal(source,root/'bundle',{'style':'test','files':['linked']})
            self.assertFalse((root/'bundle').exists())

    @patch("midcentury_frames.resolve_missing_frames", return_value={})
    def test_kits_have_closed_dependencies_and_empty_stories(self, _resolve_frames):
        catalog=json.loads((ROOT/'styles.json').read_text())
        with tempfile.TemporaryDirectory() as tmp:
            for entry in catalog['styles']:
                if entry['template_kind']!='blank' or not entry['capabilities']['scene_renderer']:continue
                with self.subTest(style=entry['id']):
                    p=create('kit',entry['id'],output=Path(tmp)/entry['id'])
                    if entry['id'] == 'neon-tubes':
                        for asset in ('scene.js', 'glass.js', 'gl.js', 'lib.js', 'letters.json',
                                      'render.mjs', 'ffmpeg_gate.py', 'THIRD-PARTY-MIT.txt'):
                            self.assertTrue((p / asset).is_file(), asset)
                        from subprocess import run
                        run(['node', '--input-type=module', '-e',
                             "import {build,power} from './scene.js'; "
                             "build(Object.freeze({})); if(power('probe',0,0)!==0) process.exit(1);"],
                            cwd=p, check=True)
                        continue
                    contracts = {
                        'countdown': ('scripts/render.py', 'content/film.json', 'views', {}),
                        'pixel-rpg': ('scripts/render.py', 'content/narration.json', 'lines', []),
                        'desktop-pixel': ('scripts/render.mjs', 'content/score.json', 'events', []),
                        'dark-keynote': ('scripts/render.mjs', 'content/score.json', 'events', []),
                        'scratch-film': ('render.py', 'film.json', 'notes', []),
                    }
                    if entry['id'] == 'streamline-atlas':
                        for name in ('chart.py', 'render.py', 'compare.py', 'ffmpeg_gate.py', 'requirements.txt'):
                            self.assertTrue((p / name).is_file(), name)
                        contract = runpy.run_path(str(p / 'scene.py'))
                        self.assertEqual(contract['FRAMES'], 0)
                        self.assertGreater(contract['FPS'], 0)
                        self.assertTrue(callable(contract['picture']))
                        continue
                    if entry['id'] == 'phosphor-scope':
                        for name in ('scope.py', 'render.py', 'ffmpeg_gate.py', 'requirements.txt',
                                     'fonts/STIXTwoText.ttf', 'fonts/OFL-STIXTwoText.txt'):
                            self.assertTrue((p / name).is_file(), name)
                        contract = runpy.run_path(str(p / 'scene.py'))
                        self.assertEqual(contract['FRAMES'], 0)
                        self.assertGreater(contract['FPS'], 0)
                        self.assertTrue(callable(contract['frame']))
                        continue
                    if entry['id'] == 'copper-signal':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'engine/render.js',
                                      'engine/stage.js', 'scripts/ffmpeg_gate.py', 'ENGINE-LICENSE.txt'):
                            self.assertTrue((p / asset).is_file(), asset)
                        self.assertIn('frames:1', (p / entry['renderer_entry']).read_text())
                        self.assertEqual(set(json.loads((p / 'package.json').read_text())['dependencies']), {'playwright-core'})
                        continue
                    if entry['id'] == 'sunlit-relay':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'src/stage.js',
                                      'src/film.js', 'ENGINE-LICENSE.txt'):
                            self.assertTrue((p / asset).is_file(), asset)
                        self.assertIn('three', json.loads((p / 'package.json').read_text())['dependencies'])
                        self.assertIn('export function build(){return ()=>{};}', (p / 'src/film.js').read_text())
                        continue
                    if entry['id'] in contracts:
                        renderer, inputs, field, empty = contracts[entry['id']]
                        self.assertTrue((p / renderer).is_file())
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertEqual(json.loads((p / inputs).read_text())[field], empty)
                        if entry['id'] == 'scratch-film':
                            for asset in ('foley.py', 'FOLEY.md'):
                                self.assertTrue((p / asset).is_file(), asset)
                            self.assertEqual(json.loads((p / 'foley-template.json').read_text())['cues'], [])
                        if entry['id'] == 'dark-keynote':
                            for asset in ('FOLEY.md', 'scripts/recorded_contacts.py', 'fonts/Inter.ttf',
                                          'fonts/JetBrainsMono.ttf', 'fonts/OFL-inter.txt', 'fonts/OFL-jetbrainsmono.txt'):
                                self.assertTrue((p / asset).is_file(), asset)
                            self.assertEqual(json.loads((p / 'content/voice.json').read_text()), [])
                        continue
                    if entry['id'] == 'double-exposure':
                        film = json.loads((p / 'film.json').read_text())
                        self.assertEqual((film['duration'], film['shots']), (0, []))
                        narration = json.loads((p / 'content/narration.json').read_text())
                        self.assertEqual((narration['duration'], narration['lines']), (0, []))
                        for name in (entry['render_script'], entry['renderer_entry'],
                                     'lib/print.frag', 'lib/neutral.glsl', 'FOLEY.md',
                                     'scripts/voice.py', 'scripts/ffmpeg_serial.py'):
                            self.assertTrue((p / name).is_file(), name)
                        self.assertIn('/*SUBJECT_HOOKS*/', (p / 'lib/print.frag').read_text())
                        self.assertIn('from develop import Stage', (p / entry['render_script']).read_text())
                        self.assertIn('moderngl==', (p / 'requirements.txt').read_text())
                        continue
                    if entry['id'] == 'isometric-route':
                        for name in (entry['renderer_entry'], entry['render_script'], 'scene.mjs', 'stage.mjs', 'iso.mjs'):
                            self.assertTrue((p / name).is_file(), name)
                        film = json.loads((p / 'content/narration.json').read_text())
                        self.assertEqual((film['duration'], film['lines']), (0, []))
                        self.assertEqual(json.loads((p / 'content/cues.json').read_text()), [])
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import {draw} from './scene.mjs'; if (typeof draw !== 'function') process.exit(1)"],
                                       cwd=p, check=True)
                        continue
                    if entry['id'] == 'iso-infographic':
                        for name in (entry['renderer_entry'], entry['render_script'], 'iso.mjs', 'stage.mjs', 'scripts/sound.py', 'fonts/OFL.txt'):
                            self.assertTrue((p / name).is_file(), name)
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'content/score.json').read_text())['notes'], [])
                        self.assertEqual(json.loads((p / 'package.json').read_text())['dependencies'],
                                         json.loads((p / 'package-lock.json').read_text())['packages']['']['dependencies'])
                        continue
                    if entry['id'] == 'silkscreen-poster':
                        for name in (entry['renderer_entry'], entry['render_script'], 'engine/silk.mjs', 'scripts/sound.py'):
                            self.assertTrue((p / name).is_file(), name)
                        film = json.loads((p / 'content/film.json').read_text())
                        self.assertEqual((film['duration'], film['stops']), (0, []))
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'package.json').read_text())['dependencies'],
                                         json.loads((p / 'package-lock.json').read_text())['packages']['']['dependencies'])
                        continue
                    if entry['id'] == 'gilded-miniature':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'paint.js', 'scene.js',
                                      'sound.py', 'fonts/IMFellEnglish-Regular.ttf', 'fonts/Uncial.ttf'):
                            self.assertTrue((p / asset).is_file(), asset)
                        film = json.loads((p / 'film.json').read_text())
                        self.assertEqual(film['duration'], 0)
                        for track in ('lines', 'notes', 'effects'):
                            self.assertEqual(film[track], [])
                        continue
                    if entry['id'] == 'watercolor':
                        for name in (entry['renderer_entry'], entry['render_script'], 'engine/brush.cjs', 'master.py'):
                            self.assertTrue((p / name).is_file(), name)
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'content/sound.json').read_text())['events'], [])
                        subprocess.run(['node', '-e', "const f=require('./film.cjs'); if (f.duration || f.zones.length) process.exit(1)"],
                                       cwd=p, check=True)
                        continue
                    if entry['id'] == 'pop-art':
                        for name in (entry['renderer_entry'], entry['render_script'], 'voice.py', 'print_audio.py', 'ffmpeg_serial.py'):
                            self.assertTrue((p / name).is_file(), name)
                        self.assertEqual(json.loads((p/'film.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p/'sound-edit.example.json').read_text())['contacts'], [])
                        continue
                    if entry['id'] == 'copperplate':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'engine/burin.js',
                                      'engine/wash.js', 'subject.js', 'scripts/chamber.py'):
                            self.assertTrue((p / asset).is_file(), asset)
                        plate = json.loads((p / 'content/plate.json').read_text())
                        self.assertEqual((plate['title'], plate['details'], plate['colors']), ('', [], []))
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        samples = p / 'audio/instruments'
                        for instrument in json.loads((samples / 'sources.json').read_text()):
                            self.assertTrue((samples / instrument['file']).is_file())
                        continue
                    if entry['id'] == 'woodcut':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'engine/press.js',
                                      'scripts/compare_frames.py', 'fonts/Fell.ttf', 'fonts/OFL-IMFell.txt'):
                            self.assertTrue((p / asset).is_file(), asset)
                        self.assertEqual(json.loads((p / 'content/cues.json').read_text()), [])
                        self.assertEqual(json.loads((p / 'content/score.json').read_text())['notes'], [])
                        continue
                    if entry['id'] == 'city-symphony':
                        self.assertTrue((p / entry['render_script']).is_file())
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        cut = json.loads((p / 'content/cut.json').read_text())
                        self.assertEqual(cut['shots'], [])
                        self.assertEqual(cut['assets'], {})
                        self.assertTrue((p / 'methods/music-continuity.md').is_file())
                        continue
                    if entry['id'] == 'line-cutaway':
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertTrue((p / entry['render_script']).is_file())
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertIn('moderngl==', (p / 'requirements.txt').read_text())
                        self.assertIn('scene.frame(', (p / entry['render_script']).read_text())
                        continue
                    if entry['id'] == 'pictogram-motion':
                        for name in (entry['renderer_entry'], entry['render_script'], 'draw.mjs',
                                     'engine/board.mjs', 'sound.py', 'recorded_mix.py', 'SOUND.md',
                                     'ffmpeg_serial.py', 'sound-edit.example.json'):
                            self.assertTrue((p / name).is_file(), name)
                        film = json.loads((p / 'film.json').read_text())
                        self.assertEqual((film['duration'], film['shots'], film['cues']), (0, [], []))
                        package = json.loads((p / 'package.json').read_text())
                        lock = json.loads((p / 'package-lock.json').read_text())
                        self.assertEqual(package['dependencies'], lock['packages']['']['dependencies'])
                        continue
                    if entry['id'] == 'stained-glass':
                        for name in (entry['renderer_entry'], entry['render_script'], 'worker.swift',
                                     'film.js', 'engine/glass.js', 'sound.py', 'ffmpeg_gate.py'):
                            self.assertTrue((p / name).is_file(), name)
                        film = json.loads((p / 'film.json').read_text())
                        self.assertEqual(film['duration'], 0)
                        for name in ('camera', 'light', 'lines', 'notes', 'effects'):
                            self.assertEqual(film[name], [])
                        self.assertIn('export function state(', (p / 'film.js').read_text())
                        continue
                    if entry['id'] == 'assembly-line-diagram':
                        for item in (entry['renderer_entry'], entry['render_script'], 'engine/glyphs.json',
                                     'engine/stage.js', 'engine/ink.js', 'engine/LICENSE-MIT.txt',
                                     'fonts/WorksDisplay.ttf', 'fonts/Barlow-Medium.ttf', 'fonts/Barlow-Bold.ttf',
                                     'fonts/OFL-bigshoulders.txt', 'fonts/OFL-barlow.txt'):
                            self.assertTrue((p / item).is_file(), item)
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        score = json.loads((p / 'content/score.json').read_text())
                        for key in ('bass', 'melody', 'events'):
                            self.assertEqual(score[key], [])
                        continue
                    if entry['id'] == 'bauhaus-shapes':
                        for name in (entry['renderer_entry'], entry['render_script'], 'sound.py',
                                     'ffmpeg_serial.py', 'fonts/Jost.ttf', 'fonts/OFL.txt'):
                            self.assertTrue((p / name).is_file(), name)
                        film = runpy.run_path(str(p / 'film.py'))
                        self.assertEqual(film['SECONDS'], 0)
                        self.assertTrue(callable(film['draw']))
                        self.assertEqual(json.loads((p / 'cues.json').read_text()), [])
                        score = json.loads((p / 'score.json').read_text())
                        self.assertEqual((score['chords'], score['events']), ([], []))
                        continue
                    if entry['id'] == 'scale-zoom':
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertTrue((p / entry['render_script']).is_file())
                        self.assertIn('skia-python==', (p / 'requirements.txt').read_text())
                        with patch.dict(sys.modules, ink=types.ModuleType('ink')):
                            namespace = runpy.run_path(str(p / 'film.py'))
                        self.assertEqual(namespace['DATA']['stops'], [])
                        self.assertTrue(all(callable(namespace[name]) for name in ('world', 'icon')))
                        continue
                    if entry['id'] == 'silhouette-rhythm':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'engine/sky.js',
                                      'engine/caption_track.py', 'ffmpeg_serial.py', 'SOUND.md',
                                      'recorded_sound.py', 'fonts/Anton.ttf', 'fonts/BarlowCondensed.ttf'):
                            self.assertTrue((p / asset).is_file(), asset)
                        film = json.loads((p / 'film.json').read_text())
                        self.assertEqual((film['duration'], film['bars'], film['hits']), (0, [], []))
                        self.assertIn('drawFrame', (p / 'film.js').read_text())
                        self.assertFalse((p / 'audio/edit.json').exists())
                        continue
                    if entry['id'] == 'stick-explainer':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'sound.py',
                                      'ffmpeg_serial.py', 'fonts/Jost.ttf', 'LICENSE-rig.txt'):
                            self.assertTrue((p / asset).is_file(), asset)
                        self.assertEqual(json.loads((p / 'film.json').read_text())['duration'], 0)
                        self.assertEqual(json.loads((p / 'cues.json').read_text()), [])
                        self.assertIn('export function draw', (p / 'scene.mjs').read_text())
                        continue
                    if entry['id'] == 'visual-investigation':
                        self.assertIn('Pillow==', (p / 'requirements.txt').read_text())
                        self.assertTrue((p / entry['render_script']).is_file())
                        probe = ('from scripts.desk import Desk; '
                                 'desk = Desk(); desk.tag((10, 10), "TEST"); '
                                 'desk.ring((200, 200), 30); '
                                 'assert desk.image.size == (1920, 1080)')
                        subprocess.run([sys.executable, '-c', probe], cwd=p, check=True)
                        continue
                    if entry['id'] == 'vintage-collage':
                        for asset in ('stage.py', 'printmaking.py', 'render.py', 'sound.py', 'scripts/ffmpeg_serial.py'):
                            self.assertTrue((p / asset).is_file(), asset)
                        subprocess.run([sys.executable, '-c', 'import film; assert not film.DATA["lines"] and callable(film.draw)'],
                                       cwd=p, check=True)
                        continue
                    if entry['id'] == 'urban-sketch':
                        for asset in (entry['render_script'], entry['renderer_entry'], 'scripts/compile.js',
                                      'engine/pen.js', 'fonts/Caveat.ttf', 'fonts/Reenie.ttf'):
                            self.assertTrue((p / asset).is_file(), asset)
                        source = (p / 'src/film.js').read_text()
                        probe = ("if (duration !== 0 || sources.length || "
                                 "![camera, action, paint].every(fn => typeof fn === 'function')) "
                                 "process.exit(1)")
                        subprocess.run(['node', '--input-type=module'], input=source + '\n' + probe,
                                       text=True, cwd=p, check=True)
                        continue
                    if entry['id'] == 'firefly-pointillism':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'scene.py',
                                      'ffmpeg_serial.py', 'fonts/OFL.txt', 'frame_review/pair.py'):
                            self.assertTrue((p / asset).is_file(), asset)
                        subprocess.run([sys.executable, '-c',
                                        'import scene; assert scene.DURATION == 0 and callable(scene.state) and scene.caption(0) == ""'],
                                       cwd=p, check=True)
                        continue
                    if entry['id'] == 'precise-mechanism':
                        import ast
                        source = (p / entry['renderer_entry']).read_text()
                        film_class = next(node for node in ast.parse(source).body
                                          if isinstance(node, ast.ClassDef) and node.name == 'Film')
                        self.assertIn('frame', [node.name for node in film_class.body if isinstance(node, ast.FunctionDef)])
                        self.assertFalse(json.loads((p / 'content/narration.json').read_text())['lines'])
                        for asset in ('engine/plate.py', 'engine/solid.py', 'engine/atlas.py', 'scripts/render.py'):
                            self.assertTrue((p / asset).is_file())
                        continue
                    if entry.get('render_script', '').endswith('.py'):
                        self.assertTrue((p / entry['render_script']).is_file())
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertIn('numpy==', (p / 'requirements.txt').read_text())
                        subprocess.run([sys.executable, '-c', 'import film; assert film.DURATION == 0 and callable(film.frame)'],
                                       cwd=p, check=True)
                        continue
                    package=json.loads((p/'package.json').read_text())
                    lock=json.loads((p/'package-lock.json').read_text())
                    self.assertEqual(package['dependencies'],lock['packages']['']['dependencies'])
                    if entry['id'] == 'spy-titles':
                        self.assertTrue((p / entry['render_script']).is_file())
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        for asset in ('paper.js', 'puppet.js', 'scripts/voice.py', 'scripts/sound.py', 'fonts/LeagueGothic.ttf', 'fonts/LeagueSpartan.ttf'):
                            self.assertTrue((p / asset).is_file(), asset)
                        subprocess.run(['node', '-e', "if(typeof require('./scene').draw !== 'function') process.exit(1)"], cwd=p, check=True)
                        continue
                    if entry['id'] == 'night-shift-cels':
                        for part in (entry['renderer_entry'], entry['render_script'], 'lib/post.js',
                                     'scripts/material_foley.py', 'FOLEY.md'):
                            self.assertTrue((p / part).is_file(), part)
                        self.assertEqual(json.loads((p / 'content/foley.json').read_text())['cues'], [])
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertTrue((p / 'fonts/OFL-Kanit.txt').is_file())
                        self.assertTrue((p / 'fonts/OFL-Barlow.txt').is_file())
                        subprocess.run(['node', '--check', 'scene.js'], cwd=p, check=True)
                        continue
                    if entry['id'] == 'telestrator':
                        for part in (entry['renderer_entry'], entry['render_script'],
                                     'engine/package.mjs', 'fonts/BarlowCondensed-ExtraBoldItalic.ttf'):
                            self.assertTrue((p / part).is_file(), part)
                        self.assertEqual(package['scripts']['render'], 'node scripts/render.mjs')
                        subprocess.run(
                            ['node', '--input-type=module', '-e',
                             "import {frames,draw} from './scene.mjs'; "
                             "if (frames !== 0 || typeof draw !== 'function') process.exit(1)"],
                            cwd=p, check=True)
                        continue
                    if entry['id'] == 'foldout-manual':
                        for source in (entry['renderer_entry'], 'engine/iso.js', 'engine/sheet.js',
                                       'engine/rig.js', 'engine/hand.js', 'fonts/Inter.ttf', 'fonts/OFL.txt'):
                            self.assertTrue((p / source).is_file(), source)
                        self.assertEqual(json.loads((p/'content/drawing.json').read_text())['duration'], 0)
                        self.assertEqual(json.loads((p/'content/narration.json').read_text())['lines'], [])
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import {cells,keys,footer} from './subject.js'; "
                                        "if(cells.length || keys.length || footer) process.exit(1)"],
                                       cwd=p, check=True)
                        continue
                    if entry['id'] == 'impasto':
                        self.assertTrue((p/'tools/runtime/build.py').is_file())
                        self.assertIn('export const duration = 0;', (p/'src/film.js').read_text())
                        for dependency in ['engine/impasto.js', 'engine/plate.js', 'engine/LICENSE-MIT.txt',
                                           'src/stage.js', 'src/kinematics.js', 'scripts/check_contacts.mjs']:
                            self.assertTrue((p/dependency).is_file(), dependency)
                        self.assertEqual(package['scripts']['proof'], 'node scripts/render.mjs proof')
                        continue
                    if entry['id'] == 'risograph':
                        for file in (entry['renderer_entry'], 'engine/riso.js', 'engine/draw.js', 'scripts/sound.py'):
                            self.assertTrue((p / file).is_file(), file)
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'content/score.json').read_text())['chords'], [])
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import {film,drawScene,vignette} from './film.js'; "
                                        "if (film.duration !== 0 || [drawScene,vignette].some(f=>typeof f!=='function')) process.exit(1)"],
                                       cwd=p, check=True)
                        continue
                    if entry['id'] == 'sketchnote':
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertTrue((p / 'scripts/sound.py').is_file())
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'content/score.json').read_text())['sections'], [])
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import film from './src/film.mjs'; if (typeof film.build !== 'function') process.exit(1)"],
                                       cwd=p, check=True)
                        continue
                    if entry['id'] == 'marker-paper':
                        for file in (entry['renderer_entry'], 'fonts/glyphs.json', 'scripts/paper_sound.py',
                                     'scripts/recorded_music.py', 'content/music.example.json'):
                            self.assertTrue((p / file).is_file(), file)
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import film from './src/film.mjs'; if (film.duration || film.sheets.length) process.exit(1)"],
                                       cwd=p, check=True)
                        continue
                    if entry['id'] == 'ink-wash':
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'content/sound.json').read_text())['notes'], [])
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import {setup,draw} from './film.js'; if (typeof setup !== 'function' || typeof draw !== 'function') process.exit(1)"],
                                       cwd=p, check=True)
                    elif entry['id'] == 'papercut-red':
                        for file in (entry['renderer_entry'], 'scripts/build.py', 'scripts/replace_score.py'):
                            self.assertTrue((p / file).is_file(), file)
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'content/sound.json').read_text())['phrases'], [])
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import {shots,draw} from './film.mjs'; if (shots.length || typeof draw !== 'function') process.exit(1)"],
                                       cwd=p, check=True)
                    elif entry['id'] == 'paper-lantern':
                        for asset in (entry['renderer_entry'], 'engine/player.js', 'scripts/sound.py', 'scripts/master.py'):
                            self.assertTrue((p / asset).is_file(), asset)
                        self.assertEqual(json.loads((p / 'timeline.json').read_text())['duration'], 0)
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import {shots} from './src/film.js'; if (shots.length) process.exit(1)"],
                                       cwd=p, check=True)
                    elif entry['id'] == 'blueprint':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'engine/paper.js', 'scripts/frame_audit/pair.py'):
                            self.assertTrue((p / asset).is_file(), asset)
                        self.assertEqual(json.loads((p / 'content/cues.json').read_text()), [])
                        self.assertEqual(json.loads((p / 'content/drawing.json').read_text())['duration'], 0)
                    elif entry['id'] == 'pen-plotter':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'fonts/strokes.json', 'engine/sheet.py'):
                            self.assertTrue((p / asset).is_file(), asset)
                        self.assertFalse((p / 'content/plot.json').exists())
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'content/score.json').read_text())['chords'], [])
                    elif entry['id'] == 'colored-pencil':
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertTrue((p / 'fonts/glyphs.json').is_file())
                        self.assertTrue((p / 'scripts/compare_pencil.py').is_file())
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import {duration,setup} from './src/film.js'; if (duration !== 0 || typeof setup !== 'function') process.exit(1)"],
                                       cwd=p, check=True)
                    elif entry['id'] == 'ipad-sketch':
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertTrue((p / 'scripts/recorded_score.py').is_file())
                        self.assertEqual(json.loads((p / 'content/cues.json').read_text()), [])
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import film from './src/film.mjs'; if (film.duration !== 0 || typeof film.build !== 'function') process.exit(1)"],
                                       cwd=p, check=True)
                    elif entry['id'] == 'rubber-hose':
                        for asset in (entry['renderer_entry'], entry['render_script'], 'lib/ink.mjs', 'scripts/sound.py'):
                            self.assertTrue((p / asset).is_file(), asset)
                        self.assertEqual(json.loads((p / 'content/drawing.json').read_text())['strap'], 'MATERIAL TEST')
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                    elif entry['id'] == 'shadow-puppet':
                        self.assertTrue((p / entry['renderer_entry']).is_file())
                        self.assertTrue((p / 'scripts/material_mix.py').is_file())
                        self.assertTrue((p / 'SOUND.md').is_file())
                        timeline = json.loads((p / 'timeline.json').read_text())
                        self.assertEqual((timeline['duration'], timeline['voice']), (0, []))
                    elif entry['id'] == 'comic-history':
                        for file in (entry['renderer_entry'], entry['render_script'], 'FOLEY.md', 'scripts/render_foley.py'):
                            self.assertTrue((p / file).is_file(), file)
                        self.assertEqual(json.loads((p / 'content/narration.json').read_text())['lines'], [])
                        self.assertEqual(json.loads((p / 'content/foley.json').read_text())['cues'], [])
                    elif entry['id'] == 'manga-panels':
                        for file in (entry['renderer_entry'], entry['render_script'], 'lib/ink.mjs', 'FOLEY.md'):
                            self.assertTrue((p / file).is_file(), file)
                        self.assertEqual(json.loads((p / 'content/voice.json').read_text()), [])
                        self.assertIn('export const frames=1;', (p / 'scene.mjs').read_text())
                    elif entry.get('uses_shared_runtime', True):
                        self.assertTrue((p/'tools/runtime/build.py').is_file())
                        self.assertTrue((p/'lib/scene.mjs').is_file())
                        self.assertFalse(json.loads((p/'content/production.json').read_text())['shots'])
                    else:
                        self.assertTrue((p/'engine/render.js').is_file())
                        self.assertEqual(package['scripts']['build'], 'node scripts/render.mjs')
                        self.assertEqual(json.loads((p/'content/cues.json').read_text()), [])
                        subprocess.run(['node', '--input-type=module', '-e',
                                        "import {film} from './film.js'; if (film.sheets.length) process.exit(1)"],
                                       cwd=p, check=True)
                    fonts=json.loads((p/'fonts/manifest.json').read_text())
                    self.assertTrue(fonts)
                    for font in fonts:
                        self.assertEqual(build.sha(p/font['file']),font['sha256'])
                        self.assertTrue((p/font['license']).is_file())
                    if entry['id']=='microgame':self.assertTrue((p/'engine/games.mjs').is_file())

    def test_timeline_gaps_and_overlapping_captions_are_rejected(self):
        plan=dict(width=640,height=360,fps=24,duration_frames=48,
                  shots=[dict(id='one',start=0,end=48)],captions=[])
        build.validate(plan)
        plan['shots'][0]['start']=1
        with self.assertRaises(ValueError):build.validate(plan)
        plan['shots'][0]['start']=0
        plan['captions']=[dict(text='a',start=0,end=24),dict(text='b',start=23,end=48)]
        with self.assertRaises(ValueError):build.validate(plan)
        self.assertEqual(build.timestamp(25,24),'00:00:01.042')


if __name__=='__main__':unittest.main()
