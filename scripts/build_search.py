"""Static, source-backed discovery pages and metadata for the Pages artifact."""
from html import escape
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import subprocess
from urllib.parse import quote, urljoin, urlsplit
import xml.etree.ElementTree as ET

from feature_media import caption_cues, caption_text, hosted_filename, read_screening
from style_pages import REPO, add_style_notes, primary_page, style_route
from update_style_index import SITE, production_kit_summary

ROOT = Path(__file__).resolve().parents[1]
from traditional_chinese import DIRECTORY, LANGUAGE, traditional, with_traditional_copy

DEFAULT_ORIGIN = SITE.rstrip('/')
AUTHOR = 'https://x.com/LeoGuoLabs'
SELECTION_PATH = 'guides/choose-a-film-style/'
EDITOR_PATH = 'guides/choose-video-editing-software/'
EDIT_PATH = 'guides/how-to-edit-a-video-with-codex/'

LANGUAGES = ('en', 'zh', LANGUAGE, 'ja', 'hi')
HTML_LANG = {'en': 'en', 'zh': 'zh-CN', LANGUAGE: LANGUAGE, 'ja': 'ja', 'hi': 'hi'}
OG_LOCALE = {'en': 'en_US', 'zh': 'zh_CN', LANGUAGE: 'zh_TW', 'ja': 'ja_JP', 'hi': 'hi_IN'}
LANG_PREFIX = {'en': '', 'zh': 'zh/', LANGUAGE: DIRECTORY, 'ja': 'ja/', 'hi': 'hi/'}
LANG_LABELS = {'en': 'EN', 'zh': '简体中文', LANGUAGE: '繁體中文', 'ja': '日本語', 'hi': 'हिन्दी'}

AUTHOR_PROFILES = [AUTHOR, 'https://github.com/leoguolabs']
SITE_IMAGE = 'catalog/social-card.jpg'
SITE_IMAGE_ALT = 'Codex Film Studio — animation and video styles'
KEYWORDS = ['OpenAI Codex', 'Claude Code', 'Cursor AI', 'AI coding agent', 'AI video',
            'animated explainer video', 'whiteboard animation', 'motion graphics',
            'programmatic video', 'video as code', 'agent skills']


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
    return entry.get(f'{key}_{lang}', entry.get(key, '')) if lang != 'en' else entry.get(key, '')


def all_alternates(base, relative=''):
    return {**{HTML_LANG[lang]: base + LANG_PREFIX[lang] + relative for lang in LANGUAGES},
            'x-default': base + relative}


def lang_nav(alternatives, current_lang, separator=''):
    items = []
    for code in LANGUAGES:
        hreflang = HTML_LANG[code]
        current = ' aria-current="page"' if code == current_lang else ''
        items.append(f'<a href="{alternatives[hreflang]}" lang="{hreflang}" hreflang="{hreflang}"{current}>{LANG_LABELS[code]}</a>')
    return f'<nav aria-label="{with_traditional_copy(GUIDE_UI)[current_lang]["language"]}">{separator.join(items)}</nav>'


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


class PageImages(HTMLParser):
    """Read images from the HTML actually served, including the JPEG fallback in picture."""

    def __init__(self, page_url):
        super().__init__()
        self.page_url = page_url
        self.frames = set()
        self.posters = set()

    def handle_starttag(self, tag, attrs):
        if tag not in ('img', 'video'):
            return
        attrs = dict(attrs)
        if tag == 'img' and attrs.get('src') and (attrs.get('alt') or '').strip():
            self.frames.add(urljoin(self.page_url, attrs['src']))
        if tag == 'video' and attrs.get('poster'):
            self.posters.add(urljoin(self.page_url, attrs['poster']))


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
    # Several showcase players translate the title using its data attributes.
    original_title = re.search(r'<title\b[^>]*>', head, re.I)
    title_tag = original_title[0] if original_title else '<title>'
    tags = [f'{title_tag}{escape(title)}</title>', f'<meta name="description" content="{escape(description, quote=True)}">',
            f'<meta name="robots" content="{"noindex, follow" if noindex else "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">',
            f'<link rel="canonical" href="{escape(url, quote=True)}">', '<meta name="author" content="LeoGuoLabs">']
    if image_alt == SITE_IMAGE_ALT:
        image_alt = {'en': SITE_IMAGE_ALT, 'zh': 'Codex Film Studio 动画与影片风格',
                     LANGUAGE: 'Codex Film Studio 動畫與影片風格', 'ja': 'Codex Film Studio の映像スタイル',
                     'hi': 'Codex Film Studio की एनिमेशन और वीडियो शैलियाँ'}[lang]
    og = {'og:type': og_type, 'og:site_name': 'Codex Film Studio', 'og:title': title,
          'og:description': description, 'og:url': url, 'og:image': image,
          'og:image:alt': image_alt, 'og:locale': OG_LOCALE.get(lang, 'en_US')}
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
    cf_token = os.environ.get('CF_WEB_ANALYTICS_TOKEN', '').strip()
    if cf_token:
        beacon = json.dumps({'token': cf_token})
        tags.append(f'<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{escape(beacon, quote=True)}\'></script>')
    plausible_domain = os.environ.get('PLAUSIBLE_DOMAIN', '').strip()
    if plausible_domain:
        tags.append(f'<script defer data-domain="{escape(plausible_domain, quote=True)}" src="https://plausible.io/js/script.js"></script>')
    return re.sub(r'</head\s*>', lambda _: '\n' + '\n'.join(tags) + '\n</head>', source, count=1, flags=re.I)


def strings_file():
    return json.loads((ROOT/'catalog/strings.mjs').read_text().split('export default ',1)[1].strip().removesuffix(';'))


def schema(base, url, title, description, lang, date=None, items=None):
    graph = [
        {'@type': 'Person', '@id': base + '#author', 'name': 'LeoGuoLabs', 'url': AUTHOR, 'sameAs': AUTHOR_PROFILES},
        {'@type': 'WebSite', '@id': base + '#website', 'url': base, 'name': 'Codex Film Studio',
         'inLanguage': ['en', 'zh-CN', 'zh-Hant', 'ja', 'hi'],
         'publisher': {'@id': base + '#author'}, 'about': {'@id': base + '#software'}},
        {'@type': 'SoftwareSourceCode', '@id': base + '#software', 'name': 'Codex Film Studio',
         'description': strings_file()['en']['productDefinition'], 'url': base, 'codeRepository': REPO,
         'license': 'https://opensource.org/licenses/MIT', 'programmingLanguage': ['JavaScript', 'Python'],
         'runtimePlatform': ['Node.js', 'Python', 'FFmpeg'], 'keywords': KEYWORDS,
         'author': {'@id': base + '#author'}},
        {'@type': 'CollectionPage' if items else 'WebPage', '@id': url + '#page', 'url': url, 'name': title,
         'description': description, 'inLanguage': HTML_LANG.get(lang, 'en'),
         'isPartOf': {'@id': base + '#website'}, 'about': {'@id': base + '#software'}, 'author': {'@id': base + '#author'}}]
    if date: graph[-1]['dateModified'] = date
    if items:
        graph[-1]['mainEntity'] = {'@type': 'ItemList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': title, 'url': href} for i, (title, href) in enumerate(items)]}
    return graph


def credit(lang, date, source):
    updated_labels = {
        'en': 'Documentation updated',
        'zh': '文档更新',
        'ja': 'ドキュメント更新',
        'hi': 'दस्तावेज़ अपडेट',
    }
    source_labels = {
        'en': 'Source & revision history',
        'zh': '源码与修订记录',
        'ja': 'ソースと改訂履歴',
        'hi': 'सोर्स और संशोधन इतिहास',
    }
    updated_labels[LANGUAGE] = '文件更新'
    source_labels[LANGUAGE] = '原始碼與修訂記錄'
    label = updated_labels.get(lang, 'Documentation updated')
    time = f' · {label} <time datetime="{date}">{date}</time>' if date else ''
    return f'<p class="search-credit"><a href="{AUTHOR}">LeoGuoLabs</a>{time} · <a href="{source}">{source_labels.get(lang, "Source & revision history")} ↗</a></p>'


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
    if lang in ('zh', LANGUAGE):
        copy = (f'{total} 种风格均提供场景渲染器' if included == total
                else f'{total} 种风格，{included} 种提供场景渲染器')
        return traditional(copy) if lang == LANGUAGE else copy
    if lang == 'ja':
        return (f'全 {total} スタイルにシーンレンダラーを同梱' if included == total
                else f'{total} スタイル中 {included} 種にシーンレンダラーを同梱')
    if lang == 'hi':
        return (f'सभी {total} शैलियों में सीन रेंडरर शामिल हैं' if included == total
                else f'{total} शैलियाँ, {included} में सीन रेंडरर शामिल')
    return (f'All {total} styles include scene renderers' if included == total
            else f'{total} styles, {included} with scene renderers')


def capability_overview(catalog, lang):
    title = renderer_summary(catalog, lang)
    summary = escape(production_kit_summary(catalog, lang))
    if lang in ('zh', LANGUAGE):
        note = '制作包状态描述可复用工具。新题材仍需创作场景；公开样片、本地原工程与完整重建验证分别记录。'
        link = '比较原工程获取与重建范围'
    elif lang == 'ja':
        note = '準備状態は再利用可能なツールを示します。新しいテーマにはシーンの作成が必要です。公開サンプル・ローカル元プロジェクト・完全リビルド検証は個別に記録されています。'
        link = '元プロジェクトの入手性とリビルド範囲を比較する'
    elif lang == 'hi':
        note = 'पैकेज स्थिति पुन: प्रयोज्य टूल्स को दर्शाती है। नए विषयों के लिए सीन लिखना आवश्यक है; सार्वजनिक सैंपल, लोकल सोर्स बंडल और रीबिल्ड सत्यापन अलग-अलग दर्ज हैं।'
        link = 'सोर्स उपलब्धता और रीबिल्ड दायरे की तुलना करें'
    else:
        note = 'Readiness describes reusable tools. New subjects still need authored scenes. Public films, local source bundles and full rebuild verification are separate.'
        link = 'Compare source access and rebuild scope'
    if lang == LANGUAGE:
        note, link = traditional(note), traditional(link)
    return f'<section class="capability-overview" data-locale-section="capabilities" aria-labelledby="capability-title"><h3 id="capability-title">{title}</h3><p>{summary}</p><p>{note} <a href="{REPO}/blob/main/styles/README.md#capabilities--能力与网页">{link} →</a></p></section>'


def home_answers(lang, date, catalog, base):
    home = base + LANG_PREFIX.get(lang, '')
    case = home + 'cases/whiteboard-rebuild/'
    if lang in ('zh', LANGUAGE):
        heading = '如何用 Codex Film Studio 制作视频？'
        intro = '从选风格、编写场景到检查交付，先确认所选制作包和样片的实际范围。'
        qa = [
            ('如何用 Codex 开始制作？', '在 Codex 中打开完整仓库，描述主题、观众、风格、语言和时长。Agent 按仓库流程创建外部项目，准备依赖并执行制作与审阅；交付范围包括 MP4、可编辑工程和实际检查说明。', home+'#create', '创作入口'),
            ('已经有素材了，该用什么剪辑工具？', '只需剪去首尾，可以用在线裁剪工具。需要逐帧选切点，用时间线剪辑软件。若要同时改镜头、解说和字幕，并输出多个版本，可以在 Codex 可编辑工程中一起调整。', home + EDITOR_PATH, '按任务选择剪辑软件'),
            ('样片能原样复现吗？', '理论上可以。实际还原程度取决于模型能力、思考强度、参考信息的完整程度，以及可用素材和制作环境。通过对照样片、反复渲染和调整，可以逐步提高还原度。', case, '白板样片案例'),
            ('需要什么依赖和输入？', '完整仓库包含根脚本、风格和共享方法，单独复制 Skill 目录不够。依赖按风格检查；白板示例用 Node、Python 与 FFmpeg。新主题需脚本、可用素材、录音或可访问的语音服务。', case+'#inputs', '依赖与公开输入'),
            ('配音和 TTS 怎么处理？', '你可以直接导入已有录音。想用文字转语音（TTS）时，可以在制作要求里指定自己常用的工具，以及语言、音色和语速。仓库也附带可选的 Edge TTS 工具，合成时需要联网，无需个人 API 密钥。拿到配音后，先听发音和停顿，再按实际时长安排镜头与字幕，检查音画同步。复刻样片时优先复用原配音。', REPO+'/blob/main/methods/narration.md', '配音与 TTS 指南'),
            ('能在其他 Agent 中直接安装吗？', '原则上可以。只要 Agent 能读写项目文件、执行命令，并准备所需依赖，就可以使用这套工作室。克隆完整仓库，让 Agent 读取 AGENTS.md 和所选风格的制作指南；若它支持 Skill，也可按其加载方式使用仓库内的 codex-film。具体能完成哪些制作与检查，取决于该 Agent 的工具、权限和运行环境。', REPO+'#make-your-film', '开始使用')]
    elif lang == 'ja':
        heading = 'Codex Film Studio でどのように動画を制作しますか？'
        intro = 'スタイルを選び、シーンを構築し、選んだ制作キットやサンプルの実際の範囲に照らして成果物を確認します。'
        qa = [
            ('Codex で制作を始めるには？', 'Codex でリポジトリ全体を開き、テーマ・対象視聴者・スタイル・言語・尺を伝えます。Agent がワークフローに従って外部プロジェクトを作成し、依存関係を整えて制作・検証を行い、MP4・編集可能プロジェクト・実際のレビュー範囲を納品します。', home+'#create', '制作を始める'),
            ('既存の映像素材がある場合、どの編集ツールを使うべきですか？', '前後の不要部分を切るだけならオンライントリマーで十分です。テイク間でフレーム単位の切り替えを選ぶならタイムライン編集ソフトを使います。ナレーション付き映像を複数フォーマットで一括改訂したい場合は、カット・原稿・字幕をまとめて管理できる Codex プロジェクトが適しています。', home + EDITOR_PATH, '用途別に動画編集ソフトを選ぶ'),
            ('公開サンプルをそのまま再現できますか？', '原理的には可能です。再現度はモデルの能力や思考強度、参照情報の完全性、利用可能な素材と制作環境に依存します。サンプルと比較しながらレンダリングと調整を重ねることで精度を高められます。', case, 'ホワイトボード制作ウォークスルー'),
            ('どのような依存環境と入力が必要ですか？', 'ルートスクリプト・スタイル・共通メソッドを含むリポジトリ全体を使用してください（Skill フォルダだけのコピーでは不十分です）。ホワイトボードでは Node・Python・FFmpeg を使用します。新しいテーマには原稿、利用可能な素材、録音または音声サービスへのアクセスが必要です。', case+'#inputs', '依存環境と公開入力'),
            ('ナレーションや音声合成（TTS）はどう扱いますか？', '手元の録音をそのまま使えます。音声合成を使う場合は、普段使っているツールと言語、声、読み上げ速度を制作時に指定できます。同梱の Edge TTS ツールも利用できます。合成にはインターネット接続が必要ですが、個人の API キーは不要です。発音や間の取り方を耳で確かめ、音声の実際の長さに合わせてカットと字幕を配置し、再生してずれがないか確認します。サンプルを再現するときは元のナレーションを優先します。', REPO+'/blob/main/methods/narration.md', 'ナレーション＆TTSガイド'),
            ('他のコーディング Agent でも使えますか？', '原則として可能です。ファイルの読み書き・コマンド実行・依存環境の準備ができるコーディング Agent であれば利用できます。リポジトリ全体をクローンし、AGENTS.md と選択スタイルの制作ガイドを読ませてください。Skill に対応していればリポジトリ内の codex-film スキルも読み込めます。', REPO+'#make-your-film', 'はじめに')]
    elif lang == 'hi':
        heading = 'Codex Film Studio से वीडियो कैसे बनाएँ?'
        intro = 'एक शैली चुनें, दृश्य तैयार करें और पैकेज व सैंपल के वास्तविक दायरे के अनुसार अंतिम डिलीवरी की समीक्षा करें।'
        qa = [
            ('Codex के साथ शुरुआत कैसे करें?', 'Codex में पूरी रिपॉज़िटरी खोलें और विषय, दर्शक, शैली, भाषा और अवधि बताएँ। Agent प्रोजेक्ट वर्कफ़्लो के अनुसार बाहरी प्रोजेक्ट बनाता है, डिपेंडेंसी तैयार करता है, निर्माण व समीक्षा करता है, और MP4, संपादन-योग्य प्रोजेक्ट व वास्तविक समीक्षा विवरण सौंपता है।', home+'#create', 'फ़िल्म शुरू करें'),
            ('मौजूदा फुटेज के लिए कौन-सा वीडियो एडिटर चुनें?', 'केवल शुरुआत या अंत काटने के लिए ऑनलाइन ट्रिमर पर्याप्त है। टेक्स के बीच सटीक फ़्रेम चुनने के लिए टाइमलाइन एडिटर का उपयोग करें। यदि एक नैरेटेड फ़िल्म के कई संस्करणों में शॉट्स, स्क्रिप्ट और कैप्शन एक साथ संभालने हों, तो Codex प्रोजेक्ट सबसे उपयुक्त है।', home + EDITOR_PATH, 'वीडियो एडिटिंग सॉफ़्टवेयर चुनें'),
            ('क्या सैंपल फ़िल्म को हूबहू दोबारा बनाया जा सकता है?', 'सिद्धांत रूप में हाँ। परिणाम कितनी समानता रखता है यह मॉडल की क्षमता, संदर्भ की पूर्णता तथा उपलब्ध एसेट व वातावरण पर निर्भर करता है। सैंपल से तुलना करते हुए बार-बार रेंडर और सुधार करके सटीकता बढ़ाई जा सकती है।', case, 'व्हाइटबोर्ड सैंपल वॉकथ्रू'),
            ('किन डिपेंडेंसी और इनपुट की आवश्यकता होती है?', 'रूट स्क्रिप्ट्स, शैलियों और साझा विधियों सहित पूरा चेकआउट उपयोग करें; केवल Skill फ़ोल्डर कॉपी करना पर्याप्त नहीं है। व्हाइटबोर्ड के लिए Node, Python और FFmpeg चाहिए। नए विषयों के लिए स्क्रिप्ट, एसेट्स और रिकॉर्डिंग या वॉइस सर्विस आवश्यक है।', case+'#inputs', 'डिपेंडेंसी और सार्वजनिक इनपुट'),
            ('नैरेशन और TTS कैसे काम करते हैं?', 'आप अपनी रिकॉर्डिंग इस्तेमाल कर सकते हैं। अगर आप टेक्स्ट से आवाज़ बनाना चाहते हैं, तो ब्रीफ़ में अपना पसंदीदा TTS टूल, भाषा, आवाज़ और बोलने की गति बताएँ। रिपॉज़िटरी में Edge TTS का विकल्प भी है। इसके लिए इंटरनेट चाहिए, लेकिन व्यक्तिगत API कुंजी की ज़रूरत नहीं है। नैरेशन सुनकर उच्चारण और ठहराव जाँचें। फिर उसकी वास्तविक अवधि के हिसाब से शॉट और कैप्शन तय करें और वीडियो चलाकर उनका तालमेल जाँचें। सैंपल दोबारा बनाते समय उपलब्ध हो तो मूल नैरेशन इस्तेमाल करें।', REPO+'/blob/main/methods/narration.md', 'नैरेशन और TTS गाइड'),
            ('क्या इसे किसी अन्य कोडिंग Agent में इंस्टॉल कर सकते हैं?', 'सिद्धांत रूप में हाँ। कोई भी कोडिंग Agent जो प्रोजेक्ट फ़ाइलें पढ़-लिख सके, कमांड चला सके और डिपेंडेंसी तैयार कर सके, इस स्टूडियो का उपयोग कर सकता है। पूरी रिपॉज़िटरी क्लोन करें और Agent को AGENTS.md व चुनी गई शैली की प्रोडक्शन गाइड पढ़ने दें; यदि वह Skills का समर्थन करता है तो codex-film कौशल लोड करें।', REPO+'#make-your-film', 'शुरुआत करें')]
    else:
        heading = 'How do you make a video with Codex Film Studio?'
        intro = 'Choose a style, author the scenes and review the delivery against the actual scope of the package and sample.'
        qa = [
            ('How do I start with Codex?', 'Open the complete repository in Codex and describe the subject, audience, style, language and duration. The Agent follows the project workflow to create an external project, prepare dependencies, produce and review it. Delivery includes an MP4, editable project and actual review coverage.', home+'#create', 'Start a film'),
            ('Which video editor should I use for existing footage?', 'For a quick trim, use an online trimmer. Use a timeline editor to choose exact cuts between takes. For a narrated film with several editions, a Codex project can keep the shots, script and captions together.', home + EDITOR_PATH, 'Choose video editing software'),
            ('Can I reproduce a sample exactly?', 'In principle, yes. How closely the result matches depends on the model’s capabilities and reasoning effort, the completeness of the reference, and the available assets and production environment. Comparing renders with the sample and iterating on them can improve fidelity.', case, 'Whiteboard sample walkthrough'),
            ('What dependencies and inputs do I need?', 'Use the full checkout, including root scripts, styles and shared methods; copying the Skill directory alone is insufficient. Dependencies vary by style. Whiteboard uses Node, Python and FFmpeg. New subjects need a script, usable assets, recordings or access to a voice service.', case+'#inputs', 'Dependencies and public inputs'),
            ('How do narration and TTS work?', 'You can bring an existing recording. If you prefer text-to-speech (TTS), name your tool, language, voice and speaking rate in the brief. The repository also includes an optional Edge TTS tool that needs internet access and works without a personal API key. Listen for pronunciation and pauses, time the shots and captions to the finished audio, then check them in playback. When recreating a sample, reuse its original narration if available.', REPO+'/blob/main/methods/narration.md', 'Narration & TTS guide'),
            ('Can I install it in another Agent?', 'In principle, yes. A coding Agent that can read and write project files, run commands and prepare the required dependencies can use the studio. Clone the complete repository and have the Agent read AGENTS.md and the chosen style’s production guide. If it supports Skills, load the repo-local codex-film Skill using that Agent’s conventions. The production and review steps it can perform depend on its tools, permissions and runtime environment.', REPO+'#make-your-film', 'Getting started')]
    if lang == LANGUAGE:
        heading, intro = traditional(heading), traditional(intro)
        qa = [(traditional(q), traditional(answer), url, traditional(label)) for q, answer, url, label in qa]
    articles = ''.join(f'<article><h3>{escape(q)}</h3><p>{escape(a)} <a href="{escape(url, quote=True)}">{escape(label)} →</a></p></article>' for q, a, url, label in qa)
    return f'<section class="search-answers section-wrap" data-locale-section="answers" aria-labelledby="answers-title"><p class="eyebrow">{with_traditional_copy(HOME_LINKS_COPY)[lang]["guide_label"]}</p><h2 id="answers-title">{heading}</h2><p class="search-intro">{intro}</p><div class="answer-grid">{articles}</div>{credit(lang,date,REPO+"/commits/main/scripts/build_search.py")}</section>'


def static_cards(catalog, base, lang, strings):
    cards = []
    for style in catalog['styles']:
        name, description = loc(style, 'name', lang), loc(style, 'description', lang)
        href = base + style_route(style, lang)
        preview = loc(style, 'preview', lang) or style.get('preview', '') or style.get('poster', '')
        kind = strings['frame' if style.get('preview_kind') == 'frame' else 'sketch']
        sample = next((item for item in style.get('showcases', []) if item['access'] == 'release'), None)
        action = loc(sample, 'title', lang) if sample else strings['stylePage']
        badge = f'<span class="preview-kind">{escape(kind)}</span>' if style.get('preview_kind') != 'frame' else ''
        image = ''
        if preview:
            frame = action if sample else kind
            image = (f'<img src="{escape(base + preview)}" alt="{escape(name)} — {escape(frame)}" '
                     'width="960" height="540" loading="lazy" decoding="async">')
            choices = style.get('card_images')
            if choices and preview == style['preview']:
                prefix = urlsplit(base).path
                variants = f"{prefix}{choices['1x']} 1x, {prefix}{choices['2x']} 2x"
                image = f'<picture><source type="image/webp" srcset="{escape(variants)}">{image}</picture>'
        status = loc(catalog['statuses'][style['status']], 'name', lang)
        cards.append(f'''<article class="style-card">
<a class="card-open" href="{href}"><div class="card-art">{image}{badge}</div><div class="card-heading"><h3>{escape(name)}</h3></div><p class="card-description">{escape(description)}</p></a>
<div class="card-meta"><span>{escape(status)}</span></div>
<details class="card-capabilities"><summary>{escape(strings['cardCapabilities'])}</summary>{capability_facts(style, strings)}</details>
<div class="card-actions"><a class="card-page" href="{href}">{escape(action)} <span aria-hidden="true">→</span></a></div></article>''')
    return ''.join(cards)


def desk_clips(reel, catalog, lang, prefix, revision):
    entries = {style['id']: style for style in catalog['styles']}
    buttons = []
    for index, cut in enumerate(reel['cuts']):
        style = entries.get(cut['id']) or cut['stylePreview']
        name = escape(loc(style, 'name', lang))
        poster = (cut.get('thumbnail') or cut.get('poster') or loc(style, 'preview', lang)
                  or style.get('preview') or style.get('poster') or cut['stylePreview']['preview'])
        if not poster.startswith('https://'):
            poster = prefix + poster
            if revision:
                poster += '?v=' + quote(revision, safe='')
        buttons.append(
            f'<button type="button" class="desk-clip" data-shot="{escape(cut["id"])}" '
            f'aria-pressed="{str(index == 0).lower()}" title="{name}" disabled>'
            f'<img src="{escape(poster)}" width="128" height="72" alt="{name}" loading="lazy" decoding="async" fetchpriority="low">'
            f'<span><span class="desk-clip-no" aria-hidden="true">{index + 1:02d}</span>'
            f'<span class="desk-clip-name">{name}</span></span></button>')
    # A newly registered screening stays reachable while the next reel is being edited.
    edited = {cut['id'] for cut in reel['cuts']}
    for style in catalog['styles']:
        if style['id'] in edited:
            continue
        name = escape(loc(style, 'name', lang))
        poster = loc(style, 'preview', lang) or style.get('preview') or style.get('poster')
        art = f'<img src="{escape(prefix + poster)}" width="128" height="72" alt="{name}" loading="lazy" decoding="async" fetchpriority="low">' if poster else ''
        buttons.append(f'<a class="desk-clip" data-desk-extra="{escape(style["id"])}" '
                       f'href="{escape(prefix + style_route(style, lang))}">{art}<span>'
                       f'<span aria-hidden="true">↗</span><span class="desk-clip-name">{name}</span></span></a>')
    return ''.join(buttons)


def translate_home(source, strings):
    pattern = r'<([a-z][a-z0-9]*)([^>]*\bdata-i18n="([^"]+)"[^>]*)>.*?</\1>'
    source = re.sub(r'data-i18n-aria="([^"]+)" aria-label="[^"]*"', lambda m:
                    f'data-i18n-aria="{m[1]}" aria-label="{escape(strings[m[1]], quote=True)}"', source)
    return re.sub(pattern, lambda m: f'<{m[1]}{m[2]}>{strings[m[3]]}</{m[1]}>', source, flags=re.S)


def style_image(style, lang, output):
    """A registered preview that is actually in the artifact, else the site card."""
    for candidate in (loc(style, 'preview', lang), style.get('preview'), style.get('poster')):
        if candidate and output and (output / candidate).is_file():
            return candidate
    return None


def selection_sections(catalog):
    groups = json.loads((ROOT / 'catalog/style-selection.json').read_text())
    remaining = {style['id']: style for style in catalog['styles']}
    for group in groups:
        group['styles'] = [remaining.pop(style_id) for style_id in group['styles'] if style_id in remaining]
    if remaining:
        groups.append({
            'id': 'more-styles',
            'heading': 'More film styles',
            'heading_zh': '更多影片风格',
            'heading_ja': 'その他の映像スタイル',
            'heading_hi': 'अन्य फ़िल्म शैलियाँ',
            'advice': '',
            'advice_zh': '',
            'advice_ja': '',
            'advice_hi': '',
            'styles': list(remaining.values()),
        })
    return [group for group in groups if group['styles']]


GUIDE_UI = {
    'en': {'skip': 'Skip to content', 'library': 'Style library', 'language': 'Language'},
    'zh': {'skip': '跳转到正文', 'library': '风格片库', 'language': '语言'},
    'ja': {'skip': '本文へ移動', 'library': 'スタイルライブラリ', 'language': '言語'},
    'hi': {'skip': 'मुख्य सामग्री पर जाएँ', 'library': 'स्टाइल लाइब्रेरी', 'language': 'भाषा'},
}


CASE_UI = {
    'en': {
        'sample_label': 'Whiteboard / Public sample',
        'watch_short': 'Watch the three-minute sample',
        'download_mp4': 'Download the public MP4',
        'download_inputs': 'Download original inputs (including ASR record)',
        'wb_style': 'Whiteboard style page',
        'skip': 'Skip to content',
        'library': 'Style library',
        'walkthrough': 'Production walkthrough',
        'frame_alt': 'Whiteboard sample frame',
        'frame_cap': 'Published sample frame',
        'watch_obtain': 'Watch and obtain the inputs',
        'source_evidence': 'Source and evidence',
        'back': 'Back to the style library',
    },
    'zh': {
        'sample_label': '白板动画 / 公开样片',
        'watch_short': '观看三分钟样片',
        'download_mp4': '下载公开 MP4',
        'download_inputs': '下载原始输入（含 ASR 记录）',
        'wb_style': '白板风格页',
        'skip': '跳转到正文',
        'library': '风格片库',
        'walkthrough': '制作案例',
        'frame_alt': '白板样片剧照',
        'frame_cap': '已发布样片剧照',
        'watch_obtain': '观看与获取',
        'source_evidence': '源码与证据',
        'back': '返回风格片库',
    },
    'ja': {
        'sample_label': 'ホワイトボード / 公開サンプル',
        'watch_short': '3分間のサンプル映像を見る',
        'download_mp4': '公開 MP4 をダウンロード',
        'download_inputs': 'オリジナル入力（ASR 記録を含む）をダウンロード',
        'wb_style': 'ホワイトボードのスタイルページ',
        'skip': '本文へ移動',
        'library': 'スタイルライブラリ',
        'walkthrough': '制作ウォークスルー',
        'frame_alt': 'ホワイトボード・サンプル映像フレーム',
        'frame_cap': '公開サンプルの映像フレーム',
        'watch_obtain': '視聴と入力素材の入手',
        'source_evidence': 'ソースコードと検証根拠',
        'back': 'スタイルライブラリに戻る',
    },
    'hi': {
        'sample_label': 'व्हाइटबोर्ड / सार्वजनिक नमूना',
        'watch_short': 'तीन-मिनट का सैंपल देखें',
        'download_mp4': 'सार्वजनिक MP4 डाउनलोड करें',
        'download_inputs': 'मूल इनपुट डाउनलोड करें (ASR रिकॉर्ड सहित)',
        'wb_style': 'व्हाइटबोर्ड स्टाइल पेज',
        'skip': 'मुख्य सामग्री पर जाएँ',
        'library': 'स्टाइल लाइब्रेरी',
        'walkthrough': 'प्रोडक्शन वॉकथ्रू',
        'frame_alt': 'व्हाइटबोर्ड सैंपल फ़्रेम',
        'frame_cap': 'प्रकाशित सैंपल फ़्रेम',
        'watch_obtain': 'देखें और इनपुट प्राप्त करें',
        'source_evidence': 'सोर्स और साक्ष्य',
        'back': 'स्टाइल लाइब्रेरी पर वापस जाएँ',
    },
}


def guide_brand(home, prefix, version):
    return (f'<a class="footer-brand studio-brand-lockup" href="{home}">'
            f'<img class="studio-brand-logo" src="{prefix}catalog/brand/studio-logo.svg{version}" '
            'width="48" height="48" alt=""><span>CODEX FILM STUDIO</span></a>')


def render_case(case, base, prefix, lang, date, revision, style_urls):
    ui = with_traditional_copy(CASE_UI)[lang]
    content = case[lang]
    relative = 'cases/' + case['id'] + '/'
    home = base + LANG_PREFIX.get(lang, '')
    url = home + relative
    alternatives = all_alternates(base, relative)
    title = content['title'] + ' | Codex Film Studio'
    version = '?v=' + revision if revision else ''
    sections = []
    for section in content['sections']:
        body = ''.join('<p>' + escape(p) + '</p>' for p in section['paragraphs'])
        if section.get('code'): body += '<pre><code>' + escape(section['code']) + '</code></pre>'
        sections.append(f'<section id="{section["id"]}"><h2>{escape(section["heading"])}</h2>{body}</section>')
    manifest = json.loads((ROOT / case['media']['manifest']).read_text())['editions'][case['media']['edition']]
    whiteboard = style_urls['whiteboard'].split('#')[0]
    resources = [(whiteboard + '#screening', ui['watch_short']),
                 (manifest['video']['url'], ui['download_mp4']),
                 (manifest['inputs']['url'], ui['download_inputs']),
                 (whiteboard + '#production-notes', ui['wb_style'])]
    links = ''.join(f'<li><a href="{escape(href, quote=True)}">{escape(label)} ↗</a></li>' for href,label in resources)
    sources = ''.join(f'<li><a href="{escape(s["url"], quote=True)}">{escape(s.get(lang, s["en"]))} ↗</a></li>' for s in case['sources'])
    page = f'''<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#101816"><link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}"><link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}"><link rel="stylesheet" href="{prefix}catalog/brand.css{version}"></head><body class="guide-page">
<a class="skip-link" href="#case">{ui['skip']}</a><header class="guide-header section-wrap">{guide_brand(home, prefix, version)}<div class="studio-header-actions">{lang_nav(alternatives, lang)}<a class="studio-x-link" href="{AUTHOR}">@LeoGuoLabs</a></div></header>
<main id="case" class="section-wrap"><nav class="breadcrumbs"><a href="{home}">{ui['library']}</a> / {ui['walkthrough']}</nav><section class="guide-hero"><div><p class="eyebrow">{ui['sample_label']}</p><h1>{escape(content['title'])}</h1><p class="guide-description">{escape(content['description'])}</p>{credit(lang,date,REPO+'/commits/main/catalog/case-studies.json')}</div><figure><img src="{prefix}docs/readme/frames/whiteboard.jpg" alt="{ui['frame_alt']}"><figcaption>{ui['frame_cap']}</figcaption></figure></section><article class="case-body"><section><h2>{ui['watch_obtain']}</h2><ul>{links}</ul></section>{''.join(sections)}<section><h2>{ui['source_evidence']}</h2><ul>{sources}</ul></section></article></main><footer class="footer section-wrap"><a href="{home}">← {ui['back']}</a><a href="{REPO}">GitHub ↗</a></footer></body></html>'''
    graph = schema(base,url,title,content['description'],lang,date)
    graph.append({'@type':'BreadcrumbList','itemListElement':[
        {'@type':'ListItem','position':1,'name':ui['library'],'item':home},
        {'@type':'ListItem','position':2,'name':content['title'],'item':url}]})
    return metadata(page,title,content['description'],url,base+'catalog/social-card.jpg',lang,alternatives,graph)


SELECTION_UI = {
    'en': {
        'heading': 'How to Choose an Animation Style for Your Codex Film',
        'intro': 'Start with what the viewer needs to see. Revealing the inside of a microphone, proving that two shapes have equal area and staging a folktale call for different kinds of motion. Pick the question closest to yours.',
        'desc': 'Compare animation styles for a Codex film by subject, from hand-drawn math and engineering cutaways to paper theatre, stop-motion and animated prints.',
        'next': 'Make a film with Codex using your chosen style',
        'jump': 'Jump to a subject',
        'caption': 'Frame from the Line Cutaway film',
    },
    'zh': {
        'heading': '如何为你的 Codex 影片选择动画风格',
        'intro': '先写下观众看完要弄懂什么。解释麦克风的结构、证明两个图形等面积、把民间故事演成皮影戏，需要三种不同的画法。选一个接近的题材，比较画面怎样把它讲清楚。',
        'desc': '按题材比较 Codex 影片风格，查找手绘讲解、工程剖面、科普、实拍、纸艺和版画的制作方法。',
        'next': '选好风格后，开始用 Codex 制作影片',
        'jump': '按题材跳转',
        'caption': '线稿剖面样片剧照',
    },
    'ja': {
        'heading': 'Codex 映像のテーマに合うアニメーションスタイルの選び方',
        'intro': '視聴者に何を見せたいかから始めましょう。マイクの内部構造を明かすこと、2つの図形の等積を証明すること、民話を影絵で演じることでは求められる動きが異なります。作りたいテーマに最も近い問いを選んで比較してください。',
        'desc': '手描きの数学解説や工学断面図から、ペーパーシアター、ストップモーション、版画アニメーションまで、テーマ別に Codex の映像スタイルを比較します。',
        'next': '選んだスタイルで Codex 映像制作を始める',
        'jump': 'テーマへ移動',
        'caption': '『線画カットアウェイ』サンプル映像のフレーム',
    },
    'hi': {
        'heading': 'अपनी Codex फ़िल्म के लिए सही एनिमेशन शैली कैसे चुनें',
        'intro': 'उस बात से शुरू करें जो दर्शक को समझनी है। माइक्रोफ़ोन के अंदर की संरचना दिखाना, दो आकृतियों का बराबर क्षेत्रफल सिद्ध करना और लोककथा को कठपुतली मंच पर उतारना — तीनों अलग तरह की गति माँगते हैं। अपने विषय के सबसे क़रीबी प्रश्न को चुनें।',
        'desc': 'हैंड-ड्रॉन गणित और इंजीनियरिंग कटअवे से लेकर पेपर थिएटर, स्टॉप-मोशन और प्रिंट एनिमेशन तक — विषय के अनुसार Codex फ़िल्म शैलियों की तुलना करें।',
        'next': 'अपनी चुनी हुई शैली में Codex के साथ फ़िल्म बनाएँ',
        'jump': 'विषय पर जाएँ',
        'caption': 'लाइन कटअवे फ़िल्म का एक फ़्रेम',
    },
}


def render_selection(groups, content, base, prefix, lang, date, revision):
    ui = with_traditional_copy(SELECTION_UI)[lang]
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
            url = base + style_route(style, lang)
            items.append((name, url))
            style_copy = content[style['id']].get(lang) or content[style['id']]['en']
            reason = style_copy['use']
            choices.append(f'<li><a href="{url}">{escape(name)}</a> — {escape(reason)}</li>')
        sections.append(f'<section id="{anchor}"><h2>{question}</h2>{paragraph}<ul>{"".join(choices)}</ul></section>')
    home = base + LANG_PREFIX.get(lang, '')
    body = (f'<nav aria-label="{ui["jump"]}"><ul>{"".join(jump_links)}</ul></nav>'
            + ''.join(sections) + f'<p><a href="{home}guides/make-a-film-with-codex/">{ui["next"]} →</a></p>')
    return field_guide(base, prefix, lang, date, revision, SELECTION_PATH, ui['heading'], ui['desc'], ui['intro'], body,
                       'line-cutaway', ui['caption'], 'catalog/style-selection.json', items)


STYLE_FINDER_PATH = 'tools/style-finder/'
RETIMER_PATH = 'tools/srt-subtitle-retimer/'
SCRIPT_TIMER_PATH = 'tools/explainer-script-timer/'
RELEASE_DOWNLOAD_PREFIX = REPO + '/releases/download/'


def rewrite_media_url(url, media_origin=''):
    """Rebase GitHub Release MP4 downloads onto a crawlable media origin (e.g. Cloudflare R2)."""
    origin = (media_origin or '').strip().rstrip('/')
    if origin and isinstance(url, str) and url.startswith(RELEASE_DOWNLOAD_PREFIX):
        return origin + '/' + url[len(RELEASE_DOWNLOAD_PREFIX):]
    return url


def render_table(table):
    if not table:
        return ''
    caption = f'<caption>{escape(table["caption"])}</caption>' if table.get('caption') else ''
    headers = ''.join(f'<th scope="col">{escape(col)}</th>' for col in table.get('headers', []))
    rows = []
    for row in table.get('rows', []):
        if not row:
            continue
        cells = f'<th scope="row">{escape(row[0])}</th>' + ''.join(f'<td>{escape(cell)}</td>' for cell in row[1:])
        rows.append(f'<tr>{cells}</tr>')
    return (f'<div class="guide-table-wrap"><table class="guide-table">{caption}'
            f'<thead><tr>{headers}</tr></thead><tbody>{"".join(rows)}</tbody></table></div>')

STYLE_FINDER_COPY = {
    'en': {
        'tool_header': 'Interactive studio tool · {count} styles',
        'any_agent': 'Any coding agent',
        'selected': 'Selected',
        'ratios': ['Landscape', 'Vertical', 'Square'],
        'languages': ['English', 'Simplified Chinese', 'Traditional Chinese', 'Japanese', 'Hindi'],
        'brief': ('Using {agent}, open the Codex Film Studio repository and follow AGENTS.md, DIRECTOR.md, TECHNIQUE.md and styles/{id}/STYLE.md.\n'
                  '\n'
                  'Make a {duration}-second film about {topic} in the {style} style, with {language} narration and captions.\n'
                  '- Aspect ratio: {ratio}\n'
                  '- Create an independent project outside the repository with scripts/new_film.py.\n'
                  '- Write original narration, create the drawings and time captions to the recorded audio.\n'
                  '- Review the images, motion and audio sync. Deliver the MP4 and editable project, and describe what you checked.'),
        'heading': '76-Style Film Finder & Universal AI Agent Prompt Generator',
        'description': 'Filter 76 open-source animation styles by subject and generate a ready-to-paste video production prompt for OpenAI Codex, Claude Code, Cursor, Windsurf or Gemini CLI.',
        'intro': 'Not limited to one agent: pick your coding agent (Codex, Claude Code, Cursor, Windsurf, Gemini CLI), filter all 76 open-source styles by subject, and copy a structured production brief ready to run.',
        'agent_label': 'Coding Agent',
        'group_label': 'Subject / visual family',
        'all_groups': 'All 76 styles',
        'search_label': 'Filter by keyword (e.g. whiteboard, map, puppet, pixel)',
        'topic_label': 'Your film subject',
        'topic_placeholder': 'How a pulley reduces mechanical effort',
        'duration_label': 'Duration (seconds)',
        'ratio_label': 'Aspect ratio',
        'lang_label': 'Prompt, narration & caption language',
        'selected_label': 'Selected style',
        'prompt_label': 'Universal Agent Brief (copy & paste into your agent)',
        'copy': 'Copy prompt',
        'edit_prompt': 'Edit prompt',
        'change_style': 'Change style',
        'no_script': 'Open a sample below. Turn on JavaScript to customize a prompt.',
        'manual_copy': 'The prompt is selected. Use Copy on your device.',
        'copied': 'Prompt copied to clipboard.',
        'open_style': 'Open style page →',
        'count': '{n} matching styles',
        'how_h': 'Works with any coding agent that reads files and runs commands',
        'how_p': 'Clone the Codex Film Studio repository locally and open it in OpenAI Codex, Claude Code, Cursor, Windsurf, or Gemini CLI. Paste the generated brief above: the agent reads AGENTS.md, DIRECTOR.md, TECHNIQUE.md and the chosen style guide, creates an independent project outside the repo, renders the MP4, inspects stills and audio sync, and delivers the editable project.',
        'next_compare': 'Compare AI Coding Agents vs Remotion, Manim & AI Video Generators',
        'next_make': 'Complete guide: make animated videos with any coding agent',
    },
    'zh': {
        'tool_header': '交互工具 · {count} 种风格',
        'any_agent': '任意编程助手',
        'selected': '已选',
        'ratios': ['横屏', '竖屏', '方形'],
        'languages': ['英语', '简体中文', '繁体中文', '日语', '印地语'],
        'brief': ('请使用「{agent}」打开 Codex Film Studio 仓库，阅读 AGENTS.md、DIRECTOR.md、TECHNIQUE.md 和 styles/{id}/STYLE.md。\n'
                  '\n'
                  '请用「{style}」风格制作一部关于「{topic}」的影片，时长 {duration} 秒，旁白和字幕使用{language}。\n'
                  '- 画幅比例为 {ratio}。\n'
                  '- 用 scripts/new_film.py 在仓库外创建独立项目。\n'
                  '- 创作原创旁白和画面，按实际录音时间对齐字幕。\n'
                  '- 检查画面、动作和音画同步，交付 MP4 与可编辑工程，并说明实际检查了哪些内容。'),
        'heading': '76 种动画风格选型器 & 通用 AI Agent 视频 Prompt 生成器',
        'description': '按题材筛选 76 种开源动画风格，一键生成适用于 OpenAI Codex、Claude Code、Cursor、Windsurf、Gemini CLI 等任意 Coding Agent 的标准视频制作简报。',
        'intro': '不限于 Codex：选择你正在使用的任意 AI Coding Agent（Codex / Claude Code / Cursor / Windsurf / Gemini CLI），按题材筛选 76 种开源风格，并一键生成可直接粘贴执行的标准制作 Prompt。',
        'agent_label': '选择 Coding Agent',
        'group_label': '题材 / 视觉大类',
        'all_groups': '全部 76 种风格',
        'search_label': '关键词筛选（如 白板、皮影、地图、像素、浮世绘）',
        'topic_label': '你的影片主题',
        'topic_placeholder': '向初学者讲清滑轮组如何省力',
        'duration_label': '目标时长（秒）',
        'ratio_label': '画幅比例',
        'lang_label': '提示词、旁白与字幕语言',
        'selected_label': '当前选中风格',
        'prompt_label': '通用 Agent 制作简报（直接复制发给你的 Agent）',
        'copy': '一键复制 Prompt',
        'edit_prompt': '编辑提示词',
        'change_style': '更换风格',
        'no_script': '可以直接打开下方的样片。要编辑提示词，请启用 JavaScript。',
        'manual_copy': '已选中提示词，请用设备上的复制功能。',
        'copied': '已复制 Prompt 到剪贴板。',
        'open_style': '打开独立风格页 →',
        'count': '共匹配 {n} 种风格',
        'how_h': '支持所有能读写文件并执行命令的 AI Agent',
        'how_p': '在本地克隆 Codex Film Studio 仓库后，使用 OpenAI Codex、Claude Code、Cursor、Windsurf 或 Gemini CLI 打开仓库目录，直接粘贴上方生成的制作简报。Agent 会自动阅读 AGENTS.md 与所选风格规范，在仓库外创建独立工程并交付 MP4 与可编辑源码。',
        'next_compare': 'AI Coding Agent 对比 Remotion、Manim 与黑盒 AI 视频工具',
        'next_make': '完整教程：用任意 AI Coding Agent 制作动画视频',
    },
    'ja': {
        'tool_header': '制作ツール · {count} 種のスタイル',
        'any_agent': '任意のコーディングエージェント',
        'selected': '選択中',
        'ratios': ['横長', '縦長', '正方形'],
        'languages': ['英語', '簡体字中国語', '繁体字中国語', '日本語', 'ヒンディー語'],
        'brief': ('{agent}で Codex Film Studio リポジトリを開き、AGENTS.md、DIRECTOR.md、TECHNIQUE.md、styles/{id}/STYLE.md を読んでください。\n'
                  '\n'
                  '「{topic}」をテーマに「{style}」スタイルで {duration} 秒の映像を制作してください。ナレーションと字幕の言語は{language}です。\n'
                  '- 画面比率は {ratio} です。\n'
                  '- scripts/new_film.py でリポジトリの外に独立したプロジェクトを作成してください。\n'
                  '- ナレーションと絵を新規に制作し、収録音声に字幕を合わせてください。\n'
                  '- 画面、動き、音声の同期を確認し、MP4 と編集可能なプロジェクトを実際の確認内容とともに納品してください。'),
        'heading': '76 種の動画スタイル診断 ＆ 汎用 AI Agent プロンプト生成器',
        'description': '76 種類のオープンソース動画スタイルをテーマ別に絞り込み、Codex・Claude Code・Cursor・Windsurf・Gemini CLI でそのまま使える制作プロンプトを生成。',
        'intro': '特定の Agent に限定されません。お使いの AI コーディング Agent とテーマを選び、76 種のスタイルから最適な画法を見つけて実行用ブリーフをワンクリックで生成できます。',
        'agent_label': '使用する Coding Agent',
        'group_label': 'テーマ / ビジュアル分類',
        'all_groups': '全 76 スタイル',
        'search_label': 'キーワード検索（例：ホワイトボード、影絵、地図、ピクセル）',
        'topic_label': '動画のテーマ',
        'topic_placeholder': '滑車が力を減らす仕組みを初心者向けに解説する',
        'duration_label': '尺（秒）',
        'ratio_label': 'アスペクト比',
        'lang_label': 'プロンプト・ナレーション・字幕の言語',
        'selected_label': '選択中のスタイル',
        'prompt_label': '汎用 Agent 制作ブリーフ（コピーしてそのまま実行）',
        'copy': 'プロンプトをコピー',
        'edit_prompt': 'プロンプトを編集',
        'change_style': 'スタイルを変更',
        'no_script': '下のリンクから作品を開けます。プロンプトを編集するには JavaScript を有効にしてください。',
        'manual_copy': '選択したプロンプトを端末のコピー機能でコピーしてください。',
        'copied': 'クリップボードにコピーしました。',
        'open_style': 'スタイルページを開く →',
        'count': '{n} 件のスタイルが一致',
        'how_h': 'あらゆるコーディング Agent で動作します',
        'how_p': 'リポジトリをクローンして OpenAI Codex、Claude Code、Cursor、Windsurf、Gemini CLI のいずれかで開き、上のプロンプトを貼り付けるだけで、独立プロジェクトの構築から MP4 レンダリングと品質チェックまで自動実行されます。',
        'next_compare': 'AI コーディング Agent 動画制作 vs Remotion・Manim・AI動画生成',
        'next_make': '完全ガイド：AI コーディング Agent でアニメーション動画を制作する',
    },
    'hi': {
        'tool_header': 'इंटरैक्टिव टूल · {count} शैलियाँ',
        'any_agent': 'कोई भी कोडिंग एजेंट',
        'selected': 'चयनित',
        'ratios': ['क्षैतिज', 'लंबवत', 'वर्गाकार'],
        'languages': ['अंग्रेज़ी', 'सरलीकृत चीनी', 'पारंपरिक चीनी', 'जापानी', 'हिन्दी'],
        'brief': ('कोडिंग टूल के लिए {agent} चुनें। उसमें Codex Film Studio की रिपॉज़िटरी खोलें और AGENTS.md, DIRECTOR.md, TECHNIQUE.md तथा styles/{id}/STYLE.md पढ़ें।\n'
                  '\n'
                  'विषय “{topic}” पर “{style}” शैली में {duration} सेकंड की फ़िल्म बनाएँ। नैरेशन और सबटाइटल की भाषा {language} रखें।\n'
                  '- फ़्रेम का अनुपात {ratio} रखें।\n'
                  '- scripts/new_film.py से रिपॉज़िटरी के बाहर एक स्वतंत्र प्रोजेक्ट बनाएँ।\n'
                  '- मौलिक नैरेशन लिखें, नए चित्र बनाएँ और सबटाइटल को रिकॉर्ड की गई आवाज़ से मिलाएँ।\n'
                  '- चित्र, गति और ध्वनि का तालमेल जाँचें। अंतिम MP4 और संपादन योग्य प्रोजेक्ट दें और बताएँ कि आपने क्या जाँचा।'),
        'heading': '76-स्टाइल फ़िल्म फ़ाइंडर और यूनिवर्सल AI एजेंट प्रॉम्प्ट जनरेटर',
        'description': '76 ओपन-सोर्स एनिमेशन शैलियों को विषय के अनुसार फ़िल्टर करें और OpenAI Codex, Claude Code, Cursor, Windsurf या Gemini CLI के लिए रेडी-टू-पेस्ट वीडियो ब्रीफ़ बनाएँ।',
        'intro': 'केवल एक एजेंट तक सीमित नहीं: अपना कोडिंग एजेंट चुनें, सभी 76 ओपन-सोर्स शैलियों में से सही शैली चुनें और तुरंत कॉपी-पेस्ट करने योग्य प्रोडक्शन ब्रीफ़ पाएँ।',
        'agent_label': 'कोडिंग एजेंट चुनें',
        'group_label': 'विषय / विज़ुअल श्रेणी',
        'all_groups': 'सभी 76 शैलियाँ',
        'search_label': 'कीवर्ड से खोजें (जैसे whiteboard, puppet, map)',
        'topic_label': 'आपकी फ़िल्म का विषय',
        'topic_placeholder': 'पुली (घिरनी) से बल कैसे कम होता है',
        'duration_label': 'अवधि (सेकंड)',
        'ratio_label': 'आस्पेक्ट रेशियो',
        'lang_label': 'प्रॉम्प्ट, नैरेशन और सबटाइटल की भाषा',
        'selected_label': 'चयनित शैली',
        'prompt_label': 'यूनिवर्सल एजेंट ब्रीफ़ (कॉपी कर अपने एजेंट में पेस्ट करें)',
        'copy': 'प्रॉम्प्ट कॉपी करें',
        'edit_prompt': 'प्रॉम्प्ट बदलें',
        'change_style': 'शैली बदलें',
        'no_script': 'नीचे दिए गए नमूने देखें। प्रॉम्प्ट बदलने के लिए JavaScript चालू करें।',
        'manual_copy': 'प्रॉम्प्ट चुना गया है। अपने डिवाइस पर कॉपी विकल्प इस्तेमाल करें।',
        'copied': 'प्रॉम्प्ट कॉपी हो गया।',
        'open_style': 'स्टाइल पेज खोलें →',
        'count': '{n} मिलती-जुलती शैलियाँ',
        'how_h': 'हर कोडिंग एजेंट के साथ काम करता है',
        'how_p': 'रिपॉज़िटरी क्लोन कर OpenAI Codex, Claude Code, Cursor, Windsurf या Gemini CLI में खोलें और ऊपर दिया गया प्रॉम्प्ट पेस्ट करें। एजेंट स्वतंत्र प्रोजेक्ट बनाकर MP4 और संपादन-योग्य फ़ाइलें डिलीवर करता है।',
        'next_compare': 'AI कोडिंग एजेंट्स बनाम Remotion, Manim और AI वीडियो जनरेटर',
        'next_make': 'पूरी गाइड: किसी भी कोडिंग एजेंट से एनिमेटेड वीडियो कैसे बनाएँ',
    },
}


def render_style_finder(groups, base, prefix, lang, date, revision):
    translations = with_traditional_copy(STYLE_FINDER_COPY)
    c = translations[lang]
    home = base + LANG_PREFIX[lang]
    style_items = []
    group_pills = [f'<button type="button" class="sf-pill active" data-group="all">{escape(c["all_groups"])}</button>']
    for idx, group in enumerate(groups):
        gtitle = loc(group, 'heading', lang)
        gid = f'g{idx}'
        group_pills.append(f'<button type="button" class="sf-pill" data-group="{gid}">{escape(gtitle)} <span>{len(group["styles"])}</span></button>')
        for s in group['styles']:
            preview = s.get('preview') or f'docs/readme/frames/{s["id"]}.jpg'
            img_url = prefix + preview if not preview.startswith(('http://', 'https://', '/')) else preview
            style_items.append({
                'id': s['id'],
                'name': loc(s, 'name', lang),
                'names': {code: loc(s, 'name', code) for code in LANGUAGES},
                'desc': loc(s, 'description', lang),
                'group': gid,
                'groupName': gtitle,
                'img': img_url,
                'url': base + style_route(s, lang),
            })
    items_json = json.dumps(style_items, ensure_ascii=False).replace('<', '\\u003c')
    copy_json = json.dumps({
        'copied': c['copied'],
        'manualCopy': c['manual_copy'],
        'editPrompt': c['edit_prompt'],
        'count': c['count'],
        'openStyle': c['open_style'],
        'selected': c['selected'],
        'prompts': {
            code: {
                'brief': translations[code]['brief'],
                'anyAgent': translations[code]['any_agent'],
                'defaultTopic': translations[code]['topic_placeholder'],
                'language': translations[code]['languages'][index],
                'langTag': HTML_LANG[code],
            } for index, code in enumerate(LANGUAGES)
        },
    }, ensure_ascii=False).replace('<', '\\u003c')
    language_options = ''.join(
        f'<option value="{code}"{" selected" if code == lang else ""}>{escape(label)}</option>'
        for code, label in zip(LANGUAGES, c['languages']))
    sample_links = ''.join(
        f'<li id="style-{escape(item["id"])}"><a href="{escape(item["url"])}">{escape(item["name"])}</a></li>'
        for item in style_items)
    tool_html = f"""<style>
.tool-hero{{padding:12px 0 32px;border-bottom:1px solid var(--line);margin-bottom:28px}}
.tool-eyebrow{{display:inline-flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);font-weight:600;margin:0 0 12px}}
.tool-hero h1{{font-family:var(--serif);font-weight:400;font-size:clamp(30px,3.6vw,50px);line-height:1.12;letter-spacing:-.03em;margin:0 0 12px;max-width:26ch}}
.tool-hero .tool-intro{{font-size:16px;line-height:1.7;color:var(--muted);max-width:74ch;margin:0 0 12px}}
.sf-workbench{{display:grid;grid-template-columns:minmax(0,1fr);gap:28px;align-items:start;margin-bottom:56px}}
.sf-browser{{min-width:0}}
.sf-toolbar{{background:var(--panel);border:1px solid #b5c7a038;border-radius:10px;padding:16px;margin-bottom:18px;display:flex;flex-direction:column;gap:14px}}
.sf-search-row{{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}}
.sf-search-box{{flex:1;min-width:min(220px,100%);display:flex;align-items:center;gap:10px;background:#09110d;border:1px solid #b5c7a055;border-radius:6px;padding:9px 13px}}
.sf-search-box:focus-within{{border-color:var(--accent)}}
.sf-search-box input{{width:100%;background:none;border:0;color:var(--ink);font-size:14px;outline:none}}
.sf-search-box input::placeholder{{color:var(--muted)}}
.sf-count{{font-size:12px;color:var(--green);font-weight:600;margin:0;white-space:nowrap}}
.sf-pills{{display:flex;flex-wrap:wrap;gap:7px}}
.sf-pill{{background:#223028;border:1px solid #b5c7a038;border-radius:999px;padding:6px 12px;font-size:12px;color:var(--muted);line-height:1.35;transition:background .15s,border-color .15s,color .15s}}
.sf-pill span{{opacity:.65;margin-left:3px;font-variant-numeric:tabular-nums}}
.sf-pill:hover{{color:var(--ink);border-color:var(--green)}}
.sf-pill.active{{background:#d2ddc5;border-color:#d2ddc5;color:#142119;font-weight:600}}
.sf-cards{{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}}
.sf-card{{display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:8px;overflow:hidden;cursor:pointer;transition:transform .16s,border-color .16s,box-shadow .16s}}
.sf-card:hover{{transform:translateY(-2px);border-color:#b5c7a070}}
.sf-card.active{{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent),0 10px 28px #00000055}}
.sf-thumb{{position:relative;aspect-ratio:16/9;background:#0c1411;overflow:hidden}}
.sf-thumb img{{width:100%;height:100%;object-fit:cover;transition:transform .35s}}
.sf-card:hover .sf-thumb img{{transform:scale(1.04)}}
.sf-badge{{position:absolute;top:8px;right:8px;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:3px 7px;border-radius:4px;background:var(--accent);color:#141a17;opacity:0;transform:scale(.9);transition:opacity .15s,transform .15s}}
.sf-card.active .sf-badge{{opacity:1;transform:none}}
.sf-card-body{{padding:12px 13px 13px;display:flex;flex-direction:column;gap:6px;flex:1}}
.sf-card-head{{display:flex;align-items:baseline;justify-content:space-between;gap:8px}}
.sf-card-head strong{{font-size:14px;font-weight:600;line-height:1.3;color:var(--ink)}}
.sf-card-id{{font:11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--green);opacity:.85}}
.sf-card-desc{{margin:0;font-size:12px;line-height:1.55;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}}
.sf-card-foot{{margin-top:auto;padding-top:6px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere}}
.sf-card-foot a{{font-size:12px;color:var(--accent);text-decoration:none}}
.sf-card-foot a:hover{{text-decoration:underline;text-underline-offset:3px}}
.sf-composer{{background:var(--panel);border:1px solid #b5c7a047;border-radius:10px;overflow:hidden;box-shadow:0 20px 50px #00000040}}
.sf-preview-bar{{position:relative;aspect-ratio:16/9;background:#09110d;overflow:hidden;border-bottom:1px solid var(--line)}}
.sf-preview-bar img{{width:100%;height:100%;object-fit:cover}}
.sf-preview-overlay{{position:absolute;inset:auto 0 0;padding:28px 16px 12px;background:linear-gradient(transparent,#09110de8);display:flex;align-items:end;justify-content:space-between;gap:12px}}
.sf-preview-overlay h2{{font-family:var(--serif);font-size:22px;line-height:1.15;margin:0;color:var(--ink)}}
.sf-preview-overlay a{{font-size:12px;color:var(--accent);white-space:nowrap}}
.sf-composer-body{{padding:18px;display:flex;flex-direction:column;gap:14px}}
.sf-field-label{{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:0 0 6px;font-weight:600}}
.sf-chips{{display:flex;flex-wrap:wrap;gap:6px}}
.sf-chip{{background:#223028;border:1px solid #ffffff1c;border-radius:6px;padding:6px 10px;font-size:12px;color:var(--ink);transition:all .15s}}
.sf-chip:hover{{border-color:var(--green)}}
.sf-chip.active{{background:var(--accent);border-color:var(--accent);color:#141a17;font-weight:650}}
.sf-form-row{{display:grid;grid-template-columns:1fr 1fr;gap:10px}}
.sf-composer input,.sf-composer select{{width:100%;padding:9px 11px;border-radius:6px;border:1px solid #b5c7a047;background:#09110d;color:var(--ink);font-size:13px}}
.sf-composer input:focus,.sf-composer select:focus{{outline:none;border-color:var(--accent)}}
.sf-prompt-box{{background:#09110d;border:1px solid var(--line);border-radius:8px;padding:12px;width:100%;min-height:165px;resize:vertical;color:#dce6d5;font:12.5px/1.65 ui-monospace,SFMono-Regular,Menlo,monospace}}
.sf-copy-btn{{width:100%;min-height:44px;border-radius:6px;background:var(--accent);color:#141a17;font-size:14px;font-weight:700;letter-spacing:.02em;transition:background .15s,transform .15s}}
.sf-copy-btn:hover{{background:#f4b098;transform:translateY(-1px)}}
.sf-status{{min-height:18px;font-size:12px;color:var(--green);margin:0;text-align:center}}
.tool-notes{{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:36px;padding:36px 0 64px;border-top:1px solid var(--line)}}
.tool-notes h2{{font-family:var(--serif);font-size:clamp(22px,2.2vw,30px);margin:0 0 12px}}
.tool-notes p{{color:var(--muted);font-size:15px;line-height:1.8;margin:0}}
.tool-notes ul{{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px}}
.tool-notes li a{{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--panel);border:1px solid var(--line);border-radius:8px;color:var(--ink);font-size:14px;transition:border-color .15s,color .15s}}
.tool-notes li a:hover{{border-color:var(--accent);color:var(--accent)}}
@media(min-width:1025px){{
  .sf-workbench{{grid-template-columns:minmax(0,1.45fr) minmax(350px,460px)}}
  .sf-composer{{
    position:sticky;
    top:24px;
    max-height:calc(100vh - 48px);
    max-height:calc(100dvh - 48px);
    overflow-y:auto;
  }}
}}
.sf-mobile-action{{display:none}}
.sf-samples{{columns:3 220px;line-height:1.7}}
.sf-samples li:target{{background:var(--panel);color:var(--accent)}}
@media(max-width:1024px){{
  html{{scroll-behavior:auto}}
  .tool-notes{{grid-template-columns:1fr}}
  .sf-workbench{{scroll-margin-block-start:12px}}
  .sf-workbench[data-composing] .sf-browser,
  .sf-workbench:not([data-composing]) .sf-composer{{display:none}}
  .sf-mobile-action{{display:block;min-height:44px;padding:8px 14px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:var(--accent);font-size:14px;font-weight:600}}
  #sf-change{{margin:8px 14px}}
  .sf-preview-bar{{display:flex;align-items:center;gap:12px;padding:6px 14px 14px;aspect-ratio:auto;background:var(--panel)}}
  .sf-preview-bar img{{width:34%;height:auto;aspect-ratio:16/9;border-radius:5px}}
  .sf-preview-overlay{{position:static;display:grid;gap:4px;padding:0;background:none;overflow-wrap:anywhere}}
  .sf-preview-overlay h2{{font-size:20px}}
  .sf-preview-overlay a{{white-space:normal}}
  .sf-composer-body{{gap:12px;padding:14px}}
  .sf-form-row{{grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-items:end}}
  .sf-form-row > div,.sf-composer select,.sf-search-box input{{min-width:0}}
  .sf-field-label{{letter-spacing:.055em}}
  .sf-prompt-box{{min-height:125px}}
  .sf-card-head strong{{overflow-wrap:anywhere}}
  .sf-composer input,.sf-composer select,.sf-search-box input{{font-size:16px}}
}}
@media(max-width:600px){{.sf-cards{{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}}}
@media(max-width:350px){{.sf-cards{{grid-template-columns:minmax(0,1fr)}}}}
</style>
<noscript><style>.sf-workbench{{display:none}}</style>
  <p>{escape(c['no_script'])}</p><ul class="sf-samples">{sample_links}</ul>
</noscript>
<section id="sf-workbench" class="sf-workbench" aria-label="{escape(c['heading'])}">
  <div class="sf-browser">
    <div class="sf-toolbar">
      <div class="sf-search-row">
        <label class="sf-search-box" aria-label="{escape(c['search_label'])}">
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg>
          <input id="sf-q" type="search" placeholder="{escape(c['search_label'])}" autocomplete="off">
        </label>
        <p id="sf-count" class="sf-count" role="status"></p>
      </div>
      <div id="sf-pills" class="sf-pills" role="group" aria-label="{escape(c['group_label'])}">{"".join(group_pills)}</div>
      <button class="sf-mobile-action" type="button" id="sf-edit">{escape(c['edit_prompt'])} →</button>
    </div>
    <div id="sf-cards" class="sf-cards" role="listbox" aria-label="{escape(c['selected_label'])}"></div>
  </div>
  <aside class="sf-composer" aria-label="{escape(c['prompt_label'])}">
    <button class="sf-mobile-action" type="button" id="sf-change">← {escape(c['change_style'])}</button>
    <div class="sf-preview-bar">
      <img id="sf-preview-img" src="{escape(style_items[0]['img'])}" alt="">
      <div class="sf-preview-overlay">
        <h2 id="sf-preview-name"></h2>
        <a id="sf-preview-link" href="{home}">{escape(c['open_style'])}</a>
      </div>
    </div>
    <div class="sf-composer-body">
      <div>
        <span class="sf-field-label">{escape(c['agent_label'])}</span>
        <div id="sf-agents" class="sf-chips" role="group">
          <button type="button" class="sf-chip active" data-agent="any">{escape(c['any_agent'])}</button>
          <button type="button" class="sf-chip" data-agent="OpenAI Codex">Codex</button>
          <button type="button" class="sf-chip" data-agent="Claude Code">Claude Code</button>
          <button type="button" class="sf-chip" data-agent="Cursor">Cursor</button>
          <button type="button" class="sf-chip" data-agent="Gemini CLI">Gemini CLI</button>
          <button type="button" class="sf-chip" data-agent="Windsurf">Windsurf</button>
        </div>
      </div>
      <div>
        <label class="sf-field-label" for="sf-topic">{escape(c['topic_label'])}</label>
        <input id="sf-topic" type="text" placeholder="{escape(c['topic_placeholder'])}">
      </div>
      <div class="sf-form-row">
        <div>
          <label class="sf-field-label" for="sf-dur">{escape(c['duration_label'])}</label>
          <input id="sf-dur" type="number" min="10" max="600" value="90">
        </div>
        <div>
          <label class="sf-field-label" for="sf-lang">{escape(c['lang_label'])}</label>
          <select id="sf-lang">{language_options}</select>
        </div>
      </div>
      <div>
        <span class="sf-field-label">{escape(c['ratio_label'])}</span>
        <div id="sf-ratios" class="sf-chips" role="group">
          <button type="button" class="sf-chip active" data-ratio="16:9 (1920x1080)">16:9 {escape(c['ratios'][0])}</button>
          <button type="button" class="sf-chip" data-ratio="9:16 (1080x1920)">9:16 {escape(c['ratios'][1])}</button>
          <button type="button" class="sf-chip" data-ratio="1:1 (1080x1080)">1:1 {escape(c['ratios'][2])}</button>
        </div>
      </div>
      <div>
        <label class="sf-field-label" for="sf-out">{escape(c['prompt_label'])}</label>
        <textarea id="sf-out" class="sf-prompt-box" readonly></textarea>
      </div>
      <button type="button" id="sf-copy" class="sf-copy-btn">{escape(c['copy'])}</button>
      <p id="sf-status" class="sf-status" role="status"></p>
    </div>
  </aside>
</section>
<section class="tool-notes">
  <div><h2>{escape(c['how_h'])}</h2><p>{escape(c['how_p'])}</p></div>
  <ul>
    <li><a href="{home}guides/codex-vs-remotion-manim-ai-video/"><span>{escape(c['next_compare'])}</span><span aria-hidden="true">→</span></a></li>
    <li><a href="{home}guides/make-a-film-with-codex/"><span>{escape(c['next_make'])}</span><span aria-hidden="true">→</span></a></li>
  </ul>
</section>
<script>
(() => {{
  const items = {items_json};
  const cfg = {copy_json};
  const $ = id => document.getElementById(id);
  const workbench = $('sf-workbench');
  const narrow = matchMedia('(max-width:1024px)');
  const composer = workbench.querySelector('.sf-composer');
  const linkedStyle = () => {{
    const id = location.hash.startsWith('#style-')
      ? location.hash.slice('#style-'.length)
      : new URLSearchParams(location.search).get('style');
    return items.find(item => item.id === id);
  }};
  const preset = linkedStyle();
  let selectedId = (preset || items[0]).id;
  workbench.toggleAttribute('data-composing', Boolean(preset));
  let activeGroup = 'all';
  let activeAgent = $('sf-agents').querySelector('.active').dataset.agent;
  let activeRatio = '16:9 (1920x1080)';
  const updatePrompt = () => {{
    const st = items.find(x => x.id === selectedId) || items[0];
    if (!st) return;
    $('sf-preview-img').src = st.img;
    $('sf-preview-img').alt = st.name;
    $('sf-preview-name').textContent = st.name;
    composer.id = 'style-' + st.id;
    $('sf-edit').textContent = st.name + ' → ' + cfg.editPrompt;
    $('sf-preview-link').href = st.url;
    const code = $('sf-lang').value;
    const prompt = cfg.prompts[code];
    $('sf-topic').placeholder = prompt.defaultTopic;
    const topic = $('sf-topic').value.trim() || prompt.defaultTopic;
    const dur = $('sf-dur').value || '90';
    const fields = {{agent: activeAgent === 'any' ? prompt.anyAgent : activeAgent,
      id: st.id, style: st.names[code], duration: dur, language: prompt.language, topic, ratio: activeRatio}};
    $('sf-out').lang = prompt.langTag;
    $('sf-out').value = prompt.brief.replace(/\\{{(\\w+)\\}}/g, (_, key) => fields[key]);
  }};
  function openPrompt() {{
    workbench.setAttribute('data-composing', '');
    const url = new URL(location.href);
    url.searchParams.delete('style');
    url.hash = 'style-' + selectedId;
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    if (narrow.matches) {{
      $('sf-change').focus({{preventScroll:true}});
      workbench.scrollIntoView({{block:'start',behavior:'instant'}});
    }}
  }}
  function selectCard(card, id) {{
    const current = $('sf-cards').querySelector('.active');
    current?.classList.remove('active');
    current?.setAttribute('aria-selected', 'false');
    card.classList.add('active');
    card.setAttribute('aria-selected', 'true');
    selectedId = id;
    updatePrompt();
    openPrompt();
  }}
  const render = () => {{
    const q = ($('sf-q').value || '').trim().toLowerCase();
    const filtered = items.filter(it => (activeGroup === 'all' || it.group === activeGroup) && (!q || (it.name + ' ' + it.id + ' ' + it.desc + ' ' + it.groupName).toLowerCase().includes(q)));
    $('sf-count').textContent = cfg.count.replace('{{n}}', filtered.length);
    if (filtered.length && !filtered.some(x => x.id === selectedId)) selectedId = filtered[0].id;
    const host = $('sf-cards');
    host.innerHTML = '';
    for (const it of filtered) {{
      const card = document.createElement('div');
      card.className = 'sf-card' + (it.id === selectedId ? ' active' : '');
      card.setAttribute('role', 'option');
      card.setAttribute('aria-selected', it.id === selectedId ? 'true' : 'false');
      card.tabIndex = 0;
      card.innerHTML = `<div class="sf-thumb"><img src="${{it.img}}" alt="" loading="lazy"><span class="sf-badge">${{cfg.selected}}</span></div><div class="sf-card-body"><div class="sf-card-head"><strong>${{it.name}}</strong></div><p class="sf-card-desc">${{it.desc}}</p><div class="sf-card-foot"><span class="sf-card-id">${{it.id}}</span><a href="${{it.url}}">${{cfg.openStyle}}</a></div></div>`;
      card.addEventListener('click', event => {{
        if (!event.target.closest('a')) selectCard(card, it.id);
      }});
      card.addEventListener('keydown', event => {{
        if (event.target === card && (event.key === 'Enter' || event.key === ' ')) {{
          event.preventDefault();
          selectCard(card, it.id);
        }}
      }});
      host.appendChild(card);
    }}
    updatePrompt();
  }};
  $('sf-edit').addEventListener('click', openPrompt);
  $('sf-change').addEventListener('click', () => {{
    workbench.removeAttribute('data-composing');
    $('sf-edit').focus({{preventScroll:true}});
    workbench.scrollIntoView({{block:'start',behavior:'instant'}});
  }});
  window.addEventListener('hashchange', () => {{
    if (!location.hash.startsWith('#style-')) return;
    const requested = linkedStyle();
    if (!requested) return;
    $('sf-q').value = '';
    activeGroup = 'all';
    $('sf-pills').querySelectorAll('.sf-pill').forEach(btn => btn.classList.toggle('active', btn.dataset.group === 'all'));
    selectedId = requested.id;
    render();
    openPrompt();
  }});
  $('sf-pills').addEventListener('click', e => {{
    const btn = e.target.closest('button[data-group]');
    if (!btn) return;
    activeGroup = btn.dataset.group;
    $('sf-pills').querySelectorAll('.sf-pill').forEach(b => b.classList.toggle('active', b === btn));
    render();
  }});
  $('sf-agents').addEventListener('click', e => {{
    const btn = e.target.closest('button[data-agent]');
    if (!btn) return;
    activeAgent = btn.dataset.agent;
    $('sf-agents').querySelectorAll('.sf-chip').forEach(b => b.classList.toggle('active', b === btn));
    updatePrompt();
  }});
  $('sf-ratios').addEventListener('click', e => {{
    const btn = e.target.closest('button[data-ratio]');
    if (!btn) return;
    activeRatio = btn.dataset.ratio;
    $('sf-ratios').querySelectorAll('.sf-chip').forEach(b => b.classList.toggle('active', b === btn));
    updatePrompt();
  }});
  // Rebuilding the list a second time on blur would detach the card receiving focus.
  $('sf-q').addEventListener('input', render);
  ['sf-topic','sf-dur','sf-lang'].forEach(id => {{
    $(id).addEventListener('input', updatePrompt);
    $(id).addEventListener('change', updatePrompt);
  }});
  $('sf-copy').addEventListener('click', async () => {{
    try {{
      await navigator.clipboard.writeText($('sf-out').value);
      $('sf-status').textContent = cfg.copied;
    }} catch {{
      $('sf-out').select();
      $('sf-status').textContent = cfg.manualCopy;
    }}
    setTimeout(() => {{ $('sf-status').textContent = ''; }}, 2500);
  }});
  render();
  if (preset && narrow.matches) workbench.scrollIntoView({{block:'start',behavior:'instant'}});
}})();
</script>"""
    heading = f"""<section class="tool-hero">
<p class="tool-eyebrow"><span class="live-dot" aria-hidden="true"></span>{escape(c['tool_header'].format(count=len(style_items)))}</p>
<h1>{escape(c['heading'])}</h1><p class="tool-intro">{escape(c['intro'])}</p>
{credit(lang, date, REPO+'/commits/main/scripts/build_search.py')}</section>"""
    return tool_page(base, prefix, lang, date, revision, STYLE_FINDER_PATH, c,
                     heading + tool_html, 'line-cutaway')


def render_subtitle_retimer(base, prefix, lang, date, revision, copy):
    home = base + LANG_PREFIX[lang]
    assets = f'{base}styles/caption-news/showcase/media/'
    version = '?v=' + revision if revision else ''
    sample = (f"1\n00:00:00,467 --> 00:00:03,533\n{copy['sample'][0]}\n\n"
              f"2\n00:00:03,733 --> 00:00:06,000\n{copy['sample'][1]}\n")
    messages = escape(json.dumps(copy['messages'], ensure_ascii=False), quote=True)
    sample_summary = copy['messages']['summary'].format(format='SRT', count=2, removed=0, clipped=0)
    lessons = ''.join(f'<section><h2>{escape(question)}</h2><p>{escape(answer)}</p></section>'
                      for question, answer in copy['lessons'])
    rate_options = ''.join(
        f'<option value="{escape(val, quote=True)}">{escape(text)}</option>'
        for val, text in copy.get('rates', [['1', '1.000×']])
    )
    rate_label = escape(copy.get('rate_label', 'Frame-rate / drift sync'))
    table_html = render_table(copy.get('table'))
    label = {key: escape(value) for key, value in copy.items() if isinstance(value, str)}
    body = f"""<header class="rt-intro">
<h1>{label['heading']}</h1><p>{label['intro']}</p>
</header>
<noscript><p>{label['noscript']}</p></noscript>
<div class="rt-workbench" id="retimer" data-messages="{messages}" inert>
  <section class="rt-source">
    <div class="rt-source-head">
      <label for="rt-source">{label['label']}</label>
      <label class="rt-open">{label['open']}<input id="rt-file" type="file" accept=".srt,.vtt,text/vtt,application/x-subrip"></label>
    </div>
    <textarea id="rt-source" spellcheck="false" autocapitalize="off" autocomplete="off" rows="10" dir="auto">{escape(sample)}</textarea>
    <div class="rt-source-foot">
      <span id="rt-name"></span>
      <button type="button" id="rt-example">{label['example']}</button>
      <button type="button" id="rt-clear">{label['clear']}</button>
    </div>
    <p class="rt-privacy">{label['privacy']}</p>
  </section>
  <section class="rt-adjust">
    <fieldset>
      <legend>{label['shift']}</legend>
      <div class="rt-controls">
        <div class="rt-switch">
          <label><input type="radio" name="direction" value="earlier" checked><span>{label['earlier']}</span></label>
          <label><input type="radio" name="direction" value="later"><span>{label['later']}</span></label>
        </div>
        <label class="rt-amount"><input type="text" inputmode="decimal" id="rt-seconds" value="0.400"
          aria-describedby="rt-precision" autocomplete="off" spellcheck="false">{label['seconds']}</label>
      </div>
    </fieldset>
    <p id="rt-precision">{label['precision']}</p>
    <div class="rt-comparison">
      <label for="rt-rate">{rate_label}</label>
      <select id="rt-rate">{rate_options}</select>
    </div>
    <div class="rt-comparison">
      <label for="rt-point">{label['preview']}</label>
      <select id="rt-point"><option value="first">{label['first']}</option><option value="last">{label['last']}</option></select>
    </div>
    <div class="rt-row"><span>{label['before']}</span><output id="rt-before">00:00:00,467 → 00:00:03,533</output></div>
    <div class="rt-line" aria-hidden="true"><i id="rt-old"></i></div>
    <div class="rt-row"><span>{label['after']}</span><output id="rt-after">00:00:00,067 → 00:00:03,133</output></div>
    <div class="rt-line" aria-hidden="true"><i id="rt-new"></i></div>
    <p id="rt-status" role="status" aria-live="polite">{escape(sample_summary)}</p>
    <button type="button" id="rt-download" disabled>{label['download']} <span id="rt-format">SRT</span></button>
  </section>
  <details class="rt-output">
    <summary>{label['output']}</summary>
    <textarea readonly rows="8" id="rt-result" aria-label="{label['output']}" spellcheck="false"></textarea>
    <button type="button" id="rt-select">{label['select']}</button>
  </details>
</div>
<script type="module" src="{prefix}catalog/subtitle-retimer.mjs{version}"></script>
<article class="case-body rt-guide">
{table_html}
{lessons}
<p>{label['files']} · <a href="{assets}captions.srt">SRT</a> · <a href="{assets}captions.vtt">WebVTT</a></p>
<p>{label['sources']} · <a href="https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml">SubRip</a> · <a href="https://www.w3.org/TR/webvtt/">WebVTT</a></p>
<p><a href="{home}{EDIT_PATH}#subtitles">{label['guide']} →</a></p>
{credit(lang, date, REPO+'/commits/main/catalog/subtitle-retimer.mjs')}
</article>"""
    return tool_page(base, prefix, lang, date, revision, RETIMER_PATH, copy,
                     body, 'caption-news', stylesheet='subtitle-retimer.css')


def render_script_timer(base, prefix, lang, date, revision, copy):
    home = base + LANG_PREFIX[lang]
    version = '?v=' + revision if revision else ''
    labels_json = escape(json.dumps(copy['labels'], ensure_ascii=False), quote=True)
    lessons = ''.join(f'<section><h2>{escape(question)}</h2><p>{escape(answer)}</p></section>'
                      for question, answer in copy['lessons'])
    table_html = render_table(copy.get('table'))
    label = {key: escape(value) for key, value in copy.items() if isinstance(value, str)}
    lang_opts = ''.join(
        f'<option value="{code}"{" selected" if code == lang else ""}>{LANG_LABELS[code]}</option>'
        for code in LANGUAGES
    )
    body = f"""<header class="st-intro">
<h1>{label['heading']}</h1><p>{label['intro']}</p>
</header>
<noscript><p>{label['noscript']}</p></noscript>
<div class="st-workbench" id="script-timer" data-labels="{labels_json}" inert>
  <section class="st-source">
    <div class="st-head">
      <label for="st-source">{label['label']}</label>
      <label>{label['lang_label']} <select id="st-lang">{lang_opts}</select></label>
    </div>
    <textarea id="st-source" rows="9" dir="auto">{escape(copy['sample'])}</textarea>
    <div class="st-foot">
      <span class="rt-privacy">{label['privacy']}</span>
      <div>
        <button type="button" id="st-example">{label['example']}</button>
        <button type="button" id="st-clear">{label['clear']}</button>
      </div>
    </div>
  </section>
  <section class="st-metrics">
    <fieldset>
      <legend>{label['pace_legend']}</legend>
      <div class="st-pace">
        <label><input type="radio" name="pace" value="calm"><span>{label['calm']}</span></label>
        <label><input type="radio" name="pace" value="standard" checked><span>{label['standard']}</span></label>
        <label><input type="radio" name="pace" value="crisp"><span>{label['crisp']}</span></label>
      </div>
    </fieldset>
    <div class="st-cards">
      <div class="st-card"><span>{label['spoken_label']}</span><output id="st-spoken">0:24</output></div>
      <div class="st-card accent"><span>{label['total_label']}</span><output id="st-total">0:27</output></div>
    </div>
    <p class="st-meta">{label['units_label']}: <output id="st-units">—</output></p>
    <p class="st-meta">{label['shots_label']}: <output id="st-shots">—</output></p>
    <p class="st-meta">{label['targets_label']}: <output id="st-targets">—</output></p>
    <a class="st-cta" href="{home}{STYLE_FINDER_PATH}">{label['cta']}</a>
  </section>
</div>
<script type="module" src="{prefix}catalog/script-timer.mjs{version}"></script>
<article class="case-body st-guide">
{table_html}
{lessons}
<p><a href="{home}guides/make-a-film-with-codex/">{label['guide_link']} →</a></p>
{credit(lang, date, REPO+'/commits/main/catalog/script-timer.mjs')}
</article>"""
    return tool_page(base, prefix, lang, date, revision, SCRIPT_TIMER_PATH, copy,
                     body, 'whiteboard', stylesheet='script-timer.css')


def tool_page(base, prefix, lang, date, revision, path, copy, body, frame, stylesheet=None):
    ui = with_traditional_copy(GUIDE_UI)[lang]
    home = base + LANG_PREFIX[lang]
    url = home + path
    title = copy.get('title', copy['heading']) + ' | Codex Film Studio'
    alts = all_alternates(base, path)
    version = '?v=' + revision if revision else ''
    image = f'{base}docs/readme/frames/{frame}.jpg'
    library = ui['library']
    extra_css = f'<link rel="stylesheet" href="{prefix}catalog/{stylesheet}{version}">' if stylesheet else ''
    page = f"""<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}" type="image/svg+xml">
<link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}">
<link rel="stylesheet" href="{prefix}catalog/brand.css{version}">{extra_css}</head><body class="guide-page">
<a class="skip-link" href="#guide">{ui['skip']}</a>
<header class="guide-header section-wrap">{guide_brand(home, prefix, version)}
{lang_nav(alts, lang, ' · ')}</header>
<main id="guide" class="section-wrap"><nav class="breadcrumbs"><a href="{home}">{library}</a> / {escape(copy['heading'])}</nav>
{body}</main><footer class="footer section-wrap"><a href="{home}">{library}</a><a href="{REPO}">GitHub ↗</a></footer></body></html>"""
    graph = schema(base, url, title, copy['description'], lang, date)
    graph.append({
        '@type': 'WebApplication',
        'name': copy['heading'],
        'url': url,
        'applicationCategory': 'MultimediaApplication',
        'operatingSystem': 'Any',
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
    })
    graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': library, 'item': home},
        {'@type': 'ListItem', 'position': 2, 'name': copy['heading'], 'item': url}]})
    return metadata(page, title, copy['description'], url, image, lang, alts, graph, image_alt=copy['heading'])


def render_guide(guide, base, prefix, lang, date, revision, style_urls, source):
    copy = guide[lang]
    home = base + LANG_PREFIX.get(lang, '')
    sections = []
    for section in copy['sections']:
        paragraphs = ''.join(f'<p>{escape(p)}</p>' for p in section['paragraphs'])
        if section.get('table'):
            paragraphs += render_table(section['table'])
        if section.get('example'):
            paragraphs += f'<pre tabindex="0"><code>{escape(section["example"])}</code></pre>'
        links = []
        for link in section['links']:
            href = link['href'].format(home=home, base=base, repo=REPO, styles=style_urls)
            links.append(f'<li><a href="{escape(href, quote=True)}">{escape(link["label"])}</a></li>')
        sections.append(f'<section id="{escape(section["id"], quote=True)}"><h2>{escape(section["heading"])}</h2>'
                        f'{paragraphs}<ul>{"".join(links)}</ul></section>')
    return field_guide(base, prefix, lang, date, revision, guide['path'], copy['heading'], copy['description'],
                       copy['intro'], ''.join(sections), guide['frame'], copy['caption'], source,
                       tldr=copy.get('tldr'), article=True)


def field_guide(base, prefix, lang, date, revision, rel, heading, desc, intro, body,
                frame, caption, source, items=None, tldr=None, article=False):
    ui = with_traditional_copy(GUIDE_UI)[lang]
    home = base + LANG_PREFIX.get(lang, '')
    url = home + rel
    title = heading if 'Codex Film Studio' in heading else heading + ' | Codex Film Studio'
    alts = all_alternates(base, rel)
    version = '?v=' + revision if revision else ''
    image = f'{base}docs/readme/frames/{frame}.jpg'
    library = ui['library']
    tldr_labels = {'en': 'Quick summary', 'zh': '核心结论', LANGUAGE: '核心結論', 'ja': '要点まとめ', 'hi': 'संक्षिप्त उत्तर'}
    tldr_html = (f'<aside class="guide-tldr" aria-label="{tldr_labels.get(lang, "Quick summary")}">'
                 f'<p class="guide-tldr-label">{tldr_labels.get(lang, "Quick summary")}</p>'
                 f'<p>{escape(tldr)}</p></aside>') if tldr else ''
    page = f"""<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}" type="image/svg+xml">
<link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}">
<link rel="stylesheet" href="{prefix}catalog/brand.css{version}"></head><body class="guide-page">
<a class="skip-link" href="#guide">{ui['skip']}</a>
<header class="guide-header section-wrap">{guide_brand(home, prefix, version)}
{lang_nav(alts, lang, ' · ')}</header>
<main id="guide" class="section-wrap"><nav class="breadcrumbs"><a href="{home}">{library}</a> / {escape(heading)}</nav>
<section class="guide-hero"><div><h1>{escape(heading)}</h1><p class="guide-description">{escape(intro)}</p>
{credit(lang,date,REPO+'/commits/main/'+source)}</div><figure><img src="{image}" alt="{escape(caption)}"><figcaption>{escape(caption)}</figcaption></figure></section>
{tldr_html}<article class="case-body">{body}</article></main><footer class="footer section-wrap"><a href="{home}">{library}</a><a href="{REPO}">GitHub ↗</a></footer></body></html>"""
    graph = schema(base,url,title,desc,lang,date,items)
    if article:
        tech_article = {
            '@type': 'TechArticle',
            '@id': url + '#article',
            'headline': heading,
            'description': desc,
            'image': image,
            'inLanguage': HTML_LANG.get(lang, 'en'),
            'mainEntityOfPage': {'@id': url + '#page'},
            'author': {'@id': base + '#author'},
            'publisher': {'@id': base + '#author'},
            'about': {'@id': base + '#software'},
        }
        if date:
            tech_article['datePublished'] = date
            tech_article['dateModified'] = date
        graph.append(tech_article)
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
        candidate = (root / urlsplit(value).path).resolve()
        if candidate.is_file() and candidate.is_relative_to(top):
            return base + candidate.relative_to(top).as_posix()
    return None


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
    summary = text_of(film.get('description') or film.get('synopsis'))
    return {'name': name, 'summary': summary, 'description': summary or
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
        if 'video' not in entry:
            continue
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
    """Finished films declared by a public page's verified media manifest or showcase sources."""
    page_dir = (output / relative).parent
    entries = style.get('showcases', [])
    if entries and entries[0].get('film'):
        if len(entries) != 1:
            raise ValueError(f"Multiple screenings registered for {style['id']}")
        selection = read_screening(output / relative, entries[0])
        selection['description'] = style['description']
        film = normalize_film(selection, output, base, [page_dir], style)
        if not film:
            raise ValueError(f"Missing player media or poster in {relative}")
        return [film]
    if style['id'] == 'whiteboard':
        return whiteboard_films(style, output, base, page_dir)
    media = page_dir / 'media'
    for manifest_dir, names in [(media, ['films.json', 'manifest.json']), (page_dir, ['programme.json', 'films.json'])]:
        for name in names:
            path = manifest_dir / name
            if not path.is_file(): continue
            data = read_json(path)
            separate = read_json(media / 'transcript.json')
            release_base = data.get('release', '') if isinstance(data, dict) else ''
            entries = data.get('films') if isinstance(data, dict) and 'films' in data else [data] if isinstance(data, dict) else []
            films = []
            for entry in entries:
                if not isinstance(entry, dict): continue
                normalized_entry = dict(entry)
                if release_base and isinstance(normalized_entry.get('file'), str) and not normalized_entry['file'].startswith('https://'):
                    normalized_entry['file'] = release_base.rstrip('/') + '/' + normalized_entry['file'].lstrip('/')
                if not normalized_entry.get('poster'):
                    fallback_thumb = style_image(style, 'en', output)
                    if fallback_thumb:
                        normalized_entry['poster'] = base + fallback_thumb
                extra = separate.get(entry.get('id')) if isinstance(separate, dict) else separate if len(entries) == 1 else None
                film = normalize_film(normalized_entry, output, base, [manifest_dir, media, page_dir], style, extra)
                if film: films.append(film)
            if films: return films
    # Fallback: extract verified GitHub Release MP4 URLs directly embedded in the built showcase.
    preview = style_image(style, 'en', output)
    if preview:
        found = []
        for candidate in sorted(page_dir.glob('*')):
            if candidate.is_file() and candidate.suffix in {'.html', '.mjs', '.js', '.json'}:
                found.extend(re.findall(r'https://github\.com/leoguolabs/codex-film-studio/releases/download/[^\s"\'<>]+\.mp4',
                                        candidate.read_text(encoding='utf-8', errors='ignore')))
        unique = list(dict.fromkeys(found))
        if unique:
            preferred = [u for u in unique if not re.search(r'(?:-web|-720p|-compact|-mobile|-preview)\.mp4$', u, re.I)]
            chosen = (preferred or unique)[:2]
            films = []
            for idx, mp4_url in enumerate(chosen):
                stem = Path(urlsplit(mp4_url).path).stem.replace('-', ' ').replace('_', ' ').strip()
                title = f'{style["name"]}: {stem.title()}' if len(chosen) > 1 and stem else f'{style["name"]} — {style["description"].rstrip(".")}'
                film = normalize_film({'title': title[:120], 'file': mp4_url, 'poster': base + preview,
                                       'description': style['description']},
                                      output, base, [page_dir], style)
                if film: films.append(film)
            if films: return films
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


def render_watch_page(base, prefix, revision, style, showcase, film, master, uploaded, captions):
    """Build a single-film player with cue-level navigation from the released English track."""
    watch = master['watch']
    url = base + watch['path']
    title = watch['heading'] + ' | ' + style['name'] + ' Film'
    version = '?v=' + revision if revision else ''
    starts = [time for time, _ in watch['chapters']]
    if (not starts or starts[0] != 0 or starts != sorted(set(starts))
            or starts[-1] >= film['duration'] or not film['transcript']):
        raise ValueError(f"Missing transcript or invalid chapter times for {url}")
    chapters = []
    clips = []
    for index, (seconds, label) in enumerate(watch['chapters']):
        end = starts[index + 1] if index + 1 < len(starts) else round(film['duration'])
        clips.append({'@type': 'Clip', 'name': label, 'startOffset': seconds, 'endOffset': end,
                      'url': f'{url}?t={seconds}'})
        chapters.append(f'<li><a href="?t={seconds}" data-time="{seconds}">'
                        f'<time datetime="{iso_duration(seconds)}">{clock(seconds)}</time>{escape(label)}</a></li>')
    transcript = []
    for stamp, text in caption_cues(captions):
        seconds = sum(float(value) * 60 ** exponent
                      for exponent, value in enumerate(reversed(stamp.split(':'))))
        if not 0 <= seconds < film['duration']:
            raise ValueError(f"Caption outside the film at {stamp} in {url}")
        transcript.append(f'<li data-time="{seconds:.3f}"><time datetime="PT{seconds:.3f}S">'
                          f'{clock(seconds)}</time><span>{escape(text)}</span></li>')
    poster = escape(film['thumbnail'].removeprefix(base), quote=True)
    source = escape(film['content'].removeprefix(base), quote=True)
    track = escape(showcase.removeprefix(base), quote=True) + 'sound/en.vtt'
    style_name = escape(style['name'])
    heading = escape(watch['heading'])
    html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}" type="image/svg+xml">
<link rel="stylesheet" href="{prefix}catalog/studio.css{version}">
<link rel="stylesheet" href="{prefix}catalog/brand.css{version}">
<link rel="stylesheet" href="{prefix}catalog/watch.css{version}">
<script type="module" src="{prefix}catalog/watch.mjs{version}"></script>
</head><body>
<a class="skip-link" href="#film">Skip to the film</a>
<header class="screen-header">{guide_brand(base, prefix, version)}
<a href="{showcase}">{style_name} style ↗</a></header>
<main>
<div class="screen-title"><h1>{heading}</h1><p>{clock(film["duration"])} · English · CC</p></div>
<div class="screen-layout">
<section aria-label="Film and chapters" class="screen-film">
  <video id="film" src="{prefix}{source}" poster="{prefix}{poster}" aria-label="{heading}"
         controls playsinline preload="none" width="{film['width']}" height="{film['height']}">
    <track kind="captions" srclang="en" label="English" src="{prefix}{track}">
    <a href="{prefix}{source}">Open the MP4</a>
  </video>
  <p>{escape(film['description'])}</p>
  <nav aria-label="Chapters"><h2>Chapters</h2><ol class="screen-chapters">{''.join(chapters)}</ol></nav>
  <noscript><p>Use the player controls to jump to the times listed here.</p></noscript>
</section>
<section aria-labelledby="words" class="screen-transcript">
  <h2 id="words">Transcript</h2>
  <div class="screen-filter" hidden>
    <label for="find-line">Find a line</label>
    <input type="search" id="find-line" placeholder="Search transcript" autocomplete="off">
    <output id="matches" for="find-line"></output>
  </div>
  <ol id="lines">{''.join(transcript)}</ol>
</section>
</div>
<footer class="screen-footer">
  <a href="{prefix}{source}" download>Download MP4</a>
  <a href="{prefix}{track}" download>English captions (.vtt)</a>
  <a href="{base}{STYLE_FINDER_PATH}#style-{style['id']}">Make a {style_name} film →</a>
</footer>
</main></body></html>"""
    graph = schema(base, url, title, watch['description'], 'en')
    video = video_nodes([film], url, base, uploaded)[0]
    video.update(name=watch['heading'], description=watch['description'], hasPart=clips)
    graph[-1]['mainEntity'] = {'@id': video['@id']}
    graph.append(video)
    graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Style library', 'item': base},
        {'@type': 'ListItem', 'position': 2, 'name': style['name'], 'item': showcase},
        {'@type': 'ListItem', 'position': 3, 'name': watch['heading'], 'item': url}]})
    return metadata(html, title, watch['description'], url, film['thumbnail'], graph=graph,
                    og_type='video.other', image_alt=watch['heading'],
                    extra_og={'og:video': film['content'], 'og:video:type': 'video/mp4',
                              'og:video:width': film['width'], 'og:video:height': film['height']})



def film_notes(films):
    """Crawlable film text; interactive players load the same manifest with JavaScript."""
    blocks = []
    for film in films:
        length = f' · {clock(film["duration"])}' if film['duration'] else ''
        chapters = ''.join(f'<li><span style="opacity:.7">{clock(start)}</span> {escape(label)}</li>' for start, label in film['chapters'])
        transcript = ''.join(f'<p>{escape(line)}</p>' for line in film['transcript'])
        blocks.append(f'<details style="margin:10px 0"><summary style="cursor:pointer"><span>{escape(film["name"])}</span>{length}</summary>'
                      + (f'<p>{escape(film["summary"])}</p>' if film.get('summary') else '')
                      + (f'<h3 style="font-size:1em">Chapters</h3><ol style="padding-left:1.4em">{chapters}</ol>' if chapters else '')
                      + (f'<h3 style="font-size:1em">Transcript</h3><div data-original-transcript>{transcript}</div>' if transcript else '')
                      + f'<p><a style="color:inherit" href="{escape(film["content"], quote=True)}">MP4 ↗</a></p></details>')
    return '<section><h2 style="font-size:1.1em;margin:14px 0 4px">Films &amp; transcripts</h2>' + ''.join(blocks) + '</section>'


def landing_title(style, title):
    """Replace a bare page name with one that leads with search-intent style terms."""
    entries = style.get('showcases', [])
    if len(entries) == 1 and entries[0].get('film'):
        label = style.get('search_label', style['name'])
        return f'{label} · {entries[0]["title"]} | Codex Film Studio'
    if len(title) >= 45: return title
    caps = style['capabilities']
    offer = ('Sample Films & Screening' if caps.get('published_film', caps.get('published_demo'))
             else 'Interactive Style Study & Preview')
    return f'{style["name"]} Animation Style: {offer} | Codex Film Studio'


def write_llms(output, catalog, cases, base, strings, blue_ocean_guides=(), groups=()):
    lines = ['# Codex Film Studio', '', '> ' + strings['en']['productDefinition'], '',
             'Coding agents (Codex, Claude Code, Cursor and others that can read files and run commands) make films by cloning the complete '
             'repository, reading AGENTS.md, DIRECTOR.md, TECHNIQUE.md and the chosen style\'s STYLE.md, then building an '
             'independent project outside the library. Deliveries are an MP4 and an editable project with the actual review scope. '
             'Readiness describes the reusable package; published samples, local source bundles and rebuilds are separate states.', '',
             '## Start here', '',
             f'- [How to make a film or animated video with Codex]({base}guides/make-a-film-with-codex/): step-by-step tutorial '
             f'(Chinese: {base}zh/guides/make-a-film-with-codex/, Japanese: {base}ja/guides/make-a-film-with-codex/, Hindi: {base}hi/guides/make-a-film-with-codex/)',
             f'- [AI Coding Agents vs Remotion, Manim & AI Video Generators]({base}guides/codex-vs-remotion-manim-ai-video/): open-source programmatic video comparison',
             f'- [How to choose an animation style by subject]({base}guides/choose-a-film-style/): compare all {len(catalog["styles"])} styles by topic']
    for guide in blue_ocean_guides:
        en = guide['en']
        lines.append(f'- [{en["heading"]}]({base}{guide["path"]}): {en["description"]}')
    lines += [
             f'- [76-Style Film Finder & Universal Agent Prompt Generator]({base}tools/style-finder/): interactive style selector and copy-paste brief builder',
             f'- [Shift SRT and WebVTT subtitles]({base}{RETIMER_PATH}): adjust a caption track after trimming a video or converting FPS',
             f'- [Explainer Video Script Timer & Shot Pacing Calculator]({base}{SCRIPT_TIMER_PATH}): convert voiceover word/character counts into runtime and scene beats',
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
        path = primary_page(style)
        url = canonical(base, path) if path else REPO + '/blob/main/' + style['guide']
        line = f'- [{style["name"]}]({url}): {style["description"]} Readiness: {status}.'
        lines.append(line)
    lines += ['', '## Examples', '']
    lines += [f'- [{case["en"]["title"]}]({base}cases/{case["id"]}/): {case["en"]["description"]}' for case in cases]
    lines += ['', '## Optional', '',
              f'- [中文风格片库]({base}zh/): Chinese edition of the style library',
              f'- [日本語スタイルライブラリ]({base}ja/): Japanese edition of the style library',
              f'- [हिन्दी स्टाइल लाइब्रेरी]({base}hi/): Hindi edition of the style library',
              f'- [Sitemap]({base}sitemap.xml): every canonical page']
    (output / 'llms.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')

    # Full AI-citation handbook (/llms-full.txt) with install commands, 7-tool matrix, and grouped style catalog.
    full = [
        '# Codex Film Studio — Complete Reference (llms-full.txt)',
        '',
        '> ' + strings['en']['productDefinition'],
        '',
        '## License & Core Facts',
        '',
        '- **License**: 100% MIT Open Source (`LICENSE`), zero commercial rendering seat fees, zero watermarks.',
        '- **Supported AI Coding Agents**: OpenAI Codex (official plugin or repo checkout), Claude Code (repo-local `SKILL.md`), Cursor AI, Gemini CLI, and any agent that can read files and run shell commands.',
        f'- **Library Scope**: {len(catalog["styles"])} distinct code-rendered animation styles, 5 languages (`en`, `zh-CN`, `zh-Hant`, `ja`, `hi`), deterministic 1080p MP4 rendering via Node.js, Python, and FFmpeg.',
        f'- **Canonical Site**: {base}',
        f'- **Source Repository**: {REPO}',
        '',
        '## Quick Start Commands',
        '',
        '```bash',
        f'git clone {REPO}.git',
        'cd codex-film-studio',
        'python3 scripts/new_film.py my-first-film --style whiteboard --output ../my-first-film',
        '```',
        '',
        '## Programmatic & AI Video Tools Comparison (2026)',
        '',
        '| Tool | License | Stack | Visual Range | Best For |',
        '| --- | --- | --- | --- | --- |',
        '| Codex Film Studio | MIT (free commercial) | Canvas / SVG / HTML + Node / Python + FFmpeg | 76 documented artistic & technical styles | Narrated explainers, launches & educational shorts built by AI coding agents |',
        '| Remotion | Source-available (paid >3 people) | React + TypeScript + Headless Chrome | Custom React UI motion graphics | Recurring React data templates |',
        '| Revideo | MIT | TypeScript + Canvas | Procedural 2D templates | Open-source server-side programmatic pipelines |',
        '| Motion Canvas | MIT | TypeScript generators + Canvas | Technical diagrams & code tutorials | Hand-authored developer animations |',
        '| HyperFrames | Apache 2.0 | HTML + CSS + GSAP | Web cards & kinetic text | HTML/CSS-first video generation without React |',
        '| Manim (CE) | MIT | Python + Cairo / OpenGL + LaTeX | Math curves & proofs | 3Blue1Brown-style mathematical derivations |',
        '| Sora / Veo / Kling | Closed SaaS (credit pricing) | Diffusion / Transformer models | Photorealistic cinema shots | Short atmospheric B-roll without exact text edits |',
        '',
        '## Guides & Free Browser Tools',
        '',
        f'- [How to Make an Animated Video with Codex]({base}guides/make-a-film-with-codex/)',
        f'- [Codex Film Studio vs Remotion, Manim and AI Video Tools]({base}guides/codex-vs-remotion-manim-ai-video/)',
        f'- [How to Choose an Animation Style]({base}guides/choose-a-film-style/)',
        f'- [How to Edit a Video with Codex, Subtitles and Music]({base}guides/how-to-edit-a-video-with-codex/)',
        f'- [How to Choose Video Editing Software]({base}guides/choose-video-editing-software/)',
    ]
    for guide in blue_ocean_guides:
        full.append(f'- [{guide["en"]["heading"]}]({base}{guide["path"]}): {guide["en"]["tldr"]}')
    full += [
        f'- [76-Style Film Finder & Universal Agent Prompt Generator]({base}{STYLE_FINDER_PATH})',
        f'- [Subtitle Time Shifter & FPS Drift Sync for SRT/WebVTT]({base}{RETIMER_PATH})',
        f'- [Explainer Video Script Timer & Shot Pacing Calculator]({base}{SCRIPT_TIMER_PATH})',
        '',
        f'## All {len(catalog["styles"])} Styles by Subject',
        '',
    ]
    if groups:
        for grp in groups:
            grp_heading = grp.get('heading') or (grp.get('en', {}).get('heading') if isinstance(grp.get('en'), dict) else '') or grp['id']
            full.append(f'### {grp_heading}')
            for s in grp['styles']:
                path = primary_page(s)
                url = canonical(base, path) if path else REPO + '/blob/main/' + s['guide']
                sl = s.get('search_label') or s['name']
                full.append(f'- **{sl}** (`{s["id"]}` · {s["name"]}): {s["description"]} — {url}')
            full.append('')
    else:
        for s in catalog['styles']:
            path = primary_page(s)
            url = canonical(base, path) if path else REPO + '/blob/main/' + s['guide']
            sl = s.get('search_label') or s['name']
            full.append(f'- **{sl}** (`{s["id"]}`): {s["description"]} — {url}')
    (output / 'llms-full.txt').write_text('\n'.join(full) + '\n', encoding='utf-8')


HOME_LINKS_COPY = {
    'en': {
        'guide_label': 'Codex Film Studio / Field guide',
        'tutorial': 'Read the guide to making a film with Codex',
        'compare': 'Compare AI Coding Agents vs Remotion, Manim & AI Video Generators',
        'edit': 'How to edit a video with existing footage',
        'selection': 'Compare film styles by subject',
        'noscript': 'Search, filters and style details use JavaScript.',
    },
    'zh': {
        'guide_label': 'Codex Film Studio / 制作指南',
        'tutorial': '阅读 Codex 影片制作教程',
        'compare': '对比 AI Coding Agent 与 Remotion、Manim 及 AI 视频工具',
        'edit': '用已有素材剪视频',
        'selection': '按题材比较风格',
        'noscript': '搜索、筛选和风格详情弹窗需要 JavaScript。',
    },
    'ja': {
        'guide_label': 'Codex Film Studio / 制作ガイド',
        'tutorial': 'Codex 映像制作チュートリアルを読む',
        'compare': 'AI コーディング Agent と Remotion・Manim・AI動画生成の比較',
        'edit': '既存の映像素材を使って編集する方法',
        'selection': 'テーマ別に映像スタイルを比較する',
        'noscript': '検索・絞り込み・詳細ダイアログには JavaScript を使用します。',
    },
    'hi': {
        'guide_label': 'Codex Film Studio / निर्माण गाइड',
        'tutorial': 'Codex से फ़िल्म बनाने की गाइड पढ़ें',
        'compare': 'AI कोडिंग एजेंट्स बनाम Remotion, Manim और AI वीडियो जनरेटर',
        'edit': 'मौजूदा फुटेज के साथ वीडियो एडिट कैसे करें',
        'selection': 'विषय के अनुसार फ़िल्म शैलियों की तुलना करें',
        'noscript': 'खोज, फ़िल्टर और विवरण संवाद JavaScript का उपयोग करते हैं।',
    },
}


def build_search(output, catalog, origin=DEFAULT_ORIGIN, base_path='/', revision='', media_origin=None):
    base,prefix = site_base(origin,base_path)
    media_origin = (media_origin if media_origin is not None else os.environ.get('MEDIA_ORIGIN', '')).strip().rstrip('/')
    catalog = with_traditional_copy(catalog)
    content = with_traditional_copy(json.loads((ROOT/'catalog/search-content.json').read_text()))
    strings = json.loads((ROOT/'catalog/strings.mjs').read_text().split('export default ',1)[1].strip().removesuffix(';'))
    cases = with_traditional_copy(json.loads((ROOT/'catalog/case-studies.json').read_text()))
    reel_path = output / 'catalog/desk-reel.json'
    if not reel_path.is_file():
        reel_path = ROOT / 'catalog/desk-reel.json'
    reel = with_traditional_copy(json.loads(reel_path.read_text()))
    premiere = with_traditional_copy(json.loads((ROOT / 'catalog/premiere.json').read_text()))
    screenings = json.loads((ROOT / 'catalog/style-screenings.json').read_text())
    editing_file = 'catalog/editing-guides.json'
    film_file = 'catalog/film-guide.json'
    blue_ocean_file = 'catalog/blue-ocean-guides.json'
    editing_date = modified(editing_file)
    guides = [(guide, editing_file, editing_date)
              for guide in with_traditional_copy(json.loads((ROOT / editing_file).read_text()))]
    film_guide = with_traditional_copy(json.loads((ROOT / film_file).read_text()))
    guides.append((film_guide, film_file, modified(film_file)))
    blue_ocean_guides = with_traditional_copy(json.loads((ROOT / blue_ocean_file).read_text()))
    blue_ocean_date = modified(blue_ocean_file) or editing_date
    guides.extend((guide, blue_ocean_file, blue_ocean_date) for guide in blue_ocean_guides)
    retimer_copy = with_traditional_copy(json.loads((ROOT / 'catalog/subtitle-retimer.json').read_text()))
    retimer_date = modified('catalog/subtitle-retimer.json', 'catalog/subtitle-retimer.mjs')
    timer_copy = with_traditional_copy(json.loads((ROOT / 'catalog/script-timer.json').read_text()))
    timer_date = modified('catalog/script-timer.json', 'catalog/script-timer.mjs') or retimer_date
    groups = with_traditional_copy(selection_sections(catalog))
    style_urls = {lang: {s['id']: base + style_route(s, lang) for s in catalog['styles']} for lang in LANGUAGES}
    selection_date = modified('catalog/style-selection.json', 'catalog/search-content.json', 'styles.json', 'scripts/build_search.py')
    public_urls = set()
    url_lastmod = {}
    videos = {}
    alternates = {}
    nav_guides_label = {
        'en': 'Guides',
        'zh': '制作指南',
        'zh-Hant': '製作指南',
        'ja': 'ガイド',
        'hi': 'गाइड',
    }
    nav_finder_label = {
        'en': 'Style Finder',
        'zh': '风格选型器',
        'zh-Hant': '風格選型器',
        'ja': 'スタイル診断',
        'hi': 'स्टाइल फ़ाइंडर',
    }
    home_source = (output/'index.html').read_text()
    premiere_video = premiere['streams']['1080p']['url']
    for quality, stream in premiere['streams'].items():
        source = stream['url']
        path = 'catalog/premiere/' + Path(source).name
        if (output / path).is_file():
            if home_source.count(f'src="{source}"') != 1:
                raise ValueError(f'Expected one {quality} premiere source in index.html')
            home_source = home_source.replace(f'src="{source}"', f'src="{path}"')
            if quality == '1080p':
                premiere_video = base + path
    date = modified('styles.json','catalog/search-content.json','catalog/premiere.json','index.html','catalog/strings.mjs','scripts/build_search.py')
    home_alts = all_alternates(base)
    for lang in LANGUAGES:
        lang_dir = LANG_PREFIX[lang]
        home_path = f'{lang_dir}index.html'
        url = canonical(base, home_path)
        title = strings[lang]['pageTitle']
        desc = strings[lang]['pageDescription']
        page = translate_home(home_source, strings[lang])
        page = page.replace('<html lang="en">', f'<html lang="{HTML_LANG[lang]}" data-site-root="{prefix}" data-page-language="{lang}">')
        # Root-based asset paths also work at /zh/, /ja/, /hi/ and at custom-domain deployments.
        page = re.sub(r'(href|src)="((?:catalog/|styles/|docs/readme/frames/)[^"]*)"', lambda m:f'{m[1]}="{prefix}{m[2]}"', page)
        page = page.replace('href="./"', f'href="{url}"')
        page = page.replace(
            '<a href="#create" data-i18n="create">',
            f'<a href="{url}{SELECTION_PATH}">{nav_guides_label[lang]}</a>\n      <a href="{url}{STYLE_FINDER_PATH}">{nav_finder_label[lang]}</a>\n      <a href="#create" data-i18n="create">',
            1,
        )
        page = re.sub(
            r'<button type="button" data-language="(en|zh|zh-Hant|ja|hi)"[^>]*>(.*?)</button>',
            lambda m: (
                f'<a data-language="{m[1]}" href="{base + LANG_PREFIX[m[1]]}" '
                f'lang="{HTML_LANG[m[1]]}" hreflang="{HTML_LANG[m[1]]}"'
                + (' aria-current="page"' if m[1] == lang else '')
                + f'>{m[2]}</a>'
            ),
            page,
        )
        page = re.sub(r'(<div class="style-grid" id="style-grid"[^>]*>).*?(</div>)', lambda m:m[1]+static_cards(catalog,base,lang,strings[lang])+m[2],page,flags=re.S)
        strip = '<div class="desk-strip" aria-label="Style clips" role="group">'
        page = page.replace(strip + '</div>', strip + desk_clips(reel, catalog, lang, prefix, revision) + '</div>')
        page = page.replace('<span data-desk-count></span>', f'<span data-desk-count>{len(reel["cuts"]):02d}</span>')
        count_label = strings[lang]['totalStyles'].format(count=len(catalog['styles']))
        page = page.replace('id="style-count" role="status"></p>',
                            f'id="style-count" role="status">{escape(count_label)}</p>')
        page = page.replace('<div class="collection-note">', capability_overview(catalog,lang)+'<div class="collection-note">')
        hl = with_traditional_copy(HOME_LINKS_COPY)[lang]
        guide_url = url + 'guides/make-a-film-with-codex/'
        guide_link = f'<p class="film-tutorial-link section-wrap" data-locale-section="film-tutorial"><a href="{guide_url}">{hl["tutorial"]} →</a></p>'
        guide_link += f'<p class="film-tutorial-link section-wrap" data-locale-section="comparison-guide"><a href="{url}guides/codex-vs-remotion-manim-ai-video/">{hl["compare"]} →</a></p>'
        guide_link += f'<p class="film-tutorial-link section-wrap" data-locale-section="editing-tutorial"><a href="{url}{EDIT_PATH}">{hl["edit"]} →</a></p>'
        guide_link += f'<p class="film-tutorial-link section-wrap" data-locale-section="subtitle-tool"><a href="{url}{RETIMER_PATH}">{escape(retimer_copy[lang]["link"])} →</a></p>'
        guide_link += f'<p class="film-tutorial-link section-wrap" data-locale-section="script-timer"><a href="{url}{SCRIPT_TIMER_PATH}">{escape(timer_copy[lang]["link"])} →</a></p>'
        for bg in blue_ocean_guides:
            slug = bg['path'].strip('/').split('/')[-1]
            guide_link += f'<p class="film-tutorial-link section-wrap" data-locale-section="hub-{escape(slug, quote=True)}"><a href="{url}{bg["path"]}">{escape(bg[lang]["heading"])} →</a></p>'
        selection_link = f'<p class="style-selection-link" data-locale-section="style-guide"><a class="text-link" href="{url}{SELECTION_PATH}">{hl["selection"]} →</a></p>'
        page = page.replace('<div class="library-toolbar">', selection_link + '<div class="library-toolbar">')
        page = page.replace('</main>', home_answers(lang,date,catalog,base)+guide_link+'</main>')
        page = page.replace('href="sitemap.xml"', f'href="{base}sitemap.xml"')
        page = re.sub(r'<noscript>.*?</noscript>', f'<noscript><p class="noscript">{hl["noscript"]}</p></noscript>', page, flags=re.S)
        page = page.replace(f'placeholder="{strings["en"]["search"]}"', f'placeholder="{strings[lang]["search"]}"')
        ukiyoe_dest = f'{prefix}styles/ukiyoe/showcase/' + ('' if lang == 'en' else f'?lang={lang}')
        page = page.replace(f'href="{prefix}styles/ukiyoe/showcase/"', f'href="{ukiyoe_dest}"')
        page = page.replace(f'href="{prefix}styles/ukiyoe/showcase/index.html"', f'href="{ukiyoe_dest}"')
        for label in ['search', 'filterLabel', 'deskScrub', 'deskPrevious', 'deskNext', 'deskPlay', 'deskClips', 'deskTransport',
                      'compareStyles', 'compareClose', 'close']:
            page = page.replace(f'aria-label="{strings["en"][label]}"', f'aria-label="{strings[lang][label]}"')
        graph = schema(base,url,title,desc,lang,date,[(loc(s,'name',lang),base+style_route(s,lang)) for s in catalog['styles']])
        premiere_uploaded = premiere['published_at']
        premiere_thumb = f'{base}catalog/premiere/shot-1.webp' if (output / 'catalog/premiere/shot-1.webp').is_file() else f'{base}{SITE_IMAGE}'
        premiere_film = {
            'name': f'{strings[lang]["premiereName"]} — {strings[lang]["premiereLineOne"]} {strings[lang]["premiereLineTwo"]}',
            'description': premiere['description'][lang],
            'content': premiere_video,
            'thumbnail': premiere_thumb,
            'duration': 108,
            'width': 1920,
            'height': 1080,
            'language': HTML_LANG.get(lang, 'en'),
            'chapters': [],
            'transcript': [],
        }
        graph.extend(video_nodes([premiere_film], url, base, premiere_uploaded))
        next(n for n in graph if n['@id'] == url + '#page')['video'] = [{'@id': f'{url}#film-1'}]
        if lang == 'en':
            videos[url] = [dict(premiere_film, uploaded=premiere_uploaded)]
        page = metadata(page,title,desc,url,base+'catalog/social-card.jpg',lang,home_alts,graph)
        target = output / home_path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(page)
        public_urls.add(url)
        url_lastmod[url] = date
        selection = output / lang_dir / SELECTION_PATH / 'index.html'
        selection.parent.mkdir(parents=True, exist_ok=True)
        selection.write_text(render_selection(groups, content, base, prefix, lang, selection_date, revision))
        public_urls.add(url + SELECTION_PATH)
        url_lastmod[url + SELECTION_PATH] = selection_date
        for guide, guide_source, guide_date in guides:
            target = (output / home_path).parent / guide['path'] / 'index.html'
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(render_guide(guide, base, prefix, lang, guide_date, revision,
                                           style_urls[lang], guide_source))
            public_urls.add(url + guide['path'])
            url_lastmod[url + guide['path']] = guide_date
        finder_rel = LANG_PREFIX[lang] + STYLE_FINDER_PATH
        finder_target = output / finder_rel / 'index.html'
        finder_target.parent.mkdir(parents=True, exist_ok=True)
        finder_target.write_text(render_style_finder(groups, base, prefix, lang, selection_date, revision))
        public_urls.add(base + finder_rel)
        url_lastmod[base + finder_rel] = selection_date
        retimer = output / lang_dir / RETIMER_PATH / 'index.html'
        retimer.parent.mkdir(parents=True, exist_ok=True)
        retimer.write_text(render_subtitle_retimer(base, prefix, lang, retimer_date, revision, retimer_copy[lang]))
        public_urls.add(url + RETIMER_PATH)
        url_lastmod[url + RETIMER_PATH] = retimer_date
        script_timer = output / lang_dir / SCRIPT_TIMER_PATH / 'index.html'
        script_timer.parent.mkdir(parents=True, exist_ok=True)
        script_timer.write_text(render_script_timer(base, prefix, lang, timer_date, revision, timer_copy[lang]))
        public_urls.add(url + SCRIPT_TIMER_PATH)
        url_lastmod[url + SCRIPT_TIMER_PATH] = timer_date
    for case in cases:
        case_date = modified('catalog/case-studies.json',case['media']['manifest'],'scripts/build_search.py')
        for lang in LANGUAGES:
            relative = LANG_PREFIX[lang] + 'cases/' + case['id'] + '/'
            target = output / relative / 'index.html'
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(render_case(case,base,prefix,lang,case_date,revision,style_urls[lang]))
            public_urls.add(base + relative)
            url_lastmod[base + relative] = case_date
    group_peers = {}
    for grp in groups:
        members = grp['styles']
        for member in members:
            style_id = member['id']
            peers = [other for other in members if other['id'] != style_id]
            # Keep the four group suggestions and include editorial comparisons
            # even when they appear further down the subject guide.
            related = grp.get('related', {}).get(style_id, [])
            group_peers[style_id] = peers[:4] + [other for other in peers[4:] if other['id'] in related]
    # Existing sample players keep their compositions. Index public entrypoints;
    # internal bundle HTML is a duplicate/implementation detail, not a search destination.
    for style in catalog['styles']:
        primary = primary_page(style)
        public = {p['page'] for p in style.get('showcases',[]) if p['access']=='release'}
        if style.get('landing'): public.add(style['landing']['page'])
        for path in (output/'styles'/style['id']).rglob('*.html'):
            relative = path.relative_to(output).as_posix()
            source = path.read_text()
            head = Head(source); url = canonical(base,relative)
            title = head.title.strip() or style['name']+' | Codex Film Studio'
            desc = head.description.strip() or style['description']
            is_public = relative in public
            language = (
                'zh' if re.search(r'<html[^>]*lang=["\']zh', source, re.I) else
                'ja' if re.search(r'<html[^>]*lang=["\']ja', source, re.I) else
                'hi' if re.search(r'<html[^>]*lang=["\']hi', source, re.I) else 'en'
            )
            if not is_public:
                path.write_text(metadata(source,title,desc,url,base+SITE_IMAGE,lang=language,noindex=True)); continue
            pinned = style.get('public_assets') or ('styles/whiteboard/demo-assets.json' if style['id'] == 'whiteboard' else None)
            films = page_films(style, output, base, relative)
            # An exhibit's artwork can predate the actual film by several weeks.
            # Use the release time only for the master installed in the player.
            master = screenings['films'].get(style['id'])
            hosted = (master and master.get('host_on_site') and films
                      and films[0]['content'] == url + 'sound/' + hosted_filename(style['id'], master))
            watch = master.get('watch') if hosted and relative == primary else None
            if hosted:
                films[0].update(width=master['width'], height=master['height'])
            if hosted or (films and master and films[0]['content'] == master['url']):
                uploaded = master.get('published_at', screenings['published_at'])
            else:
                uploaded = git_time(pinned or style['guide'])
            if media_origin and films:
                source = source.replace(RELEASE_DOWNLOAD_PREFIX, media_origin + '/')
                for film in films:
                    film['content'] = rewrite_media_url(film['content'], media_origin)
            if not uploaded:
                films = []
            if relative == primary: title = landing_title(style, title)
            preview = style_image(style, 'en', output)
            image = films[0]['thumbnail'] if films else base + (preview or SITE_IMAGE)
            graph = schema(base, url, title, desc, language)
            crumbs = [(base, 'Style library')]
            if primary and relative != primary:
                crumbs.append((canonical(base, primary), style['name']))
            crumbs.append((url, title.split(' | ')[0]))
            graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
                {'@type': 'ListItem', 'position': index, 'name': label, 'item': href}
                for index, (href, label) in enumerate(crumbs, 1)]})
            extra_og = None
            if films:
                graph.extend(video_nodes(films, url, base, uploaded))
                page_node = next(n for n in graph if n['@id'] == url + '#page')
                page_node['video'] = [{'@id': f'{url}#film-{i}'} for i in range(1, len(films) + 1)]
                if not watch and len(films) == 1 and '<studio-screening' in source:
                    page_node['mainEntity'] = page_node['video'][0]
                first = films[0]
                extra_og = {'og:video': first['content'], 'og:video:secure_url': first['content'], 'og:video:type': 'video/mp4'}
                if first['width'] and first['height']:
                    extra_og.update({'og:video:width': int(first['width']), 'og:video:height': int(first['height'])})
                if watch:
                    # Keep the exhibit discoverable, but give the video one primary watch URL.
                    watch_url = base + watch['path']
                    watch_target = output / watch['path'] / 'index.html'
                    watch_target.parent.mkdir(parents=True, exist_ok=True)
                    watch_target.write_text(render_watch_page(
                        base, prefix, revision, style, url, first, master, uploaded, path.parent/'sound/en.vtt'))
                    public_urls.add(watch_url)
                    url_lastmod[watch_url] = modified('catalog/style-screenings.json', 'scripts/build_search.py')
                    videos[watch_url] = [dict(first, uploaded=uploaded, name=watch['heading'],
                                              description=watch['description'])]
                else:
                    videos[url] = [dict(film, uploaded=uploaded) for film in films]
            page = metadata(source,title,desc,url,image,lang=language,graph=graph,
                            image_alt=f'{style["name"]} — Codex Film Studio' if films or preview else SITE_IMAGE_ALT,
                            og_type='video.other' if films else 'website', extra_og=extra_og)
            screening = relative == primary and '<studio-screening' in source
            if relative == primary:
                transcript = films[0]['transcript'] if screening and films else []
                page = add_style_notes(page, style, content[style['id']], prefix, revision,
                                       related=group_peers.get(style['id']), transcript=transcript,
                                       watch_url=prefix + watch['path'] if watch else None)
            if films and not screening:
                page = re.sub(r'</body\s*>', lambda m: '<aside>' + film_notes(films) + '</aside>' + m[0],
                              page, count=1, flags=re.I)
            public_urls.add(url)
            url_lastmod[url] = modified(relative, 'catalog/style-screenings.json', 'scripts/style_pages.py')
            path.write_text(page)
        # Existing bookmarks are redirects only. Keep them out of discovery and the sitemap.
        canonical_dest = escape(base + style_route(style, 'en').split('#')[0], quote=True)
        for lang in LANGUAGES:
            target = output / LANG_PREFIX[lang] / 'styles' / style['id'] / 'index.html'
            target.parent.mkdir(parents=True, exist_ok=True)
            href = escape(style_urls[lang][style['id']], quote=True)
            name = escape(loc(style, 'name', lang))
            target.write_text(f'<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8">'
                              f'<meta http-equiv="refresh" content="0; url={href}">'
                              f'<link rel="canonical" href="{canonical_dest}">'
                              f'<meta name="robots" content="noindex, follow"><title>{name}</title>'
                              f'</head><body><a href="{href}">{name}</a></body></html>')
    ns='http://www.sitemaps.org/schemas/sitemap/0.9'; ET.register_namespace('',ns)
    xhtml='http://www.w3.org/1999/xhtml'; ET.register_namespace('xhtml',xhtml)
    video='http://www.google.com/schemas/sitemap-video/1.1'; ET.register_namespace('video',video)
    image_ns = 'http://www.google.com/schemas/sitemap-image/1.1'
    ET.register_namespace('image', image_ns)
    gallery = {base + style['preview'] for style in catalog['styles'] if style.get('preview')}
    sitemap=ET.Element('{'+ns+'}urlset')
    non_en_prefixes = tuple(base + LANG_PREFIX[l] for l in LANGUAGES if l != 'en')
    for url in public_urls:
        if not url.startswith(non_en_prefixes):
            rel_path = url[len(base):]
            candidates = {HTML_LANG[l]: base + LANG_PREFIX[l] + rel_path for l in LANGUAGES}
            if all(u in public_urls for u in candidates.values()):
                links = {**candidates, 'x-default': url}
                for u in candidates.values():
                    alternates[u] = links
    sitemap_urls = sorted(public_urls)
    for url in sitemap_urls:
        node=ET.SubElement(sitemap,'{'+ns+'}url'); ET.SubElement(node,'{'+ns+'}loc').text=url
        if url_lastmod.get(url):
            ET.SubElement(node,'{'+ns+'}lastmod').text=url_lastmod[url]
        for language, href in alternates.get(url, {}).items():
            ET.SubElement(node,'{'+xhtml+'}link',rel='alternate',hreflang=language,href=href)
        relative = url.removeprefix(base)
        page_path = output / relative
        if page_path.is_dir():
            page_path = page_path / 'index.html'
        images = PageImages(url)
        images.feed(page_path.read_text(encoding='utf-8'))
        # List gallery frames once on the main library, plus the pages where
        # an author chose them as examples. Prefer the watch page for posters.
        examples = images.frames & gallery
        if relative and relative in LANG_PREFIX.values():
            examples.clear()
        posters = images.posters & {film['thumbnail'] for film in videos.get(url, [])}
        for address in sorted(examples | posters):
            if address.startswith(base) and (output / address.removeprefix(base)).is_file():
                item = ET.SubElement(node, f'{{{image_ns}}}image')
                ET.SubElement(item, f'{{{image_ns}}}loc').text = address
        for film in videos.get(url, []):
            item=ET.SubElement(node,'{'+video+'}video')
            for key, value in [('thumbnail_loc',film['thumbnail']),('title',film['name']),('description',film['description'][:2048]),
                               ('content_loc',film['content']),('duration',str(round(film['duration'])) if film['duration'] and film['duration'] <= 28800 else None),
                               ('publication_date',film['uploaded'])]:
                if value: ET.SubElement(item,'{'+video+'}'+key).text=value
    ET.ElementTree(sitemap).write(output/'sitemap.xml',encoding='utf-8',xml_declaration=True)
    (output/'sitemap.txt').write_text('\n'.join(sitemap_urls) + '\n', encoding='utf-8')
    write_llms(output, catalog, cases, base, strings, blue_ocean_guides=blue_ocean_guides, groups=groups)
    robots_header = '' if prefix == '/' else '# Effective only when served at the origin root /robots.txt.\n# A GitHub Pages project subdirectory cannot set origin-wide crawler policy.\n'
    (output/'robots.txt').write_text(
        robots_header
        + 'User-agent: *\nAllow: /\n\n'
        + 'User-agent: OAI-SearchBot\nAllow: /\n\n'
        + 'User-agent: ChatGPT-User\nAllow: /\n\n'
        + 'User-agent: PerplexityBot\nAllow: /\n\n'
        + 'User-agent: Claude-SearchBot\nAllow: /\n\n'
        + 'Sitemap: '+base+'sitemap.xml\n'
    )
    missing = with_traditional_copy({'en': 'Page not found', 'zh': '页面未找到',
                                     'ja': 'ページが見つかりません', 'hi': 'पृष्ठ नहीं मिला'})
    guide_ui = with_traditional_copy(GUIDE_UI)
    choices = ''.join(f'<p lang="{HTML_LANG[lang]}">{missing[lang]} · '
                      f'<a href="{base}{LANG_PREFIX[lang]}">{guide_ui[lang]["library"]}</a></p>'
                      for lang in LANGUAGES)
    (output/'404.html').write_text(
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        '<meta name="robots" content="noindex, follow"><title>404 | Codex Film Studio</title></head>'
        f'<body><main><h1>404</h1>{choices}</main></body></html>')
    if revision:
        script=output/'catalog/studio.mjs'
        script.write_text(script.read_text().replace(
            "'./strings.mjs' + moduleVersion", f"'./strings.mjs?v={quote(revision, safe='')}'"))
    print(f'Generated {len(public_urls)} canonical search destinations')
