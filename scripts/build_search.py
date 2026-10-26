"""Static, source-backed discovery pages and metadata for the Pages artifact."""
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ORIGIN = 'https://visiontrail.github.io'
REPO = 'https://github.com/visiontrail/codex-film-studio'
AUTHOR = 'https://x.com/LeoGuoLabs'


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


def style_destination(style, base, lang):
    """Use the standalone page for static cards and crawler-visible listings."""
    page = style.get('landing') or next(
        (page for page in style.get('showcases', []) if page['access'] == 'release'), None)
    if page and page.get('access') != 'local':
        return base + page['page'] + '?lang=' + lang
    return REPO + '/blob/main/' + style['guide']


class Head(HTMLParser):
    def __init__(self, source):
        super().__init__(); self.title = ''; self.description = ''; self.in_title = False
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'title': self.in_title = True
        if tag == 'meta' and attrs.get('name') == 'description': self.description = attrs.get('content', '')

    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False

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


def metadata(source, title, description, url, image, lang='en', alternates=None, graph=None, noindex=False):
    # Metadata is emitted exactly once in the initial HTML response.
    source = explicit_document(source)
    source = re.sub(r'<title\b[^>]*>.*?</title>', '', source, flags=re.I | re.S)
    source = re.sub(r'<meta\b[^>]*(?:name|property)=["\'](?:description|robots|author|og:[^"\']+|twitter:[^"\']+)["\'][^>]*>', '', source, flags=re.I)
    source = re.sub(r'<link\b[^>]*rel=["\'](?:canonical|alternate)["\'][^>]*>', '', source, flags=re.I)
    tags = [f'<title>{escape(title)}</title>', f'<meta name="description" content="{escape(description, quote=True)}">',
            f'<meta name="robots" content="{"noindex, follow" if noindex else "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">',
            f'<link rel="canonical" href="{escape(url, quote=True)}">', '<meta name="author" content="LeoGuoLabs">']
    for name, content in {'og:type': 'website', 'og:site_name': 'Codex Film Studio', 'og:title': title,
                          'og:description': description, 'og:url': url, 'og:image': image,
                          'og:image:alt': 'Codex Film Studio — animation and video styles',
                          'og:locale': 'zh_CN' if lang == 'zh' else 'en_US'}.items():
        tags.append(f'<meta property="{name}" content="{escape(content, quote=True)}">')
    for name, content in {'twitter:card': 'summary_large_image', 'twitter:title': title,
                          'twitter:description': description, 'twitter:image': image,
                          'twitter:image:alt': 'Codex Film Studio — animation and video styles'}.items():
        tags.append(f'<meta name="{name}" content="{escape(content, quote=True)}">')
    if alternates:
        for language, href in alternates.items():
            tags.append(f'<link rel="alternate" hreflang="{language}" href="{escape(href, quote=True)}">')
    if graph:
        payload = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False).replace('<', '\\u003c')
        tags.append(f'<script type="application/ld+json">{payload}</script>')
    return re.sub(r'</head\s*>', lambda _: '\n' + '\n'.join(tags) + '\n</head>', source, count=1, flags=re.I)


def schema(base, url, title, description, lang, date=None, items=None):
    graph = [
        {'@type': 'Person', '@id': base + '#author', 'name': 'LeoGuoLabs', 'url': AUTHOR},
        {'@type': 'WebSite', '@id': base + '#website', 'url': base, 'name': 'Codex Film Studio', 'inLanguage': ['en', 'zh-CN']},
        {'@type': 'CollectionPage' if items else 'WebPage', '@id': url + '#page', 'url': url, 'name': title,
         'description': description, 'inLanguage': 'zh-CN' if lang == 'zh' else 'en',
         'isPartOf': {'@id': base + '#website'}, 'author': {'@id': base + '#author'}}]
    if date: graph[-1]['dateModified'] = date
    if items:
        graph[-1]['mainEntity'] = {'@type': 'ItemList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': title, 'url': href} for i, (title, href) in enumerate(items)]}
    return graph


def credit(lang, date, source):
    label = '文档更新' if lang == 'zh' else 'Documentation updated'
    time = f' · {label} <time datetime="{date}">{date}</time>' if date else ''
    return f'<p class="search-credit"><a href="{AUTHOR}">LeoGuoLabs</a>{time} · <a href="{source}">{"源码与修订记录" if lang == "zh" else "Source & revision history"} ↗</a></p>'


def home_answers(lang, date):
    if lang == 'zh':
        heading = '如何用 Codex Film Studio 制作视频？'
        intro = 'Codex Film Studio 是由 LeoGuoLabs 维护的可复用动画与视频风格库。每种风格提供视觉规则、创作提示和项目入口；根据风格不同，还提供工具、可编辑渲染工程或公开展示。'
        qa = [('应该选择哪种风格？', '逐步解释可以从白板讲解开始；材质叙事可考虑艺术拼贴或蜡笔绘本；空间关系适合卫星影像；数据变化可用动态折线图喜剧。打开独立风格页，查看样片或交互示意。'),
              ('如何开始一个新项目？', '克隆仓库后，在仓库根目录运行下方命令。脚本会在仓库之外创建独立项目；请在那里提供主题、受众、语言和画幅，编写新旁白与画面，并将声音、字幕和镜头放在同一时间轴。'),
              ('每种风格都有可直接渲染的影片吗？', '并非如此。白板风格提供已发布样片和可编辑渲染工程，其他条目包含不同程度的起步项目或工具包。公开展示与可复用工程能力是两回事，请核对每种风格的说明。'),
              ('如何核验制作方法和素材来源？', '详情弹窗提供对应的 STYLE.md、创作提示和工程源码链接。公开样片和参考素材应遵守各自的署名与许可；新制作的事实、角色和素材需要单独核验。')]
    else:
        heading = 'How do you make a video with Codex Film Studio?'
        intro = 'Codex Film Studio is a reusable animation and video style library maintained by LeoGuoLabs. Each style provides visual rules, an authoring prompt and a project entry point, with tools, editable rendering code or public showcases depending on the package.'
        qa = [('Which style should I choose?', 'Start with Whiteboard Explainer for a step-by-step argument, Art Collage or Crayon Picture Book for material-led storytelling, Satellite Briefing for spatial relationships, or Animated Line Chart Comedy for changing data. Open its standalone style page to inspect a sample or interactive study.'),
              ('How do I start a new project?', 'Clone the repository and run the command below from its root. The script creates an independent project outside the library. Supply the subject, audience, language and aspect ratio there, write new narration and pictures, and coordinate sound, captions and camera on one timeline.'),
              ('Does every style include a ready-to-render film?', 'No. Whiteboard includes released samples and an editable renderer; the other packages provide different combinations of starters and tools. A public showcase and a reusable scene renderer are separate capabilities. Check each style guide before planning production.'),
              ('Where can I verify the methods and sources?', 'Each detail dialog links to its STYLE.md, authoring prompt and project source. Public samples and reference assets retain their own attribution and licensing requirements. Verify facts, characters and assets separately for each new production.')]
    return f'''<section class="search-answers section-wrap" aria-labelledby="answers-title"><p class="eyebrow">CODEX FILM STUDIO / FIELD GUIDE</p><h2 id="answers-title">{heading}</h2><p class="search-intro">{intro}</p><div class="answer-grid">{''.join(f'<article><h3>{q}</h3><p>{a}</p></article>' for q, a in qa)}</div><pre><code>git clone {REPO}.git
cd codex-film-studio
python3 scripts/new_film.py my-film --style whiteboard</code></pre>{credit(lang,date,REPO+'/commits/main/styles.json')}</section>'''


def static_cards(catalog, base, lang):
    cards = []
    for index, style in enumerate(catalog['styles'], 1):
        name, description = loc(style, 'name', lang), loc(style, 'description', lang)
        href = style_destination(style, base, lang)
        preview = loc(style, 'preview', lang) or style.get('poster', '')
        kind = ('样片剧照' if lang == 'zh' else 'FILM FRAME') if style.get('preview_kind') == 'frame' else ('风格示意' if lang == 'zh' else 'STYLE STUDY')
        cards.append(f'''<article class="style-card"><a class="card-open" href="{href}"><div class="card-art"><img src="{base + preview}" alt="{escape(name)} — {kind}" loading="lazy"><span class="card-index">{index:02}</span><span class="preview-kind">{kind}</span></div><div class="card-heading"><h3>{escape(name)}</h3><span aria-hidden="true">↗</span></div><p class="card-description">{escape(description)}</p></a></article>''')
    return ''.join(cards)


def translate_home(source, strings):
    pattern = r'<([a-z][a-z0-9]*)([^>]*\bdata-i18n="([^"]+)"[^>]*)>.*?</\1>'
    return re.sub(pattern, lambda m: f'<{m[1]}{m[2]}>{strings[m[3]]}</{m[1]}>', source, flags=re.S)


def build_search(output, catalog, origin=DEFAULT_ORIGIN, base_path='/codex-film-studio/', revision=''):
    base,prefix = site_base(origin,base_path)
    strings = json.loads((ROOT/'catalog/strings.mjs').read_text().split('export default ',1)[1].strip().removesuffix(';'))
    entries = {}; home_source = (output/'index.html').read_text()
    date = modified('styles.json','scripts/build_search.py','index.html')
    for lang in ['en','zh']:
        home_path = 'zh/index.html' if lang == 'zh' else 'index.html'; url = canonical(base,home_path)
        title = 'Codex Film Studio — 动画与视频风格库' if lang == 'zh' else 'Codex Film Studio — Animation & Video Style Library'
        desc = ('探索白板讲解、艺术拼贴、蜡笔绘本等动画与视频风格，查看公开样片、视觉规则和制作指南，创建独立影片项目。' if lang == 'zh' else 'Explore animation and video styles, from whiteboard explainers to paper collage. Watch public samples, read production guides and start an independent film project.')
        page = translate_home(home_source, strings[lang])
        page = page.replace('<html lang="en">', f'<html lang="{"zh-CN" if lang == "zh" else "en"}" data-site-root="{prefix}" data-page-language="{lang}">')
        # Root-based asset paths also work at /zh/ and at custom-domain deployments.
        page = re.sub(r'(href|src)="((?:catalog/|styles/)[^"]*)"', lambda m:f'{m[1]}="{prefix}{m[2]}"', page)
        page = re.sub(r'href="(?:\./|#(library|screening|create))"', lambda m:'href="'+url+('#'+m[1] if m[1] else '')+'"', page)
        page = re.sub(r'<button type="button" data-language="(en|zh)"[^>]*>(.*?)</button>', lambda m:f'<a data-language="{m[1]}" href="{base + ("zh/" if m[1]=="zh" else "")}" lang="{"zh-CN" if m[1]=="zh" else "en"}" hreflang="{"zh-CN" if m[1]=="zh" else "en"}"'+(' aria-current="page"' if m[1]==lang else '')+f'>{m[2]}</a>',page)
        page = re.sub(r'(<div class="style-grid" id="style-grid"[^>]*>).*?(</div>)', lambda m:m[1]+static_cards(catalog,base,lang)+m[2],page,flags=re.S)
        page = re.sub(r'(<span id="collection-range">).*?(</span>)',rf'\g<1>01 — {len(catalog["styles"]):02}\2',page)
        page = page.replace('</main>',home_answers(lang,date)+'</main>')
        page = page.replace('<div class="footer-links">', '<div class="footer-links"><a href="'+base+'sitemap.xml">'+('站点地图' if lang=='zh' else 'Sitemap')+'</a>')
        page = re.sub(r'<noscript>.*?</noscript>', '<noscript><p class="noscript">'+('点击风格卡片可打开独立风格页；搜索、筛选与详情弹窗需要 JavaScript。' if lang=='zh' else 'Open a standalone style page from any card. Search, filters and detail dialogs use JavaScript.')+'</p></noscript>',page,flags=re.S)
        page = page.replace('placeholder="Find a style" aria-label="Find a style"',f'placeholder="{strings[lang]["search"]}" aria-label="{strings[lang]["search"]}"')
        graph=schema(base,url,title,desc,lang,date,[(loc(s,'name',lang),style_destination(s,base,lang)) for s in catalog['styles']])
        page=metadata(page,title,desc,url,base+'catalog/social-card.jpg',lang,{'en':base,'zh-CN':base+'zh/','x-default':base},graph)
        target=output/home_path; target.parent.mkdir(parents=True,exist_ok=True); target.write_text(page)
        entries[url]=date
    # Existing sample players keep their compositions. Index public entrypoints;
    # internal bundle HTML is a duplicate/implementation detail, not a search destination.
    for style in catalog['styles']:
        public={p['page'] for p in style.get('showcases',[]) if p['access']=='release'}
        if style.get('landing'): public.add(style['landing']['page'])
        for path in (output/'styles'/style['id']).rglob('*.html'):
            relative=path.relative_to(output).as_posix()
            source=path.read_text()
            head=Head(source); url=canonical(base,relative)
            title=head.title.strip() or style['name']+' | Codex Film Studio'
            desc=head.description.strip() or style['description']+' Explore the public showcase.'
            is_public=relative in public
            language = 'zh' if re.search(r'<html[^>]*lang=[\"\']zh',source,re.I) else 'en'
            page=metadata(source,title,desc,url,base+'catalog/social-card.jpg',lang=language,noindex=not is_public)
            if is_public:
                entries[url]=None  # Release media dates are not inferred from a new deployment.
            path.write_text(page)
    ns='http://www.sitemaps.org/schemas/sitemap/0.9'; ET.register_namespace('',ns)
    sitemap=ET.Element('{'+ns+'}urlset')
    for url,lastmod in sorted(entries.items()):
        node=ET.SubElement(sitemap,'{'+ns+'}url'); ET.SubElement(node,'{'+ns+'}loc').text=url
        if lastmod: ET.SubElement(node,'{'+ns+'}lastmod').text=lastmod
    ET.ElementTree(sitemap).write(output/'sitemap.xml',encoding='utf-8',xml_declaration=True)
    (output/'robots.txt').write_text('# Effective only when served at the origin root /robots.txt.\n# A GitHub Pages project subdirectory cannot set origin-wide crawler policy.\nUser-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: '+base+'sitemap.xml\n')
    (output/'404.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow"><title>Page not found | Codex Film Studio</title></head><body><h1>Page not found / 页面未找到</h1><p><a href="{base}">Style library</a> · <a href="{base}zh/">风格片库</a></p></body></html>')
    if revision:
        script=output/'catalog/studio.mjs'
        script.write_text(script.read_text().replace("'./strings.mjs'", f"'./strings.mjs?v={revision}'"))
    print(f'Generated {len(entries)} canonical search destinations')
