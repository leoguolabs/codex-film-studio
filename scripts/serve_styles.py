#!/usr/bin/env python3
"""Preview the unified style catalog and retained local showcase media."""
import argparse
from functools import lru_cache
import importlib.util
import io
import json
from pathlib import Path
from http.server import ThreadingHTTPServer
import subprocess
from urllib.parse import unquote, urlsplit, urlunsplit
from feature_media import (WHITEBOARD_MEDIA, WHITEBOARD_ROOT, caption_text, read_screening,
                           screening_links, selected_files, showcase_asset)
from fetch_demo import sha
from local_edition import LocalEdition
from showcase_languages import (showcase_documents, LANGUAGE_CONTROL, SHARED_ASSETS, SUFFIX, TEXT_ASSETS,
                                localized_document, localized_source, screening_redirects)
from style_pages import add_style_notes, primary_page
from traditional_chinese import with_traditional_copy

ROOT = Path(__file__).resolve().parents[1]
EXTERNAL_MEDIA = 'codex-film-studio-projects/style-page-media'
# Reuse the existing, range-aware player server without changing the sample.
spec = importlib.util.spec_from_file_location(
    'whiteboard_media_server', ROOT / 'styles/whiteboard/studio/scripts/serve.py')
media_server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(media_server)


@lru_cache(maxsize=None)
def shared_repository_root(root):
    """Find the main checkout so worktrees can reuse ignored production assets."""
    root = root.resolve()
    try:
        result = subprocess.run(
            ['git', 'rev-parse', '--path-format=absolute', '--git-common-dir'],
            cwd=root, capture_output=True, text=True, check=True)
        common = Path(result.stdout.strip())
        if common.name == '.git' and (common.parent / 'styles.json').is_file():
            return common.parent.resolve()
    except (OSError, subprocess.CalledProcessError):
        pass
    return root


def source_roots(root, retained_root=None):
    return tuple(dict.fromkeys((root.resolve(),
                                (retained_root or shared_repository_root(root)).resolve())))


def media_roots(root, media_root=None, retained_root=None):
    if media_root is not None:
        return (media_root.resolve(),)
    return tuple(checkout.parent / EXTERNAL_MEDIA
                 for checkout in source_roots(root, retained_root))


def contained_file(boundary, relative):
    boundary = boundary.resolve()
    path = (boundary / relative).resolve()
    return path if boundary in path.parents and path.is_file() else None


def local_pages(catalog):
    return {page['id']: page for style in catalog['styles']
            for page in style.get('showcases', []) if page.get('project')}


def resolve_resource(url, root, catalog, media_root=None, retained_root=None):
    """Resolve only catalog routes, keeping project symlinks inside their project."""
    route = unquote(urlsplit(url).path)
    parts = route.strip('/').split('/')
    if any(part.startswith('.') for part in parts):
        return None
    if len(parts) >= 3 and parts[0] == '_projects':
        page = local_pages(catalog).get(parts[1])
        if page is None:
            return None
        relative = '/'.join(parts[2:])
        for checkout in source_roots(root, retained_root):
            boundary = (checkout / page['project']).resolve()
            path = (boundary / relative).resolve()
            # Only explicitly listed aliases may cross a project boundary.
            if relative in page.get('linked_files', []) and path.is_file():
                return path
            if path := contained_file(boundary, relative):
                return path
        return None
    elif (parts[0] in ('styles', 'methods', 'catalog')
          or route.startswith('/docs/readme/')
          or route in ('/', '/index.html', '/styles.json', '/README.md', '/README.zh-CN.md',
                       '/README.zh-Hant.md', '/README.ja.md', '/README.hi.md')):
        name = 'index.html' if route == '/' else route.lstrip('/')
        if showcase_asset(name, catalog):
            if path := contained_file(root, name):
                return path
        if name.startswith(WHITEBOARD_ROOT) and name[len(WHITEBOARD_ROOT):] in WHITEBOARD_MEDIA:
            for checkout in source_roots(root, retained_root):
                if path := contained_file(checkout / WHITEBOARD_ROOT, name[len(WHITEBOARD_ROOT):]):
                    return path
    else:
        return None
    # Release media lives outside the library. Serve only the bundle's explicit
    # allowlist, using the same URLs as the deployed site (including Range reads).
    if route.startswith('/catalog/premiere/'):
        relative = route.removeprefix('/catalog/premiere/')
        manifest = json.loads((root / 'catalog/premiere.json').read_text())
        if relative in manifest['files']:
            for directory in media_roots(root, media_root, retained_root):
                if path := contained_file(directory / 'premiere', relative):
                    return path
        return None
    for style in catalog['styles']:
        if not style.get('public_assets') or not style.get('landing'):
            continue
        prefix = '/' + str(Path(style['landing']['page']).parent) + '/'
        if not route.startswith(prefix):
            continue
        relative = route[len(prefix):]
        manifest = json.loads((root / style['public_assets']).read_text())
        if relative in selected_files(style, manifest):
            for directory in media_roots(root, media_root, retained_root):
                if path := contained_file(directory / style['id'], relative):
                    return path
    return None


def catalog_availability(root, catalog, media_root=None, retained_root=None):
    """Report real file availability without exposing local project paths."""
    pages = {}
    for style in catalog['styles']:
        for page in style.get('showcases', []):
            if page.get('film'):
                path = root / page['page']
                if not path.is_file():
                    pages[page['id']] = False
                    continue
                video = read_screening(path, page)['src']
                resource = '/' + (Path(page['page']).parent / video).as_posix()
                pages[page['id']] = video.startswith('https://') or resolve_resource(
                    resource, root, catalog, media_root, retained_root) is not None
            elif page.get('project'):
                pages[page['id']] = resolve_resource(
                    f"/_projects/{page['id']}/{page['source_page']}",
                    root, catalog, media_root, retained_root) is not None
            elif page.get('media_manifest'):
                pages[page['id']] = resolve_resource(
                    '/' + page['media_manifest'], root, catalog, media_root, retained_root) is not None
            else:
                pages[page['id']] = all(resolve_resource(
                    '/styles/whiteboard/studio/' + path, root, catalog, media_root, retained_root)
                    is not None for path in [
                    'media/does-ai-help-you-learn-3min.mp4',
                ])
    return {'mode': 'local', 'pages': pages}


def local_video_overrides(root, catalog, media_root=None, retained_root=None):
    """Keep pinned remote-film URLs local without modifying public bundle files."""
    files, replacements = {}, {}
    directories = media_roots(root, media_root, retained_root)

    def register(video, route, folder, aliases):
        for directory in directories:
            for alias in aliases:
                path = contained_file(directory / folder, alias)
                if path and path.stat().st_size == video['bytes'] and sha(path) == video['sha256']:
                    files[route] = path
                    replacements[video['url']] = route
                    return

    manifest = root / 'catalog/desk-reel.json'
    if manifest.is_file():
        reel = json.loads(manifest.read_text())
        for video in (reel['video'], reel['mobileVideo']):
            name = Path(urlsplit(video['url']).path).name
            register(video, '/catalog/desk/' + name, 'desk', [name])
    for style in catalog['styles']:
        if not style.get('public_assets') or not style.get('landing'):
            continue
        bundle = json.loads((root / style['public_assets']).read_text())
        if not bundle.get('videos'):
            continue
        prefix = '/' + str(Path(style['landing']['page']).parent) + '/'
        entries = style.get('showcases', [])
        selection = None
        if entries and entries[0].get('film'):
            selection = read_screening(root / entries[0]['page'], entries[0])
            films = [{'id': selection['id'], 'file': selection['src']}]
        else:
            films_path = resolve_resource(prefix + 'media/films.json', root, catalog,
                                          media_root, retained_root)
            films = json.loads(films_path.read_text()).get('films', []) if films_path else []
        for video in bundle['videos']:
            if selection and selection['src'] != video['url']:
                continue
            relative = 'media/' + video['name']
            route = prefix + relative
            aliases = [relative, video['name']]
            aliases.extend('media/' + film['id'] + '.mp4' for film in films
                           if film.get('file') == video['url'])
            register(video, route, style['id'], aliases)
    return files, replacements


def handler_for(root=ROOT, media_root=None, retained_root=None, edition_root=None):
    retained_root = retained_root or shared_repository_root(root)
    catalog = json.loads((root / 'styles.json').read_text())
    edition = LocalEdition(edition_root, catalog) if edition_root else None
    local_videos, replacements = local_video_overrides(root, catalog, media_root, retained_root)
    style_entries = {primary_page(style): style for style in catalog['styles'] if primary_page(style)}
    registered_pages = set(showcase_documents(catalog))
    redirects = screening_redirects(catalog)
    notes = json.loads((root / 'catalog/search-content.json').read_text()) if style_entries else {}

    class Handler(media_server.MediaHandler):
        def send_head(self):
            route = urlsplit(self.path).path
            if edition and self.headers.get('Host', '').split(':')[0] not in ('127.0.0.1', 'localhost'):
                self.send_error(403)
                return None
            if route.startswith('/_edition/'):
                name = unquote(route.removeprefix('/_edition/')) or 'index.html'
                self.resource = edition.resolve(name) if edition else None
                if self.resource is None:
                    self.send_error(404, 'Local edition file is unavailable')
                    return None
                return super().send_head()
            if target := redirects.get(route.removeprefix('/')):
                destination = urlunsplit(('', '', '/' + target, urlsplit(self.path).query, 'screening'))
                self.send_response(302)
                self.send_header('Location', destination)
                self.send_header('Content-Length', '0')
                self.end_headers()
                return None
            self.catalog = json.loads((root / 'styles.json').read_text())
            if route == '/catalog-availability.json':
                info = catalog_availability(root, self.catalog, media_root, retained_root)
                if edition:
                    info['edition'] = edition.summary
                    for entry in style_entries.values():
                        if entry['id'] in edition.features:
                            info['pages'][entry['showcases'][0]['id']] = True
                return self.send_content(
                    json.dumps(info),
                    'application/json; charset=utf-8')
            if route == '/catalog/desk-reel.json':
                reel = json.loads((root / 'catalog/desk-reel.json').read_text())
                for video in (reel['video'], reel['mobileVideo']):
                    video['url'] = replacements.get(video['url'], video['url'])
                try:
                    reel = with_traditional_copy(reel)
                except ModuleNotFoundError:
                    pass
                return self.send_content(json.dumps(reel, ensure_ascii=False), 'application/json; charset=utf-8')
            if route == '/styles.json':
                if edition:
                    for style in self.catalog['styles']:
                        film = edition.features.get(style['id'])
                        if film:
                            # Transition previews must use the same master as the local player.
                            style['preview'] = '_edition/' + (film.get('cover') or film['poster'])
                            style['preview_zh'] = style['preview']
                try:
                    catalog_copy = with_traditional_copy(self.catalog)
                except ModuleNotFoundError:
                    catalog_copy = self.catalog
                return self.send_content(json.dumps(catalog_copy, ensure_ascii=False), 'application/json; charset=utf-8')
            variant = Path(route).stem.endswith(SUFFIX)
            if variant:
                route = str(Path(route).with_name(Path(route).stem.removesuffix(SUFFIX) + Path(route).suffix))
            self.resource = local_videos.get(route) or resolve_resource(
                route, root, self.catalog, media_root, retained_root)
            if self.resource is None:
                self.send_error(404, 'Page or retained project asset is unavailable')
                return None
            is_showcase = route.startswith('/styles/') and ('/showcase/' in route or '/whiteboard/studio/' in route)
            if variant or (is_showcase and self.resource.suffix == '.html') or (
                replacements and self.resource.suffix in {'.html', '.json'}
            ):
                source = self.resource.read_bytes()
                body = source
                if self.resource.suffix in {'.html', '.json'}:
                    for remote, local in replacements.items():
                        body = body.replace(remote.encode(), local.encode())
                if variant or is_showcase:
                    document = body.decode('utf-8')
                    if route.endswith('/showcase/media/credits.html'):
                        document = screening_links(document)
                    entry = style_entries.get(route.lstrip('/'))
                    if entry:
                        transcript = []
                        if edition:
                            document = edition.feature_document(entry['id'], document)
                            row = edition.features.get(entry['id'], {})
                            if row.get('captions') and (path := edition.resolve(row['captions'])):
                                transcript = caption_text(path)
                        # The guide hub is generated by the static site build only.
                        document = add_style_notes(document, entry, notes[entry['id']], '/',
                                                   include_guides=False, transcript=transcript)
                    is_page = self.resource.suffix == '.html' and (route.lstrip('/') in registered_pages or LANGUAGE_CONTROL.search(document))
                    shared = route.startswith('/catalog/') and self.resource.name in SHARED_ASSETS
                    if variant and not (is_page or ((is_showcase or shared) and self.resource.suffix in TEXT_ASSETS)):
                        self.send_error(404, 'Traditional Chinese edition is unavailable')
                        return None
                    if variant:
                        relative = route.lstrip('/')
                        folder = Path(relative).parent
                        candidates = {f'catalog/{name}' for name in SHARED_ASSETS}
                        if not shared:
                            candidates.update(str(folder / path.name) for path in (root / folder).glob('*')
                                              if path.is_file() and path.suffix in TEXT_ASSETS)
                        try:
                            document = localized_source(document, relative, '/', candidates)
                        except ModuleNotFoundError:
                            self.send_error(503, 'Install scripts/pages-requirements.txt to preview Traditional Chinese')
                            return None
                    if is_page:
                        document = localized_document(document, route.lstrip('/'), '/', edition=variant,
                                                      library='/?lang=zh-Hant')
                    body = document.encode('utf-8')
                if body != source:
                    return self.send_content(body, self.guess_type(str(self.resource)))
            return super().send_head()

        def send_content(self, body, content_type):
            if isinstance(body, str):
                body = body.encode('utf-8')
            self.byte_count = None
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            return io.BytesIO(body)

        def translate_path(self, path):
            return str(self.resource)

        def end_headers(self):
            # Revalidate authored pages and scripts after an edit. In particular,
            # a cached playlist script cannot drive a single-film page.
            self.send_header('Cache-Control', 'no-cache')
            if edition and self.path.startswith(('/_edition/', '/catalog-availability.json')):
                self.send_header('X-Content-Type-Options', 'nosniff')
                self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
            super().end_headers()

        def log_message(self, *args):
            pass
    return Handler


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8249)
    parser.add_argument('--media-root', type=Path,
                        help='Override shared showcase media discovery with a directory of style bundles.')
    parser.add_argument('--edition', type=Path,
                        help='Mount a local screening room with an edition.json allowlist.')
    args = parser.parse_args()
    try:
        handler = handler_for(media_root=args.media_root, edition_root=args.edition)
    except (OSError, ValueError, TypeError, KeyError) as exc:
        parser.error(str(exc))
    server = ThreadingHTTPServer(('127.0.0.1', args.port), handler)
    print(f'Style catalog: http://127.0.0.1:{server.server_port}/', flush=True)
    if args.edition:
        print(f'Local edition: http://127.0.0.1:{server.server_port}/_edition/', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
