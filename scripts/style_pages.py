"""Public style destinations and the production notes shared by both previews and Pages."""

from html import escape
import re
from urllib.parse import quote

from update_style_index import style_page

REPO = 'https://github.com/leoguolabs/codex-film-studio'
NOTES_LABELS = {
    'en': ('Production notes', 'Best for', 'Picture and motion', 'Before delivery', 'Full visual rules'),
    'zh': ('制作要点', '适用题材', '画面与运动', '交付前检查', '完整视觉规则'),
    'ja': ('制作のポイント', '向いている題材', '画面と動き', '納品前の確認', 'ビジュアル規則の全文'),
    'hi': ('निर्माण संबंधी सुझाव', 'उपयुक्त विषय', 'चित्र और गति', 'डिलीवरी से पहले जाँच', 'पूरे दृश्य नियम'),
}


def primary_page(style):
    page = style_page(style)
    return page['page'] if page and page.get('access') != 'local' else None


def style_route(style, lang):
    page = style_page(style)
    if not page or page.get('access') == 'local':
        directory = '' if lang == 'en' else lang.lower() + '/'
        return directory + '?style=' + quote(style['id']) + '#library'
    path = page['page'].removesuffix('index.html')
    anchor = '#' + quote(page['anchor'], safe='') if page.get('anchor') else ''
    return f'{path}?lang={lang}{anchor}'


def add_style_notes(source, style, content, prefix, revision=''):
    """Keep notes in the page's reading flow and follow the player's own language."""
    summaries, panels = [], []
    for lang, labels in NOTES_LABELS.items():
        copy = content.get(lang) or content['en']
        attr = f'data-notes-lang="{lang}"'
        summaries.append(f'<span {attr}>{labels[0]}</span>')
        rows = ''.join(f'<dt>{label}</dt><dd>{escape(copy[key])}</dd>'
                       for key, label in zip(('use', 'method', 'check'), labels[1:4]))
        rules = escape(f"{REPO}/blob/main/{style['guide']}", quote=True)
        panels.append(f'<div {attr}><dl>{rows}</dl><a href="{rules}">{labels[4]} ↗</a></div>')
    notes = ('<details class="studio-style-notes" id="production-notes"><summary>'
             + ''.join(summaries) + '</summary>' + ''.join(panels) + '</details>')
    version = '?v=' + quote(revision, safe='') if revision else ''
    if style.get('transition'):
        notes = (f'<aside id="style-transition" data-cut="{escape(style["id"])}" translate="no"></aside>'
                 f'<script type="module" src="{prefix}catalog/cuts.mjs{version}"></script>' + notes)
    stylesheet = f'<link rel="stylesheet" href="{prefix}catalog/style-notes.css{version}">'
    source = re.sub(r'</head\s*>', lambda m: stylesheet + m[0], source, count=1, flags=re.I)
    # Old hand-authored showcases can omit main or wrap the end tag across lines.
    boundary = re.search(r'</main\s*>', source, re.I)
    if boundary:
        return source[:boundary.end()] + notes + source[boundary.end():]
    return re.sub(r'</body\s*>', lambda m: notes + m[0], source, count=1, flags=re.I)
