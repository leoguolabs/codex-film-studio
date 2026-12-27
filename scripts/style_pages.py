"""Public style destinations and the production notes shared by both previews and Pages."""

from html import escape
import re
from urllib.parse import quote

from update_style_index import page_path, style_page

REPO = 'https://github.com/leoguolabs/codex-film-studio'
NOTES_LABELS = {
    'en': ('Production notes', 'Best for', 'Picture and motion', 'Before delivery', 'Full visual rules'),
    'zh': ('制作要点', '适用题材', '画面与运动', '交付前检查', '完整视觉规则'),
    'ja': ('制作のポイント', '向いている題材', '画面と動き', '納品前の確認', 'ビジュアル規則の全文'),
    'hi': ('निर्माण संबंधी सुझाव', 'उपयुक्त विषय', 'चित्र और गति', 'डिलीवरी से पहले जाँच', 'पूरे दृश्य नियम'),
}
TRANSCRIPT_LABELS = {
    'en': 'Transcript',
    'zh': '影片文字稿',
    'ja': 'セリフとナレーション',
    'hi': 'फ़िल्म का पाठ',
}
CREATE_LABELS = {
    'en': 'Create in this style', 'zh': '用这个风格创作',
    'ja': 'このスタイルで制作する', 'hi': 'इस शैली में बनाएँ',
}
HUB_LINKS = {
    'en': ('', 'Make a film with Codex or Claude Code', 'Generate a prompt for this style',
           'Compare vs Remotion, Manim & AI Video', 'Compare all 76 styles by subject', 'Related styles'),
    'zh': ('zh/', '用 Codex / Claude Code 制作此类影片', '一键生成此风格的 Agent Prompt',
           '对比 Remotion、Manim 与 AI 视频工具', '按题材对比全部 76 种风格', '相关视觉风格'),
    'ja': ('ja/', 'Codex・Claude Code でこの動画を制作', 'このスタイルのプロンプトを生成',
           'Remotion・Manim・AI動画との比較', 'テーマ別に全 76 スタイルを比較', '関連スタイル'),
    'hi': ('hi/', 'Codex / Claude Code से यह वीडियो बनाएँ', 'इस शैली के लिए प्रॉम्प्ट बनाएँ',
           'Remotion, Manim और AI वीडियो से तुलना', 'विषय के अनुसार सभी 76 शैलियाँ देखें', 'संबंधित शैलियाँ'),
}


def primary_page(style):
    page = style_page(style)
    return page['page'] if page and page.get('access') != 'local' else None


def style_route(style, lang):
    page = style_page(style)
    if not page or page.get('access') == 'local':
        directory = '' if lang == 'en' else lang.lower() + '/'
        return directory + '?style=' + quote(style['id']) + '#library'
    return page_path(page, lang)


def add_style_notes(source, style, content, prefix, revision='', related=None, include_guides=True,
                    transcript=(), watch_url=None):
    """Keep notes in the page's reading flow and follow the player's own language."""
    summaries, panels, hubs = [], [], []
    for lang, labels in NOTES_LABELS.items():
        copy = content.get(lang) or content['en']
        attr = f'data-notes-lang="{lang}"'
        summaries.append(f'<span {attr}>{labels[0]}</span>')
        rows = ''.join(f'<dt>{label}</dt><dd>{escape(copy[key])}</dd>'
                       for key, label in zip(('use', 'method', 'check'), labels[1:4]))
        rules = escape(f"{REPO}/blob/main/{style['guide']}", quote=True)
        panels.append(f'<div {attr}><dl>{rows}</dl><a href="{rules}">{labels[4]} ↗</a></div>')
        if not include_guides:
            continue
        lp, make_l, finder_l, vs_l, choose_l, rel_l = HUB_LINKS[lang]
        sid = quote(style['id'])
        links = [
            f'<a href="{prefix}{lp}guides/make-a-film-with-codex/">{make_l} →</a>',
            f'<a href="{prefix}{lp}tools/style-finder/?style={sid}">{finder_l} →</a>',
            f'<a href="{prefix}{lp}guides/codex-vs-remotion-manim-ai-video/">{vs_l} →</a>',
            f'<a href="{prefix}{lp}guides/choose-a-film-style/">{choose_l} →</a>',
        ]
        rel_html = ''
        if related:
            rel_items = []
            for peer in related:
                peer_name = peer.get(f'name_{lang}', peer['name']) if lang != 'en' else peer['name']
                peer_href = escape(prefix + style_route(peer, lang), quote=True)
                rel_items.append(f'<a href="{peer_href}">{escape(peer_name)}</a>')
            if rel_items:
                rel_html = f'<p class="studio-related-styles"><strong>{rel_l}:</strong> ' + ' · '.join(rel_items) + '</p>'
        hubs.append(f'<div {attr}><div class="studio-hub-row">{"".join(links)}</div>{rel_html}</div>')
    guides = ''
    if hubs:
        guides = ('<nav class="studio-style-links" aria-label="Production guides and related styles">'
                  + ''.join(hubs) + '</nav>')
    script = ''
    if transcript:
        label = ''.join(f'<span data-notes-lang="{code}">{text}</span>'
                        for code, text in TRANSCRIPT_LABELS.items())
        lines = ''.join(f'<p>{escape(line)}</p>' for line in transcript)
        script = (f'<details class="studio-transcript"><summary>{label}</summary>'
                  f'<div data-original-transcript lang="en">{lines}</div></details>')
    notes = ('<details class="studio-style-notes" id="production-notes"><summary>'
             + ''.join(summaries) + '</summary>' + ''.join(panels) + script + guides + '</details>')
    if watch_url:
        watch_labels = {'en': 'Watch with chapters and searchable transcript',
                        'zh': '按章节观看，搜索英文字幕', 'ja': 'チャプター再生と英語字幕の検索',
                        'hi': 'अध्यायों के साथ देखें और अंग्रेज़ी सबटाइटल खोजें'}
        watch_link = ''.join(f'<span data-notes-lang="{lang}">{label} →</span>'
                             for lang, label in watch_labels.items())
        notes = (f'<p class="studio-style-notes"><a href="{escape(watch_url, quote=True)}">'
                 + watch_link + '</a></p>' + notes)
    # Keep the complete authoring controls one click away from a screening.
    create = ''.join(f'<span data-notes-lang="{code}">{text}</span>'
                     for code, text in CREATE_LABELS.items())
    source = re.sub(
        r'<film-agent-start\b[^>]*>.*?</film-agent-start>',
        lambda match: (f'<details class="studio-style-notes studio-create" id="create">'
                       f'<summary>{create}</summary>'
                       + match[0].replace('<film-agent-start ', '<film-agent-start compact ', 1)
                       + '</details>'),
        source, count=1, flags=re.S,
    )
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
