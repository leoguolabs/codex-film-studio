"""Static, source-backed discovery pages and metadata for the Pages artifact."""
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import quote, urlsplit
import xml.etree.ElementTree as ET

from update_style_index import production_kit_summary

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ORIGIN = 'https://leoguolabs.github.io'
REPO = 'https://github.com/leoguolabs/codex-film-studio'
AUTHOR = 'https://x.com/LeoGuoLabs'
SELECTION_PATH = 'guides/choose-a-film-style/'
EDITOR_PATH = 'guides/choose-video-editing-software/'
EDIT_PATH = 'guides/how-to-edit-a-video-with-codex/'


AUTHOR_PROFILES = [AUTHOR, 'https://github.com/leoguolabs']
SITE_IMAGE = 'catalog/social-card.jpg'
SITE_IMAGE_ALT = 'Codex Film Studio — animation and video styles'
KEYWORDS = ['OpenAI Codex', 'AI video', 'animated explainer video', 'whiteboard animation',
            'motion graphics', 'programmatic video', 'video as code', 'agent skills']


def site_base(origin, base_path):
    parsed = urlsplit(origin)
    if parsed.scheme not in {'https', 'http'} or not parsed.netloc or parsed.path not in {'', '/'} or parsed.query or parsed.fragment:
        raise ValueError('--site-origin must be an HTTP(S) origin without a path, query or fragment')
    if any(part in {'.', '..'} for part in base_path.split('/')) or any(c in base_path for c in '?#'):
        raise ValueError('Invalid base path')
    prefix = '/' + base_path.strip('/') + '/' if base_path.strip('/') else '/'
    return origin.rstrip('/') + prefix, prefix


def canonical(base, path):
    return base + (path[:-10] if path.endswith('index.html') else path)


def modified(*paths):
    # Content history, not deployment time. Shallow CI checkouts must fetch history.
    result = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', *paths], cwd=ROOT, text=True, capture_output=True)
    value = result.stdout.strip()
    return value if re.fullmatch(r'\d{4}-\d{2}-\d{2}', value) else None


def loc(entry, key, lang):
    return entry.get(key + '_zh', entry.get(key, '')) if lang == 'zh' else entry.get(key, '')


def route(style, lang):
    return ('zh/' if lang == 'zh' else '') + f"styles/{style['id']}/"


class Head(HTMLParser):
    def __init__(self, source):
        super().__init__(); self.title = ''; self.description = ''; self.in_title = False; self.titled = False
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        # Inline SVG <title> elements in the body label graphics, not the document.
        if tag == 'title' and not self.titled: self.in_title = True
        if tag == 'meta' and attrs.get('name') == 'description': self.description = attrs.get('content', '')

    def handle_endtag(self, tag):
        if tag == 'title' and self.in_title: self.in_title = False; self.titled = True

    def handle_data(self, data):
        if self.in_title: self.title += data


class ImplicitHead(HTMLParser):
    """Locate an implicit body without touching script/style text or base URLs."""
    def __init__(self, source):
        super().__init__(); self.source = source; self.boundary = len(source); self.raw = None
        self.lines = source.splitlines(keepends=True); self.feed(source)

    def handle_starttag(self, tag, attrs):
        if self.raw: return
        if tag in {'script', 'style', 'title', 'noscript', 'template'}: self.raw = tag
        elif tag not in {'html', 'head', 'base', 'link', 'meta'} and self.boundary == len(self.source):
            line, column = self.getpos()
            self.boundary = sum(len(x) for x in self.lines[:line - 1]) + column

    def handle_endtag(self, tag):
        if tag == self.raw: self.raw = None

    def handle_data(self, data):
        if not self.raw and data.strip() and self.boundary == len(self.source):
            line, column = self.getpos()
            self.boundary = sum(len(x) for x in self.lines[:line - 1]) + column


def explicit_document(source):
    """Some legacy players legally omit head/body tags; make a metadata slot."""
    if re.search(r'</head\s*>', source, re.I): return source
    boundary = ImplicitHead(source).boundary
    prefix, body = source[:boundary], source[boundary:]
    html = re.search(r'<html\b[^>]*>', prefix, re.I)
    html = html[0] if html else '<html lang="en">'
    prefix = re.sub(r'<!doctype[^>]*>|</?(?:html|head)\b[^>]*>', '', prefix, flags=re.I)
    body = re.sub(r'</html\s*>\s*$', '', body, flags=re.I)
    if not re.match(r'<body\b', body, re.I): body = '<body>' + body
    if not re.search(r'</body\s*>\s*$', body, re.I): body += '</body>'
    return '<!doctype html>' + html + '<head>' + prefix + '</head>' + body + '</html>'


def metadata(source, title, description, url, image, lang='en', alternates=None, graph=None, noindex=False,
             image_alt=SITE_IMAGE_ALT, og_type='website', extra_og=None):
    # Metadata is emitted exactly once in the initial HTML response.
    source = explicit_document(source)
    head, rest = re.split(r'(?=</head\s*>)', source, maxsplit=1, flags=re.I)
    source = re.sub(r'<title\b[^>]*>.*?</title>', '', head, flags=re.I | re.S) + rest
    source = re.sub(r'<meta\b[^>]*(?:name|property)=["\'](?:description|robots|author|og:[^"\']+|twitter:[^"\']+)["\'][^>]*>', '', source, flags=re.I)
    source = re.sub(r'<link\b[^>]*rel=["\'](?:canonical|alternate)["\'][^>]*>', '', source, flags=re.I)
    tags = [f'<title>{escape(title)}</title>', f'<meta name="description" content="{escape(description, quote=True)}">',
            f'<meta name="robots" content="{"noindex, follow" if noindex else "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">',
            f'<link rel="canonical" href="{escape(url, quote=True)}">', '<meta name="author" content="LeoGuoLabs">']
    og = {'og:type': og_type, 'og:site_name': 'Codex Film Studio', 'og:title': title,
          'og:description': description, 'og:url': url, 'og:image': image,
          'og:image:alt': image_alt, 'og:locale': 'zh_CN' if lang == 'zh' else 'en_US'}
    og.update(extra_og or {})
    for name, content in og.items():
        tags.append(f'<meta property="{name}" content="{escape(str(content), quote=True)}">')
    for name, content in {'twitter:card': 'summary_large_image', 'twitter:title': title,
                          'twitter:description': description, 'twitter:image': image,
                          'twitter:image:alt': image_alt}.items():
        tags.append(f'<meta name="{name}" content="{escape(content, quote=True)}">')
    if alternates:
        for language, href in alternates.items():
            tags.append(f'<link rel="alternate" hreflang="{language}" href="{escape(href, quote=True)}">')
    if graph:
        payload = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False).replace('<', '\\u003c')
        tags.append(f'<script type="application/ld+json">{payload}</script>')
    return re.sub(r'</head\s*>', lambda _: '\n' + '\n'.join(tags) + '\n</head>', source, count=1, flags=re.I)


def strings_file():
    return json.loads((ROOT/'catalog/strings.mjs').read_text().split('export default ',1)[1].strip().removesuffix(';'))


def schema(base, url, title, description, lang, date=None, items=None):
    graph = [
        {'@type': 'Person', '@id': base + '#author', 'name': 'LeoGuoLabs', 'url': AUTHOR, 'sameAs': AUTHOR_PROFILES},
        {'@type': 'WebSite', '@id': base + '#website', 'url': base, 'name': 'Codex Film Studio', 'inLanguage': ['en', 'zh-CN'],
         'publisher': {'@id': base + '#author'}, 'about': {'@id': base + '#software'}},
        {'@type': 'SoftwareSourceCode', '@id': base + '#software', 'name': 'Codex Film Studio',
         'description': strings_file()['en']['productDefinition'], 'url': base, 'codeRepository': REPO,
         'license': 'https://opensource.org/licenses/MIT', 'programmingLanguage': ['JavaScript', 'Python'],
         'runtimePlatform': ['Node.js', 'Python', 'FFmpeg'], 'keywords': KEYWORDS,
         'author': {'@id': base + '#author'}},
        {'@type': 'CollectionPage' if items else 'WebPage', '@id': url + '#page', 'url': url, 'name': title,
         'description': description, 'inLanguage': 'zh-CN' if lang == 'zh' else 'en',
         'isPartOf': {'@id': base + '#website'}, 'about': {'@id': base + '#software'}, 'author': {'@id': base + '#author'}}]
    if date: graph[-1]['dateModified'] = date
    if items:
        graph[-1]['mainEntity'] = {'@type': 'ItemList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': title, 'url': href} for i, (title, href) in enumerate(items)]}
    return graph


def credit(lang, date, source):
    label = '文档更新' if lang == 'zh' else 'Documentation updated'
    time = f' · {label} <time datetime="{date}">{date}</time>' if date else ''
    return f'<p class="search-credit"><a href="{AUTHOR}">LeoGuoLabs</a>{time} · <a href="{source}">{"源码与修订记录" if lang == "zh" else "Source & revision history"} ↗</a></p>'


def capability_facts(style, strings):
    caps = style['capabilities']
    source = {'public-inputs-and-repository': 'sourcePublic', 'public-source-bundle': 'sourceDownload', 'local-source-bundle': 'sourceLocal', 'not-audited': 'sourceUnaudited', 'unavailable': 'sourceUnavailable'}
    rebuild = {'clip': 'rebuildClip', 'full': 'rebuildFull', 'not-yet-revalidated': 'rebuildUnvalidated'}
    rows = [('renderer', 'rendererIncluded' if caps['scene_renderer'] else 'rendererAuthored'),
            ('originalSource', source.get(caps.get('original_source'), 'sourceUnknown')),
            ('sampleRebuild', rebuild.get(caps.get('sample_rebuild'), 'rebuildUnknown'))]
    return '<dl class="capability-facts">' + ''.join(f'<div><dt>{escape(strings[k])}</dt><dd>{escape(strings[v])}</dd></div>' for k, v in rows) + '</dl>'


def renderer_summary(catalog, lang):
    total = len(catalog['styles'])
    included = sum(s['capabilities']['scene_renderer'] for s in catalog['styles'])
    if lang == 'zh':
        return (f'{total} 种风格均提供场景渲染器' if included == total
                else f'{total} 种风格，{included} 种提供场景渲染器')
    return (f'All {total} styles include scene renderers' if included == total
            else f'{total} styles, {included} with scene renderers')


def capability_overview(catalog, lang):
    title = renderer_summary(catalog, lang)
    summary = escape(production_kit_summary(catalog, lang))
    if lang == 'zh':
        note = '制作包状态描述可复用工具。新题材仍需创作场景；公开样片、本地原工程与完整重建验证分别记录。'
        link = '比较原工程获取与重建范围'
    else:
        note = 'Readiness describes reusable tools. New subjects still need authored scenes. Public films, local source bundles and full rebuild verification are separate.'
        link = 'Compare source access and rebuild scope'
    return f'<section class="capability-overview" aria-labelledby="capability-title"><h3 id="capability-title">{title}</h3><p>{summary}</p><p>{note} <a href="{REPO}/blob/main/styles/README.md#capabilities--能力与网页">{link} →</a></p></section>'


def home_answers(lang, date, catalog, base):
    home = base + ('zh/' if lang == 'zh' else '')
    case = home + 'cases/whiteboard-rebuild/'
    if lang == 'zh':
        heading = '如何用 Codex Film Studio 制作视频？'
        intro = '从选风格、编写场景到检查交付，先确认所选制作包和样片的实际范围。'
        qa = [
            ('如何用 Codex 开始制作？', '在 Codex 中打开完整仓库，描述主题、观众、风格、语言和时长。Agent 按仓库流程创建外部项目，准备依赖并执行制作与审阅；交付范围包括 MP4、可编辑工程和实际检查说明。', home+'#create', '创作入口'),
            ('已经有素材了，该用什么剪辑工具？', '只需剪去首尾，可以用在线裁剪工具。需要逐帧选切点，用时间线剪辑软件。若要同时改镜头、解说和字幕，并输出多个版本，可以在 Codex 可编辑工程中一起调整。', home + EDITOR_PATH, '按任务选择剪辑软件'),
            ('样片能原样复现吗？', '理论上可以。实际还原程度取决于模型能力、思考强度、参考信息的完整程度，以及可用素材和制作环境。通过对照样片、反复渲染和调整，可以逐步提高还原度。', case, '白板样片案例'),
            ('需要什么依赖和输入？', '完整仓库包含根脚本、风格和共享方法，单独复制 Skill 目录不够。依赖按风格检查；白板示例用 Node、Python 与 FFmpeg。新主题需脚本、可用素材、录音或可访问的语音服务。', case+'#inputs', '依赖与公开输入'),
            ('配音和 TTS 怎么处理？', '可以导入现有录音，也可以让 Agent 使用仓库提供的 Edge TTS 工具生成配音，无需个人 API Key，但需要联网；已配置的 Chatterbox 服务也是一种选择。指定语言、音色和语速后，按实际音频时长安排画面与字幕，并检查发音、停顿和音画同步。复刻样片时，优先复用原配音。', REPO+'/blob/main/methods/narration.md', '配音与 TTS 指南'),
            ('能在其他 Agent 中直接安装吗？', '原则上可以。只要 Agent 能读写项目文件、执行命令，并准备所需依赖，就可以使用这套工作室。克隆完整仓库，让 Agent 读取 AGENTS.md 和所选风格的制作指南；若它支持 Skill，也可按其加载方式使用仓库内的 codex-film。具体能完成哪些制作与检查，取决于该 Agent 的工具、权限和运行环境。', REPO+'#make-your-film', '开始使用')]
    else:
        heading = 'How do you make a video with Codex Film Studio?'
        intro = 'Choose a style, author the scenes and review the delivery against the actual scope of the package and sample.'
        qa = [
            ('How do I start with Codex?', 'Open the complete repository in Codex and describe the subject, audience, style, language and duration. The Agent follows the project workflow to create an external project, prepare dependencies, produce and review it. Delivery includes an MP4, editable project and actual review coverage.', home+'#create', 'Start a film'),
            ('Which video editor should I use for existing footage?', 'For a quick trim, use an online trimmer. Use a timeline editor to choose exact cuts between takes. For a narrated film with several editions, a Codex project can keep the shots, script and captions together.', home + EDITOR_PATH, 'Choose video editing software'),
            ('Can I reproduce a sample exactly?', 'In principle, yes. How closely the result matches depends on the model’s capabilities and reasoning effort, the completeness of the reference, and the available assets and production environment. Comparing renders with the sample and iterating on them can improve fidelity.', case, 'Whiteboard sample walkthrough'),
            ('What dependencies and inputs do I need?', 'Use the full checkout, including root scripts, styles and shared methods; copying the Skill directory alone is insufficient. Dependencies vary by style. Whiteboard uses Node, Python and FFmpeg. New subjects need a script, usable assets, recordings or access to a voice service.', case+'#inputs', 'Dependencies and public inputs'),
            ('How do narration and TTS work?', 'You can import an existing recording or have the Agent generate narration with the included Edge TTS tools, which require internet access but no personal API key. A configured Chatterbox service is another option. Specify the language, voice and speaking rate, then align pictures and captions to the actual audio duration and review pronunciation, pauses and synchronization. For sample replays, reuse the original narration when available.', REPO+'/blob/main/methods/narration.md', 'Narration & TTS guide'),
            ('Can I install it in another Agent?', 'In principle, yes. A coding Agent that can read and write project files, run commands and prepare the required dependencies can use the studio. Clone the complete repository and have the Agent read AGENTS.md and the chosen style’s production guide. If it supports Skills, load the repo-local codex-film Skill using that Agent’s conventions. The production and review steps it can perform depend on its tools, permissions and runtime environment.', REPO+'#make-your-film', 'Getting started')]
    articles = ''.join(f'<article><h3>{escape(q)}</h3><p>{escape(a)} <a href="{escape(url, quote=True)}">{escape(label)} →</a></p></article>' for q, a, url, label in qa)
    return f'<section class="search-answers section-wrap" aria-labelledby="answers-title"><p class="eyebrow">CODEX FILM STUDIO / FIELD GUIDE</p><h2 id="answers-title">{heading}</h2><p class="search-intro">{intro}</p><div class="answer-grid">{articles}</div>{credit(lang,date,REPO+"/commits/main/scripts/build_search.py")}</section>'


def static_cards(catalog, base, lang, strings):
    cards = []
    for style in catalog['styles']:
        name, description = loc(style, 'name', lang), loc(style, 'description', lang)
        href = base + route(style, lang)
        preview = loc(style, 'preview', lang) or style.get('poster', '')
        kind = strings['frame' if style.get('preview_kind') == 'frame' else 'sketch']
        badge = f'<span class="preview-kind">{escape(kind)}</span>' if style.get('preview_kind') != 'frame' else ''
        image = f'<img src="{base + preview}" alt="{escape(name)} — {escape(kind)}" loading="lazy">' if preview else ''
        status = loc(catalog['statuses'][style['status']], 'name', lang)
        cards.append(f'''<article class="style-card">
<a class="card-open" href="{href}"><div class="card-art">{image}{badge}</div><div class="card-heading"><h3>{escape(name)}</h3></div><p class="card-description">{escape(description)}</p></a>
<div class="card-meta"><span>{escape(status)}</span></div>
<details class="card-capabilities"><summary>{escape(strings['cardCapabilities'])}</summary>{capability_facts(style, strings)}</details>
<div class="card-actions"><a class="card-page" href="{href}">{escape(strings['styleGuidePage'])} <span aria-hidden="true">→</span></a></div></article>''')
    return ''.join(cards)


def desk_clips(reel, catalog, lang, prefix, revision):
    entries = {style['id']: style for style in catalog['styles']}
    buttons = []
    for index, cut in enumerate(reel['cuts']):
        style = entries.get(cut['id']) or cut['stylePreview']
        name = escape(loc(style, 'name', lang))
        poster = cut.get('poster') or loc(style, 'preview', lang) or style.get('poster') or cut['stylePreview']['preview']
        if not poster.startswith('https://'):
            poster = prefix + poster
            if revision:
                poster += '?v=' + quote(revision, safe='')
        buttons.append(
            f'<button type="button" class="desk-clip" data-shot="{escape(cut["id"])}" '
            f'aria-pressed="{str(index == 0).lower()}" title="{name}" disabled>'
            f'<img src="{escape(poster)}" width="128" height="72" alt="" loading="{"eager" if index < 5 else "lazy"}">'
            f'<span><span class="desk-clip-no" aria-hidden="true">{index + 1:02d}</span>'
            f'<span class="desk-clip-name">{name}</span></span></button>')
    # A newly registered screening stays reachable while the next reel is being edited.
    edited = {cut['id'] for cut in reel['cuts']}
    for style in catalog['styles']:
        if style['id'] in edited:
            continue
        name = escape(loc(style, 'name', lang))
        poster = loc(style, 'preview', lang) or style.get('poster')
        art = f'<img src="{escape(prefix + poster)}" width="128" height="72" alt="" loading="lazy">' if poster else ''
        buttons.append(f'<a class="desk-clip" data-desk-extra="{escape(style["id"])}" '
                       f'href="{escape(prefix + route(style, lang))}">{art}<span>'
                       f'<span aria-hidden="true">↗</span><span class="desk-clip-name">{name}</span></span></a>')
    return ''.join(buttons)


def translate_home(source, strings):
    pattern = r'<([a-z][a-z0-9]*)([^>]*\bdata-i18n="([^"]+)"[^>]*)>.*?</\1>'
    return re.sub(pattern, lambda m: f'<{m[1]}{m[2]}>{strings[m[3]]}</{m[1]}>', source, flags=re.S)


def agent_entry(style, lang):
    if lang == 'zh':
        intro = '在 Agent 中打开已克隆的仓库，复制提示词并替换方括号内容。'
        prompt = f'请用 {style} 风格，为[观众]制作关于[主题]的[时长]视频，使用[语言]配音和字幕。请你自动创建项目、准备环境、完成制作与检查，交付 MP4 和可编辑工程。'
    else:
        intro = 'Open the cloned repository in your coding Agent. Copy the prompt and replace the brackets.'
        prompt = f'Use the {style} style to make a [duration] film about [subject] for [audience], with narration and captions in [language]. Handle project setup, production and review, then deliver an MP4 and editable project.'
    return f'<film-agent-start style-id="{escape(style, quote=True)}"><p>{intro}</p><blockquote>{escape(prompt)}</blockquote></film-agent-start>'


def style_image(style, lang, output):
    """A registered preview that is actually in the artifact, else the site card."""
    preview = loc(style, 'preview', lang) or style.get('preview') or style.get('poster') or ''
    return preview if preview and output and (output/preview).is_file() else None


def selection_sections(catalog):
    groups = json.loads((ROOT / 'catalog/style-selection.json').read_text())
    remaining = {style['id']: style for style in catalog['styles']}
    for group in groups:
        group['styles'] = [remaining.pop(style_id) for style_id in group['styles'] if style_id in remaining]
    if remaining:
        groups.append({'id': 'more-styles', 'heading': 'More film styles', 'heading_zh': '更多影片风格',
                       'advice': '', 'advice_zh': '', 'styles': list(remaining.values())})
    return [group for group in groups if group['styles']]


def render_guide(style, content, group, base, prefix, lang, date, revision, strings, output=None):
    zh = lang == 'zh'; name = loc(style, 'name', lang); url = base + route(style, lang)
    title = name + ('：风格与制作指南' if zh else ' — Style & Production Guide') + ' | Codex Film Studio'
    desc = loc(style, 'description', lang); home = base + ('zh/' if zh else '')
    version = '?v=' + revision if revision else ''
    alternatives = {'en': base + route(style,'en'), 'zh-CN': base + route(style,'zh'), 'x-default': base + route(style,'en')}
    source_url = REPO + '/blob/main/' + style['guide']
    preview = style_image(style, lang, output) or ''
    links = {}
    if (landing := style.get('landing')) and landing.get('access') != 'local':
        landing_label = loc(landing, 'title', lang) or ('风格展示' if zh else 'Style showcase')
        links[landing['page']] = (landing_label, '')
    for sample in style.get('showcases', []):
        if sample['access'] == 'release':
            links[sample['page']] = (loc(sample, 'title', lang), sample.get('anchor', ''))
    resources = []
    for path, (label, anchor) in links.items():
        href = canonical(base, path) + ('?lang=zh' if zh else '')
        # A titled cover and a screening can occupy different parts of one page.
        if anchor and landing and path == landing['page'] and landing.get('title') and landing.get('access') != 'local':
            resources.append((href, loc(landing, 'title', lang)))
        if anchor:
            href += '#' + quote(anchor, safe='')
        resources.append((href, label))
    evidence = {sample['media_manifest']: loc(sample, 'title', lang)
                for sample in style.get('showcases', []) if sample['access'] == 'release' and sample.get('media_manifest')}
    for path, label in evidence.items():
        resources.append((base + path, f'{label} · ' + ('发布清单（JSON）' if zh else 'release manifest (JSON)')))
    if style['id'] == 'whiteboard':
        resources.append((home + 'cases/whiteboard-rebuild/',
                          '公开输入制作案例' if zh else 'Public-input production walkthrough'))
    if style['id'] == 'caption-news':
        resources.append((home + EDIT_PATH + '#subtitles',
                          '对照这部样片学习字幕对时' if zh else 'Learn subtitle timing from this film'))
    showcases = ''.join(f'<li><a href="{escape(href, quote=True)}">{escape(label)} ↗</a></li>'
                        for href, label in resources)
    if not showcases: showcases = '<li>' + ('暂无公开影片，请从风格指南和工具开始。' if zh else 'No public film is registered; start with the guide and tools.') + '</li>'
    method_links = [(style['guide'],'视觉规则' if zh else 'Visual rules'), (style['prompt'],'创作提示' if zh else 'Authoring prompt'), ('methods/WORKFLOW.md','制作流程' if zh else 'Production workflow'), ('methods/REVIEW.md','审阅方法' if zh else 'Review method')]
    uses = ''.join(f'<li>{escape(item)}</li>' for item in content.get('best_for', []))
    uses = f'<ul>{uses}</ul>' if uses else ''
    questions = ''.join(f'<h3>{escape(item["q"])}</h3><p>{escape(item["a"])}</p>'
                        for item in content.get('faq', []))
    if questions:
        label = '制作问答' if zh else 'Production questions'
        questions = f'<section><h2>{label}</h2>{questions}</section>'
    compare_url = home + SELECTION_PATH + '#' + group['id']
    compare_label = loc(group, 'heading', lang)
    related = ''.join(f'<a href="{base + route(other,lang)}">{escape(loc(other,"name",lang))} →</a>' for other in group['styles'] if other['id'] != style['id'])
    figure = f'''<figure><img src="{base+preview}" alt="{escape(name)}" fetchpriority="high"><figcaption>{('样片剧照' if zh else 'Film frame') if style.get('preview_kind') == 'frame' else ('风格示意' if zh else 'Style study')}</figcaption></figure>''' if preview else ''
    page = f'''<!doctype html><html lang="{'zh-CN' if zh else 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#101816"><link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}" type="image/svg+xml"><link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}"><link rel="stylesheet" href="{prefix}catalog/brand.css{version}"><script type="module" src="{prefix}catalog/agent-start.mjs{version}"></script></head><body class="guide-page">
<a class="skip-link" href="#guide">{'跳转到正文' if zh else 'Skip to content'}</a>
<header class="guide-header section-wrap studio-page-header"><a class="footer-brand studio-brand-lockup" href="{home}"><img class="studio-brand-logo" src="{prefix}catalog/brand/studio-logo.svg{version}" width="48" height="48" alt="" aria-hidden="true"><span>CODEX<br>FILM STUDIO<span class="live-dot"></span></span></a><div class="studio-header-actions"><nav aria-label="Language"><a href="{alternatives['en']}" lang="en" hreflang="en" {'aria-current="page"' if not zh else ''}>EN</a><a href="{alternatives['zh-CN']}" lang="zh-CN" hreflang="zh-CN" {'aria-current="page"' if zh else ''}>中文</a></nav><a class="studio-x-link" href="https://x.com/LeoGuoLabs" target="_blank" rel="noopener noreferrer" aria-label="@LeoGuoLabs on X"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.3-8.5L1.8 2h6.4l4.5 6.8L18.9 2Zm-1.1 18h1.7L7.2 3.9H5.4L17.8 20Z"/></svg><span>@LeoGuoLabs</span></a><a class="studio-github-link" href="https://github.com/leoguolabs/codex-film-studio" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a></div></header>
<main id="guide" class="section-wrap"><nav class="breadcrumbs" aria-label="{'面包屑导航' if zh else 'Breadcrumb'}"><a href="{home}">{'风格片库' if zh else 'Style library'}</a><span aria-hidden="true"> / </span><span>{escape(name)}</span></nav>
<section class="guide-hero"><div><p class="eyebrow">STYLE / {escape(style['id'].upper())}</p><h1>{escape(name)}</h1><p class="guide-description">{escape(desc)}</p>{credit(lang,date,REPO+'/commits/main/'+style['guide'])}</div>{figure}</section>
<div class="guide-body"><article><section><h2>{'什么时候适合使用？' if zh else 'When should you use this style?'}</h2><p>{escape(content['use'])}</p>{uses}</section><section><h2>{'如何组织画面与运动？' if zh else 'How do you build the picture and motion?'}</h2><p>{escape(content['method'])}</p><p><a href="{source_url}">{'阅读完整视觉规则' if zh else 'Read the full visual rules'} ↗</a></p></section><section><h2>{'交付前需要检查什么？' if zh else 'What should you check before delivery?'}</h2><p>{escape(content['check'])}</p></section><section><h2>{'如何开始创作？' if zh else 'How do you start a production?'}</h2>{agent_entry(style['id'], lang)}</section>{questions}</article>
<aside><section><h2>{'可复用内容' if zh else 'What is included?'}</h2><p>{escape(loc(style,'status_note',lang))}</p>{capability_facts(style, strings)}</section><section><h2>{'观看与探索' if zh else 'Watch & explore'}</h2><ul>{showcases}</ul></section><section><h2>{'方法与依据' if zh else 'Methods & sources'}</h2><ul>{''.join(f'<li><a href="{REPO}/blob/main/{p}">{label} ↗</a></li>' for p,label in method_links)}</ul></section></aside></div>
<section class="related-styles"><h2>{'相近风格怎么选' if zh else 'Compare related styles'}</h2><p><a href="{compare_url}">{escape(compare_label)} →</a></p><div>{related}</div></section></main><footer class="footer section-wrap"><a href="{home}">← {'返回风格片库' if zh else 'Back to the style library'}</a><a href="{REPO}">{'源码与文档' if zh else 'Source & documentation'} ↗</a><a href="{base}sitemap.xml">{'站点地图' if zh else 'Sitemap'}</a></footer></body></html>'''
    summary = content['use']
    graph = schema(base,url,title,summary,lang,date)
    graph.append({'@type':'BreadcrumbList','itemListElement':[
        {'@type':'ListItem','position':1,'name':'风格片库' if zh else 'Style library','item':home},
        {'@type':'ListItem','position':2,'name':name,'item':url}]})
    image = base + preview if preview and preview.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')) else base + 'catalog/social-card.jpg'
    image_alt = name if image == base + preview else SITE_IMAGE_ALT
    return metadata(page,title,summary,url,image,lang,alternatives,graph,image_alt=image_alt)


def render_case(case, base, prefix, lang, date, revision):
    zh = lang == 'zh'; content = case[lang]
    relative = 'cases/' + case['id'] + '/'
    home = base + ('zh/' if zh else '')
    url = home + relative
    alternatives = {'en': base + relative, 'zh-CN': base + 'zh/' + relative, 'x-default': base + relative}
    title = content['title'] + ' | Codex Film Studio'
    version = '?v=' + revision if revision else ''
    sections = []
    for section in content['sections']:
        body = ''.join('<p>' + escape(p) + '</p>' for p in section['paragraphs'])
        if section.get('code'): body += '<pre><code>' + escape(section['code']) + '</code></pre>'
        sections.append(f'<section id="{section["id"]}"><h2>{escape(section["heading"])}</h2>{body}</section>')
    manifest = json.loads((ROOT / case['media']['manifest']).read_text())['editions'][case['media']['edition']]
    resources = [(base + 'styles/whiteboard/studio/index.html?edition=short&lang=' + lang, '观看三分钟样片' if zh else 'Watch the three-minute sample'),
                 (manifest['video']['url'], '下载公开 MP4' if zh else 'Download the public MP4'),
                 (manifest['inputs']['url'], '下载原始输入（含 ASR 记录）' if zh else 'Download original inputs (including ASR record)'),
                 (home + 'styles/whiteboard/', '白板风格指南' if zh else 'Whiteboard style guide')]
    links = ''.join(f'<li><a href="{escape(href, quote=True)}">{escape(label)} ↗</a></li>' for href,label in resources)
    sources = ''.join(f'<li><a href="{escape(s["url"], quote=True)}">{escape(s[lang])} ↗</a></li>' for s in case['sources'])
    page = f'''<!doctype html><html lang="{'zh-CN' if zh else 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#101816"><link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}"><link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}"><link rel="stylesheet" href="{prefix}catalog/brand.css{version}"></head><body class="guide-page">
<a class="skip-link" href="#case">{'跳转到正文' if zh else 'Skip to content'}</a><header class="guide-header section-wrap"><a class="footer-brand studio-brand-lockup" href="{home}"><img class="studio-brand-logo" src="{prefix}catalog/brand/studio-logo.svg{version}" width="48" height="48" alt=""><span>CODEX FILM STUDIO</span></a><div class="studio-header-actions"><nav aria-label="Language"><a href="{alternatives['en']}" lang="en" hreflang="en" {'aria-current="page"' if not zh else ''}>EN</a><a href="{alternatives['zh-CN']}" lang="zh-CN" hreflang="zh-CN" {'aria-current="page"' if zh else ''}>中文</a></nav><a class="studio-x-link" href="{AUTHOR}">@LeoGuoLabs</a></div></header>
<main id="case" class="section-wrap"><nav class="breadcrumbs"><a href="{home}">{'风格片库' if zh else 'Style library'}</a> / {'制作案例' if zh else 'Production walkthrough'}</nav><section class="guide-hero"><div><p class="eyebrow">WHITEBOARD / PUBLIC SAMPLE</p><h1>{escape(content['title'])}</h1><p class="guide-description">{escape(content['description'])}</p>{credit(lang,date,REPO+'/commits/main/catalog/case-studies.json')}</div><figure><img src="{prefix}docs/readme/frames/whiteboard.jpg" alt="{'白板样片剧照' if zh else 'Whiteboard sample frame'}"><figcaption>{'已发布样片剧照' if zh else 'Published sample frame'}</figcaption></figure></section><article class="case-body"><section><h2>{'观看与获取' if zh else 'Watch and obtain the inputs'}</h2><ul>{links}</ul></section>{''.join(sections)}<section><h2>{'源码与证据' if zh else 'Source and evidence'}</h2><ul>{sources}</ul></section></article></main><footer class="footer section-wrap"><a href="{home}">← {'返回风格片库' if zh else 'Back to the style library'}</a><a href="{REPO}">GitHub ↗</a></footer></body></html>'''
    graph = schema(base,url,title,content['description'],lang,date)
    graph.append({'@type':'BreadcrumbList','itemListElement':[
        {'@type':'ListItem','position':1,'name':'风格片库' if zh else 'Style library','item':home},
        {'@type':'ListItem','position':2,'name':content['title'],'item':url}]})
    return metadata(page,title,content['description'],url,base+'catalog/social-card.jpg',lang,alternatives,graph)


def render_make_film(base, prefix, lang, date, revision):
    zh = lang == 'zh'
    home = base + ('zh/' if zh else '')
    rel = 'guides/make-a-film-with-codex/'
    heading = '如何用 Codex 制作动画视频与影片' if zh else 'How to Make a Film or Animated Video with Codex'
    desc = ('从制作简报、选择风格和配音，到渲染与检查交付，学习如何用 Codex Film Studio 制作白板解说和动画影片。' if zh else 'Learn how to make a film or animated video with Codex: choose a style, write a brief, add narration, render and review an editable project.')
    if zh:
        intro = 'Codex Film Studio 是开源的视频风格与制作流程库。你用自然语言描述影片，Codex 在本地工作区建立独立项目，结合所选风格创作场景、旁白和字幕，再渲染并检查成片。不同风格的样片与原始素材开放范围不同。'
        sections = [
            ('准备工作', f'安装并打开 Codex，克隆<a href="{REPO}">完整仓库</a>，在本地 Codex 聊天中打开该仓库。也可以按<a href="{REPO}/blob/main/docs/plugin.md">插件安装说明</a>使用已发布版本。所需工具随风格而异；白板制作通常需要 Node.js、Python 和 FFmpeg。让 Agent 检查依赖，不要只复制 Skill 文件夹。'),
            ('写一份可执行的制作简报', '写清主题、目标观众、风格、语言、时长、画幅和交付物。示例：制作一部 90 秒英文白板解说片，向初学者解释滑轮如何省力。使用原创示意图，加入英文字幕，交付 MP4 与可编辑工程，并说明实际视听检查范围。'),
            ('选择适合的风格', f'需要把概念一步步画出来时，从<a href="{home}styles/whiteboard/">白板解说</a>开始；如果内容依靠标题、新闻节奏或图表，也可以阅读<a href="{home}{SELECTION_PATH}">按题材选择影片风格</a>，比较不同画法。新主题需要重新创作叙事与画面，不能只替换样片字幕。'),
            ('加入旁白、素材与字幕', f'提供自己的录音，或使用可访问的语音服务。仓库包含需要联网的 Edge TTS 工具；已配置的 Chatterbox 服务也是选项。检查授权素材与语言版本，按实际音频时长对齐画面和字幕，参考<a href="{REPO}/blob/main/methods/narration.md">旁白流程</a>。真人形象需要提供相应肖像。'),
            ('渲染、检查并交付', '让 Agent 在仓库外创建独立制作项目，组织脚本、镜头、声音和字幕，先预览再渲染。检查静帧、运动、发音与音画同步；交付 MP4 和可编辑工程，并说明哪些内容实际经过视觉和听觉审阅。渲染成功不等于完成审阅。'),
            ('从真实白板案例继续', f'查看<a href="{home}cases/whiteboard-rebuild/">白板样片制作案例</a>，了解公开输入、可获得的影片和重建范围。精确复刻还取决于原始工程、素材和环境是否可用。')]
    else:
        intro = 'Codex Film Studio is an open-source library of video styles and production workflows. Describe the film in natural language; Codex builds a separate local project, authors scenes in the chosen style, aligns narration and captions, and renders a reviewable film. Published sample and source availability vary by style.'
        sections = [
            ('Set up Codex and the film kit', f'Install and open Codex, clone the <a href="{REPO}">complete repository</a>, and open it in a local Codex chat. Alternatively follow the <a href="{REPO}/blob/main/docs/plugin.md">published plugin installation guide</a>. Dependencies vary by style; the whiteboard workflow typically uses Node.js, Python and FFmpeg. Ask the agent to check the environment; copying the Skill folder alone is not enough.'),
            ('Write a brief the agent can act on', 'Specify the subject, audience, visual style, language, duration, aspect ratio and deliverables. Example: Make a 90-second English whiteboard explainer showing beginners how a pulley reduces effort. Draw original diagrams, add English captions, deliver an MP4 and editable project, and state the actual visual and listening review performed.'),
            ('Choose a style for the story', f'For an animated whiteboard explainer that draws a concept step by step, start with the <a href="{home}styles/whiteboard/">whiteboard style guide</a>. For stories driven by headlines, news pacing or charts, see <a href="{home}{SELECTION_PATH}">how to choose a film style for your subject</a>. A new subject needs new narration and drawings; swapping a sample’s captions alone does not adapt the film.'),
            ('Add voiceover, assets and captions', f'Supply an existing recording or use an available voice service. The repository includes Edge TTS tools that need an internet connection; a configured Chatterbox service is another option. Check asset permissions and language editions, then align pictures and captions to the actual audio duration. See the <a href="{REPO}/blob/main/methods/narration.md">narration workflow</a>. A specific real person requires a supplied portrait.'),
            ('Render, review and deliver', 'Have the agent create an independent production project outside the library, coordinate the script, shots, sound and captions, and preview before rendering. Inspect stills and motion, listen for pronunciation and sync, and deliver the MP4 with the editable project and the scope of the actual review. A successful render alone is not a visual or listening review.'),
            ('Explore a real whiteboard example', f'The <a href="{home}cases/whiteboard-rebuild/">whiteboard production walkthrough</a> identifies the public inputs, available film and rebuild scope. Exact replay still depends on the original editable source, assets and environment being available.')]
    body = ''.join(f'<section><h2>{escape(h)}</h2><p>{content}</p></section>' for h, content in sections)
    edit_label = '用已有素材剪片、加字幕和配乐' if zh else 'Edit existing footage, add subtitles and mix music'
    body += f'<p><a href="{home}{EDIT_PATH}">{edit_label} →</a></p>'
    return field_guide(base, prefix, lang, date, revision, rel, heading, desc, intro, body,
                       'whiteboard', '白板样片剧照' if zh else 'Whiteboard sample frame', 'scripts/build_search.py')


def render_selection(groups, content, base, prefix, lang, date, revision):
    zh = lang == 'zh'
    heading = '如何为你的 Codex 影片选择动画风格' if zh else 'How to Choose an Animation Style for Your Codex Film'
    intro = ('先写下观众看完要弄懂什么。解释麦克风的结构、证明两个图形等面积、把民间故事演成皮影戏，'
             '需要三种不同的画法。选一个接近的题材，比较画面怎样把它讲清楚。' if zh else
             'Start with what the viewer needs to see. Revealing the inside of a microphone, proving that two shapes '
             'have equal area and staging a folktale call for different kinds of motion. Pick the question closest to yours.')
    desc = ('按题材比较 Codex 影片风格，查找手绘讲解、工程剖面、科普、实拍、纸艺和版画的制作方法。' if zh else
            'Compare animation styles for a Codex film by subject, from hand-drawn math and engineering cutaways to paper theatre, stop-motion and animated prints.')
    jump_links = []
    sections = []
    items = []
    for group in groups:
        anchor = group['id']
        question = escape(loc(group, 'heading', lang))
        jump_links.append(f'<li><a href="#{anchor}">{question}</a></li>')
        advice = loc(group, 'advice', lang)
        paragraph = f'<p>{escape(advice)}</p>' if advice else ''
        choices = []
        for style in group['styles']:
            name = loc(style, 'name', lang)
            url = base + route(style, lang)
            items.append((name, url))
            reason = content[style['id']][lang]['use']
            choices.append(f'<li><a href="{url}">{escape(name)}</a> — {escape(reason)}</li>')
        sections.append(f'<section id="{anchor}"><h2>{question}</h2>{paragraph}<ul>{"".join(choices)}</ul></section>')
    home = base + ('zh/' if zh else '')
    next_label = '选好风格后，开始用 Codex 制作影片' if zh else 'Make a film with Codex using your chosen style'
    body = (f'<nav aria-label="{"按题材跳转" if zh else "Jump to a subject"}"><ul>{"".join(jump_links)}</ul></nav>'
            + ''.join(sections) + f'<p><a href="{home}guides/make-a-film-with-codex/">{next_label} →</a></p>')
    return field_guide(base, prefix, lang, date, revision, SELECTION_PATH, heading, desc, intro, body,
                       'line-cutaway', '线稿剖面样片剧照' if zh else 'Frame from the Line Cutaway film',
                       'catalog/style-selection.json', items)


def render_editing_guide(guide, base, prefix, lang, date, revision):
    copy = guide[lang]
    home = base + ('zh/' if lang == 'zh' else '')
    sections = []
    for section in copy['sections']:
        paragraphs = ''.join(f'<p>{escape(p)}</p>' for p in section['paragraphs'])
        links = []
        for link in section['links']:
            href = link['href'].format(home=home, base=base, repo=REPO)
            links.append(f'<li><a href="{escape(href, quote=True)}">{escape(link["label"])}</a></li>')
        sections.append(f'<section id="{escape(section["id"], quote=True)}"><h2>{escape(section["heading"])}</h2>'
                        f'{paragraphs}<ul>{"".join(links)}</ul></section>')
    return field_guide(base, prefix, lang, date, revision, guide['path'], copy['heading'], copy['description'],
                       copy['intro'], ''.join(sections), guide['frame'], copy['caption'], 'catalog/editing-guides.json')


def field_guide(base, prefix, lang, date, revision, rel, heading, desc, intro, body,
                frame, caption, source, items=None):
    zh = lang == 'zh'
    home = base + ('zh/' if zh else '')
    url = home + rel
    title = heading + ' | Codex Film Studio'
    alts = {'en': base + rel, 'zh-CN': base + 'zh/' + rel, 'x-default': base + rel}
    version = '?v=' + revision if revision else ''
    image = f'{base}docs/readme/frames/{frame}.jpg'
    library = '风格片库' if zh else 'Style library'
    page = f"""<!doctype html><html lang="{'zh-CN' if zh else 'en'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}">
<link rel="stylesheet" href="{prefix}catalog/brand.css{version}"></head><body class="guide-page">
<a class="skip-link" href="#guide">{'跳转到正文' if zh else 'Skip to content'}</a>
<header class="guide-header section-wrap"><a class="footer-brand" href="{home}">CODEX FILM STUDIO</a>
<nav aria-label="Language"><a href="{alts['en']}" hreflang="en" lang="en">EN</a> · <a href="{alts['zh-CN']}" hreflang="zh-CN" lang="zh-CN">中文</a></nav></header>
<main id="guide" class="section-wrap"><nav class="breadcrumbs"><a href="{home}">{library}</a> / {escape(heading)}</nav>
<section class="guide-hero"><div><h1>{escape(heading)}</h1><p class="guide-description">{escape(intro)}</p>
{credit(lang,date,REPO+'/commits/main/'+source)}</div><figure><img src="{image}" alt="{escape(caption)}"><figcaption>{escape(caption)}</figcaption></figure></section>
<article class="case-body">{body}</article></main><footer class="footer section-wrap"><a href="{home}">{library}</a><a href="{REPO}">GitHub ↗</a></footer></body></html>"""
    graph = schema(base,url,title,desc,lang,date,items)
    graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': library, 'item': home},
        {'@type': 'ListItem', 'position': 2, 'name': heading, 'item': url}]})
    return metadata(page,title,desc,url,image,lang,alts,graph,image_alt=caption or SITE_IMAGE_ALT)


def git_time(path):
    """When the pinned media manifest last changed; Release media carry no other publish date."""
    result = subprocess.run(['git', 'log', '-1', '--format=%cI', '--', path], cwd=ROOT, text=True, capture_output=True)
    value = result.stdout.strip()
    return value if re.fullmatch(r'\d{4}-\d{2}-\d{2}T[\d:]+(?:Z|[+-]\d{2}:\d{2})', value) else None


def number(value):
    try:
        result = float(value)
    except (TypeError, ValueError):
        return None
    return result if result > 0 else None


def text_of(value, lang='en'):
    if isinstance(value, str): return value.strip()
    if isinstance(value, dict) and isinstance(value.get('lines'), list):
        return ' '.join(line.strip() for line in value['lines'] if isinstance(line, str))
    if isinstance(value, dict):
        for key in [lang, 'en', 'text', 'title']:
            if isinstance(value.get(key), str): return value[key].strip()
    return ''


def clock(seconds):
    total = int(seconds); hours, rest = divmod(total, 3600); minutes, secs = divmod(rest, 60)
    return f'{hours}:{minutes:02}:{secs:02}' if hours else f'{minutes}:{secs:02}'


def iso_duration(seconds):
    total = round(seconds); hours, rest = divmod(total, 3600); minutes, secs = divmod(rest, 60)
    return 'PT' + (f'{hours}H' if hours else '') + (f'{minutes}M' if minutes else '') + f'{secs}S'


def asset_url(output, base, value, *roots):
    """Absolute URL for an HTTPS asset or a file that exists inside the artifact."""
    if not isinstance(value, str) or not value: return None
    if value.startswith('https://'): return value
    top = output.resolve()
    for root in roots:
        candidate = (root / value).resolve()
        if candidate.is_file() and candidate.is_relative_to(top):
            return base + candidate.relative_to(top).as_posix()
    return None


def caption_text(path):
    """Spoken lines from a WebVTT file, for films whose manifest has no transcript."""
    lines = []
    for block in re.split(r'\n\s*\n', path.read_text(encoding='utf-8', errors='replace').replace('\r', '')):
        rows = [row.strip() for row in block.split('\n') if row.strip()]
        if not rows or rows[0].startswith(('WEBVTT', 'NOTE', 'STYLE', 'REGION')): continue
        cue = ' '.join(re.sub(r'<[^>]+>', '', row) for row in rows if '-->' not in row and not re.fullmatch(r'\d+', row)).strip()
        if cue and (not lines or lines[-1] != cue): lines.append(cue)
    return lines


def normalize_film(film, output, base, roots, style, separate_transcript=None):
    name = text_of(film.get('title')) or (f'{style["name"]} sample film' if not film.get('id') else '')
    content = asset_url(output, base, film.get('file') or film.get('src') or 'film.mp4', *roots)
    thumbnail = asset_url(output, base, film.get('poster') or 'poster.jpg', *roots)
    if not (name and content and thumbnail): return None
    size = film.get('format') if isinstance(film.get('format'), dict) else film
    chapters = []
    for chapter in film.get('chapters') or []:
        if not isinstance(chapter, dict): continue
        try:
            start = float(chapter.get('time', chapter.get('start', chapter.get('startSeconds'))))
        except (TypeError, ValueError):
            continue
        label = text_of(chapter.get('title', chapter))
        if label and start >= 0: chapters.append((start, label))
    captions = film.get('captions') or film.get('captionsVtt') or []
    captions = [captions] if isinstance(captions, str) else captions
    languages = [c.get('language') for c in captions if isinstance(c, dict) and c.get('language')]
    transcript = [text_of(line) for line in (film.get('transcript') or separate_transcript or [])]
    if not any(transcript):
        files = [c.get('file') if isinstance(c, dict) else c for c in captions]
        english = [c.get('file') for c in captions if isinstance(c, dict) and c.get('language') == 'en']
        for value in (english or files)[:1]:
            url = asset_url(output, base, value, *roots)
            if url and url.startswith(base) and url.endswith('.vtt'):
                transcript = caption_text(output.resolve() / url[len(base):])
    return {'name': name, 'description': text_of(film.get('description') or film.get('synopsis')) or
            f'{name}: a {style["name"]} sample film made with Codex Film Studio.',
            'content': content, 'thumbnail': thumbnail,
            'duration': number(film.get('duration') or film.get('seconds') or film.get('durationSeconds')),
            'width': number(size.get('width')), 'height': number(size.get('height')),
            'language': languages[0] if languages else None,
            'chapters': chapters, 'transcript': [line for line in transcript if line]}


def read_json(path):
    try:
        return json.loads(path.read_text()) if path.is_file() else None
    except ValueError:
        return None


def whiteboard_films(style, output, base, page_dir):
    manifest = json.loads((ROOT / 'styles/whiteboard/demo-assets.json').read_text())
    frames = json.loads((ROOT / 'docs/readme/frames.json').read_text()).get('frames', [])
    title = next((f['title'] for f in frames if f['style'] == style['id'] and f.get('title')), style['name'])
    films = []
    for edition, entry in manifest['editions'].items():
        media = page_dir / ('editions/long/' if edition == 'long' else '') / 'media'
        data = read_json(media / 'timeline.json')
        data = data if isinstance(data, dict) else {}
        local = entry['video']['name'] if (media / entry['video']['name']).is_file() else entry['video']['url']
        label = f'{title} ({"long" if edition == "long" else "short"} edition)'
        film = normalize_film({'title': label, 'file': local, 'poster': 'poster.jpg', 'duration': data.get('duration'),
                               'transcript': data.get('captions') or [], 'captions': [{'language': 'en'}]},
                              output, base, [media], style)
        if film: films.append(film)
    return films


def page_films(style, output, base, relative):
    """Finished films declared by a public page's verified media manifest."""
    page_dir = (output / relative).parent
    if style['id'] == 'whiteboard':
        return whiteboard_films(style, output, base, page_dir)
    media = page_dir / 'media'
    for name in ['films.json', 'manifest.json']:
        path = media / name
        if not path.is_file(): continue
        data = read_json(path)
        separate = read_json(media / 'transcript.json')
        entries = data.get('films') if isinstance(data, dict) and 'films' in data else [data] if isinstance(data, dict) else []
        films = []
        for entry in entries:
            if not isinstance(entry, dict): continue
            extra = separate.get(entry.get('id')) if isinstance(separate, dict) else separate if len(entries) == 1 else None
            film = normalize_film(entry, output, base, [media, page_dir], style, extra)
            if film: films.append(film)
        return films
    return []


def video_nodes(films, url, base, uploaded):
    nodes = []
    for index, film in enumerate(films, 1):
        node = {'@type': 'VideoObject', '@id': f'{url}#film-{index}', 'name': film['name'], 'description': film['description'],
                'thumbnailUrl': [film['thumbnail']], 'contentUrl': film['content'], 'uploadDate': uploaded,
                'isPartOf': {'@id': url + '#page'}, 'creator': {'@id': base + '#author'},
                'isBasedOn': {'@id': base + '#software'}}
        if film['duration']: node['duration'] = iso_duration(film['duration'])
        if film['width'] and film['height']: node.update(width=int(film['width']), height=int(film['height']))
        if film['language']: node['inLanguage'] = film['language']
        if film['transcript']: node['transcript'] = ' '.join(film['transcript'])
        nodes.append(node)
    return nodes


def film_notes(films):
    """Crawlable film text; interactive players load the same manifest with JavaScript."""
    blocks = []
    for film in films:
        length = f' · {clock(film["duration"])}' if film['duration'] else ''
        chapters = ''.join(f'<li><span style="opacity:.7">{clock(start)}</span> {escape(label)}</li>' for start, label in film['chapters'])
        transcript = ''.join(f'<p>{escape(line)}</p>' for line in film['transcript'])
        blocks.append(f'<details style="margin:10px 0"><summary style="cursor:pointer">{escape(film["name"])}{length}</summary>'
                      f'<p>{escape(film["description"])}</p>'
                      + (f'<h3 style="font-size:1em">Chapters / 章节</h3><ol style="padding-left:1.4em">{chapters}</ol>' if chapters else '')
                      + (f'<h3 style="font-size:1em">Transcript / 文字稿</h3>{transcript}' if transcript else '')
                      + f'<p><a style="color:inherit" href="{escape(film["content"], quote=True)}">MP4 ↗</a></p></details>')
    return '<section><h2 style="font-size:1.1em;margin:14px 0 4px">Films &amp; transcripts / 影片与文字稿</h2>' + ''.join(blocks) + '</section>'


def primary_page(style):
    if style.get('landing'): return style['landing']['page']
    return next((p['page'] for p in style.get('showcases', []) if p['access'] == 'release'), None)


def landing_title(style, title):
    """Replace a bare page name with one that says what the page offers."""
    if len(title) >= 45: return title
    caps = style['capabilities']
    offer = ('Sample Films & Production Guide' if caps.get('published_film', caps.get('published_demo'))
             else 'Interactive Style Study & Guide')
    return f'{style["name"]} Animation Style: {offer} | Codex Film Studio'


def write_llms(output, catalog, cases, base, strings):
    lines = ['# Codex Film Studio', '', '> ' + strings['en']['productDefinition'], '',
             'Coding agents (Codex and others that can read files and run commands) make films by cloning the complete '
             'repository, reading AGENTS.md, DIRECTOR.md, TECHNIQUE.md and the chosen style\'s STYLE.md, then building an '
             'independent project outside the library. Deliveries are an MP4 and an editable project with the actual review scope. '
             'Readiness describes the reusable package; published samples, local source bundles and rebuilds are separate states.', '',
             '## Start here', '',
             f'- [How to make a film or animated video with Codex]({base}guides/make-a-film-with-codex/): step-by-step tutorial '
             f'(Chinese: {base}zh/guides/make-a-film-with-codex/)',
             f'- [Repository]({REPO}): MIT-licensed source; use the complete checkout, not the Skill folder alone']
    for path, label in [('AGENTS.md', 'Rules for agents working in the repository'), ('DIRECTOR.md', 'Direction rules for every film'),
                        ('TECHNIQUE.md', 'Shared production technique'),
                        ('.agents/skills/codex-film/SKILL.md', 'Repo-local codex-film skill describing the workflow'),
                        ('methods/WORKFLOW.md', 'Production workflow'), ('methods/narration.md', 'Narration and TTS options'),
                        ('methods/REVIEW.md', 'Visual and listening review method')]:
        lines.append(f'- [{path}]({REPO}/blob/main/{path}): {label}')
    lines += ['', '## Styles', '']
    for style in catalog['styles']:
        status = catalog['statuses'][style['status']]['name']
        line = f'- [{style["name"]}]({base}{route(style, "en")}): {style["description"]} Readiness: {status}.'
        pages = [p['page'] for p in style.get('showcases', []) if p['access'] == 'release']
        if style.get('landing') and style['landing'].get('access') != 'local': pages.insert(0, style['landing']['page'])
        if pages: line += f' Showcase: {canonical(base, pages[0])}'
        lines.append(line)
    lines += ['', '## Examples', '']
    lines += [f'- [{case["en"]["title"]}]({base}cases/{case["id"]}/): {case["en"]["description"]}' for case in cases]
    lines += ['', '## Optional', '', f'- [中文风格片库]({base}zh/): Chinese edition of the style library',
              f'- [Sitemap]({base}sitemap.xml): every canonical page']
    (output / 'llms.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')

def build_search(output, catalog, origin=DEFAULT_ORIGIN, base_path='/codex-film-studio/', revision=''):
    base,prefix = site_base(origin,base_path)
    content = json.loads((ROOT/'catalog/search-content.json').read_text())
    strings = json.loads((ROOT/'catalog/strings.mjs').read_text().split('export default ',1)[1].strip().removesuffix(';'))
    cases = json.loads((ROOT/'catalog/case-studies.json').read_text())
    reel = json.loads((ROOT/'catalog/desk-reel.json').read_text())
    editing_guides = json.loads((ROOT / 'catalog/editing-guides.json').read_text())
    editing_date = modified('catalog/editing-guides.json')
    groups = selection_sections(catalog)
    group_by_id = {style['id']: group for group in groups for style in group['styles']}
    selection_date = modified('catalog/style-selection.json', 'catalog/search-content.json', 'styles.json', 'scripts/build_search.py')
    public_urls = set()
    videos = {}
    alternates = {}
    home_source = (output/'index.html').read_text()
    date = modified('styles.json','catalog/search-content.json','index.html','catalog/strings.mjs','scripts/build_search.py')
    for lang in ['en','zh']:
        home_path = 'zh/index.html' if lang == 'zh' else 'index.html'; url = canonical(base,home_path)
        title = strings[lang]['pageTitle']
        desc = strings[lang]['pageDescription']
        page = translate_home(home_source, strings[lang])
        page = page.replace('<html lang="en">', f'<html lang="{"zh-CN" if lang == "zh" else "en"}" data-site-root="{prefix}" data-page-language="{lang}">')
        # Root-based asset paths also work at /zh/ and at custom-domain deployments.
        page = re.sub(r'(href|src)="((?:catalog/|styles/|docs/readme/frames/)[^"]*)"', lambda m:f'{m[1]}="{prefix}{m[2]}"', page)
        page = page.replace('href="./"', f'href="{url}"')
        page = re.sub(r'<button type="button" data-language="(en|zh)"[^>]*>(.*?)</button>', lambda m:f'<a data-language="{m[1]}" href="{base + ("zh/" if m[1]=="zh" else "")}" lang="{"zh-CN" if m[1]=="zh" else "en"}" hreflang="{"zh-CN" if m[1]=="zh" else "en"}"'+(' aria-current="page"' if m[1]==lang else '')+f'>{m[2]}</a>',page)
        page = re.sub(r'(<div class="style-grid" id="style-grid"[^>]*>).*?(</div>)', lambda m:m[1]+static_cards(catalog,base,lang,strings[lang])+m[2],page,flags=re.S)
        strip = '<div class="desk-strip" aria-label="Style clips" role="group">'
        page = page.replace(strip + '</div>', strip + desk_clips(reel, catalog, lang, prefix, revision) + '</div>')
        page = page.replace('<span data-desk-count></span>', f'<span data-desk-count>{len(reel["cuts"]):02d}</span>')
        count_label = strings[lang]['totalStyles'].format(count=len(catalog['styles']))
        page = page.replace('id="style-count" role="status"></p>',
                            f'id="style-count" role="status">{escape(count_label)}</p>')
        page = page.replace('<div class="collection-note">', capability_overview(catalog,lang)+'<div class="collection-note">')
        guide_url = url + 'guides/make-a-film-with-codex/'
        guide_link = f'<p class="film-tutorial-link section-wrap"><a href="{guide_url}">{"阅读 Codex 影片制作教程" if lang == "zh" else "Read the guide to making a film with Codex"} →</a></p>'
        edit_label = '用已有素材剪视频' if lang == 'zh' else 'How to edit a video with existing footage'
        guide_link += f'<p class="film-tutorial-link section-wrap"><a href="{url}{EDIT_PATH}">{edit_label} →</a></p>'
        selection_label = '按题材比较风格' if lang == 'zh' else 'Compare film styles by subject'
        selection_link = f'<p class="style-selection-link"><a class="text-link" href="{url}{SELECTION_PATH}">{selection_label} →</a></p>'
        page = page.replace('<div class="library-toolbar">', selection_link + '<div class="library-toolbar">')
        page = page.replace('</main>',home_answers(lang,date,catalog,base)+guide_link+'</main>')
        page = page.replace('href="sitemap.xml"', f'href="{base}sitemap.xml"')
        page = re.sub(r'<noscript>.*?</noscript>', '<noscript><p class="noscript">'+('风格指南可直接阅读；搜索、筛选与详情弹窗需要 JavaScript。' if lang=='zh' else 'Read all style guides without JavaScript. Search, filters and detail dialogs use JavaScript.')+'</p></noscript>',page,flags=re.S)
        page = page.replace(f'placeholder="{strings["en"]["search"]}"', f'placeholder="{strings[lang]["search"]}"')
        for label in ['search', 'filterLabel', 'deskScrub', 'deskPrevious', 'deskNext', 'deskPlay', 'deskClips', 'deskTransport',
                      'compareStyles', 'compareClose', 'close']:
            page = page.replace(f'aria-label="{strings["en"][label]}"', f'aria-label="{strings[lang][label]}"')
        graph=schema(base,url,title,desc,lang,date,[(loc(s,'name',lang),base+route(s,lang)) for s in catalog['styles']])
        page=metadata(page,title,desc,url,base+'catalog/social-card.jpg',lang,{'en':base,'zh-CN':base+'zh/','x-default':base},graph)
        target=output/home_path; target.parent.mkdir(parents=True,exist_ok=True); target.write_text(page)
        public_urls.add(url)
        selection = output / ('zh' if lang == 'zh' else '') / SELECTION_PATH / 'index.html'
        selection.parent.mkdir(parents=True, exist_ok=True)
        selection.write_text(render_selection(groups, content, base, prefix, lang, selection_date, revision))
        public_urls.add(url + SELECTION_PATH)
        for guide in editing_guides:
            target = (output / home_path).parent / guide['path'] / 'index.html'
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(render_editing_guide(guide, base, prefix, lang, editing_date, revision))
            public_urls.add(url + guide['path'])
        for style in catalog['styles']:
            style_date=modified(style['guide'],'catalog/style-selection.json','catalog/search-content.json','styles.json','catalog/strings.mjs','scripts/build_search.py')
            target=output/route(style,lang)/'index.html'; target.parent.mkdir(parents=True,exist_ok=True)
            target.write_text(render_guide(style,content[style['id']][lang],group_by_id[style['id']],base,prefix,lang,style_date,revision,strings[lang],output))
            public_urls.add(base + route(style, lang))
    guide_date = modified('scripts/build_search.py', 'methods/WORKFLOW.md', 'methods/narration.md')
    for lang in ['en', 'zh']:
        relative = ('zh/' if lang == 'zh' else '') + 'guides/make-a-film-with-codex/'
        target = output/relative/'index.html'; target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(render_make_film(base, prefix, lang, guide_date, revision))
        public_urls.add(base + relative)
    for case in cases:
        case_date = modified('catalog/case-studies.json',case['media']['manifest'],'scripts/build_search.py')
        for lang in ['en','zh']:
            relative = ('zh/' if lang == 'zh' else '') + 'cases/' + case['id'] + '/'
            target = output/relative/'index.html'; target.parent.mkdir(parents=True,exist_ok=True)
            target.write_text(render_case(case,base,prefix,lang,case_date,revision))
            public_urls.add(base + relative)
    # Existing sample players keep their compositions. Index public entrypoints;
    # internal bundle HTML is a duplicate/implementation detail, not a search destination.
    for style in catalog['styles']:
        public={p['page'] for p in style.get('showcases',[]) if p['access']=='release'}
        if style.get('landing'): public.add(style['landing']['page'])
        for path in (output/'styles'/style['id']).rglob('*.html'):
            relative=path.relative_to(output).as_posix()
            if relative == route(style,'en')+'index.html': continue
            source=path.read_text()
            head=Head(source); url=canonical(base,relative)
            title=head.title.strip() or style['name']+' | Codex Film Studio'
            desc=head.description.strip() or style['description']+' Explore the public showcase and production guide.'
            is_public=relative in public
            language = 'zh' if re.search(r'<html[^>]*lang=[\"\']zh',source,re.I) else 'en'
            if not is_public:
                path.write_text(metadata(source,title,desc,url,base+SITE_IMAGE,lang=language,noindex=True)); continue
            pinned = style.get('public_assets') or ('styles/whiteboard/demo-assets.json' if style['id'] == 'whiteboard' else None)
            uploaded = git_time(pinned) if pinned else None
            films = page_films(style, output, base, relative) if uploaded else []
            if relative == primary_page(style): title = landing_title(style, title)
            preview = style_image(style, 'en', output)
            image = films[0]['thumbnail'] if films else base + (preview or SITE_IMAGE)
            graph = schema(base, url, title, desc, language)
            graph.append({'@type':'BreadcrumbList','itemListElement':[
                {'@type':'ListItem','position':1,'name':'Style library','item':base},
                {'@type':'ListItem','position':2,'name':style['name'],'item':base+route(style,'en')},
                {'@type':'ListItem','position':3,'name':title.split(' | ')[0],'item':url}]})
            extra_og = None
            if films:
                graph.extend(video_nodes(films, url, base, uploaded))
                next(n for n in graph if n['@id'] == url + '#page')['video'] = [{'@id': f'{url}#film-{i}'} for i in range(1, len(films) + 1)]
                first = films[0]
                extra_og = {'og:video': first['content'], 'og:video:secure_url': first['content'], 'og:video:type': 'video/mp4'}
                if first['width'] and first['height']:
                    extra_og.update({'og:video:width': int(first['width']), 'og:video:height': int(first['height'])})
                videos[url] = [dict(film, uploaded=uploaded) for film in films]
            page=metadata(source,title,desc,url,image,lang=language,graph=graph,
                          image_alt=f'{style["name"]} — Codex Film Studio' if films or preview else SITE_IMAGE_ALT,
                          og_type='video.other' if films else 'website', extra_og=extra_og)
            backlink=(f'<aside style="padding:20px;font:14px/1.8 system-ui;background:#101816;color:#f0eee3"><a style="color:inherit" href="{base+route(style,"en")}">{escape(style["name"])} — production guide</a> · <a style="color:inherit" href="{base+route(style,"zh")}">{escape(style["name_zh"])}：制作指南</a>'
                      + (film_notes(films) if films else '') + '</aside>')
            page=page.replace('</body>',backlink+'</body>',1)
            public_urls.add(url)
            path.write_text(page)
    ns='http://www.sitemaps.org/schemas/sitemap/0.9'; ET.register_namespace('',ns)
    xhtml='http://www.w3.org/1999/xhtml'; ET.register_namespace('xhtml',xhtml)
    video='http://www.google.com/schemas/sitemap-video/1.1'; ET.register_namespace('video',video)
    sitemap=ET.Element('{'+ns+'}urlset')
    for url in public_urls:
        if not url.startswith(base + 'zh/'):
            chinese = base + 'zh/' + url[len(base):]
            if chinese in public_urls:
                links = {'en': url, 'zh-CN': chinese, 'x-default': url}
                alternates[url] = alternates[chinese] = links
    sitemap_urls = sorted(public_urls)
    for url in sitemap_urls:
        node=ET.SubElement(sitemap,'{'+ns+'}url'); ET.SubElement(node,'{'+ns+'}loc').text=url
        for language, href in alternates.get(url, {}).items():
            ET.SubElement(node,'{'+xhtml+'}link',rel='alternate',hreflang=language,href=href)
        for film in videos.get(url, []):
            item=ET.SubElement(node,'{'+video+'}video')
            for key, value in [('thumbnail_loc',film['thumbnail']),('title',film['name']),('description',film['description'][:2048]),
                               ('content_loc',film['content']),('duration',str(round(film['duration'])) if film['duration'] and film['duration'] <= 28800 else None),
                               ('publication_date',film['uploaded'])]:
                if value: ET.SubElement(item,'{'+video+'}'+key).text=value
    ET.ElementTree(sitemap).write(output/'sitemap.xml',encoding='utf-8',xml_declaration=True)
    (output/'sitemap.txt').write_text('\n'.join(sitemap_urls) + '\n', encoding='utf-8')
    write_llms(output, catalog, cases, base, strings)
    (output/'robots.txt').write_text('# Effective only when served at the origin root /robots.txt.\n# A GitHub Pages project subdirectory cannot set origin-wide crawler policy.\nUser-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: '+base+'sitemap.xml\n')
    (output/'404.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow"><title>Page not found | Codex Film Studio</title></head><body><h1>Page not found / 页面未找到</h1><p><a href="{base}">Style library</a> · <a href="{base}zh/">风格片库</a></p></body></html>')
    if revision:
        script=output/'catalog/studio.mjs'
        script.write_text(script.read_text().replace("'./strings.mjs'", f"'./strings.mjs?v={revision}'"))
    print(f'Generated {len(public_urls)} canonical search destinations')
