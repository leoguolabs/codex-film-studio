"""Supplement legacy showcase UI and released programme labels at build/preview time."""
from functools import lru_cache
from html import escape, unescape
import json
from pathlib import Path

from traditional_chinese import traditional

COPY_FILE = Path(__file__).resolve().parents[1] / 'catalog' / 'showcase-locales.json'
LANGUAGES = {'en': 'EN', 'zh': '简体中文', 'zh-Hant': '繁體中文', 'ja': '日本語', 'hi': 'हिन्दी'}


@lru_cache(maxsize=1)
def showcase_copy():
    return json.loads(COPY_FILE.read_text(encoding='utf-8'))


def copy_script(source, page_path, edition):
    """Ship only the current exhibit's legacy labels. Media and original transcripts stay shared."""
    style = Path(page_path).parts[1]
    document = unescape(source)
    catalog = showcase_copy()
    common = catalog['common']
    phrases = {key: words for key, words in common.items() if key in document}
    for key, words in catalog.get(style, {}).items():
        phrases[key] = words or common[key]
    rows = {key: [words['zh'], words['ja'], words['hi']] for key, words in phrases.items()}
    if edition:
        # Legacy programmes may still supply Simplified Chinese at playback time.
        for words in rows.values():
            words.append(traditional(words[0]))
    data = json.dumps(rows, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    return f'<script type="application/json" id="showcase-copy">{data}</script>'


def language_menu(original, variant, edition):
    links = []
    for code, label in LANGUAGES.items():
        href = variant if code == 'zh-Hant' else f'{original}?lang={code}'
        current = ' aria-current="page"' if edition and code == 'zh-Hant' else ''
        links.append(f'<a href="{escape(href, quote=True)}" hreflang="{code}" lang="{code}" '
                     f'data-showcase-option="{code}"{current}>{label}</a>')
    return ('<style>[data-showcase-menu]{position:relative;z-index:2;padding:.45em 1em;'
            'font:14px/1.5 system-ui,sans-serif;text-align:end}[data-showcase-menu] a{color:inherit}'
            '@media print{[data-showcase-menu]{display:none}}</style>'
            '<nav data-showcase-menu aria-label="Language">' + ' · '.join(links) + '</nav>')
