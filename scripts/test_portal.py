"""Check the portal's deployment boundary and local availability reporting."""
import base64
import hashlib
import json
import re
from pathlib import Path
import subprocess
import tempfile
import unittest
import xml.etree.ElementTree as ET
from urllib.parse import urljoin, urlparse

from build_pages import ROOT, build_site, fetch_showcase_bundle, install_screening_video, rewrite_public_routes
from fetch_demo import sha
from style_pages import primary_page
from showcase_languages import localized_document
from serve_styles import (catalog_availability, local_video_overrides,
                          resolve_resource, shared_repository_root)


class PortalTests(unittest.TestCase):
    def test_language_menu_and_selected_screening_labels(self):
        # The title can appear after the exhibit starts, even when the HTML
        # has no menu or visible film title yet.
        source = '<!doctype html><html lang="en"><meta charset="utf-8"><title>Film</title><main></main></html>'
        path = 'styles/exploded-teardown/showcase/index.html'
        for traditional in (False, True):
            page = localized_document(source, path, '/studio/', edition=traditional)
            self.assertLess(page.index('<meta charset'), page.index('id="showcase-copy"'))
            self.assertEqual(set(re.findall(r'data-showcase-option="([^"]+)"', page)),
                             {'en', 'zh', 'zh-Hant', 'ja', 'hi'})
            rows = json.loads(re.search(r'id="showcase-copy">(.+?)</script>', page)[1])
            title = rows['Inside an Imaging Satellite']
            self.assertEqual(title[:3], ['打开一颗成像卫星', '撮像衛星の中へ', 'इमेजिंग उपग्रह के भीतर'])
            self.assertNotIn('One page per side', rows)
            self.assertFalse(any('keyboard' in label.lower() for label in rows))
            if traditional:
                self.assertEqual(title[3], '開啟一顆成像衛星')

    def test_worktree_finds_the_main_checkout_without_machine_specific_paths(self):
        with tempfile.TemporaryDirectory() as temporary:
            original = Path(temporary) / 'original'
            checkout = Path(temporary) / 'worktree'
            subprocess.run(['git', 'init', '-q', str(original)], check=True)
            (original / 'styles.json').write_text('{"styles": []}')
            subprocess.run(['git', '-C', str(original), '-c', 'user.name=Fixture',
                            '-c', 'user.email=fixture@example.invalid', 'commit', '-qm',
                            'Fixture', '--allow-empty'], check=True)
            subprocess.run(['git', '-C', str(original), 'worktree', 'add', '--quiet',
                            '--detach', str(checkout)], check=True)
            self.assertEqual(shared_repository_root(checkout), original.resolve())

    def test_worktree_reuses_media_and_projects_but_keeps_its_own_source(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / 'worktree'; root.mkdir()
            original = Path(temporary) / 'original'; original.mkdir()
            for checkout, text in [(root, 'current source'), (original, 'old source')]:
                (checkout / 'catalog').mkdir()
                (checkout / 'catalog/studio.mjs').write_text(text)
            (original / 'catalog/old.mjs').write_text('not a shared asset')
            film = original / 'productions/example/watch.html'
            film.parent.mkdir(parents=True); film.write_text('retained player')
            whiteboard = original / 'styles/whiteboard/studio'
            for relative in ['media/does-ai-help-you-learn-3min.mp4',
                             'editions/long/media/does-ai-help-you-learn-long.mp4']:
                path = whiteboard / relative
                path.parent.mkdir(parents=True); path.write_bytes(b'film')
            media = original.parent / 'codex-film-studio-projects/style-page-media/example/media'
            media.mkdir(parents=True); (media / 'films.json').write_text('{}')
            (root / 'bundle.json').write_text('{"files": ["media/films.json"]}')
            catalog = {'styles': [{'id': 'whiteboard', 'showcases': [{'id': 'whiteboard'}]},
                {'id': 'example', 'public_assets': 'bundle.json',
                 'landing': {'page': 'styles/example/showcase/index.html'},
                 'showcases': [{'id': 'example-film', 'project': 'productions/example',
                                'source_page': 'watch.html'},
                               {'id': 'example-media',
                                'media_manifest': 'styles/example/showcase/media/films.json'}]}]}
            self.assertEqual(resolve_resource('/_projects/example-film/watch.html', root,
                             catalog, retained_root=original), film.resolve())
            self.assertTrue(all(catalog_availability(root, catalog, retained_root=original)['pages'].values()))
            self.assertEqual(resolve_resource('/catalog/studio.mjs', root, catalog,
                             retained_root=original).read_text(), 'current source')
            for route in ['/catalog/old.mjs', '/_projects/example-film/../../catalog/old.mjs']:
                self.assertIsNone(resolve_resource(route, root, catalog, retained_root=original))
            self.assertIsNone(resolve_resource('/styles/example/showcase/media/films.json',
                root, catalog, media_root=Path(temporary) / 'explicit', retained_root=original))

    def test_local_release_videos_require_the_pinned_bytes_and_hash(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / 'library'; root.mkdir()
            media_root = Path(temporary) / 'media'
            media = media_root / 'example/media'; media.mkdir(parents=True)
            remote = 'https://github.com/example/releases/download/v1/published.mp4'
            video = media / 'film-01.mp4'; video.write_bytes(b'film')
            (media / 'films.json').write_text(json.dumps({'films': [
                {'id': 'film-01', 'file': remote}]}))
            (root / 'bundle.json').write_text(json.dumps({'files': ['media/films.json'],
                'videos': [{'url': remote, 'name': 'published.mp4', 'bytes': 4,
                            'sha256': hashlib.sha256(b'film').hexdigest()}]}))
            catalog = {'styles': [{'id': 'example', 'public_assets': 'bundle.json',
                                  'landing': {'page': 'styles/example/showcase/index.html'}}]}
            route = '/styles/example/showcase/media/published.mp4'
            files, replacements = local_video_overrides(root, catalog, media_root)
            self.assertEqual(files, {route: video.resolve()})
            self.assertEqual(replacements, {remote: route})
            video.write_bytes(b'edit')
            self.assertEqual(local_video_overrides(root, catalog, media_root), ({}, {}))
            outside = Path(temporary) / 'outside.mp4'; outside.write_bytes(b'film')
            video.unlink(); video.symlink_to(outside)
            self.assertEqual(local_video_overrides(root, catalog, media_root), ({}, {}))

    def test_external_showcase_media_uses_allowlist_and_contains_symlinks(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / 'library'; root.mkdir()
            media_root = Path(temporary) / 'external'
            media = media_root / 'example/media'; media.mkdir(parents=True)
            (media / 'film.mp4').write_bytes(b'final film')
            (media / 'films.json').write_text('{}')
            (media / 'private.txt').write_text('not public')
            secret = Path(temporary) / 'outside.mp4'; secret.write_bytes(b'outside')
            (media / 'escape.mp4').symlink_to(secret)
            (root / 'bundle.json').write_text(json.dumps({'files': [
                'media/film.mp4', 'media/films.json', 'media/escape.mp4']}))
            catalog = {'styles': [{'id': 'example', 'public_assets': 'bundle.json',
                'landing': {'page': 'styles/example/showcase/index.html'},
                'showcases': [{'id': 'example-films',
                    'media_manifest': 'styles/example/showcase/media/films.json'}]}]}
            prefix = '/styles/example/showcase/media/'
            self.assertEqual(resolve_resource(prefix + 'film.mp4?v=revision', root, catalog, media_root),
                             (media / 'film.mp4').resolve())
            for relative in ['private.txt', 'escape.mp4', '../bundle.json', '%2e%2e/bundle.json']:
                self.assertIsNone(resolve_resource(prefix + relative, root, catalog, media_root))
            self.assertTrue(catalog_availability(root, catalog, media_root)['pages']['example-films'])

    def test_public_build_keeps_player_and_excludes_local_productions(self):
        with tempfile.TemporaryDirectory() as temporary:
            demo = Path(temporary) / 'verified-demo'
            catalog = json.loads((ROOT / 'styles.json').read_text())
            manifest = json.loads((ROOT / 'styles/whiteboard/demo-assets.json').read_text())
            for edition, entry in manifest['editions'].items():
                if 'video' not in entry:
                    continue
                directory = demo / ('editions/long/media' if edition == 'long' else 'media')
                directory.mkdir(parents=True)
                for name in ['timeline.json', 'poster.jpg', 'captions.vtt', entry['video']['name']]:
                    (directory / name).write_bytes(b'verified fixture')
            # Keep spoken numbers and entities in the single player's expandable transcript.
            (demo / 'media/captions.vtt').write_text(
                'WEBVTT\n\n1\n00:00:00.000 --> 00:00:01.000\n3\n\n'
                '2\n00:00:01.000 --> 00:00:02.000\nSound &amp; picture\n')
            output = Path(temporary) / 'public-site'
            poster = Path(temporary) / 'premiere'
            poster.mkdir()
            premiere = json.loads((ROOT / 'catalog/premiere.json').read_text())
            for name in premiere['files']:
                (poster / name).write_bytes(name.encode())
            published_roots = {'premiere': poster}
            preview_movies = 0
            for style in catalog['styles']:
                if style.get('public_assets'):
                    bundle = json.loads((ROOT / style['public_assets']).read_text())
                    source = Path(temporary) / style['id']
                    files = set(style['landing'].get('bundle_files', bundle['files']))
                    # A preserved release can contain a retired playlist.
                    if 'media/films.json' in bundle['files']:
                        files.add('media/films.json')
                    for name in files:
                        p = source / name
                        p.parent.mkdir(parents=True, exist_ok=True)
                        p.write_bytes(b'public preview fixture')
                        if name.endswith('films.json'):
                            p.write_text(json.dumps({'films': [{
                                'file': 'https://github.com/visiontrail/codex-film-studio/releases/download/sample/film.mp4',
                                'sha256': 'unchanged-media-digest'}]}))
                        preview_movies += name.endswith('.mp4')
                    published_roots[style['id']] = source
            build_site(demo, output, 'portal-test', published_roots, web_gallery=True,
                       site_origin='https://leoguolabs.github.io', base_path='/codex-film-studio/')
            # Older showcases use mark.svg for both the favicon and the wordmark.
            logo = (ROOT / 'catalog/brand/studio-logo.svg').read_bytes()
            self.assertEqual((output / 'catalog/mark.svg').read_bytes(), logo)
            self.assertEqual((output / 'catalog/brand/studio-logo.svg').read_bytes(), logo)
            icon_tag = re.compile(r"""<link\b[^>]*\brel=["'](?:shortcut )?icon["'][^>]*>""", re.I)
            for style in catalog['styles']:
                if path := primary_page(style):
                    original = icon_tag.findall((ROOT / path).read_text(encoding='utf-8'))
                    icons = icon_tag.findall((output / path).read_text(encoding='utf-8'))
                    if original and 'catalog/' not in original[0]:
                        self.assertEqual(icons, original, path)
                    else:
                        self.assertEqual(len(icons), 1, path)
                        self.assertRegex(icons[0], r'catalog/(?:brand/studio-logo|mark)\.svg\?v=portal-test')
                landing = style.get('landing', {})
                for name, revision in landing.get('pinned_files', {}).items():
                    self.assertFalse((output / name).exists(), name)
                    documents = [landing['page'], *landing['assets']]
                    rendered = '\n'.join((output / doc).read_text() for doc in documents
                                         if Path(doc).suffix in {'.html', '.mjs', '.css'})
                    self.assertIn(f'/{revision}/{name}', rendered)
                for suffix in ('.webp', '.avif'):
                    pin = landing.get(f'pinned_{suffix[1:]}_revision')
                    if not pin:
                        continue
                    sources = [landing['page'], *landing['assets']]
                    pages = [name for name in sources if Path(name).suffix in {'.html', '.mjs', '.css'}]
                    public_text = '\n'.join((output / name).read_text() for name in pages)
                    for image in (name for name in sources if name.endswith(suffix)):
                        self.assertIn(f'/{pin}/{image}', public_text)
                        self.assertFalse((output / image).exists())
                if source := published_roots.get(style['id']):
                    for manifest_file in source.rglob('films.json'):
                        relative=Path(style['landing']['page']).parent / manifest_file.relative_to(source)
                        self.assertFalse((output / relative).exists())
                        self.assertIn('github.com/visiontrail/',manifest_file.read_text())
            homepage = (output / 'index.html').read_text()
            for asset in ['catalog/studio.mjs', 'catalog/studio.css',
                          'catalog/brand.css', 'catalog/brand/studio-logo.svg']:
                self.assertIn(f'{asset}?v=portal-test', homepage)
            reel = json.loads((output / 'catalog/desk-reel.json').read_text())
            for key, height in [('video', 720), ('mobileVideo', 540)]:
                video = reel[key]
                self.assertGreater(video['bytes'], 0)
                self.assertRegex(video['sha256'], r'^[0-9a-f]{64}$')
                self.assertTrue(video['url'].endswith(
                    f"/style-reel-{height}p-{video['sha256'][:12]}.mp4"))
            cut_ids = [cut['id'] for cut in reel['cuts']]
            self.assertEqual(len(cut_ids), len(set(cut_ids)))
            registered_ids = [entry['id'] for entry in catalog['styles']]
            thumbnails = [cut['thumbnail'] for cut in reel['cuts']
                          if cut['id'] in registered_ids and not cut.get('poster')]
            self.assertEqual(len(thumbnails), len(set(thumbnails)))
            for thumbnail in thumbnails:
                self.assertTrue((output / thumbnail).is_file())
                self.assertTrue(thumbnail.startswith('catalog/desk-thumbnails/'))
            premieres = {cut['id']: cut for cut in reel['cuts'] if cut['id'] not in registered_ids}
            desk_assets = ['catalog/home-theme.css', 'catalog/home-theme.js', 'catalog/homepage.css',
                           'catalog/edit-desk.css', 'catalog/edit-desk.mjs',
                           'catalog/premiere.css', 'catalog/premiere.mjs', 'catalog/strings.mjs']
            for asset in desk_assets:
                self.assertTrue((output / asset).is_file())
            for name in premiere['files']:
                self.assertTrue((output / 'catalog/premiere' / name).is_file())
            for relative in ['index.html', 'zh/index.html', 'zh-hant/index.html', 'ja/index.html', 'hi/index.html']:
                html = (output / relative).read_text()
                self.assertLess(html.index('id="premiere"'), html.index('id="edit-desk"'))
                self.assertLess(html.index('id="edit-desk"'), html.index('id="library"'))
                self.assertIn('data-mode="films" aria-pressed="true"', html)
                self.assertIn('data-mode="cuts" aria-pressed="false"', html)
                captions = re.findall(r'<track .*?src="([^"]+)"', html)
                self.assertCountEqual(captions, [
                    f'/codex-film-studio/catalog/premiere/{lang}.vtt?v=portal-test'
                    for lang in ('en', 'zh', 'zh-Hant', 'ja', 'hi')
                ])
                inline = re.findall(r'<track [^>]*data-vtt="data:text/vtt;base64,([^"]+)"', html)
                self.assertEqual([base64.b64decode(data).decode() for data in inline],
                                 [Path(url.split('?')[0]).name for url in captions])
                self.assertIn('src="/codex-film-studio/catalog/premiere/dot.webp?v=portal-test"', html)
                self.assertIn('href="/codex-film-studio/catalog/premiere/stars.webp" as="image"', html)
                for thumbnail in thumbnails:
                    self.assertIn(f'src="/codex-film-studio/{thumbnail}?v=portal-test"', html)
                self.assertEqual(re.findall(r'class="desk-clip" data-shot="([^"]+)"', html), cut_ids)
                extras = re.findall(r'class="desk-clip" data-desk-extra="([^"]+)"', html)
                self.assertCountEqual(cut_ids + extras, [*registered_ids, *premieres])
                for cut in premieres.values():
                    preview = cut['stylePreview']
                    lang = relative.split("/")[0].replace("zh-hant", "zh-Hant")
                    name = preview['name' if relative == 'index.html' else f'name_{lang}']
                    self.assertIn(f'title="{name}"', html)
                    self.assertIn(f'src="{preview["preview"]}"', html)
                for asset in desk_assets:
                    self.assertIn(f'"/codex-film-studio/{asset}?v=portal-test"', html)
            self.assertTrue((output / 'catalog/agent-start.mjs').is_file())
            traditional_home = (output / 'zh-hant/index.html').read_text()
            self.assertIn('<html lang="zh-Hant"', traditional_home)
            self.assertIn('繁體中文', traditional_home)
            retired_paths = {
                f"/codex-film-studio/{prefix}styles/{style['id']}/"
                for style in catalog['styles'] for prefix in ('', 'zh/', 'zh-hant/', 'ja/', 'hi/')
            }
            for style in catalog['styles']:
                relative = primary_page(style)
                original = output / relative
                translated = original.with_suffix('.zh-hant.html')
                self.assertIn('data-traditional-language', original.read_text(), relative)
                self.assertIn('<html lang="zh-Hant"', translated.read_text(), relative)
                self.assertIn('data-traditional-edition', translated.read_text(), relative)
                for page in (original, translated):
                    document = page.read_text()
                    self.assertEqual(document.count('id="production-notes"'), 1, page)
                    self.assertEqual(document.count('id="create"'), 1, page)
                    self.assertEqual(len(re.findall(r'<studio-screening\b', document)), 1, page)
                    self.assertEqual(len(re.findall(r'<video\b', document)), 1, page)
                    self.assertNotIn('Films &amp; transcripts', document)
                    self.assertNotIn('Animation Style: Sample Films', document)
                    if style['id'] == 'whiteboard':
                        self.assertIn('<p>3</p><p>Sound &amp; picture</p>', document)
                        self.assertEqual(document.count('data-original-transcript'), 1)
                    for bookmark in style.get('landing', {}).get('redirect_from', []):
                        old = page.with_name(bookmark)
                        if page == translated:
                            old = old.with_suffix('.zh-hant.html')
                        redirect = old.read_text()
                        self.assertIn('noindex', redirect)
                        destination = './' if page == original else page.name
                        self.assertIn(f'href="{destination}#screening"', redirect)
                        self.assertNotIn('<video', redirect)
                    page_url = 'https://leoguolabs.github.io/codex-film-studio/' + page.relative_to(output).as_posix()
                    base = re.search(r'<base\b[^>]*href="([^"]+)"', document)
                    document_url = urljoin(page_url, base[1]) if base else page_url
                    for href in re.findall(r'<a\b[^>]*?\bhref="([^"]+)"', document):
                        url = urlparse(urljoin(document_url, href))
                        if url.netloc == 'leoguolabs.github.io':
                            self.assertNotIn(url.path.removesuffix('index.html'), retired_paths, (page, href))
            whiteboard = output / 'styles/whiteboard/studio'
            self.assertIn('marker-journey.zh-hant.mjs', (whiteboard / 'index.zh-hant.html').read_text())
            self.assertTrue((whiteboard / 'marker-journey.zh-hant.mjs').is_file())
            # A <base> from a retained film must not redirect the shared entry
            # module into that production's media directory on GitHub Pages.
            for relative in ['index.html', 'styles/whiteboard/studio/index.html',
                             *[s['landing']['page'] for s in catalog['styles'] if s.get('landing')]]:
                document = (output / relative).read_text()
                page_url = 'https://example.com/codex-film-studio/' + relative
                base = re.search(r'<base href="([^"]+)"', document)
                module = re.search(r'<script[^>]+src="([^"]*catalog/agent-start\.mjs[^"]*)"', document)
                self.assertIsNotNone(module, relative)
                resolved = urlparse(urljoin(urljoin(page_url, base[1]) if base else page_url, module[1]))
                self.assertEqual(resolved.path, '/codex-film-studio/catalog/agent-start.mjs', relative)
                self.assertEqual(resolved.query, 'v=portal-test', relative)
            self.assertIn('marker-journey.mjs', (whiteboard / 'index.html').read_text())
            for asset in ['notebook.webp', 'marker-journey.mjs', 'src/board.mjs']:
                self.assertTrue((output / 'styles/whiteboard/studio' / asset).is_file(), asset)
            self.assertFalse((whiteboard / 'editions').exists())
            self.assertTrue((whiteboard / 'media/captions.vtt').is_file())
            self.assertEqual(len(list(output.rglob('*.mp4'))), 1 + preview_movies)
            self.assertTrue((output / 'styles/caption-news/showcase/media/film.mp4').is_file())
            # The editing guide links directly to the selected film's timings and SRT.
            self.assertTrue((output / 'styles/caption-news/showcase/media/manifest.json').is_file())
            self.assertTrue((output / 'styles/caption-news/showcase/media/captions.srt').is_file())
            public_catalog = json.loads((output / 'styles.json').read_text())
            self.assertEqual([s['id'] for s in catalog['styles']], [s['id'] for s in public_catalog['styles']])
            availability = json.loads((output / 'catalog-availability.json').read_text())
            self.assertEqual(availability['mode'], 'public')
            for style in public_catalog['styles']:
                if 'card_images' in style:
                    variants = style['card_images']
                    self.assertEqual(set(variants), {'1x', '2x'})
                    for density, filename in variants.items():
                        data = (output / filename).read_bytes()
                        self.assertEqual(data[8:12], b'WEBP')
                        self.assertIn(hashlib.sha256(data).hexdigest()[:12], filename)
                        self.assertIn(f'/codex-film-studio/{filename} {density}', homepage)
                if landing := style.get('landing'):
                    for name in [landing['page'], *landing['assets']]:
                        self.assertTrue((output / name).is_file(), name)
                self.assertNotIn('project', style.get('landing', {}))
                for key in ['preview', 'preview_zh', 'poster']:
                    if style.get(key):
                        with self.subTest(style=style['id'], asset=key):
                            preview = output / style[key]
                            self.assertTrue(preview.is_file())
                            if preview.suffix == '.svg':
                                # A copied file can still fail to decode in an <img>.
                                self.assertEqual(ET.parse(preview).getroot().tag,
                                                 '{http://www.w3.org/2000/svg}svg')
                for page in style.get('showcases', []):
                    for private_key in ['project', 'source_page', 'linked_files']:
                        self.assertNotIn(private_key, page)
                    self.assertEqual(availability['pages'][page['id']], page['access'] == 'release')
                    if page['access'] == 'local':
                        # A generic style page may ship without its local media.
                        self.assertEqual((output / page['page']).exists(),
                                         page['page'] == style.get('landing', {}).get('page'))
            caption = output / 'styles/caption-news/showcase/index.html'
            self.assertIn('showcase.mjs?v=portal-test', caption.read_text())
            self.assertFalse((output / '_projects').exists())
            self.assertFalse((output / 'productions').exists())
            # Catalogs and cases must reference images that actually ship.
            # Checking only registry previews missed the case page's legacy artwork.
            generated_pages = [output / prefix / 'index.html' for prefix in ('', 'zh', 'ja', 'hi')]
            for directory in (output, output / 'zh', output / 'zh-hant', output / 'ja', output / 'hi'):
                generated_pages.extend(directory.glob('cases/*/index.html'))
            for page in generated_pages:
                page_url = 'https://leoguolabs.github.io/codex-film-studio/' + page.relative_to(output).as_posix()
                source = page.read_text()
                base = re.search(r'<base href="([^"]+)"', source)
                document_url = urljoin(page_url, base[1]) if base else page_url
                for image in re.findall(r'<img\b[^>]*\bsrc="([^"]+)"', source):
                    resolved = urlparse(urljoin(document_url, image))
                    if resolved.netloc != 'leoguolabs.github.io':
                        continue
                    prefix = '/codex-film-studio/'
                    self.assertTrue(resolved.path.startswith(prefix), (page, image))
                    self.assertTrue((output / resolved.path[len(prefix):]).is_file(), (page, image))
            self.assertFalse(list(output.rglob('combined-delivery-manifest.json')))
            for language in ('en', 'zh'):
                legacy_preview = f'docs/readme/previews/whiteboard.{language}.jpg'
                self.assertEqual((output / legacy_preview).read_bytes(), (ROOT / legacy_preview).read_bytes())
            for frame in json.loads((output / 'docs/readme/frames.json').read_text())['frames']:
                self.assertTrue((output / frame['image']).is_file())
                self.assertEqual(set(frame), {'style', 'image', 'title', 'title_zh',
                                              'title_zh-Hant', 'title_ja', 'title_hi'})
            with self.assertRaises(FileExistsError):
                build_site(demo, output)

    def test_released_routes_work_at_root_and_under_project_path(self):
        source = '<base href="/_projects/film/editions/long/"><a href="/">Home</a><a href="/styles/example/index.html">Style</a><script src="/catalog/agent-start.mjs"></script>'
        mounts = {'film': 'styles/example/showcase/_assets'}
        for base in ['/', '/codex-film-studio/']:
            for module in ('cuts.mjs', 'studio.mjs'):
                script = (ROOT / 'catalog' / module).read_text()
                self.assertEqual(rewrite_public_routes(script, mounts, base), script)
            result = rewrite_public_routes(source, mounts, base)
            self.assertNotIn('/_projects/', result)
            self.assertIn(f'<base href="{base}styles/example/showcase/_assets/editions/long/">', result)
            self.assertIn(f'<a href="{base}">', result)
            self.assertIn(f'href="{base}styles/example/index.html"', result)
            self.assertIn(f'src="{base}catalog/agent-start.mjs"', result)

    def test_hosted_master_must_match_the_released_bytes(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            assets = root / 'assets'
            assets.mkdir()
            source = assets / 'sample.mp4'
            source.write_bytes(b'clip')
            master = {'bytes': 4, 'sha256': sha(source)}
            install_screening_video(master, root/source.name, assets)
            self.assertEqual((root/source.name).read_bytes(), b'clip')
            source.write_bytes(b'edit')
            with self.assertRaisesRegex(ValueError, 'checksum'):
                install_screening_video(master, root/source.name, assets)

    def test_preview_download_verifies_checksum_and_approved_contents(self):
        import io
        import tarfile
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            assets = root / 'assets'; assets.mkdir()
            archive = assets / 'preview.tar.gz'
            with tarfile.open(archive, 'w:gz') as tar:
                entry = tarfile.TarInfo('media/film.mp4'); entry.size = 4
                tar.addfile(entry, io.BytesIO(b'film'))
                entry = tarfile.TarInfo('_assets/fonts/sample.ttf'); entry.size = 4
                tar.addfile(entry, io.BytesIO(b'font'))
            manifest = {'archive': {'name': archive.name, 'bytes': archive.stat().st_size,
                                    'sha256': sha(archive)},
                        'files': ['media/film.mp4', '_assets/fonts/sample.ttf']}
            stage = fetch_showcase_bundle(manifest, root / 'verified', assets)
            self.assertFalse((root / archive.name).exists())
            self.assertEqual((stage / 'media/film.mp4').read_bytes(), b'film')
            self.assertEqual((stage / '_assets/fonts/sample.ttf').read_bytes(), b'font')
            manifest['archive']['sha256'] = '0' * 64
            with self.assertRaisesRegex(ValueError, 'checksum'):
                fetch_showcase_bundle(manifest, root / 'bad', assets)
            self.assertFalse((root / 'bad/media/film.mp4').exists())

    def test_preview_archive_rejects_unapproved_and_unsafe_entries(self):
        import io
        import tarfile
        for kind in ['unlisted', 'traversal', 'absolute', 'symlink', 'duplicate']:
            with self.subTest(kind=kind), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                assets = root / 'assets'; assets.mkdir()
                archive = assets / 'preview.tar.gz'
                name = {'traversal': '../escaped', 'absolute': '/escaped'}.get(kind, '_assets/file')
                with tarfile.open(archive, 'w:gz') as tar:
                    entry = tarfile.TarInfo(name)
                    if kind == 'symlink':
                        entry.type = tarfile.SYMTYPE; entry.linkname = '../escaped'
                        tar.addfile(entry)
                    else:
                        entry.size = 4
                        tar.addfile(entry, io.BytesIO(b'file'))
                        if kind == 'duplicate':
                            tar.addfile(entry, io.BytesIO(b'file'))
                manifest = {'archive': {'name': archive.name, 'bytes': archive.stat().st_size,
                                        'sha256': sha(archive)},
                            'files': [] if kind == 'unlisted' else [name]}
                with self.assertRaises(ValueError):
                    fetch_showcase_bundle(manifest, root / 'verified', assets)
                self.assertFalse(list((root / 'verified').rglob('*')))

    def test_local_availability_checks_entry_file_and_routes_portal_assets(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            (root / 'catalog').mkdir()
            (root / 'index.html').write_text('portal')
            (root / 'catalog/studio.css').write_text('body{}')
            (root / 'project').mkdir()
            catalog = {'styles': [{'showcases': [{'id': 'film', 'access': 'local',
                                                  'project': 'project', 'source_page': 'watch.html'}]}]}
            self.assertFalse(catalog_availability(root, catalog)['pages']['film'])
            (root / 'project/watch.html').write_text('player')
            catalog['styles'][0]['showcases'][0]['access'] = 'release'
            self.assertTrue(catalog_availability(root, catalog)['pages']['film'])
            self.assertEqual(resolve_resource('/_projects/film/watch.html', root, catalog),
                             (root / 'project/watch.html').resolve())
            self.assertEqual(resolve_resource('/', root, catalog), (root / 'index.html').resolve())
            self.assertEqual(resolve_resource('/catalog/studio.css', root, catalog), (root / 'catalog/studio.css').resolve())
            (root / 'private.txt').write_text('private')
            self.assertIsNone(resolve_resource('/catalog/../private.txt', root, catalog))
            self.assertIsNone(resolve_resource('/private.txt', root, catalog))


if __name__ == '__main__':
    unittest.main()
