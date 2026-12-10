#!/usr/bin/env python3
"""Sync the style catalog and multilingual README galleries; --check detects drift."""
import argparse
from html import escape
import json
from pathlib import Path
import unicodedata
from urllib.parse import urlencode
from traditional_chinese import LANGUAGE, traditional

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://leoguolabs.github.io/codex-film-studio/'
LOCAL_SITE = 'http://127.0.0.1:8249/'

# The root READMEs group styles by their primary visual treatment.
README_CATEGORIES = (
    ('Editing and Documentary', '剪辑与纪实', '編集とドキュメンタリー', 'संपादन और डॉक्यूमेंट्री', (
        'caption-news', 'newsreel', 'countdown', 'city-symphony',
        'visual-investigation', 'telestrator',
    )),
    ('Painting and Illustration', '绘画与插画', '絵画とイラストレーション', 'चित्रकला और इलस्ट्रेशन', (
        'watercolor', 'impasto', 'urban-sketch', 'colored-pencil',
        'luminous-worlds', 'vivid-science', 'firefly-pointillism',
    )),
    ('Sketches and Boards', '速写与板书', 'スケッチとボード', 'स्केच और बोर्ड', (
        'whiteboard', 'marker-paper', 'ipad-sketch', 'sketchnote', 'stick-explainer',
    )),
    ('Traditional Crafts', '传统手工艺', '伝統工芸', 'पारंपरिक शिल्प', (
        'ink-wash', 'shadow-puppet', 'papercut-red', 'paper-lantern',
        'stained-glass', 'gilded-miniature', 'illuminated-folktale',
    )),
    ('Printmaking and Collage', '版画与拼贴', '版画とコラージュ', 'प्रिंटमेकिंग और कोलाज', (
        'woodcut', 'ukiyoe', 'copperplate', 'risograph', 'silkscreen-poster',
        'pop-art', 'halftone-dossier', 'art-collage', 'vintage-collage',
    )),
    ('Motion Graphics and Typography', '动态图形与字体', 'モーショングラフィックスとタイポグラフィ', 'मोशन ग्राफ़िक्स और टाइपोग्राफ़ी', (
        'art-deco', 'spy-titles', 'pictogram-motion', 'bauhaus-shapes',
        'silhouette-rhythm', 'scale-zoom',
    )),
    ('Engineering Diagrams', '工程图解', '工学図解', 'इंजीनियरिंग आरेख', (
        'blueprint', 'line-cutaway', 'exploded-teardown', 'precise-mechanism',
        'foldout-manual', 'pen-plotter', 'assembly-line-diagram', 'copper-signal',
    )),
    ('Cartoons and Comics', '卡通与漫画', 'カートゥーンとマンガ', 'कार्टून और कॉमिक्स', (
        'midcentury-cartoon', 'rubber-hose', 'night-shift-cels',
        'scifi-sitcom', 'manga-panels', 'comic-history',
    )),
    ('Game Aesthetics', '游戏画风', 'ゲーム表現', 'गेम सौंदर्यशास्त्र', (
        'pixel-rpg', 'microgame', 'score-track', 'one-bit-inquiry',
    )),
    ('Film and Optical Effects', '胶片与光学效果', 'フィルムと光学効果', 'फ़िल्म और ऑप्टिकल प्रभाव', (
        'scratch-film', 'double-exposure', 'neon-tubes',
    )),
    ('Screens and Interfaces', '屏幕与界面', '画面とインターフェース', 'स्क्रीन और इंटरफ़ेस', (
        'dark-keynote', 'desktop-pixel', 'hologram-hud',
    )),
    ('Miniatures and Paper Stages', '微缩模型与纸艺舞台', 'ミニチュアと紙舞台', 'मिनिएचर और पेपर स्टेज', (
        'workbench-clay', 'popup-storybook', 'sunlit-relay',
    )),
    ('Scientific Imaging and Survey', '科学成像与测绘', '科学イメージングと測量', 'वैज्ञानिक इमेजिंग और सर्वेक्षण', (
        'satellite-briefing', 'lidar-survey', 'molecular-stage', 'phosphor-scope',
    )),
    ('Data and Maps', '数据与地图', 'データと地図', 'डेटा और मानचित्र', (
        'line-chart-comedy', 'isometric-route', 'iso-infographic', 'prismatic-atlas', 'streamline-atlas',
    )),
)


def loc(entry, key, language='en'):
    if language == 'en':
        return entry.get(key, '')
    return entry.get(f'{key}_{language}', entry.get(key, ''))


def github_slug(heading):
    out = []
    for ch in heading.lower():
        cat = unicodedata.category(ch)
        if ch == ' ':
            out.append('-')
        elif ch in ('-', '_') or cat[0] in ('L', 'M', 'N'):
            out.append(ch)
    return ''.join(out)


def style_page(entry):
    pages = entry.get('showcases', [])
    return (entry.get('landing') or next((p for p in pages if p['access'] == 'release'), None)
            or next(iter(pages), None))


def page_url(page, language='en'):
    base = LOCAL_SITE if page.get('access') == 'local' else SITE
    return (base + page['page'] + '?' + urlencode({'lang': language})
            + ('#' + page['anchor'] if page.get('anchor') else ''))


def page_actions(entry, language='en'):
    """Link every distinct page; prefer a release over the same local player."""
    primary = style_page(entry)
    if not primary:
        return []
    key = lambda p: (p['page'], p.get('anchor', ''))
    pages = {key(p): p for p in sorted(entry.get('showcases', []),
                                     key=lambda p: p['access'] == 'release')}
    local_labels = {'en': 'Local style page', 'zh': '本地风格页', 'ja': 'ローカルスタイルページ', 'hi': 'लोकल स्टाइल पेज'}
    public_labels = {'en': 'Style page', 'zh': '独立风格页', 'ja': 'スタイルページ', 'hi': 'स्टाइल पेज'}
    local_suffix = {'en': ' (local)', 'zh': '（本地）', 'ja': '（ローカル）', 'hi': ' (लोकल)'}
    preview_labels = {'en': 'Local preview', 'zh': '本地预览', 'ja': 'ローカルプレビュー', 'hi': 'लोकल प्रीव्यू'}
    label = (local_labels if primary.get('access') == 'local' else public_labels).get(language, 'Style page')
    actions = [(page_url(primary, language), label)]
    for page in pages.values():
        if key(page) != key(primary):
            title = loc(page, 'title', language)
            if page['access'] == 'local':
                title += local_suffix.get(language, ' (local)')
            actions.append((page_url(page, language), title))
    if primary.get('project') and primary.get('access') == 'release':
        local = {**primary, 'access': 'local'}
        actions.append((page_url(local, language), preview_labels.get(language, 'Local preview')))
    return actions


def production_kit_summary(catalog, language):
    if language == LANGUAGE:
        return traditional(production_kit_summary(catalog, 'zh'))
    kits = [entry for entry in catalog['styles'] if entry['capabilities']['project_creation']
            and entry['capabilities']['scene_renderer']]
    samples = [entry for entry in kits if entry['template_kind'] == 'demo']
    if language == 'zh':
        summary = f'{len(kits)} 个可执行制作包'
        if samples:
            names = '、'.join(loc(entry, 'name', 'zh') for entry in samples)
            summary += f'，其中 {len(samples)} 个附完整可编辑样片工程（{names}）'
        return summary
    if language == 'ja':
        summary = f'{len(kits)} 個の実行可能な制作キット'
        if samples:
            names = '・'.join(loc(entry, 'name', 'ja') for entry in samples)
            summary += f'（うち {len(samples)} 個は編集可能な完全サンプルプロジェクト付き：{names}）'
        return summary
    if language == 'hi':
        summary = f'{len(kits)} निष्पादन-योग्य प्रोडक्शन किट'
        if samples:
            names = ', '.join(loc(entry, 'name', 'hi') for entry in samples)
            summary += f', जिनमें {len(samples)} पूर्ण संपादन-योग्य सैंपल प्रोजेक्ट सहित ({names})'
        return summary

    noun = 'kit' if len(kits) == 1 else 'kits'
    summary = f'{len(kits)} executable production {noun}'
    if samples:
        names = ', '.join(entry['name'] for entry in samples)
        summary += f', including {len(samples)} with a complete editable sample project ({names})'
    return summary


def render_summary(catalog, language):
    if language == LANGUAGE:
        return traditional(render_summary(catalog, 'zh'))
    count = len(catalog['styles'])
    labels = {'en': 'styles', 'zh': '种风格', 'ja': '種類のスタイル', 'hi': 'शैलियाँ'}
    label = labels.get(language, 'styles')
    return f'**{count} {label}** · {production_kit_summary(catalog, language)}'


def gallery_preview(entry, language, prefix='', width=320, readme_card=False):
    primary = style_page(entry)
    preview_page = next((page for page in entry.get('showcases', [])
                         if page['id'] == entry.get('preview_showcase')), None)
    target = primary if entry.get('landing', {}).get('readme_cover_to_landing') else preview_page or primary
    if readme_card and (not target or target.get('access') == 'local'):
        target = primary if primary and primary.get('access') != 'local' else None
    href = page_url(target, language) if target else prefix + entry['guide']
    motion = Path('docs/readme/motion') / f'{entry["id"]}.gif'
    motion_labels = {'en': 'animated film preview', 'zh': '样片动图', 'ja': 'サンプル映像プレビュー', 'hi': 'एनिमेटेड फ़िल्म प्रीव्यू'}
    frame_labels = {'en': 'film frame', 'zh': '影片截图', 'ja': '映像フレーム', 'hi': 'फ़िल्म फ़्रेम'}
    sketch_labels = {'en': 'style sketch', 'zh': '风格示意', 'ja': 'スタイル習作', 'hi': 'शैली अध्ययन'}
    missing_labels = {'en': 'Preview to come', 'zh': '预览待补充', 'ja': 'プレビュー準備中', 'hi': 'प्रीव्यू जल्द ही'}
    if readme_card and (ROOT / motion).is_file():
        preview = motion.as_posix()
        label = motion_labels.get(language, 'animated film preview')
    else:
        preview = loc(entry, 'preview', language) or entry.get('preview', entry.get('poster'))
        frame = entry.get('preview_kind') == 'frame'
        label = (frame_labels if frame else sketch_labels).get(language, 'film frame' if frame else 'style sketch')
    if not preview:
        return missing_labels.get(language, 'Preview to come')
    name = loc(entry, 'name', language)
    return (f'<a href="{escape(href, quote=True)}"><img src="{escape(prefix + preview, quote=True)}" '
            f'alt="{escape(name)} — {label}" width="{width}"></a>')


def render_readme_gallery(catalog, language):
    """Render the same category navigation and compact cards across all READMEs."""
    if language == LANGUAGE:
        return traditional(render_readme_gallery(catalog, 'zh')).replace('lang=zh', 'lang=zh-Hant')
    entries = {entry['id']: entry for entry in catalog['styles']}
    assigned = set()
    for _, _, _, _, style_ids in README_CATEGORIES:
        for style_id in style_ids:
            if style_id in assigned:
                raise ValueError(f'Duplicate README category assignment for {style_id}')
            assigned.add(style_id)
    if missing := entries.keys() - assigned:
        raise ValueError(f'Missing README category for: {", ".join(sorted(missing))}')
    if unknown := assigned - entries.keys():
        raise ValueError(f'Unknown styles in README categories: {", ".join(sorted(unknown))}')

    cat_idx = {'en': 0, 'zh': 1, 'ja': 2, 'hi': 3}.get(language, 0)
    groups = [(row[cat_idx], row[4]) for row in README_CATEGORIES]
    navigation = ' · '.join(f'[{name}](#{github_slug(name)})' for name, _ in groups)
    watch_labels = {'en': 'Watch sample', 'zh': '播放样片', 'ja': 'サンプルを見る', 'hi': 'सैंपल देखें'}
    watch = watch_labels.get(language, 'Watch sample')
    lines = [navigation, '']
    columns = 3
    for name, style_ids in groups:
        lines += [f'### {name}', '', '<table>']
        for start in range(0, len(style_ids), columns):
            lines.append('<tr>')
            for style_id in style_ids[start:start + columns]:
                entry = entries[style_id]
                title = loc(entry.get('landing', {}), 'readme_title', language) or loc(entry, 'name', language)
                primary = style_page(entry)
                href = page_url(primary, language) if primary and primary.get('access') != 'local' else entry['guide']
                visual = gallery_preview(entry, language, width=240, readme_card=True)
                lines += [
                    '<td width="33%" valign="top">',
                    f'{visual}<br>',
                    f'<a href="{escape(href, quote=True)}"><strong>{escape(title)}</strong></a>',
                ]
                sample = next((page for page in entry.get('showcases', []) if page['access'] == 'release'), None)
                if sample:
                    sample_url = escape(page_url(sample, language), quote=True)
                    lines.append(f'<br><sub><a href="{sample_url}">{watch}</a></sub>')
                lines.append('</td>')
            lines.append('</tr>')
        lines += ['</table>', '']
    return '\n'.join(lines).rstrip()


def render_gallery(catalog, language='en', prefix=''):
    """GitHub-safe HTML: images and links work without CSS or JavaScript."""
    zh = language == 'zh'
    lines = ['<table>']
    for number, entry in enumerate(catalog['styles'], 1):
        name = loc(entry, 'name', language)
        other_name = entry['name'] if language != 'en' else entry['name_zh']
        description = loc(entry, 'description', language)
        state = loc(catalog['statuses'][entry['status']], 'name', language)
        visual = gallery_preview(entry, language, prefix)
        actions = page_actions(entry, language) + [
            (entry['guide'], '风格说明' if zh else 'Style guide'),
            (entry['prompt'], '提示词' if zh else 'Prompt'),
            (entry['template'], '创作工程' if zh else 'Project files'),
        ]
        links = ' · '.join(f'<a href="{escape(path if path.startswith(("https://", "http://")) else prefix + path, quote=True)}">{escape(label)}</a>' for path, label in actions)
        local_pages = [p for p in entry.get('showcases', []) if p['access'] == 'local']
        public_pages = [p for p in entry.get('showcases', []) if p['access'] == 'release']
        if public_pages:
            page = public_pages[0]
            player = page_url(page, language)
            availability = '<a href="' + player + '">' + ('▶ 在线播放' if zh else '▶ Watch online') + '</a>'
            landing = entry.get('landing', {})
            stage_action = loc(landing, 'readme_action', language)
            if stage_action:
                stage_url = escape(page_url(landing, language), quote=True)
                availability = f'<a href="{stage_url}">{escape(stage_action)}</a> · {availability}'
        elif local_pages:
            availability = '<a href="' + escape(prefix + 'docs/pages.md#local-style-catalog', quote=True) + '">' + ('本地影片与审阅页' if zh else 'Local films & review pages') + '</a>'
        elif entry.get('preview_kind') == 'frame':
            availability = '<a href="' + escape(prefix + 'docs/readme/README.md#frame-sources', quote=True) + '">' + ('本地影片截图' if zh else 'Local film frame') + '</a>'
        else:
            availability = '尚无样片' if zh else 'No sample yet'
        lines += [
            '<tr>',
            f'<td width="38%" valign="middle">{visual}</td>',
            '<td width="62%" valign="top">',
            f'<sub>{number:02d} / <code>{escape(entry["id"])}</code></sub>',
            f'<h3>{escape(name)}</h3>',
            f'<sub>{escape(other_name)}</sub>',
            f'<p>{escape(description)}</p>',
            f'<p><b>{escape(state)}</b> · {availability}</p>',
        ]
        lines += [f'<sub>{links}</sub>', '</td>', '</tr>']
    lines += ['</table>']
    return '\n'.join(lines)


def replace_block(document, name, content):
    start, end = f'<!-- {name}:start -->', f'<!-- {name}:end -->'
    if document.count(start) != 1 or document.count(end) != 1:
        raise ValueError(f'Expected exactly one {name} block')
    before, remainder = document.split(start)
    _, after = remainder.split(end)
    return f'{before}{start}\n\n{content}\n\n{end}{after}'


def render(catalog):
    lines = [
        '# Film styles · 统一风格目录', '',
        'All visual styles live here. `styles.json` is the source of truth for paths,',
        'package completion and showcase availability. Shared workflows live in `methods/`.', '',
        '所有风格统一放在 `styles/<id>/`。完成状态描述仓库中的可复用内容；',
        '已有本地影片网页、公开样片与新影片验收分别记录。', '',
        render_summary(catalog, 'en'), '',
        '## Visual index / 风格一览', '',
        'Film frames and original style studies are labelled separately.',
        '影片截图与原创风格示意分别标注；缺少预览的风格保留占位说明。',
        'A displayed frame does not change package completion or full-film publication.', '',
        'Ask your Agent to open local showcases and check their retained project files.',
        '本地展示由 Agent 启动并检查制作素材；公开页面可以直接访问。', '',
        render_gallery(catalog, prefix='../'), '',
        '## Capabilities / 能力与网页', '',
        '| Style / 风格 | Package / 制作包 | Renderer / 渲染 | Public film / 公开影片 | Original source / 原工程 | Rebuild / 重建验证 |',
        '| --- | --- | --- | --- | --- | --- |',
    ]
    for entry in catalog['styles']:
        relative = entry.get('readme', entry['guide']).removeprefix('styles/')
        page_links = [f'[{label}]({url})' for url, label in page_actions(entry)]
        pages = ' · '.join(page_links) or '—'
        renderer = 'Included / 已有' if entry['capabilities']['scene_renderer'] else 'Author per project / 需按选题编写'
        caps = entry['capabilities']
        source = caps.get('original_source', 'unknown')
        replay = caps.get('sample_rebuild', 'not-yet-revalidated')
        public = pages if caps.get('published_film', caps.get('published_demo')) else 'Not published / 未发布'
        lines.append(f"| [{entry['name_zh']} / {entry['name']}]({relative}) | `{entry['status']}` | {renderer} | {public} | `{source}` | `{replay}` |")
    lines += ['', '## What is complete / 已完成什么', '']
    for entry in catalog['styles']:
        lines.append(f"- **{entry['id']}** — {entry['status_note_zh']} {entry['status_note']}")
    lines += ['',
        'Publication, executable rendering, source access and rebuild scope are independent.',
        '`full` means a complete rebuild; `clip` covers only the documented excerpt.',
        'Local source bundles require separate delivery and are not automatically public.',
        '`public-inputs-and-repository` means released inputs plus code in this repository.',
        '`public-source-bundle` identifies a downloadable editable production.',
        '`not-audited` means access has not been verified; `unavailable` means no source is available.',
        '`not-yet-revalidated` is not a successful rebuild. Read the per-style notes for scope.',
        'See [reproduction](../methods/reproduction.md) for acquisition and verification.', '',
        '`demo-ready` includes a released sample and editable renderer. `renderer-ready`',
        'provides executable style tools and audio/export checks; author the new story scenes.',
        '`starter-ready`',
        'provides blank authoring inputs, guides and helpers. `toolkit-ready` provides',
        'material tools and an input contract. The Agent handles project creation for every style;',
        'none describes the acceptance of a new production.', '',
        '## Start with a prompt / 用提示词开始', '',
        'Open the cloned library in your coding Agent and describe your film:', '',
        '> Use [style] to make a [duration] film about [subject] for [audience] in [language].',
        '> Handle project creation, environment setup, production and review yourself.',
        '> Deliver a 1080p MP4, editable project and actual review scope.', '',
        '在 Agent 中打开已克隆的风格库，直接发送：', '',
        '> 请用[风格]为[观众]制作关于[主题]的[时长]视频，使用[语言]配音和字幕。',
        '> 请你自动创建项目、准备环境、完成制作与检查，交付 1080p MP4 和可编辑工程。', '',
        'For an exact sample, give the Agent its title or link. It checks original source',
        'and asset availability before rebuilding; a showcase MP4 is not a source bundle.',
        '原样复刻请提供样片标题或链接，Agent 会先检查源工程与素材是否齐全。', '',
        'Existing projects are preserved. New productions belong outside this library.', '',
        '## Open existing pages / 打开已有网页', '',
        'Ask your Agent: “Open the local style catalog and check the available films.”',
        '告诉 Agent：“打开本地风格片库，并检查哪些影片可以观看。”', '',
        'The HTML entrypoints are in each style package. Local showcases read media,',
        'fonts and review data from the retained projects listed in `styles.json`.',
        'A fresh clone without those projects shows their missing-resource status.',
        'Published style pages also work online with pinned Release assets. Retained projects',
        'provide the original local media. Neither is copied into new-film starters.', '',
        '## Previous paths / 旧路径', '',
        'The five former `methods/<style>/` packages moved to `styles/<style>/`.',
        'Use `scripts/new_film.py --style <id>` for all of them. `--method <id>` remains',
        'a deprecated command-line alias. Existing external projects are independent',
        'copies and retain their original files. Shared methods now live in [methods/](../methods/README.md).', '',
        '<!-- Generated by scripts/update_style_index.py; edit styles.json for catalog entries. -->', '',
    ]
    return '\n'.join(lines)


READMES = [
    ('README.md', 'en'),
    ('README.zh-CN.md', 'zh'),
    ('README.zh-Hant.md', LANGUAGE),
    ('README.ja.md', 'ja'),
    ('README.hi.md', 'hi'),
]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    catalog = json.loads((ROOT / 'styles.json').read_text())
    outputs = {ROOT / 'styles/README.md': render(catalog)}
    for filename, language in READMES:
        target = ROOT / filename
        if not target.is_file():
            raise FileNotFoundError(f'Missing {filename}')
        expected = target.read_text(encoding='utf-8')
        expected = replace_block(expected, 'capability-summary', render_summary(catalog, language))
        outputs[target] = replace_block(expected, 'style-atlas', render_readme_gallery(catalog, language))
    stale = []
    for target, expected in outputs.items():
        if args.check:
            if not target.is_file() or target.read_text(encoding='utf-8') != expected:
                stale.append(str(target.relative_to(ROOT)))
        else:
            target.write_text(expected, encoding='utf-8')
            print(f'Updated {target.relative_to(ROOT)}')
    if stale:
        raise SystemExit(f'Style documentation is stale ({", ".join(stale)}). Run python3 scripts/update_style_index.py')
    if args.check:
        print('Style catalog and all README galleries match styles.json.')


if __name__ == '__main__':
    main()
