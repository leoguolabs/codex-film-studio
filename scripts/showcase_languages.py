"""Publish a Traditional Chinese edition beside each Chinese-enabled showcase."""

import posixpath
import re
from pathlib import PurePosixPath
from urllib.parse import urlsplit, urlunsplit

from build_search import explicit_document
from showcase_copy import copy_script, language_menu
from traditional_chinese import LANGUAGE, traditional

SUFFIX = '.zh-hant'
SOURCE_REF = re.compile(r"""(?P<quote>["'])(?P<url>[^"'\s<>?#]+\.(?:m?js|json|css)(?:\?[^"'<>\s]*)?)(?P=quote)""")
LANGUAGE_CONTROL = re.compile(
    r'<(?P<tag>a|button)\b[^>]*(?:data-lang(?:uage)?|lang|hreflang)="zh(?:-CN)?"[^>]*>[^<>]*</(?P=tag)\s*>')
TEXT_ASSETS = {'.js', '.mjs', '.json', '.css'}
SHARED_ASSETS = {'agent-start.mjs', 'feature.mjs', 'exhibit.mjs', 'scroll-screening.mjs'}


def variant_path(path):
    path = PurePosixPath(path)
    return path.with_suffix(SUFFIX + path.suffix).as_posix()


def screening_redirects(catalog):
    """Old player URLs lead to the one feature, never to additional media."""
    redirects = {}
    for style in catalog['styles']:
        landing = style.get('landing', {})
        for name in landing.get('redirect_from', ()):
            player = PurePosixPath(landing['page'])
            if player.name != 'index.html' or not re.fullmatch(r'[a-z0-9-]+\.html', name):
                raise ValueError(f'Invalid former player path: {name}')
            old = player.with_name(name).as_posix()
            if old == landing['page'] or old in redirects or old in landing['assets']:
                raise ValueError(f'Conflicting former player: {old}')
            redirects[old] = landing['page']
            redirects[variant_path(old)] = variant_path(landing['page'])
    return redirects


def publish_screening_redirects(output, catalog):
    for old, target in screening_redirects(catalog).items():
        if not (output / target).is_file():
            raise FileNotFoundError(f'Missing destination for {old}')
        # The destination is always a fixed sibling name, including under a project prefix.
        name = PurePosixPath(target).name
        if name == 'index.html':
            name = './'
        href = name + '#screening'
        with (output / old).open('x', encoding='utf-8') as page:
            page.write(
                '<!doctype html><html lang="en"><head><meta charset="utf-8">'
                '<meta name="robots" content="noindex, follow"><link rel="canonical" href="./">'
                '<title>Codex Film Studio</title>'
                f'<script>const url = new URL("{name}", location.href);'
                'url.search = location.search; url.searchParams.delete("v");'
                'url.hash = "screening"; location.replace(url.href)</script>'
                f'<noscript><meta http-equiv="refresh" content="0; url={href}"></noscript>'
                f'</head><body><a href="{href}">Codex Film Studio</a></body></html>\n'
            )


def showcase_documents(catalog):
    for style in catalog['styles']:
        landing = style.get('landing')
        if landing:
            yield landing['page']
            yield from (asset for asset in landing.get('assets', []) if asset.endswith('.html'))
        yield from (page['page'] for page in style.get('showcases', []) if page.get('page'))


def localized_document(source, path, prefix, edition, version='', library=None):
    """Add shared page assets and language controls without replacing a film's own icon."""
    source = explicit_document(source)
    original_url = prefix + path
    traditional_url = prefix + variant_path(path)
    label = f'<a class="showcase-traditional" data-traditional-language href="{traditional_url}" lang="{LANGUAGE}"'
    if edition:
        source = re.sub(r'(<html\b[^>]*?\s+lang=)["\'][^"\']*["\']',
                        rf'\1"{LANGUAGE}"', source, count=1, flags=re.I)
        # Keep the Traditional Chinese sibling functional for visitors while preventing
        # search engines from overriding the canonical showcase URL with duplicate copies.
        if re.search(r'<meta\b[^>]*name=["\']robots["\'][^>]*>', source, flags=re.I):
            source = re.sub(r'<meta\b[^>]*name=["\']robots["\'][^>]*>',
                            '<meta name="robots" content="noindex, follow">', source, count=1, flags=re.I)
        else:
            source = re.sub(r'(</head\s*>)', r'<meta name="robots" content="noindex, follow">\1',
                            source, count=1, flags=re.I)
        label += ' aria-current="page"'
    label += '>繁體中文</a>'
    source, count = LANGUAGE_CONTROL.subn(
        lambda match: re.sub(r'>(?:中文|簡體中文)</', '>简体中文</', match[0]) + label,
        source, count=1)
    if not count:
        source = re.sub(r'(<body\b[^>]*>)', lambda match: match[0] + language_menu(original_url, traditional_url, edition),
                        source, count=1, flags=re.I)
    script = (f'<link rel="stylesheet" href="{prefix}catalog/exhibition.css{version}">'
              + copy_script(source, path, edition) + f'<script src="{prefix}catalog/showcase-language.js{version}" '
              f'data-original="{original_url}" data-traditional="{traditional_url}" '
              f'data-library="{library or prefix + "zh-hant/"}"'
              + (' data-menu' if not count else '')
              + (' data-traditional-edition' if edition else '') + '></script>')
    if not re.search(r"""<link\b[^>]*\brel\s*=\s*["'](?:shortcut\s+)?icon["']""", source, re.I):
        script = f'<link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}" type="image/svg+xml">' + script
    charset = re.search(r'<meta\s+charset=[^>]*>', source, re.I)
    if charset:
        source = source[:charset.end()] + script + source[charset.end():]
        return source
    return re.sub(r'(<head\b[^>]*>)', lambda match: match[0] + '<meta charset="utf-8">' + script,
                  source, count=1, flags=re.I)


def localized_source(source, path, prefix, available):
    """Convert text and point the parallel edition at its text assets.

    Keep both editions in the same directory so media, relative navigation and
    module imports retain their original base. Original media are shared.
    """
    def replace(match):
        url = urlsplit(match['url'])
        if url.netloc or url.scheme:
            return match[0]
        if url.path.startswith('/'):
            if not url.path.startswith(prefix):
                return match[0]
            target = url.path[len(prefix):]
        else:
            target = posixpath.normpath(posixpath.join(posixpath.dirname(path), url.path))
        if target not in available:
            return match[0]
        localized_path = variant_path(url.path)
        if url.path.startswith('./'):
            localized_path = './' + localized_path
        new_url = urlunsplit(url._replace(path=localized_path))
        quote = match['quote']
        return f'{quote}{new_url}{quote}'

    # Replace text before rewriting links; code and identifiers use ASCII.
    source = traditional(source)
    if path.endswith(('.js', '.mjs', '.css')):
        source = source.replace('"zh-CN"', '"zh-Hant"').replace("'zh-CN'", "'zh-Hant'")
    return SOURCE_REF.sub(replace, source) if not path.endswith('.json') else source


def publish_showcase_languages(output, catalog, prefix, revision):
    pages = {}
    for relative in set(showcase_documents(catalog)):
        path = output / relative
        if path.is_file():
            source = path.read_text(encoding='utf-8')
            pages[relative] = source
    folders = {PurePosixPath(page).parent for page in pages}
    assets = {}
    for folder in folders | {PurePosixPath('catalog')}:
        for path in (output / folder).glob('*'):
            if path.is_file() and path.suffix in TEXT_ASSETS:
                source = path.read_text(encoding='utf-8')
                relative = path.relative_to(output).as_posix()
                if folder != PurePosixPath('catalog') or path.name in SHARED_ASSETS:
                    assets[relative] = source
    version = f'?v={revision}' if revision else ''
    for relative, source in assets.items():
        target = output / variant_path(relative)
        target.write_text(localized_source(source, relative, prefix, assets), encoding='utf-8')
    for relative, source in pages.items():
        (output / relative).write_text(
            localized_document(source, relative, prefix, edition=False, version=version), encoding='utf-8')
        translated = localized_source(source, relative, prefix, assets)
        (output / variant_path(relative)).write_text(
            localized_document(translated, relative, prefix, edition=True, version=version), encoding='utf-8')
