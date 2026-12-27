"""Read the actual player and keep release bundles separate from the public file list."""
from html import unescape
from html.parser import HTMLParser
from pathlib import PurePosixPath
import re


WHITEBOARD_ROOT = 'styles/whiteboard/studio/'
WHITEBOARD_SOURCES = (
    'index.html', 'showcase.css', 'marker-journey.mjs', 'src/board.mjs', 'notebook.webp',
    'fonts/ArchitectsDaughter-Regular.ttf', 'fonts/WhiteboardHandSC-Regular.woff2',
    'fonts/OFL-Xiaolai.txt', 'fonts/README-WhiteboardHandSC.md',
)
WHITEBOARD_MEDIA = ('media/poster.jpg', 'media/captions.vtt', 'media/does-ai-help-you-learn-3min.mp4')


def hosted_filename(slug, film):
    """Give replacement masters distinct file URLs without changing page addresses."""
    return f"{slug}-{film['sha256'][:12]}.mp4"


def caption_cues(path):
    """Read WebVTT cue times and text, excluding identifiers and cue settings."""
    for block in re.split(r'\n\s*\n', path.read_text(encoding='utf-8-sig', errors='replace')):
        rows = block.strip().splitlines()
        if not rows or rows[0].startswith(('WEBVTT', 'NOTE', 'STYLE', 'REGION')):
            continue
        timing = next((i for i, row in enumerate(rows[:2]) if '-->' in row), None)
        if timing is None:
            continue
        cue = ' '.join(re.sub(r'<[^>]+>', '', row).strip() for row in rows[timing+1:])
        text = unescape(cue).strip()
        if text:
            yield rows[timing].split('-->')[0].strip(), text


def caption_text(path):
    """Keep the transcript readable across adjacent repeated cues."""
    lines = []
    for _, text in caption_cues(path):
        if not lines or lines[-1] != text:
            lines.append(text)
    return lines


def screening_links(credits):
    """Keep the back link in released credits pointed at the current screening."""
    for anchor in ('film', 'films'):
        credits = credits.replace(f'"../index.html#{anchor}"', '"../index.html#screening"')
    return credits


def selected_files(style, bundle):
    """Choose a subset only after the complete release allowlist has been verified."""
    names = style['landing'].get('bundle_files', bundle['files'])
    if not isinstance(names, list) or len(names) != len(set(names)):
        raise ValueError(f"Invalid screening files for {style['id']}")
    if set(names).difference(bundle['files']):
        raise ValueError(f"Screening file is missing from the release for {style['id']}")
    return names


class Screening(HTMLParser):
    """Use the same src, duration and subtitle tracks as the no-script player."""

    def __init__(self):
        super().__init__()
        self.film = {}
        self.inside = False
        self.video_count = 0

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == 'studio-screening':
            if self.film:
                raise ValueError('Only one screening per style is supported')
            self.inside = True
            self.film = {
                'id': attributes['data-film'],
                'seconds': attributes['data-seconds'],
                'captions': [],
            }
        if tag == 'video':
            self.video_count += 1
            if self.inside:
                self.film.update(src=attributes['src'], poster=attributes['poster'])
        if self.inside and tag == 'track' and attributes.get('kind') in ('captions', 'subtitles'):
            self.film['captions'].append({'language': attributes['srclang'], 'file': attributes['src']})

    def handle_endtag(self, tag):
        if tag == 'studio-screening':
            self.inside = False


def read_screening(path, entry):
    parser = Screening()
    parser.feed(path.read_text(encoding='utf-8'))
    parser.close()
    film = parser.film
    if parser.video_count != 1 or film.get('id') != entry['film'] or not film.get('src'):
        raise ValueError(f'Expected one matching screening in {path}')
    film['title'] = entry['title']
    return film


def registered_assets(style):
    """The local preview mirrors the pages build, even in a checkout with extra renders."""
    if style['id'] == 'whiteboard':
        return {WHITEBOARD_ROOT + name for name in WHITEBOARD_SOURCES + WHITEBOARD_MEDIA}
    landing = style['landing']
    return {landing['page'], *landing.get('assets', ())}


def showcase_asset(path, catalog):
    """A file shared by multiple covers may be registered in a neighbouring package."""
    parts = PurePosixPath(path).parts
    if len(parts) < 3 or parts[0] != 'styles' or parts[2] not in ('showcase', 'studio'):
        return True
    for style in catalog['styles']:
        if path in (style.get('preview'), style.get('preview_zh'), style.get('poster')):
            return True
        if (style.get('landing') or style.get('id') == 'whiteboard') and path in registered_assets(style):
            return True
    return False
