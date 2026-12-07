"""Static, source-backed discovery pages and metadata for the Pages artifact."""
from html import escape
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import subprocess
from urllib.parse import quote, urlsplit
import xml.etree.ElementTree as ET

from update_style_index import production_kit_summary

ROOT = Path(__file__).resolve().parents[1]
from traditional_chinese import DIRECTORY, LANGUAGE, traditional, with_traditional_copy

DEFAULT_ORIGIN = 'https://leoguolabs.github.io'
REPO = 'https://github.com/leoguolabs/codex-film-studio'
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


def route(style, lang):
    return LANG_PREFIX.get(lang, '') + f"styles/{style['id']}/"


def all_alternates(base, relative=''):
    return {**{HTML_LANG[lang]: base + LANG_PREFIX[lang] + relative for lang in LANGUAGES},
            'x-default': base + relative}


def lang_nav(alternatives, current_lang, separator=''):
    items = []
    for code in LANGUAGES:
        hreflang = HTML_LANG[code]
        current = ' aria-current="page"' if code == current_lang else ''
        items.append(f'<a href="{alternatives[hreflang]}" lang="{hreflang}" hreflang="{hreflang}"{current}>{LANG_LABELS[code]}</a>')
    return f'<nav aria-label="Language">{separator.join(items)}</nav>'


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
         'inLanguage': ['en', 'zh-CN', 'ja', 'hi'],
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
    return f'<section class="capability-overview" aria-labelledby="capability-title"><h3 id="capability-title">{title}</h3><p>{summary}</p><p>{note} <a href="{REPO}/blob/main/styles/README.md#capabilities--能力与网页">{link} →</a></p></section>'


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
            ('配音和 TTS 怎么处理？', '可以导入现有录音，也可以让 Agent 使用仓库提供的 Edge TTS 工具生成配音，无需个人 API Key，但需要联网；已配置的 Chatterbox 服务也是一种选择。指定语言、音色和语速后，按实际音频时长安排画面与字幕，并检查发音、停顿和音画同步。复刻样片时，优先复用原配音。', REPO+'/blob/main/methods/narration.md', '配音与 TTS 指南'),
            ('能在其他 Agent 中直接安装吗？', '原则上可以。只要 Agent 能读写项目文件、执行命令，并准备所需依赖，就可以使用这套工作室。克隆完整仓库，让 Agent 读取 AGENTS.md 和所选风格的制作指南；若它支持 Skill，也可按其加载方式使用仓库内的 codex-film。具体能完成哪些制作与检查，取决于该 Agent 的工具、权限和运行环境。', REPO+'#make-your-film', '开始使用')]
    elif lang == 'ja':
        heading = 'Codex Film Studio でどのように動画を制作しますか？'
        intro = 'スタイルを選び、シーンを構築し、選んだ制作キットやサンプルの実際の範囲に照らして成果物を確認します。'
        qa = [
            ('Codex で制作を始めるには？', 'Codex でリポジトリ全体を開き、テーマ・対象視聴者・スタイル・言語・尺を伝えます。Agent がワークフローに従って外部プロジェクトを作成し、依存関係を整えて制作・検証を行い、MP4・編集可能プロジェクト・実際のレビュー範囲を納品します。', home+'#create', '制作を始める'),
            ('既存の映像素材がある場合、どの編集ツールを使うべきですか？', '前後の不要部分を切るだけならオンライントリマーで十分です。テイク間でフレーム単位の切り替えを選ぶならタイムライン編集ソフトを使います。ナレーション付き映像を複数フォーマットで一括改訂したい場合は、カット・原稿・字幕をまとめて管理できる Codex プロジェクトが適しています。', home + EDITOR_PATH, '用途別に動画編集ソフトを選ぶ'),
            ('公開サンプルをそのまま再現できますか？', '原理的には可能です。再現度はモデルの能力や思考強度、参照情報の完全性、利用可能な素材と制作環境に依存します。サンプルと比較しながらレンダリングと調整を重ねることで精度を高められます。', case, 'ホワイトボード制作ウォークスルー'),
            ('どのような依存環境と入力が必要ですか？', 'ルートスクリプト・スタイル・共通メソッドを含むリポジトリ全体を使用してください（Skill フォルダだけのコピーでは不十分です）。ホワイトボードでは Node・Python・FFmpeg を使用します。新しいテーマには原稿、利用可能な素材、録音または音声サービスへのアクセスが必要です。', case+'#inputs', '依存環境と公開入力'),
            ('ナレーションや音声合成（TTS）はどう扱いますか？', '既存の録音を読み込むことも、同梱の Edge TTS ツール（個人 API キー不要・要インターネット接続）や設定済みの Chatterbox サービスで生成することもできます。言語・声質・話速を指定したうえで実際の音声長に合わせて映像と字幕を同期させ、発音・間・音ズレを確認します。サンプル再現では元の音声を優先して再利用します。', REPO+'/blob/main/methods/narration.md', 'ナレーション＆TTSガイド'),
            ('他のコーディング Agent でも使えますか？', '原則として可能です。ファイルの読み書き・コマンド実行・依存環境の準備ができるコーディング Agent であれば利用できます。リポジトリ全体をクローンし、AGENTS.md と選択スタイルの制作ガイドを読ませてください。Skill に対応していればリポジトリ内の codex-film スキルも読み込めます。', REPO+'#make-your-film', 'はじめに')]
    elif lang == 'hi':
        heading = 'Codex Film Studio से वीडियो कैसे बनाएँ?'
        intro = 'एक शैली चुनें, दृश्य तैयार करें और पैकेज व सैंपल के वास्तविक दायरे के अनुसार अंतिम डिलीवरी की समीक्षा करें।'
        qa = [
            ('Codex के साथ शुरुआत कैसे करें?', 'Codex में पूरी रिपॉज़िटरी खोलें और विषय, दर्शक, शैली, भाषा और अवधि बताएँ। Agent प्रोजेक्ट वर्कफ़्लो के अनुसार बाहरी प्रोजेक्ट बनाता है, डिपेंडेंसी तैयार करता है, निर्माण व समीक्षा करता है, और MP4, संपादन-योग्य प्रोजेक्ट व वास्तविक समीक्षा विवरण सौंपता है।', home+'#create', 'फ़िल्म शुरू करें'),
            ('मौजूदा फुटेज के लिए कौन-सा वीडियो एडिटर चुनें?', 'केवल शुरुआत या अंत काटने के लिए ऑनलाइन ट्रिमर पर्याप्त है। टेक्स के बीच सटीक फ़्रेम चुनने के लिए टाइमलाइन एडिटर का उपयोग करें। यदि एक नैरेटेड फ़िल्म के कई संस्करणों में शॉट्स, स्क्रिप्ट और कैप्शन एक साथ संभालने हों, तो Codex प्रोजेक्ट सबसे उपयुक्त है।', home + EDITOR_PATH, 'वीडियो एडिटिंग सॉफ़्टवेयर चुनें'),
            ('क्या सैंपल फ़िल्म को हूबहू दोबारा बनाया जा सकता है?', 'सिद्धांत रूप में हाँ। परिणाम कितनी समानता रखता है यह मॉडल की क्षमता, संदर्भ की पूर्णता तथा उपलब्ध एसेट व वातावरण पर निर्भर करता है। सैंपल से तुलना करते हुए बार-बार रेंडर और सुधार करके सटीकता बढ़ाई जा सकती है।', case, 'व्हाइटबोर्ड सैंपल वॉकथ्रू'),
            ('किन डिपेंडेंसी और इनपुट की आवश्यकता होती है?', 'रूट स्क्रिप्ट्स, शैलियों और साझा विधियों सहित पूरा चेकआउट उपयोग करें; केवल Skill फ़ोल्डर कॉपी करना पर्याप्त नहीं है। व्हाइटबोर्ड के लिए Node, Python और FFmpeg चाहिए। नए विषयों के लिए स्क्रिप्ट, एसेट्स और रिकॉर्डिंग या वॉइस सर्विस आवश्यक है।', case+'#inputs', 'डिपेंडेंसी और सार्वजनिक इनपुट'),
            ('नैरेशन और TTS कैसे काम करते हैं?', 'आप मौजूदा रिकॉर्डिंग इम्पोर्ट कर सकते हैं या शामिल Edge TTS टूल्स से नैरेशन जनरेट करा सकते हैं (इंटरनेट आवश्यक, व्यक्तिगत API कुंजी नहीं चाहिए); कॉन्फ़िगर की गई Chatterbox सर्विस भी एक विकल्प है। भाषा, आवाज़ और गति चुनने के बाद वास्तविक ऑडियो अवधि के अनुसार चित्र व कैप्शन संरेखित करें और उच्चारण व सिंक जाँचें।', REPO+'/blob/main/methods/narration.md', 'नैरेशन और TTS गाइड'),
            ('क्या इसे किसी अन्य कोडिंग Agent में इंस्टॉल कर सकते हैं?', 'सिद्धांत रूप में हाँ। कोई भी कोडिंग Agent जो प्रोजेक्ट फ़ाइलें पढ़-लिख सके, कमांड चला सके और डिपेंडेंसी तैयार कर सके, इस स्टूडियो का उपयोग कर सकता है। पूरी रिपॉज़िटरी क्लोन करें और Agent को AGENTS.md व चुनी गई शैली की प्रोडक्शन गाइड पढ़ने दें; यदि वह Skills का समर्थन करता है तो codex-film कौशल लोड करें।', REPO+'#make-your-film', 'शुरुआत करें')]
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
    if lang == LANGUAGE:
        heading, intro = traditional(heading), traditional(intro)
        qa = [(traditional(q), traditional(answer), url, traditional(label)) for q, answer, url, label in qa]
    articles = ''.join(f'<article><h3>{escape(q)}</h3><p>{escape(a)} <a href="{escape(url, quote=True)}">{escape(label)} →</a></p></article>' for q, a, url, label in qa)
    return f'<section class="search-answers section-wrap" aria-labelledby="answers-title"><p class="eyebrow">CODEX FILM STUDIO / FIELD GUIDE</p><h2 id="answers-title">{heading}</h2><p class="search-intro">{intro}</p><div class="answer-grid">{articles}</div>{credit(lang,date,REPO+"/commits/main/scripts/build_search.py")}</section>'


def static_cards(catalog, base, lang, strings):
    cards = []
    for style in catalog['styles']:
        name, description = loc(style, 'name', lang), loc(style, 'description', lang)
        href = base + route(style, lang)
        preview = loc(style, 'preview', lang) or style.get('preview', '') or style.get('poster', '')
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
        poster = cut.get('poster') or loc(style, 'preview', lang) or style.get('preview') or style.get('poster') or cut['stylePreview']['preview']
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
        poster = loc(style, 'preview', lang) or style.get('preview') or style.get('poster')
        art = f'<img src="{escape(prefix + poster)}" width="128" height="72" alt="" loading="lazy">' if poster else ''
        buttons.append(f'<a class="desk-clip" data-desk-extra="{escape(style["id"])}" '
                       f'href="{escape(prefix + route(style, lang))}">{art}<span>'
                       f'<span aria-hidden="true">↗</span><span class="desk-clip-name">{name}</span></span></a>')
    return ''.join(buttons)


def translate_home(source, strings):
    pattern = r'<([a-z][a-z0-9]*)([^>]*\bdata-i18n="([^"]+)"[^>]*)>.*?</\1>'
    return re.sub(pattern, lambda m: f'<{m[1]}{m[2]}>{strings[m[3]]}</{m[1]}>', source, flags=re.S)


def agent_entry(style, lang):
    if lang in ('zh', LANGUAGE):
        intro = '在 Agent 中打开已克隆的仓库，复制提示词并替换方括号内容。'
        prompt = f'请用 {style} 风格，为[观众]制作关于[主题]的[时长]视频，使用[语言]配音和字幕。请你自动创建项目、准备环境、完成制作与检查，交付 MP4 和可编辑工程。'
    elif lang == 'ja':
        intro = 'クローンしたリポジトリをコーディング Agent で開き、プロンプトをコピーして角括弧を書き換えてください。'
        prompt = f'{style} スタイルを使って、[対象視聴者]向けに[テーマ]についての[尺]の動画を、[言語]のナレーションと字幕付きで制作してください。プロジェクト作成、環境構築、制作、確認を自動で行い、MP4 と編集可能なプロジェクトを納品してください。'
    elif lang == 'hi':
        intro = 'क्लोन की गई रिपॉज़िटरी को अपने कोडिंग Agent में खोलें। प्रॉम्प्ट कॉपी करें और कोष्ठक बदलें।'
        prompt = f'{style} शैली का उपयोग करके [दर्शकों] के लिए [विषय] पर [अवधि] की फ़िल्म बनाएँ, जिसमें [भाषा] में नैरेशन और कैप्शन हों। प्रोजेक्ट सेटअप, निर्माण और समीक्षा स्वयं संभालें, और MP4 तथा संपादन-योग्य प्रोजेक्ट दें।'
    else:
        intro = 'Open the cloned repository in your coding Agent. Copy the prompt and replace the brackets.'
        prompt = f'Use the {style} style to make a [duration] film about [subject] for [audience], with narration and captions in [language]. Handle project setup, production and review, then deliver an MP4 and editable project.'
    if lang == LANGUAGE:
        intro, prompt = traditional(intro), traditional(prompt)
    return f'<film-agent-start style-id="{escape(style, quote=True)}"><p>{intro}</p><blockquote>{escape(prompt)}</blockquote></film-agent-start>'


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
    'en': {
        'title_suffix': ' — Style & Production Guide',
        'showcase_fallback': 'Style showcase',
        'manifest_suffix': 'release manifest (JSON)',
        'wb_walkthrough': 'Public-input production walkthrough',
        'cn_subtitles': 'Learn subtitle timing from this film',
        'no_public_film': 'No public film is registered; start with the guide and tools.',
        'visual_rules': 'Visual rules',
        'authoring_prompt': 'Authoring prompt',
        'workflow': 'Production workflow',
        'review_method': 'Review method',
        'faq': 'Production questions',
        'frame': 'Film frame',
        'study': 'Style study',
        'skip': 'Skip to content',
        'breadcrumb': 'Breadcrumb',
        'library': 'Style library',
        'when_use': 'When should you use this style?',
        'how_build': 'How do you build the picture and motion?',
        'read_rules': 'Read the full visual rules',
        'what_check': 'What should you check before delivery?',
        'how_start': 'How do you start a production?',
        'what_included': 'What is included?',
        'watch_explore': 'Watch & explore',
        'methods_sources': 'Methods & sources',
        'compare_related': 'Compare related styles',
        'back_library': 'Back to the style library',
        'source_docs': 'Source & documentation',
        'sitemap': 'Sitemap',
    },
    'zh': {
        'title_suffix': '：风格与制作指南',
        'showcase_fallback': '风格展示',
        'manifest_suffix': '发布清单（JSON）',
        'wb_walkthrough': '公开输入制作案例',
        'cn_subtitles': '对照这部样片学习字幕对时',
        'no_public_film': '暂无公开影片，请从风格指南和工具开始。',
        'visual_rules': '视觉规则',
        'authoring_prompt': '创作提示',
        'workflow': '制作流程',
        'review_method': '审阅方法',
        'faq': '制作问答',
        'frame': '样片剧照',
        'study': '风格示意',
        'skip': '跳转到正文',
        'breadcrumb': '面包屑导航',
        'library': '风格片库',
        'when_use': '什么时候适合使用？',
        'how_build': '如何组织画面与运动？',
        'read_rules': '阅读完整视觉规则',
        'what_check': '交付前需要检查什么？',
        'how_start': '如何开始创作？',
        'what_included': '可复用内容',
        'watch_explore': '观看与探索',
        'methods_sources': '方法与依据',
        'compare_related': '相近风格怎么选',
        'back_library': '返回风格片库',
        'source_docs': '源码与文档',
        'sitemap': '站点地图',
    },
    'ja': {
        'title_suffix': ' — スタイル＆制作ガイド',
        'showcase_fallback': 'スタイル展示',
        'manifest_suffix': 'リリースマニフェスト（JSON）',
        'wb_walkthrough': '公開入力による制作ウォークスルー',
        'cn_subtitles': 'このサンプル映像から字幕のタイミングを学ぶ',
        'no_public_film': '公開サンプル映像はまだ登録されていません。ガイドとツールから制作を始められます。',
        'visual_rules': 'ビジュアル規則',
        'authoring_prompt': '制作プロンプト',
        'workflow': '制作ワークフロー',
        'review_method': 'レビュー方法',
        'faq': '制作に関する質問',
        'frame': '映像フレーム',
        'study': 'スタイル習作',
        'skip': '本文へ移動',
        'breadcrumb': 'パンくずリスト',
        'library': 'スタイルライブラリ',
        'when_use': 'どんなときにこのスタイルが向いていますか？',
        'how_build': '画面と動きをどう組み立てますか？',
        'read_rules': '完全なビジュアル規則を読む',
        'what_check': '納品前に何をチェックすべきですか？',
        'how_start': '制作をどう始めますか？',
        'what_included': '再利用できる内容',
        'watch_explore': '視聴と探索',
        'methods_sources': '手法と根拠',
        'compare_related': '近いスタイルを比較する',
        'back_library': 'スタイルライブラリに戻る',
        'source_docs': 'ソースコードとドキュメント',
        'sitemap': 'サイトマップ',
    },
    'hi': {
        'title_suffix': ' — स्टाइल और प्रोडक्शन गाइड',
        'showcase_fallback': 'स्टाइल शोकेस',
        'manifest_suffix': 'रिलीज़ मैनिफ़ेस्ट (JSON)',
        'wb_walkthrough': 'सार्वजनिक-इनपुट प्रोडक्शन वॉकथ्रू',
        'cn_subtitles': 'इस फ़िल्म से सबटाइटल टाइमिंग सीखें',
        'no_public_film': 'कोई सार्वजनिक फ़िल्म पंजीकृत नहीं है; गाइड और टूल्स से शुरुआत करें।',
        'visual_rules': 'दृश्य नियम',
        'authoring_prompt': 'लेखन प्रॉम्प्ट',
        'workflow': 'प्रोडक्शन वर्कफ़्लो',
        'review_method': 'समीक्षा विधि',
        'faq': 'निर्माण संबंधी प्रश्न',
        'frame': 'फ़िल्म फ़्रेम',
        'study': 'शैली अध्ययन',
        'skip': 'मुख्य सामग्री पर जाएँ',
        'breadcrumb': 'ब्रेडक्रम्ब नेविगेशन',
        'library': 'स्टाइल लाइब्रेरी',
        'when_use': 'इस शैली का उपयोग कब करना चाहिए?',
        'how_build': 'चित्र और गति की रचना कैसे करें?',
        'read_rules': 'पूरे दृश्य नियम पढ़ें',
        'what_check': 'डिलीवरी से पहले क्या जाँचना चाहिए?',
        'how_start': 'निर्माण कैसे शुरू करें?',
        'what_included': 'इसमें क्या शामिल है?',
        'watch_explore': 'देखें और जानें',
        'methods_sources': 'विधियाँ और स्रोत',
        'compare_related': 'मिलती-जुलती शैलियों की तुलना करें',
        'back_library': 'स्टाइल लाइब्रेरी पर वापस जाएँ',
        'source_docs': 'सोर्स और दस्तावेज़',
        'sitemap': 'साइटमैप',
    },
}


def render_guide(style, content, group, base, prefix, lang, date, revision, strings, output=None):
    ui = with_traditional_copy(GUIDE_UI)[lang]
    name = loc(style, 'name', lang)
    url = base + route(style, lang)
    title = name + ui['title_suffix'] + ' | Codex Film Studio'
    desc = loc(style, 'description', lang)
    home = base + LANG_PREFIX.get(lang, '')
    version = '?v=' + revision if revision else ''
    alternatives = all_alternates(base, f"styles/{style['id']}/")
    source_url = REPO + '/blob/main/' + style['guide']
    preview = style_image(style, lang, output) or ''
    links = {}
    if (landing := style.get('landing')) and landing.get('access') != 'local':
        landing_label = loc(landing, 'title', lang) or ui['showcase_fallback']
        links[landing['page']] = (landing_label, '')
    for sample in style.get('showcases', []):
        if sample['access'] == 'release':
            links[sample['page']] = (loc(sample, 'title', lang), sample.get('anchor', ''))
    resources = []
    lang_query = f'?lang={lang}' if lang != 'en' else ''
    for path, (label, anchor) in links.items():
        href = canonical(base, path) + lang_query
        # A titled cover and a screening can occupy different parts of one page.
        if anchor and landing and path == landing['page'] and landing.get('title') and landing.get('access') != 'local':
            resources.append((href, loc(landing, 'title', lang)))
        if anchor:
            href += '#' + quote(anchor, safe='')
        resources.append((href, label))
    evidence = {sample['media_manifest']: loc(sample, 'title', lang)
                for sample in style.get('showcases', []) if sample['access'] == 'release' and sample.get('media_manifest')}
    for path, label in evidence.items():
        resources.append((base + path, f"{label} · {ui['manifest_suffix']}"))
    if style['id'] == 'whiteboard':
        resources.append((home + 'cases/whiteboard-rebuild/', ui['wb_walkthrough']))
    if style['id'] == 'caption-news':
        resources.append((home + EDIT_PATH + '#subtitles', ui['cn_subtitles']))
    showcases = ''.join(f'<li><a href="{escape(href, quote=True)}">{escape(label)} ↗</a></li>'
                        for href, label in resources)
    if not showcases:
        showcases = f"<li>{ui['no_public_film']}</li>"
    method_links = [
        (style['guide'], ui['visual_rules']),
        (style['prompt'], ui['authoring_prompt']),
        ('methods/WORKFLOW.md', ui['workflow']),
        ('methods/REVIEW.md', ui['review_method']),
    ]
    uses = ''.join(f'<li>{escape(item)}</li>' for item in content.get('best_for', []))
    uses = f'<ul>{uses}</ul>' if uses else ''
    questions = ''.join(f'<h3>{escape(item["q"])}</h3><p>{escape(item["a"])}</p>'
                        for item in content.get('faq', []))
    if questions:
        questions = f'<section><h2>{ui["faq"]}</h2>{questions}</section>'
    compare_url = home + SELECTION_PATH + '#' + group['id']
    compare_label = loc(group, 'heading', lang)
    related = ''.join(f'<a href="{base + route(other,lang)}">{escape(loc(other,"name",lang))} →</a>' for other in group['styles'] if other['id'] != style['id'])
    figcaption = ui['frame'] if style.get('preview_kind') == 'frame' else ui['study']
    figure = f'<figure><img src="{base+preview}" alt="{escape(name)}" fetchpriority="high"><figcaption>{figcaption}</figcaption></figure>' if preview else ''
    page = f'''<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#101816"><link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}" type="image/svg+xml"><link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}"><link rel="stylesheet" href="{prefix}catalog/brand.css{version}"><script type="module" src="{prefix}catalog/agent-start.mjs{version}"></script></head><body class="guide-page">
<a class="skip-link" href="#guide">{ui['skip']}</a>
<header class="guide-header section-wrap studio-page-header"><a class="footer-brand studio-brand-lockup" href="{home}"><img class="studio-brand-logo" src="{prefix}catalog/brand/studio-logo.svg{version}" width="48" height="48" alt="" aria-hidden="true"><span>CODEX<br>FILM STUDIO<span class="live-dot"></span></span></a><div class="studio-header-actions">{lang_nav(alternatives, lang)}<a class="studio-x-link" href="https://x.com/LeoGuoLabs" target="_blank" rel="noopener noreferrer" aria-label="@LeoGuoLabs on X"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.3-8.5L1.8 2h6.4l4.5 6.8L18.9 2Zm-1.1 18h1.7L7.2 3.9H5.4L17.8 20Z"/></svg><span>@LeoGuoLabs</span></a><a class="studio-github-link" href="https://github.com/leoguolabs/codex-film-studio" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a></div></header>
<main id="guide" class="section-wrap"><nav class="breadcrumbs" aria-label="{ui['breadcrumb']}"><a href="{home}">{ui['library']}</a><span aria-hidden="true"> / </span><span>{escape(name)}</span></nav>
<section class="guide-hero"><div><p class="eyebrow">STYLE / {escape(style['id'].upper())}</p><h1>{escape(name)}</h1><p class="guide-description">{escape(desc)}</p>{credit(lang,date,REPO+'/commits/main/'+style['guide'])}</div>{figure}</section>
<div class="guide-body"><article><section><h2>{ui['when_use']}</h2><p>{escape(content['use'])}</p>{uses}</section><section><h2>{ui['how_build']}</h2><p>{escape(content['method'])}</p><p><a href="{source_url}">{ui['read_rules']} ↗</a></p></section><section><h2>{ui['what_check']}</h2><p>{escape(content['check'])}</p></section><section><h2>{ui['how_start']}</h2>{agent_entry(style['id'], lang)}</section>{questions}</article>
<aside><section><h2>{ui['what_included']}</h2><p>{escape(loc(style,'status_note',lang))}</p>{capability_facts(style, strings)}</section><section><h2>{ui['watch_explore']}</h2><ul>{showcases}</ul></section><section><h2>{ui['methods_sources']}</h2><ul>{''.join(f'<li><a href="{REPO}/blob/main/{p}">{label} ↗</a></li>' for p,label in method_links)}</ul></section></aside></div>
<section class="related-styles"><h2>{ui['compare_related']}</h2><p><a href="{compare_url}">{escape(compare_label)} →</a></p><div>{related}</div></section></main><footer class="footer section-wrap"><a href="{home}">← {ui['back_library']}</a><a href="{REPO}">{ui['source_docs']} ↗</a><a href="{base}sitemap.xml">{ui['sitemap']}</a></footer></body></html>'''
    summary = content['use']
    graph = schema(base,url,title,summary,lang,date)
    graph.append({'@type':'BreadcrumbList','itemListElement':[
        {'@type':'ListItem','position':1,'name':ui['library'],'item':home},
        {'@type':'ListItem','position':2,'name':name,'item':url}]})
    image = base + preview if preview and preview.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')) else base + 'catalog/social-card.jpg'
    image_alt = name if image == base + preview else SITE_IMAGE_ALT
    return metadata(page,title,summary,url,image,lang,alternatives,graph,image_alt=image_alt)


CASE_UI = {
    'en': {
        'watch_short': 'Watch the three-minute sample',
        'download_mp4': 'Download the public MP4',
        'download_inputs': 'Download original inputs (including ASR record)',
        'wb_guide': 'Whiteboard style guide',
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
        'watch_short': '观看三分钟样片',
        'download_mp4': '下载公开 MP4',
        'download_inputs': '下载原始输入（含 ASR 记录）',
        'wb_guide': '白板风格指南',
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
        'watch_short': '3分間のサンプル映像を見る',
        'download_mp4': '公開 MP4 をダウンロード',
        'download_inputs': 'オリジナル入力（ASR 記録を含む）をダウンロード',
        'wb_guide': 'ホワイトボード・スタイルガイド',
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
        'watch_short': 'तीन-मिनट का सैंपल देखें',
        'download_mp4': 'सार्वजनिक MP4 डाउनलोड करें',
        'download_inputs': 'मूल इनपुट डाउनलोड करें (ASR रिकॉर्ड सहित)',
        'wb_guide': 'व्हाइटबोर्ड स्टाइल गाइड',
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


def render_case(case, base, prefix, lang, date, revision):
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
    resources = [(base + 'styles/whiteboard/studio/index.html?edition=short&lang=' + lang, ui['watch_short']),
                 (manifest['video']['url'], ui['download_mp4']),
                 (manifest['inputs']['url'], ui['download_inputs']),
                 (home + 'styles/whiteboard/', ui['wb_guide'])]
    links = ''.join(f'<li><a href="{escape(href, quote=True)}">{escape(label)} ↗</a></li>' for href,label in resources)
    sources = ''.join(f'<li><a href="{escape(s["url"], quote=True)}">{escape(s.get(lang, s["en"]))} ↗</a></li>' for s in case['sources'])
    page = f'''<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#101816"><link rel="icon" href="{prefix}catalog/brand/studio-logo.svg{version}"><link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}"><link rel="stylesheet" href="{prefix}catalog/brand.css{version}"></head><body class="guide-page">
<a class="skip-link" href="#case">{ui['skip']}</a><header class="guide-header section-wrap"><a class="footer-brand studio-brand-lockup" href="{home}"><img class="studio-brand-logo" src="{prefix}catalog/brand/studio-logo.svg{version}" width="48" height="48" alt=""><span>CODEX FILM STUDIO</span></a><div class="studio-header-actions">{lang_nav(alternatives, lang)}<a class="studio-x-link" href="{AUTHOR}">@LeoGuoLabs</a></div></header>
<main id="case" class="section-wrap"><nav class="breadcrumbs"><a href="{home}">{ui['library']}</a> / {ui['walkthrough']}</nav><section class="guide-hero"><div><p class="eyebrow">WHITEBOARD / PUBLIC SAMPLE</p><h1>{escape(content['title'])}</h1><p class="guide-description">{escape(content['description'])}</p>{credit(lang,date,REPO+'/commits/main/catalog/case-studies.json')}</div><figure><img src="{prefix}docs/readme/frames/whiteboard.jpg" alt="{ui['frame_alt']}"><figcaption>{ui['frame_cap']}</figcaption></figure></section><article class="case-body"><section><h2>{ui['watch_obtain']}</h2><ul>{links}</ul></section>{''.join(sections)}<section><h2>{ui['source_evidence']}</h2><ul>{sources}</ul></section></article></main><footer class="footer section-wrap"><a href="{home}">← {ui['back']}</a><a href="{REPO}">GitHub ↗</a></footer></body></html>'''
    graph = schema(base,url,title,content['description'],lang,date)
    graph.append({'@type':'BreadcrumbList','itemListElement':[
        {'@type':'ListItem','position':1,'name':ui['library'],'item':home},
        {'@type':'ListItem','position':2,'name':content['title'],'item':url}]})
    return metadata(page,title,content['description'],url,base+'catalog/social-card.jpg',lang,alternatives,graph)


def render_make_film(base, prefix, lang, date, revision):
    home = base + LANG_PREFIX.get(lang, '')
    rel = 'guides/make-a-film-with-codex/'
    if lang in ('zh', LANGUAGE):
        heading = '如何用 AI Coding Agent（Codex / Claude Code / Cursor）制作动画视频'
        desc = '不限于 Codex——支持 Claude Code、Cursor、Windsurf、Gemini CLI 等任意 Coding Agent 的 76 种开源动画风格工作流：含环境配置、通用 Prompt 模板、配音字幕对齐与审片全流程。'
        intro = 'Codex Film Studio 是一套面向所有 AI Coding Agent 的开源视频风格与制作流程库（支持 OpenAI Codex、Claude Code、Cursor、Windsurf、Gemini CLI 等），内置 76 种可执行视觉风格。用自然语言描述影片，Agent 即可在本地独立项目中完成脚本、动画、配音字幕对齐，并交付可复查的 MP4 与可编辑工程。'
        sections = [
            ('为什么用 Codex 做动画视频：核心优势与适用场景', '传统黑盒 AI 视频生成工具往往难以修改单句台词、精确对齐字幕或保证多镜头角色一致；而手写代码（如纯 Remotion / Manim / FFmpeg）又需要大量样板工程。Codex Film Studio 把两者结合：每种风格都有完整的镜头规则、渲染器与校验脚本，让 Coding Agent 像专业制片团队一样交付可随时二次修改的本地工程和 MP4 成片。'),
            ('第一步：准备 Codex 与完整制作仓库', f'安装并打开 Codex，克隆<a href="{REPO}">完整仓库</a>并在本地 Codex 会话中打开该目录；也可以按<a href="{REPO}/blob/main/docs/plugin.md">插件安装说明</a>安装已发布版本。所需依赖随风格而异，常见的白板与 2D 动画制作需要 Node.js、Python 3 和 FFmpeg。请让 Agent 自动检查依赖并创建外部独立项目，切勿只复制 Skill 文件夹。'),
            ('第二步：挑选匹配题材的视觉风格', f'需要把抽象概念一步步画出来时，从<a href="{home}styles/whiteboard/">白板解说（Whiteboard）</a>开始；民间故事或戏剧短片可选<a href="{home}styles/shadow-puppet/">皮影动画（Shadow Puppet）</a>；新闻、数据与工程原理可浏览<a href="{home}{SELECTION_PATH}">按题材选择影片风格（76 种风格对比）</a>。注意：新主题必须重新创作旁白与画面，不能只替换样片字幕。'),
            ('第三步：直接套用的 Agent 制作简报（Prompt 模板）', '写清主题、受众、风格 ID、语言、时长、画幅与交付标准，可减少 80% 返工。可直接复制以下模板发给 Codex：<br><strong>1. 白板科普模板：</strong>“请使用 <code>whiteboard</code> 风格制作一部 90 秒中文白板解说视频，向初学者讲清滑轮组如何省力。使用原创手绘示意图，加入中文字幕与自然旁白，在仓库外创建独立工程，完成静帧与音画检查后交付 MP4 和可编辑工程。”<br><strong>2. 故事短片模板：</strong>“请使用 <code>shadow-puppet</code> 风格制作一部 60 秒皮影动画短片，讲述一个关于工匠修灯的原创故事，加入传统打击乐节奏提示与英文字幕，交付 16:9 24fps MP4 与完整工程。”'),
            ('第四步：旁白配音、素材授权与字幕时间轴对齐', f'你可以提供自己的干声录音，或使用本地/联网语音服务。仓库内置支持联网的 Edge TTS 工具，也可对接已配置的 Chatterbox 服务。核心原则是“先定真实音频时长，再驱动镜头与字幕时间轴”，详细规范见<a href="{REPO}/blob/main/methods/narration.md">旁白与字幕流程</a>。若影片涉及特定真实人物，必须由你提供授权肖像，避免虚构人物外貌。'),
            ('第五步：渲染、视听质检（QA）与最终交付', '在输出最终 MP4 前，要求 Agent 先导出关键帧接触表（Contact Sheet）与短片段预览，重点检查三件事：文字是否出框或重叠、运动节奏是否与旁白重音同步、配音断句与多音字是否准确。最终交付必须包含 MP4 成片、独立可编辑工程目录以及实际执行过的视觉与听觉审阅范围——渲染命令退出码为 0 不等于通过审片。'),
            ('常见问题（FAQ）', f'<strong>Q：没有剪辑基础也能改成品吗？</strong>可以。因为交付的是结构化本地工程，你只需告诉 Codex“把第 3 幕改短 2 秒、把标题换成更大字号并重渲染”，即可局部微调而无需重做整片。<br><strong>Q：支持 9:16 竖屏短视频吗？</strong>支持。在制作简报中注明画幅（如 1080×1920 竖屏或 1920×1080 横屏），Agent 会按目标画幅重新排版字幕安全区与构图。<br><strong>Q：想参考完整公开案例看哪里？</strong>查看<a href="{home}cases/whiteboard-rebuild/">白板样片制作案例</a>，了解公开输入、可获得的影片和重建边界。')]
        edit_label = '用已有素材剪片、加字幕和配乐'
        caption = '白板样片剧照'
    elif lang == 'ja':
        heading = 'AI コーディング Agent（Codex・Claude Code・Cursor）でアニメーション動画を制作する方法'
        desc = 'OpenAI Codex に限らず Claude Code・Cursor・Windsurf・Gemini CLI など任意の Agent で使える 76 種のオープンソース動画スタイル。環境構築、汎用プロンプト、字幕同期まで完全解説。'
        intro = 'Codex Film Studio は OpenAI Codex、Claude Code、Cursor、Windsurf、Gemini CLI などファイル操作とコマンド実行ができるあらゆる AI コーディング Agent に対応したオープンソース制作ワークフロー集です。'
        sections = [
            ('Codex でアニメーション動画を制作する強み', '一般的なブラックボックス型 AI 動画生成ツールはセリフ修正や字幕の厳密な同期が困難です。一方、Codex Film Studio はスタイル別の演出ルールとローカルレンダラーを備え、コーディング Agent が編集可能なソース一式と MP4 を同時に納品するため、部分的な再編集やシリーズ量産に適しています。'),
            ('ステップ 1：Codex と完全なリポジトリを準備する', f'Codex をインストールして開き、<a href="{REPO}">リポジトリ全体</a>をクローンしてローカルチャットで開きます。<a href="{REPO}/blob/main/docs/plugin.md">公開プラグインの導入ガイド</a>も利用可能です。ホワイトボードや 2D アニメ制作には通常 Node.js・Python 3・FFmpeg が必要です。Skill フォルダだけをコピーせず、Agent に環境確認と外部プロジェクト作成を任せてください。'),
            ('ステップ 2：物語に合うスタイルを選ぶ', f'概念を順を追って手描きで解説するなら<a href="{home}styles/whiteboard/">ホワイトボード解説（Whiteboard）</a>、民話や演劇ショートなら<a href="{home}styles/shadow-puppet/">影絵芝居（Shadow Puppet）</a>が最適です。76 種の比較は<a href="{home}{SELECTION_PATH}">テーマ別スタイル選びガイド</a>をご覧ください。新テーマには新しいナレーションとオリジナル作画が必要です。'),
            ('ステップ 3：そのまま使える制作ブリーフ（プロンプト例）', 'テーマ・視聴者・スタイル ID・言語・尺・画角・納品物を明記すると手戻りが激減します。<br><strong>1. ホワイトボード解説の例：</strong>「<code>whiteboard</code> スタイルで、初心者向けに滑車が力を減らす仕組みを説明する 90 秒の日本語動画を制作してください。オリジナル図解と日本語字幕を付け、リポジトリ外に独立プロジェクトを作成し、視覚・試聴レビューの範囲を明記して MP4 と編集可能プロジェクトを納品してください。」<br><strong>2. 物語ショートの例：</strong>「<code>shadow-puppet</code> スタイルで 60 秒の影絵アニメーション短編を制作し、24fps 16:9 の MP4 と編集可能プロジェクトを納品してください。」'),
            ('ステップ 4：ナレーション・素材・字幕の同期', f'手元の録音または利用可能な音声サービス（インターネット接続で動作する Edge TTS や設定済みの Chatterbox）を使用します。実測の音声尺に合わせてカットと字幕を同期させるのが原則です（詳細は<a href="{REPO}/blob/main/methods/narration.md">ナレーション手順</a>を参照）。実在の人物を描く場合は肖像画像の提供が必要です。'),
            ('ステップ 5：レンダリング・視聴レビュー・納品', '本レンダリング前にフレーム一覧と試作プレビューを確認し、文字の重なり・動きのテンポ・発音と同期を必ず目と耳で点検します。最終納品では MP4・編集可能プロジェクト・実際に実施したレビュー範囲を受け取ります。レンダリング成功だけでは品質確認になりません。'),
            ('よくある質問（FAQ）と事例', f'<strong>Q：完成後に特定のカットだけ直せますか？</strong>はい。編集可能プロジェクトが手元に残るため、「第3シーンを2秒短くして字幕を大きく再レンダリング」と指示すれば部分修正が可能です。<br><strong>Q：実際の制作事例はどこで見られますか？</strong><a href="{home}cases/whiteboard-rebuild/">ホワイトボード制作ウォークスルー</a>で公開入力と再現範囲を確認できます。')]
        edit_label = '既存映像のカット編集・字幕付け・BGMミックスを行う'
        caption = 'ホワイトボード・サンプル映像フレーム'
    elif lang == 'hi':
        heading = 'AI कोडिंग एजेंट (Codex, Claude Code, Cursor) से एनिमेटेड वीडियो कैसे बनाएँ'
        desc = 'केवल Codex ही नहीं — OpenAI Codex, Claude Code, Cursor, Windsurf और Gemini CLI जैसे किसी भी कोडिंग एजेंट के साथ 76 ओपन-सोर्स शैलियों में संपादन-योग्य एनिमेटेड वीडियो बनाएँ।'
        intro = 'Codex Film Studio सभी AI कोडिंग एजेंट्स (Codex, Claude Code, Cursor, Windsurf, Gemini CLI) के लिए 76 निष्पादन-योग्य वीडियो शैलियों और प्रोडक्शन वर्कफ़्लो की ओपन-सोर्स लाइब्रेरी है।'
        sections = [
            ('Codex से एनिमेटेड वीडियो क्यों बनाएँ', 'ब्लैक-बॉक्स AI वीडियो जनरेटर में किसी एक सीन या सबटाइटल को बाद में बदलना कठिन होता है। Codex Film Studio हर शैली के लिए स्पष्ट रेंडरिंग नियम और लोकल प्रोजेक्ट देता है, जिससे आप MP4 के साथ पूरी तरह संपादन-योग्य सोर्स प्रोजेक्ट प्राप्त करते हैं।'),
            ('चरण 1: Codex और पूरी रिपॉज़िटरी सेट अप करें', f'Codex इंस्टॉल करके खोलें, <a href="{REPO}">पूरी रिपॉज़िटरी</a> क्लोन करें और लोकल चैट में खोलें। आप <a href="{REPO}/blob/main/docs/plugin.md">प्रकाशित प्लगइन इंस्टॉलेशन गाइड</a> भी अपना सकते हैं। सामान्य 2D/व्हाइटबोर्ड वर्कफ़्लो के लिए Node.js, Python 3 और FFmpeg आवश्यक होते हैं। केवल Skill फ़ोल्डर कॉपी न करें; Agent से वातावरण की जाँच करवाएँ।'),
            ('चरण 2: कहानी के अनुरूप दृश्य शैली चुनें', f'चरण-दर-चरण समझाने के लिए <a href="{home}styles/whiteboard/">व्हाइटबोर्ड एक्सप्लेनर</a>, लोककथा के लिए <a href="{home}styles/shadow-puppet/">शैडो पपेट एनिमेशन</a>, या सभी 76 शैलियों की तुलना के लिए <a href="{home}{SELECTION_PATH}">विषय के अनुसार फ़िल्म शैली चुनें</a> पढ़ें। नए विषय के लिए नई कहानी और नए चित्र आवश्यक हैं।'),
            ('चरण 3: कॉपी-पेस्ट करने योग्य Agent ब्रीफ़ टेम्पलेट', 'विषय, दर्शक, स्टाइल ID, भाषा, अवधि और आस्पेक्ट रेशियो स्पष्ट लिखें।<br><strong>उदाहरण (व्हाइटबोर्ड):</strong> “<code>whiteboard</code> शैली में शुरुआती दर्शकों को पुली से बल कम होने का सिद्धांत समझाने वाला 90-सेकंड का हिन्दी वीडियो बनाएँ। मौलिक आरेख और हिन्दी सबटाइटल जोड़ें, लाइब्रेरी के बाहर स्वतंत्र प्रोजेक्ट बनाएँ, और दृश्य-श्रवण समीक्षा विवरण के साथ MP4 व संपादन-योग्य प्रोजेक्ट डिलीवर करें।”'),
            ('चरण 4: वॉइसओवर, एसेट्स और कैप्शन सिंक करें', f'अपनी रिकॉर्डिंग दें या उपलब्ध वॉइस सर्विस (इंटरनेट से चलने वाला Edge TTS या कॉन्फ़िगर किया गया Chatterbox) चुनें। वास्तविक ऑडियो अवधि के अनुसार चित्र व कैप्शन संरेखित करें (<a href="{REPO}/blob/main/methods/narration.md">नैरेशन वर्कफ़्लो</a> देखें)। किसी वास्तविक व्यक्ति के चित्रण हेतु पोर्ट्रेट देना आवश्यक है।'),
            ('चरण 5: रेंडर, विज़ुअल-ऑडियो QA और डिलीवरी', 'अंतिम रेंडर से पहले फ़्रेम और प्रीव्यू जाँचें—टेक्स्ट ओवरलैप, गति, उच्चारण और सिंक सुनकर सत्यापित करें। केवल सफल रेंडर होना समीक्षा नहीं है।'),
            ('अक्सर पूछे जाने वाले प्रश्न (FAQ) व उदाहरण', f'<strong>प्र: क्या बाद में केवल एक सीन बदला जा सकता है?</strong> हाँ, संपादन-योग्य प्रोजेक्ट मिलने के कारण आप Agent से केवल किसी एक सीन या कैप्शन को बदलकर दोबारा रेंडर करवा सकते हैं। वास्तविक उदाहरण के लिए <a href="{home}cases/whiteboard-rebuild/">व्हाइटबोर्ड प्रोडक्शन वॉकथ्रू</a> देखें।')]
        edit_label = 'मौजूदा फुटेज एडिट करें, सबटाइटल और संगीत मिलाएँ'
        caption = 'व्हाइटबोर्ड सैंपल फ़्रेम'
    else:
        heading = 'How to Make Animated Videos with Any AI Coding Agent (Codex, Claude Code, Cursor)'
        desc = 'Works with OpenAI Codex, Claude Code, Cursor, Windsurf and Gemini CLI. Step-by-step open-source workflow across 76 runnable video styles with copy-paste prompts, narration sync and QA.'
        intro = 'Codex Film Studio is an open-source library of 76 runnable video styles built for any coding agent that can read files and run commands—including OpenAI Codex, Claude Code, Cursor, Windsurf and Gemini CLI. Describe your film in natural language to receive both a reviewed MP4 and an editable local project.'
        sections = [
            ('Why make animated videos with a coding agent', 'One-click black-box video generators make it hard to fix a single line of text, keep diagrams accurate, or retime subtitles without regenerating the whole clip. Pure code tools like raw FFmpeg or Remotion require heavy boilerplate. Codex Film Studio bridges both: each style ships with explicit framing rules, renderers and review scripts so your agent delivers a reproducible MP4 plus an editable local project.'),
            ('Step 1: Set up Codex and the complete film kit', f'Install and open Codex, clone the <a href="{REPO}">complete repository</a>, and open it in a local Codex chat—or follow the <a href="{REPO}/blob/main/docs/plugin.md">published plugin installation guide</a>. Dependencies vary by style; most 2D and whiteboard workflows require Node.js, Python 3 and FFmpeg. Ask the agent to verify dependencies and create an external working project; copying the Skill folder alone is not enough.'),
            ('Step 2: Choose the right animation style for your story', f'For step-by-step teaching diagrams, start with the <a href="{home}styles/whiteboard/">Whiteboard Explainer style guide</a>. For folktales and silhouette theatre, explore <a href="{home}styles/shadow-puppet/">Chinese Shadow Puppet animation</a>. To compare all 76 styles by subject—from engineering cutaways and maps to 16-bit RPG and manga panels—read <a href="{home}{SELECTION_PATH}">how to choose a film style for your subject</a>. A new subject always requires fresh narration and original drawings rather than swapping captions on an existing sample.'),
            ('Step 3: Copy-paste Agent brief templates that work', 'Naming the subject, audience, style ID, language, duration, aspect ratio and deliverables eliminates guesswork. Copy and adapt either prompt directly in Codex:<br><strong>1. Whiteboard explainer brief:</strong> “Use the <code>whiteboard</code> style to make a 90-second English explainer showing beginners how a pulley reduces effort. Draw original diagrams, add English captions and clear narration, create an independent project outside the repo, inspect stills and audio sync, and deliver the MP4 and editable project.”<br><strong>2. Narrative short brief:</strong> “Use the <code>shadow-puppet</code> style to make a 60-second folktale short about a lantern maker, with backlit translucent puppets, practical percussion cues and English captions. Deliver a 16:9 24 fps MP4 and the editable project.”'),
            ('Step 4: Add voiceover, visual assets and synchronized captions', f'Supply your own recording or use an available voice service. The repository includes Edge TTS tools (requires internet access) and supports a configured Chatterbox service. Always measure the real audio duration first and lock camera moves and captions to that single timeline—see the <a href="{REPO}/blob/main/methods/narration.md">narration workflow</a>. If the film depicts a specific real person, supply their portrait rather than relying on likeness guesswork.'),
            ('Step 5: Render, perform visual & listening QA, and deliver', 'Before the final export, have the agent render preview stills and motion checks. Inspect frame composition, text legibility, pacing, pronunciation and audio-visual sync, then deliver the MP4 alongside the editable project and a clear note of what was actually reviewed. A zero-exit render command alone is never a visual or listening review.'),
            ('Frequently asked questions & real walkthrough', f'<strong>Can I revise one scene without starting over?</strong> Yes—because Codex delivers a structured local project, you can ask it to shorten scene 3 by two seconds, enlarge a caption, or swap voiceovers and re-render cleanly.<br><strong>Does it support 9:16 vertical video?</strong> Yes—specify 1080×1920 vertical or 1920×1080 horizontal in your brief so the agent adapts framing and caption safe zones.<br><strong>Where can I inspect a real example?</strong> Follow the <a href="{home}cases/whiteboard-rebuild/">whiteboard production walkthrough</a> to see public inputs, available films and exact rebuild boundaries.')]
        edit_label = 'Edit existing footage, add subtitles and mix music'
        caption = 'Whiteboard sample frame'
    if lang == LANGUAGE:
        heading, desc, intro, edit_label, caption = map(traditional, (heading, desc, intro, edit_label, caption))
        sections = [(traditional(title), traditional(paragraph)) for title, paragraph in sections]
    body = ''.join(f'<section><h2>{escape(h)}</h2><p>{content}</p></section>' for h, content in sections)
    body += f'<p><a href="{home}{EDIT_PATH}">{edit_label} →</a></p>'
    return field_guide(base, prefix, lang, date, revision, rel, heading, desc, intro, body,
                       'whiteboard', caption, 'scripts/build_search.py')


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
            url = base + route(style, lang)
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


SRT_TOOL_PATH = 'tools/srt-retimer/'
STYLE_FINDER_PATH = 'tools/style-finder/'

STYLE_FINDER_COPY = {
    'en': {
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
        'lang_label': 'Narration & caption language',
        'selected_label': 'Selected style',
        'prompt_label': 'Universal Agent Brief (copy & paste into your agent)',
        'copy': 'Copy prompt',
        'copied': 'Prompt copied to clipboard.',
        'open_guide': 'Style guide →',
        'count': '{n} matching styles',
        'how_h': 'Works with any coding agent that reads files and runs commands',
        'how_p': 'Clone the Codex Film Studio repository locally and open it in OpenAI Codex, Claude Code, Cursor, Windsurf, or Gemini CLI. Paste the generated brief above: the agent reads AGENTS.md, DIRECTOR.md, TECHNIQUE.md and the chosen style guide, creates an independent project outside the repo, renders the MP4, inspects stills and audio sync, and delivers the editable project.',
        'next_srt': 'Free SRT Subtitle Retimer & Time-Shift Tool',
        'next_compare': 'Compare AI Coding Agents vs Remotion, Manim & AI Video Generators',
        'next_make': 'Complete guide: make animated videos with any coding agent',
    },
    'zh': {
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
        'lang_label': '旁白与字幕语言',
        'selected_label': '当前选中风格',
        'prompt_label': '通用 Agent 制作简报（直接复制发给你的 Agent）',
        'copy': '一键复制 Prompt',
        'copied': '已复制 Prompt 到剪贴板。',
        'open_guide': '查看风格指南 →',
        'count': '共匹配 {n} 种风格',
        'how_h': '支持所有能读写文件并执行命令的 AI Agent',
        'how_p': '在本地克隆 Codex Film Studio 仓库后，使用 OpenAI Codex、Claude Code、Cursor、Windsurf 或 Gemini CLI 打开仓库目录，直接粘贴上方生成的制作简报。Agent 会自动阅读 AGENTS.md 与所选风格规范，在仓库外创建独立工程并交付 MP4 与可编辑源码。',
        'next_srt': '免费在线 SRT 字幕时间轴重对齐工具',
        'next_compare': 'AI Coding Agent 对比 Remotion、Manim 与黑盒 AI 视频工具',
        'next_make': '完整教程：用任意 AI Coding Agent 制作动画视频',
    },
    'ja': {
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
        'lang_label': 'ナレーション・字幕言語',
        'selected_label': '選択中のスタイル',
        'prompt_label': '汎用 Agent 制作ブリーフ（コピーしてそのまま実行）',
        'copy': 'プロンプトをコピー',
        'copied': 'クリップボードにコピーしました。',
        'open_guide': 'スタイルガイド →',
        'count': '{n} 件のスタイルが一致',
        'how_h': 'あらゆるコーディング Agent で動作します',
        'how_p': 'リポジトリをクローンして OpenAI Codex、Claude Code、Cursor、Windsurf、Gemini CLI のいずれかで開き、上のプロンプトを貼り付けるだけで、独立プロジェクトの構築から MP4 レンダリングと品質チェックまで自動実行されます。',
        'next_srt': '無料 SRT 字幕タイミング調整ツール',
        'next_compare': 'AI コーディング Agent 動画制作 vs Remotion・Manim・AI動画生成',
        'next_make': '完全ガイド：AI コーディング Agent でアニメーション動画を制作する',
    },
    'hi': {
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
        'lang_label': 'नैरेशन और सबटाइटल भाषा',
        'selected_label': 'चयनित शैली',
        'prompt_label': 'यूनिवर्सल एजेंट ब्रीफ़ (कॉपी कर अपने एजेंट में पेस्ट करें)',
        'copy': 'प्रॉम्प्ट कॉपी करें',
        'copied': 'प्रॉम्प्ट कॉपी हो गया।',
        'open_guide': 'स्टाइल गाइड →',
        'count': '{n} मिलती-जुलती शैलियाँ',
        'how_h': 'हर कोडिंग एजेंट के साथ काम करता है',
        'how_p': 'रिपॉज़िटरी क्लोन कर OpenAI Codex, Claude Code, Cursor, Windsurf या Gemini CLI में खोलें और ऊपर दिया गया प्रॉम्प्ट पेस्ट करें। एजेंट स्वतंत्र प्रोजेक्ट बनाकर MP4 और संपादन-योग्य फ़ाइलें डिलीवर करता है।',
        'next_srt': 'मुफ़्त SRT सबटाइटल रीटाइमर टूल',
        'next_compare': 'AI कोडिंग एजेंट्स बनाम Remotion, Manim और AI वीडियो जनरेटर',
        'next_make': 'पूरी गाइड: किसी भी कोडिंग एजेंट से एनिमेटेड वीडियो कैसे बनाएँ',
    },
}


def render_style_finder(groups, base, prefix, lang, date, revision):
    c = with_traditional_copy(STYLE_FINDER_COPY)[lang]
    ui = with_traditional_copy(GUIDE_UI)[lang]
    home = base + LANG_PREFIX.get(lang, '')
    url = home + STYLE_FINDER_PATH
    title = c['heading'] + ' | Codex Film Studio'
    alts = all_alternates(base, STYLE_FINDER_PATH)
    version = '?v=' + revision if revision else ''
    image = f'{base}docs/readme/frames/line-cutaway.jpg'
    library = ui['library']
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
                'desc': loc(s, 'description', lang),
                'group': gid,
                'groupName': gtitle,
                'img': img_url,
                'url': base + route(s, lang),
            })
    items_json = json.dumps(style_items, ensure_ascii=False).replace('<', '\\u003c')
    copy_json = json.dumps({
        'copied': c['copied'],
        'count': c['count'],
        'openGuide': c['open_guide'],
        'defaultTopic': c['topic_placeholder'],
        'lang': lang,
    }, ensure_ascii=False).replace('<', '\\u003c')
    tool_html = f"""<style>
.tool-hero{{padding:12px 0 32px;border-bottom:1px solid var(--line);margin-bottom:28px}}
.tool-eyebrow{{display:inline-flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);font-weight:600;margin:0 0 12px}}
.tool-hero h1{{font-family:var(--serif);font-weight:400;font-size:clamp(30px,3.6vw,50px);line-height:1.12;letter-spacing:-.03em;margin:0 0 12px;max-width:26ch}}
.tool-hero .tool-intro{{font-size:16px;line-height:1.7;color:var(--muted);max-width:74ch;margin:0 0 12px}}
.sf-workbench{{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(350px,460px);gap:28px;align-items:start;margin-bottom:56px}}
.sf-browser{{min-width:0}}
.sf-toolbar{{background:var(--panel);border:1px solid #b5c7a038;border-radius:10px;padding:16px;margin-bottom:18px;display:flex;flex-direction:column;gap:14px}}
.sf-search-row{{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}}
.sf-search-box{{flex:1;min-width:220px;display:flex;align-items:center;gap:10px;background:#09110d;border:1px solid #b5c7a055;border-radius:6px;padding:9px 13px}}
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
.sf-card-foot{{margin-top:auto;padding-top:6px;display:flex;align-items:center;justify-content:space-between}}
.sf-card-foot a{{font-size:12px;color:var(--accent);text-decoration:none}}
.sf-card-foot a:hover{{text-decoration:underline;text-underline-offset:3px}}
.sf-composer{{position:sticky;top:24px;background:var(--panel);border:1px solid #b5c7a047;border-radius:10px;overflow:hidden;box-shadow:0 20px 50px #00000040}}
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
@media(max-width:1024px){{.sf-workbench{{grid-template-columns:1fr}}.sf-composer{{position:static}}.tool-notes{{grid-template-columns:1fr}}}}
@media(max-width:600px){{.sf-cards{{grid-template-columns:1fr 1fr;gap:10px}}.sf-form-row{{grid-template-columns:1fr}}}}
</style>
<section class="sf-workbench" aria-label="{escape(c['heading'])}">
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
    </div>
    <div id="sf-cards" class="sf-cards" role="listbox" aria-label="{escape(c['selected_label'])}"></div>
  </div>
  <aside class="sf-composer" aria-label="{escape(c['prompt_label'])}">
    <div class="sf-preview-bar">
      <img id="sf-preview-img" src="{escape(image)}" alt="">
      <div class="sf-preview-overlay">
        <h2 id="sf-preview-name"></h2>
        <a id="sf-preview-link" href="{home}">{escape(c['open_guide'])}</a>
      </div>
    </div>
    <div class="sf-composer-body">
      <div>
        <span class="sf-field-label">{escape(c['agent_label'])}</span>
        <div id="sf-agents" class="sf-chips" role="group">
          <button type="button" class="sf-chip active" data-agent="Any Coding Agent (Codex / Claude Code / Cursor / Gemini CLI)">Any Agent</button>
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
          <select id="sf-lang"><option value="English">English</option><option value="Simplified Chinese">简体中文</option><option value="Traditional Chinese">繁體中文</option><option value="Japanese">日本語</option><option value="Hindi">हिन्दी</option></select>
        </div>
      </div>
      <div>
        <span class="sf-field-label">{escape(c['ratio_label'])}</span>
        <div id="sf-ratios" class="sf-chips" role="group">
          <button type="button" class="sf-chip active" data-ratio="16:9 (1920x1080)">16:9 Landscape</button>
          <button type="button" class="sf-chip" data-ratio="9:16 (1080x1920)">9:16 Vertical</button>
          <button type="button" class="sf-chip" data-ratio="1:1 (1080x1080)">1:1 Square</button>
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
    <li><a href="{home}{SRT_TOOL_PATH}"><span>{escape(c['next_srt'])}</span><span aria-hidden="true">→</span></a></li>
    <li><a href="{home}guides/codex-vs-remotion-manim-ai-video/"><span>{escape(c['next_compare'])}</span><span aria-hidden="true">→</span></a></li>
    <li><a href="{home}guides/make-a-film-with-codex/"><span>{escape(c['next_make'])}</span><span aria-hidden="true">→</span></a></li>
  </ul>
</section>
<script>
(() => {{
  const items = {items_json};
  const cfg = {copy_json};
  const $ = id => document.getElementById(id);
  let selectedId = items[0] ? items[0].id : 'whiteboard';
  let activeGroup = 'all';
  let activeAgent = 'Any Coding Agent (Codex / Claude Code / Cursor / Gemini CLI)';
  let activeRatio = '16:9 (1920x1080)';
  if (cfg.lang === 'zh') $('sf-lang').value = 'Simplified Chinese';
  else if (cfg.lang === 'zh-Hant') $('sf-lang').value = 'Traditional Chinese';
  else if (cfg.lang === 'ja') $('sf-lang').value = 'Japanese';
  else if (cfg.lang === 'hi') $('sf-lang').value = 'Hindi';
  const updatePrompt = () => {{
    const st = items.find(x => x.id === selectedId) || items[0];
    if (!st) return;
    $('sf-preview-img').src = st.img;
    $('sf-preview-img').alt = st.name;
    $('sf-preview-name').textContent = st.name;
    $('sf-preview-link').href = st.url;
    const topic = ($('sf-topic').value || '').trim() || cfg.defaultTopic;
    const dur = $('sf-dur').value || '90';
    const outLang = $('sf-lang').value;
    $('sf-out').value = `Using ${{activeAgent}}, open this Codex Film Studio repository and follow AGENTS.md, DIRECTOR.md, TECHNIQUE.md and styles/${{st.id}}/STYLE.md.\\n\\nMake a ${{dur}}-second ${{outLang}} film in the "${{st.id}}" (${{st.name}}) style about: ${{topic}}.\\n- Aspect ratio: ${{activeRatio}}\\n- Create an independent project outside the repo via scripts/new_film.py\\n- Write original narration and drawings, align captions to real audio duration\\n- Inspect rendered stills, motion and audio sync, then deliver the final MP4 and editable project with the actual review scope.`;
  }};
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
      card.innerHTML = `<div class="sf-thumb"><img src="${{it.img}}" alt="" loading="lazy"><span class="sf-badge">Selected</span></div><div class="sf-card-body"><div class="sf-card-head"><strong>${{it.name}}</strong></div><p class="sf-card-desc">${{it.desc}}</p><div class="sf-card-foot"><span class="sf-card-id">${{it.id}}</span><a href="${{it.url}}">${{cfg.openGuide}}</a></div></div>`;
      card.addEventListener('click', e => {{ if (e.target.tagName === 'A') return; selectedId = it.id; render(); }});
      card.addEventListener('keydown', e => {{ if (e.key === 'Enter' || e.key === ' ') {{ e.preventDefault(); selectedId = it.id; render(); }} }});
      host.appendChild(card);
    }}
    updatePrompt();
  }};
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
  ['sf-q','sf-topic','sf-dur','sf-lang'].forEach(id => {{
    $(id).addEventListener('input', id === 'sf-q' ? render : updatePrompt);
    $(id).addEventListener('change', id === 'sf-q' ? render : updatePrompt);
  }});
  $('sf-copy').addEventListener('click', async () => {{
    await navigator.clipboard.writeText($('sf-out').value);
    $('sf-status').textContent = cfg.copied;
    setTimeout(() => {{ $('sf-status').textContent = ''; }}, 2500);
  }});
  render();
}})();
</script>"""
    page = f"""<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}">
<link rel="stylesheet" href="{prefix}catalog/brand.css{version}"></head><body class="guide-page">
<a class="skip-link" href="#guide">{ui['skip']}</a>
<header class="guide-header section-wrap"><a class="footer-brand" href="{home}">CODEX FILM STUDIO</a>
{lang_nav(alts, lang, ' · ')}</header>
<main id="guide" class="section-wrap"><nav class="breadcrumbs"><a href="{home}">{library}</a> / {escape(c['heading'])}</nav>
<section class="tool-hero"><p class="tool-eyebrow"><span class="live-dot" aria-hidden="true"></span>INTERACTIVE STUDIO TOOL · 76 STYLES</p><h1>{escape(c['heading'])}</h1><p class="tool-intro">{escape(c['intro'])}</p>
{credit(lang,date,REPO+'/commits/main/scripts/build_search.py')}</section>
{tool_html}</main><footer class="footer section-wrap"><a href="{home}">{library}</a><a href="{REPO}">GitHub ↗</a></footer></body></html>"""
    graph = schema(base, url, title, c['description'], lang, date)
    graph.append({
        '@type': 'WebApplication',
        'name': c['heading'],
        'url': url,
        'applicationCategory': 'MultimediaApplication',
        'operatingSystem': 'Any',
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
    })
    graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': library, 'item': home},
        {'@type': 'ListItem', 'position': 2, 'name': c['heading'], 'item': url}]})
    return metadata(page, title, c['description'], url, image, lang, alts, graph, image_alt=c['heading'])

SRT_TOOL_COPY = {
    'en': {
        'heading': 'Free SRT Subtitle Retimer & Time-Shift Tool',
        'description': 'Shift, retime and re-sync SRT subtitles in your browser after trimming a video intro or fixing FPS drift. 100% local, free and private — no upload required.',
        'intro': 'Trimmed 3 seconds off your video intro and now every subtitle appears late? Paste or drop an .srt file below to shift all timestamps, fix frame-rate drift and download a clean renumbered SRT locally in your browser.',
        'upload': 'Upload .srt file',
        'sample': 'Load sample SRT',
        'shift_label': 'Time shift (seconds, e.g. -3.500 or +1.250)',
        'scale_label': 'Speed / FPS scale (1.000 = no drift)',
        'drop_label': 'Drop cues ending before 00:00:00,000 and renumber',
        'input_label': 'Original SRT subtitles',
        'output_label': 'Retimed SRT output',
        'copy': 'Copy retimed SRT',
        'download': 'Download .srt',
        'copied': 'Copied to clipboard.',
        'stats': 'Cues: {kept} kept · {dropped} dropped · shift {shift}s · scale ×{scale}',
        'how_h': 'How to retime subtitles after trimming the start of a video',
        'how_p': 'Measure the exact intro duration you cut (for example, 3.250 seconds), enter -3.250 in Time shift, and keep “Drop cues ending before 00:00:00,000” enabled. All timestamps shift backward cleanly, any cue completely inside the trimmed intro is removed, and remaining cues are clamped at 00:00:00,000 and renumbered sequentially.',
        'fps_h': 'Fixing progressive subtitle drift (23.976 fps vs 24 fps / 25 fps)',
        'fps_p': 'If subtitles start in sync but drift later in the film, set Speed / FPS scale: use 0.999 for 23.976→24 fps, 1.001 for 24→23.976 fps, or 1.04167 for 25→24 fps. Everything runs locally in JavaScript with zero server uploads.',
        'next_compare': 'Compare Codex Film Studio vs Remotion, Manim & AI video generators',
        'next_edit': 'Read the full guide: edit video, subtitles and music with Codex',
        'next_make': 'Make a narrated animated film with Codex (76 open-source styles)',
    },
    'zh': {
        'heading': '免费在线 SRT 字幕时间轴重对齐工具（批量平移与防漂移）',
        'description': '剪掉视频片头后字幕全部延迟？纯本地免费 SRT 字幕时间轴批量平移、帧率倍速校准与自动重编号工具，无需上传文件，浏览器内秒级完成。',
        'intro': '剪掉片头 3 秒后，整条字幕和旁白全错位了？直接上传或粘贴 .srt 字幕，输入正负偏移秒数或倍速系数，在浏览器本地一键重对齐并下载，文件不经过任何服务器。',
        'upload': '选择 .srt 文件',
        'sample': '载入示例字幕',
        'shift_label': '时间平移（秒，例如剪掉 3.5 秒片头填 -3.500，延迟填 +1.250）',
        'scale_label': '倍速 / 帧率缩放系数（默认 1.000 不缩放）',
        'drop_label': '自动剔除早于 00:00:00,000 的字幕并重新编号',
        'input_label': '原始 SRT 字幕内容',
        'output_label': '重对齐后的 SRT 输出',
        'copy': '复制结果 SRT',
        'download': '下载 .srt 文件',
        'copied': '已复制到剪贴板。',
        'stats': '字幕条数：保留 {kept} 条 · 剔除 {dropped} 条 · 平移 {shift} 秒 · 缩放 ×{scale}',
        'how_h': '剪掉片头后，怎么让字幕和旁白重新对齐？',
        'how_p': '记录你在剪辑或 FFmpeg 中裁掉的精确片头时长（例如 3.250 秒），在“时间平移”中输入 -3.250 并勾选自动剔除早于 00:00:00,000 的字幕。工具会自动将所有时间轴前移、清理被裁掉的片头字幕、把跨零点字幕截断至 00:00:00,000 并重新连续编号。',
        'fps_h': '解决越往后越不同步（23.976 / 24 / 25 fps 帧率漂移）',
        'fps_p': '如果开头对齐但越往后越偏，可以调整倍速/帧率缩放系数：23.976→24 fps 填 0.999，24→23.976 fps 填 1.001，25→24 fps 填 1.04167。全部计算在浏览器本地执行，保护隐私且支持离线使用。',
        'next_compare': '对比 Codex Film Studio、Remotion、Manim 与 AI 视频工具',
        'next_edit': '阅读完整教程：用 Codex 剪辑视频、对齐字幕与配乐',
        'next_make': '用 Codex 与 76 种开源风格制作可编辑动画影片',
    },
    'ja': {
        'heading': '無料 SRT 字幕タイミング調整・再同期ツール（ブラウザ完結）',
        'description': '動画の冒頭カット後の字幕ずれやフレームレート誤差をブラウザ上で瞬時に補正。サーバー送信なしの完全ローカル処理で SRT 字幕を一括シフト・再採番できます。',
        'intro': '動画の冒頭を数秒カットして字幕がずれていませんか？.srt ファイルを読み込むか貼り付けて秒数を入力するだけで、一括シフト・フレームレート補正・連番振り直しをローカルで完了できます。',
        'upload': '.srt ファイルを選択',
        'sample': 'サンプル SRT を読込',
        'shift_label': '時間シフト（秒：冒頭カットは -3.500、遅延は +1.250）',
        'scale_label': '速度 / FPS 倍率（通常は 1.000）',
        'drop_label': '00:00:00,000 より前に終わる字幕を除外して再採番する',
        'input_label': '元の SRT 字幕',
        'output_label': '調整後の SRT 出力',
        'copy': '調整後 SRT をコピー',
        'download': '.srt をダウンロード',
        'copied': 'クリップボードにコピーしました。',
        'stats': '字幕数：保持 {kept} 件 · 除外 {dropped} 件 · シフト {shift} 秒 · 倍率 ×{scale}',
        'how_h': '冒頭をトリミングした後に字幕をナレーションへ再同期する方法',
        'how_p': 'カットした冒頭の長さ（例：3.250 秒）を負の値 -3.250 として入力してください。全タイムスタンプが前にずれ、カット範囲内の字幕は自動的に除外されて 1 番から再採番されます。',
        'fps_h': '徐々にずれるフレームレート誤差（23.976 / 24 / 25 fps）の補正',
        'fps_p': '後半になるほどずれる場合は倍率欄に 0.999（23.976→24 fps）や 1.04167（25→24 fps）を入力します。処理はすべてブラウザ内 JavaScript で完結します。',
        'next_compare': 'Codex Film Studio と Remotion・Manim・AI動画生成ツールの比較',
        'next_edit': 'Codex で動画編集・字幕付け・BGM ミックスを行うガイド',
        'next_make': '76 種類のオープンソーススタイルで Codex 動画を制作する',
    },
    'hi': {
        'heading': 'मुफ़्त SRT सबटाइटल रीटाइमर और टाइम-शिफ़्ट टूल',
        'description': 'वीडियो का इंट्रो ट्रिम करने के बाद SRT सबटाइटल को अपने ब्राउज़र में तुरंत री-सिंक करें। 100% लोकल, मुफ़्त और प्राइवेट — कोई फ़ाइल अपलोड नहीं।',
        'intro': 'क्या वीडियो के शुरुआती कुछ सेकंड काटने के बाद सारे सबटाइटल देर से दिख रहे हैं? नीचे अपनी .srt फ़ाइल चुनें या पेस्ट करें, सेकंड में शिफ़्ट भरें और तुरंत री-सिंक किया हुआ SRT डाउनलोड करें।',
        'upload': '.srt फ़ाइल चुनें',
        'sample': 'सैंपल SRT लोड करें',
        'shift_label': 'टाइम शिफ़्ट (सेकंड, जैसे -3.500 या +1.250)',
        'scale_label': 'स्पीड / FPS स्केल (सामान्य: 1.000)',
        'drop_label': '00:00:00,000 से पहले समाप्त होने वाले कैप्शन हटाएँ और पुनः क्रमांकित करें',
        'input_label': 'मूल SRT सबटाइटल',
        'output_label': 'रीटाइम किया गया SRT आउटपुट',
        'copy': 'रीटाइम SRT कॉपी करें',
        'download': '.srt डाउनलोड करें',
        'copied': 'क्लिपबोर्ड पर कॉपी हो गया।',
        'stats': 'कैप्शन: {kept} रखे गए · {dropped} हटाए गए · शिफ़्ट {shift}s · स्केल ×{scale}',
        'how_h': 'वीडियो का शुरुआती हिस्सा काटने के बाद सबटाइटल कैसे रीटाइम करें',
        'how_p': 'जितने सेकंड का इंट्रो काटा गया है (उदाहरण के लिए 3.250 सेकंड), उसे ऋणात्मक मान -3.250 के रूप में दर्ज करें। सभी टाइमस्टैम्प एक साथ पीछे खिसक जाएँगे और शेष कैप्शन क्रम से पुनः क्रमांकित हो जाएँगे।',
        'fps_h': 'फ़्रेम-रेट ड्रिफ़्ट (23.976 / 24 / 25 fps) कैसे ठीक करें',
        'fps_p': 'यदि वीडियो के अंत तक सबटाइटल धीरे-धीरे खिसकते हैं, तो स्पीड/FPS स्केल बदलें (जैसे 23.976→24 fps के लिए 0.999)। सारी प्रक्रिया आपके ब्राउज़र में लोकल चलती है।',
        'next_compare': 'Codex Film Studio बनाम Remotion, Manim और AI वीडियो टूल्स',
        'next_edit': 'Codex से वीडियो एडिट, सबटाइटल और संगीत सिंक करने की गाइड',
        'next_make': '76 ओपन-सोर्स शैलियों के साथ Codex फ़िल्म बनाएँ',
    },
}


def render_srt_retimer(base, prefix, lang, date, revision):
    c = with_traditional_copy(SRT_TOOL_COPY)[lang]
    ui = with_traditional_copy(GUIDE_UI)[lang]
    home = base + LANG_PREFIX.get(lang, '')
    url = home + SRT_TOOL_PATH
    title = c['heading'] + ' | Codex Film Studio'
    alts = all_alternates(base, SRT_TOOL_PATH)
    version = '?v=' + revision if revision else ''
    image = f'{base}docs/readme/frames/caption-news.jpg'
    library = ui['library']
    stats_tpl = json.dumps(c['stats'], ensure_ascii=False)
    copied_msg = json.dumps(c['copied'], ensure_ascii=False)
    tool_html = f"""<style>
.tool-hero{{padding:12px 0 32px;border-bottom:1px solid var(--line);margin-bottom:28px}}
.tool-eyebrow{{display:inline-flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);font-weight:600;margin:0 0 12px}}
.tool-hero h1{{font-family:var(--serif);font-weight:400;font-size:clamp(30px,3.6vw,50px);line-height:1.12;letter-spacing:-.03em;margin:0 0 12px;max-width:26ch}}
.tool-hero .tool-intro{{font-size:16px;line-height:1.7;color:var(--muted);max-width:74ch;margin:0 0 12px}}
.srt-workbench{{background:var(--panel);border:1px solid #b5c7a038;border-radius:10px;padding:20px;margin-bottom:48px;display:flex;flex-direction:column;gap:18px}}
.srt-bar{{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--line)}}
.srt-btn-group{{display:flex;flex-wrap:wrap;gap:8px;align-items:center}}
.srt-btn,.srt-upload{{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:6px;border:1px solid #b5c7a047;background:#223028;color:var(--ink);cursor:pointer;font-size:13px;font-weight:500;transition:border-color .15s,background .15s}}
.srt-btn:hover,.srt-upload:hover{{border-color:var(--green);background:#2d3f34}}
.srt-btn.primary{{background:var(--accent);border-color:var(--accent);color:#141a17;font-weight:700}}
.srt-btn.primary:hover{{background:#f4b098}}
.srt-presets{{display:flex;flex-wrap:wrap;gap:6px;align-items:center}}
.srt-preset{{padding:5px 10px;border-radius:999px;border:1px solid #ffffff1c;background:#09110d;color:var(--muted);font:12px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace}}
.srt-preset:hover{{border-color:var(--accent);color:var(--ink)}}
.srt-controls{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;align-items:end}}
.srt-controls label{{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--muted)}}
.srt-controls input[type=number]{{width:100%;padding:10px 12px;border-radius:6px;border:1px solid #b5c7a047;background:#09110d;color:var(--ink);font:14px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace}}
.srt-controls input[type=number]:focus{{outline:none;border-color:var(--accent)}}
.srt-check-row{{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}}
.srt-check{{display:inline-flex;gap:8px;align-items:center;font-size:13px;color:var(--ink);cursor:pointer}}
.srt-stats{{font:12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--green);margin:0}}
.srt-io{{display:grid;grid-template-columns:1fr 1fr;gap:18px}}
.srt-pane{{display:flex;flex-direction:column;background:#09110d;border:1px solid var(--line);border-radius:8px;overflow:hidden}}
.srt-pane-head{{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--line);background:#0e1713;font-size:12px;font-weight:600;letter-spacing:.04em;color:var(--muted)}}
.srt-pane textarea{{width:100%;min-height:320px;padding:14px;border:0;background:transparent;color:#e6eee0;font:13px/1.65 ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical;outline:none}}
.tool-notes{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,.9fr);gap:28px;padding:36px 0 64px;border-top:1px solid var(--line)}}
.tool-notes h2{{font-family:var(--serif);font-size:clamp(20px,2vw,26px);margin:0 0 10px}}
.tool-notes p{{color:var(--muted);font-size:14px;line-height:1.8;margin:0}}
.tool-notes ul{{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px}}
.tool-notes li a{{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--panel);border:1px solid var(--line);border-radius:8px;color:var(--ink);font-size:13px;transition:border-color .15s,color .15s}}
.tool-notes li a:hover{{border-color:var(--accent);color:var(--accent)}}
@media(max-width:900px){{.srt-io,.tool-notes{{grid-template-columns:1fr}}}}
</style>
<section class="srt-workbench" aria-label="{escape(c['heading'])}">
  <div class="srt-bar">
    <div class="srt-btn-group">
      <label class="srt-upload">{escape(c['upload'])}<input id="srt-file" type="file" accept=".srt,text/plain" hidden></label>
      <button type="button" id="srt-sample" class="srt-btn">{escape(c['sample'])}</button>
    </div>
    <div class="srt-presets" id="srt-presets" aria-label="Quick presets">
      <button type="button" class="srt-preset" data-shift="-3.000" data-scale="1.000">-3.0s</button>
      <button type="button" class="srt-preset" data-shift="-1.000" data-scale="1.000">-1.0s</button>
      <button type="button" class="srt-preset" data-shift="1.000" data-scale="1.000">+1.0s</button>
      <button type="button" class="srt-preset" data-shift="0.000" data-scale="0.999">23.976→24fps</button>
      <button type="button" class="srt-preset" data-shift="0.000" data-scale="1.04167">25→24fps</button>
    </div>
  </div>
  <div class="srt-controls">
    <label>{escape(c['shift_label'])}<input id="srt-shift" type="number" step="0.05" value="-3.000"></label>
    <label>{escape(c['scale_label'])}<input id="srt-scale" type="number" step="0.001" min="0.1" max="10" value="1.000"></label>
  </div>
  <div class="srt-check-row">
    <label class="srt-check"><input id="srt-drop" type="checkbox" checked><span>{escape(c['drop_label'])}</span></label>
    <p id="srt-stats" class="srt-stats" role="status"></p>
  </div>
  <div class="srt-io">
    <div class="srt-pane">
      <div class="srt-pane-head"><span>{escape(c['input_label'])}</span></div>
      <textarea id="srt-in" spellcheck="false" aria-label="{escape(c['input_label'])}" placeholder="1&#10;00:00:03,200 --> 00:00:06,400&#10;Hello world"></textarea>
    </div>
    <div class="srt-pane">
      <div class="srt-pane-head">
        <span>{escape(c['output_label'])}</span>
        <div class="srt-btn-group">
          <button type="button" id="srt-copy" class="srt-btn primary">{escape(c['copy'])}</button>
          <button type="button" id="srt-download" class="srt-btn">{escape(c['download'])}</button>
        </div>
      </div>
      <textarea id="srt-out" spellcheck="false" aria-label="{escape(c['output_label'])}" readonly></textarea>
    </div>
  </div>
</section>
<section class="tool-notes">
  <div><h2>{escape(c['how_h'])}</h2><p>{escape(c['how_p'])}</p></div>
  <div><h2>{escape(c['fps_h'])}</h2><p>{escape(c['fps_p'])}</p></div>
  <ul>
    <li><a href="{home}{STYLE_FINDER_PATH}"><span>76-Style Finder &amp; Prompt Generator</span><span aria-hidden="true">→</span></a></li>
    <li><a href="{home}guides/codex-vs-remotion-manim-ai-video/"><span>{escape(c['next_compare'])}</span><span aria-hidden="true">→</span></a></li>
    <li><a href="{home}{EDIT_PATH}"><span>{escape(c['next_edit'])}</span><span aria-hidden="true">→</span></a></li>
    <li><a href="{home}guides/make-a-film-with-codex/"><span>{escape(c['next_make'])}</span><span aria-hidden="true">→</span></a></li>
  </ul>
</section>
<script>
(() => {{
  const statsTpl = {stats_tpl};
  const copiedMsg = {copied_msg};
  const $ = id => document.getElementById(id);
  const sample = `1\\n00:00:00,500 --> 00:00:02,800\\n[Trimmed intro music]\\n\\n2\\n00:00:03,000 --> 00:00:06,400\\nWelcome to Codex Film Studio.\\n\\n3\\n00:00:06,600 --> 00:00:10,250\\nEvery caption stays locked to your audio timeline.`;
  const parseTs = s => {{
    const m = s.trim().match(/^(\\d+):(\\d{{2}}):(\\d{{2}})[,.](\\d{{1,3}})$/);
    if (!m) return null;
    return (+m[1]*3600 + +m[2]*60 + +m[3])*1000 + +m[4].padEnd(3, '0');
  }};
  const fmtTs = ms => {{
    const clamped = Math.max(0, Math.round(ms));
    const h = Math.floor(clamped / 3600000);
    const m = Math.floor((clamped % 3600000) / 60000);
    const s = Math.floor((clamped % 60000) / 1000);
    const r = clamped % 1000;
    return `${{String(h).padStart(2,'0')}}:${{String(m).padStart(2,'0')}}:${{String(s).padStart(2,'0')}},${{String(r).padStart(3,'0')}}`;
  }};
  const run = () => {{
    const raw = $('srt-in').value.replace(/\\r\\n?/g, '\\n').trim();
    const shiftSec = parseFloat($('srt-shift').value) || 0;
    const scale = parseFloat($('srt-scale').value) || 1;
    const dropNeg = $('srt-drop').checked;
    if (!raw) {{ $('srt-out').value = ''; $('srt-stats').textContent = ''; return; }}
    const blocks = raw.split(/\\n\\s*\\n/);
    const out = [];
    let kept = 0, dropped = 0;
    for (const blk of blocks) {{
      const lines = blk.split('\\n');
      const tcIdx = lines.findIndex(l => l.includes('-->'));
      if (tcIdx < 0) continue;
      const parts = lines[tcIdx].split('-->');
      const start = parseTs(parts[0]);
      const end = parseTs(parts[1].split(/\\s+/)[0]);
      if (start === null || end === null) continue;
      const ns = start * scale + shiftSec * 1000;
      const ne = end * scale + shiftSec * 1000;
      if (dropNeg && ne <= 0) {{ dropped++; continue; }}
      kept++;
      const idxLine = dropNeg ? String(kept) : (tcIdx > 0 ? lines[0] : String(kept));
      out.push([idxLine, `${{fmtTs(ns)}} --> ${{fmtTs(ne)}}`, ...lines.slice(tcIdx + 1)].join('\\n'));
    }}
    $('srt-out').value = out.join('\\n\\n') + (out.length ? '\\n' : '');
    $('srt-stats').textContent = statsTpl
      .replace('{{kept}}', kept)
      .replace('{{dropped}}', dropped)
      .replace('{{shift}}', shiftSec.toFixed(3))
      .replace('{{scale}}', scale.toFixed(3));
  }};
  $('srt-presets').addEventListener('click', e => {{
    const btn = e.target.closest('button[data-shift]');
    if (!btn) return;
    $('srt-shift').value = btn.dataset.shift;
    $('srt-scale').value = btn.dataset.scale;
    if (!$('srt-in').value.trim()) $('srt-in').value = sample;
    run();
  }});
  ['srt-in','srt-shift','srt-scale','srt-drop'].forEach(id => $(id).addEventListener('input', run));
  $('srt-drop').addEventListener('change', run);
  $('srt-sample').addEventListener('click', () => {{ $('srt-in').value = sample; run(); }});
  $('srt-file').addEventListener('change', e => {{
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {{ $('srt-in').value = String(reader.result || ''); run(); }};
    reader.readAsText(f);
  }});
  $('srt-copy').addEventListener('click', async () => {{
    if (!$('srt-out').value) return;
    await navigator.clipboard.writeText($('srt-out').value);
    $('srt-stats').textContent = copiedMsg;
  }});
  $('srt-download').addEventListener('click', () => {{
    if (!$('srt-out').value) return;
    const blob = new Blob([$('srt-out').value], {{ type: 'application/x-subrip;charset=utf-8' }});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'retimed-subtitles.srt';
    a.click();
    URL.revokeObjectURL(a.href);
  }});
}})();
</script>"""
    page = f"""<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}">
<link rel="stylesheet" href="{prefix}catalog/brand.css{version}"></head><body class="guide-page">
<a class="skip-link" href="#guide">{ui['skip']}</a>
<header class="guide-header section-wrap"><a class="footer-brand" href="{home}">CODEX FILM STUDIO</a>
{lang_nav(alts, lang, ' · ')}</header>
<main id="guide" class="section-wrap"><nav class="breadcrumbs"><a href="{home}">{library}</a> / {escape(c['heading'])}</nav>
<section class="tool-hero"><p class="tool-eyebrow"><span class="live-dot" aria-hidden="true"></span>INTERACTIVE STUDIO TOOL · 100% LOCAL</p><h1>{escape(c['heading'])}</h1><p class="tool-intro">{escape(c['intro'])}</p>
{credit(lang,date,REPO+'/commits/main/scripts/build_search.py')}</section>
{tool_html}</main><footer class="footer section-wrap"><a href="{home}">{library}</a><a href="{REPO}">GitHub ↗</a></footer></body></html>"""
    graph = schema(base, url, title, c['description'], lang, date)
    graph.append({
        '@type': 'WebApplication',
        'name': c['heading'],
        'url': url,
        'applicationCategory': 'MultimediaApplication',
        'operatingSystem': 'Any',
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
    })
    graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': library, 'item': home},
        {'@type': 'ListItem', 'position': 2, 'name': c['heading'], 'item': url}]})
    return metadata(page, title, c['description'], url, image, lang, alts, graph, image_alt=c['heading'])


def render_editing_guide(guide, base, prefix, lang, date, revision):
    copy = guide[lang]
    home = base + LANG_PREFIX.get(lang, '')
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
    ui = with_traditional_copy(GUIDE_UI)[lang]
    home = base + LANG_PREFIX.get(lang, '')
    url = home + rel
    title = heading + ' | Codex Film Studio'
    alts = all_alternates(base, rel)
    version = '?v=' + revision if revision else ''
    image = f'{base}docs/readme/frames/{frame}.jpg'
    library = ui['library']
    page = f"""<!doctype html><html lang="{HTML_LANG[lang]}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="{prefix}catalog/studio.css{version}"><link rel="stylesheet" href="{prefix}catalog/studio-header.css{version}">
<link rel="stylesheet" href="{prefix}catalog/brand.css{version}"></head><body class="guide-page">
<a class="skip-link" href="#guide">{ui['skip']}</a>
<header class="guide-header section-wrap"><a class="footer-brand" href="{home}">CODEX FILM STUDIO</a>
{lang_nav(alts, lang, ' · ')}</header>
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
                      + (f'<h3 style="font-size:1em">Chapters / 章节 / チャプター / अध्याय</h3><ol style="padding-left:1.4em">{chapters}</ol>' if chapters else '')
                      + (f'<h3 style="font-size:1em">Transcript / 文字稿 / トランスクリプト / प्रतिलिपि</h3>{transcript}' if transcript else '')
                      + f'<p><a style="color:inherit" href="{escape(film["content"], quote=True)}">MP4 ↗</a></p></details>')
    return '<section><h2 style="font-size:1.1em;margin:14px 0 4px">Films &amp; transcripts / 影片与文字稿 / 映像とトランスクリプト / फ़िल्में और प्रतिलिपि</h2>' + ''.join(blocks) + '</section>'


def primary_page(style):
    if style.get('landing'): return style['landing']['page']
    return next((p['page'] for p in style.get('showcases', []) if p['access'] == 'release'), None)


def landing_title(style, title):
    """Replace a bare page name with one that says what the page offers."""
    if len(title) >= 45: return title
    caps = style['capabilities']
    offer = ('Sample Films & Screening' if caps.get('published_film', caps.get('published_demo'))
             else 'Interactive Style Study & Preview')
    return f'{style["name"]} Animation Style: {offer} | Codex Film Studio'


def write_llms(output, catalog, cases, base, strings):
    lines = ['# Codex Film Studio', '', '> ' + strings['en']['productDefinition'], '',
             'Coding agents (Codex and others that can read files and run commands) make films by cloning the complete '
             'repository, reading AGENTS.md, DIRECTOR.md, TECHNIQUE.md and the chosen style\'s STYLE.md, then building an '
             'independent project outside the library. Deliveries are an MP4 and an editable project with the actual review scope. '
             'Readiness describes the reusable package; published samples, local source bundles and rebuilds are separate states.', '',
             '## Start here', '',
             f'- [How to make a film or animated video with Codex]({base}guides/make-a-film-with-codex/): step-by-step tutorial '
             f'(Chinese: {base}zh/guides/make-a-film-with-codex/, Japanese: {base}ja/guides/make-a-film-with-codex/, Hindi: {base}hi/guides/make-a-film-with-codex/)',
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
    lines += ['', '## Optional', '',
              f'- [中文风格片库]({base}zh/): Chinese edition of the style library',
              f'- [日本語スタイルライブラリ]({base}ja/): Japanese edition of the style library',
              f'- [हिन्दी स्टाइल लाइब्रेरी]({base}hi/): Hindi edition of the style library',
              f'- [Sitemap]({base}sitemap.xml): every canonical page']
    (output / 'llms.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')


HOME_LINKS_COPY = {
    'en': {
        'tutorial': 'Read the guide to making a film with Codex',
        'edit': 'How to edit a video with existing footage',
        'selection': 'Compare film styles by subject',
        'noscript': 'Read all style guides without JavaScript. Search, filters and detail dialogs use JavaScript.',
    },
    'zh': {
        'tutorial': '阅读 Codex 影片制作教程',
        'edit': '用已有素材剪视频',
        'selection': '按题材比较风格',
        'noscript': '风格指南可直接阅读；搜索、筛选与详情弹窗需要 JavaScript。',
    },
    'ja': {
        'tutorial': 'Codex 映像制作チュートリアルを読む',
        'edit': '既存の映像素材を使って編集する方法',
        'selection': 'テーマ別に映像スタイルを比較する',
        'noscript': 'スタイルガイドは JavaScript なしでそのまま読めます。検索・絞り込み・詳細ダイアログには JavaScript を使用します。',
    },
    'hi': {
        'tutorial': 'Codex से फ़िल्म बनाने की गाइड पढ़ें',
        'edit': 'मौजूदा फुटेज के साथ वीडियो एडिट कैसे करें',
        'selection': 'विषय के अनुसार फ़िल्म शैलियों की तुलना करें',
        'noscript': 'सभी स्टाइल गाइड बिना JavaScript के पढ़ी जा सकती हैं। खोज, फ़िल्टर और विवरण संवाद JavaScript का उपयोग करते हैं।',
    },
}


def build_search(output, catalog, origin=DEFAULT_ORIGIN, base_path='/codex-film-studio/', revision=''):
    base,prefix = site_base(origin,base_path)
    catalog = with_traditional_copy(catalog)
    content = with_traditional_copy(json.loads((ROOT/'catalog/search-content.json').read_text()))
    strings = json.loads((ROOT/'catalog/strings.mjs').read_text().split('export default ',1)[1].strip().removesuffix(';'))
    cases = with_traditional_copy(json.loads((ROOT/'catalog/case-studies.json').read_text()))
    reel = with_traditional_copy(json.loads((ROOT/'catalog/desk-reel.json').read_text()))
    editing_guides = with_traditional_copy(json.loads((ROOT / 'catalog/editing-guides.json').read_text()))
    editing_date = modified('catalog/editing-guides.json')
    groups = with_traditional_copy(selection_sections(catalog))
    group_by_id = {style['id']: group for group in groups for style in group['styles']}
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
    nav_tools_label = {
        'en': 'SRT Tool',
        'zh': '字幕工具',
        'zh-Hant': '字幕工具',
        'ja': '字幕ツール',
        'hi': 'SRT टूल',
    }
    nav_finder_label = {
        'en': 'Style Finder',
        'zh': '风格选型器',
        'zh-Hant': '風格選型器',
        'ja': 'スタイル診断',
        'hi': 'स्टाइल फ़ाइंडर',
    }
    home_source = (output/'index.html').read_text()
    date = modified('styles.json','catalog/search-content.json','index.html','catalog/strings.mjs','scripts/build_search.py')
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
            f'<a href="{url}{SELECTION_PATH}">{nav_guides_label[lang]}</a>\n      <a href="{url}{STYLE_FINDER_PATH}">{nav_finder_label[lang]}</a>\n      <a href="{url}{SRT_TOOL_PATH}">{nav_tools_label[lang]}</a>\n      <a href="#create" data-i18n="create">',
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
        guide_link = f'<p class="film-tutorial-link section-wrap"><a href="{guide_url}">{hl["tutorial"]} →</a></p>'
        guide_link += f'<p class="film-tutorial-link section-wrap"><a href="{url}{EDIT_PATH}">{hl["edit"]} →</a></p>'
        selection_link = f'<p class="style-selection-link"><a class="text-link" href="{url}{SELECTION_PATH}">{hl["selection"]} →</a></p>'
        page = page.replace('<div class="library-toolbar">', selection_link + '<div class="library-toolbar">')
        page = page.replace('</main>', home_answers(lang,date,catalog,base)+guide_link+'</main>')
        page = page.replace('href="sitemap.xml"', f'href="{base}sitemap.xml"')
        page = re.sub(r'<noscript>.*?</noscript>', f'<noscript><p class="noscript">{hl["noscript"]}</p></noscript>', page, flags=re.S)
        page = page.replace(f'placeholder="{strings["en"]["search"]}"', f'placeholder="{strings[lang]["search"]}"')
        for label in ['search', 'filterLabel', 'deskScrub', 'deskPrevious', 'deskNext', 'deskPlay', 'deskClips', 'deskTransport',
                      'compareStyles', 'compareClose', 'close']:
            page = page.replace(f'aria-label="{strings["en"][label]}"', f'aria-label="{strings[lang][label]}"')
        graph = schema(base,url,title,desc,lang,date,[(loc(s,'name',lang),base+route(s,lang)) for s in catalog['styles']])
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
        for guide in editing_guides:
            target = (output / home_path).parent / guide['path'] / 'index.html'
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(render_editing_guide(guide, base, prefix, lang, editing_date, revision))
            public_urls.add(url + guide['path'])
            url_lastmod[url + guide['path']] = editing_date
        for style in catalog['styles']:
            style_date = modified(style['guide'],'catalog/style-selection.json','catalog/search-content.json','styles.json','catalog/strings.mjs','scripts/build_search.py')
            target = output / route(style, lang) / 'index.html'
            target.parent.mkdir(parents=True, exist_ok=True)
            style_copy = content[style['id']].get(lang) or content[style['id']]['en']
            target.write_text(render_guide(style, style_copy, group_by_id[style['id']], base, prefix, lang, style_date, revision, strings[lang], output))
            public_urls.add(base + route(style, lang))
            url_lastmod[base + route(style, lang)] = style_date
    guide_date = modified('scripts/build_search.py', 'methods/WORKFLOW.md', 'methods/narration.md')
    for lang in LANGUAGES:
        relative = LANG_PREFIX[lang] + 'guides/make-a-film-with-codex/'
        target = output / relative / 'index.html'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(render_make_film(base, prefix, lang, guide_date, revision))
        public_urls.add(base + relative)
        url_lastmod[base + relative] = guide_date
        tool_rel = LANG_PREFIX[lang] + SRT_TOOL_PATH
        tool_target = output / tool_rel / 'index.html'
        tool_target.parent.mkdir(parents=True, exist_ok=True)
        tool_target.write_text(render_srt_retimer(base, prefix, lang, guide_date, revision))
        public_urls.add(base + tool_rel)
        url_lastmod[base + tool_rel] = guide_date
        finder_rel = LANG_PREFIX[lang] + STYLE_FINDER_PATH
        finder_target = output / finder_rel / 'index.html'
        finder_target.parent.mkdir(parents=True, exist_ok=True)
        finder_target.write_text(render_style_finder(groups, base, prefix, lang, selection_date, revision))
        public_urls.add(base + finder_rel)
        url_lastmod[base + finder_rel] = selection_date
    for case in cases:
        case_date = modified('catalog/case-studies.json',case['media']['manifest'],'scripts/build_search.py')
        for lang in LANGUAGES:
            relative = LANG_PREFIX[lang] + 'cases/' + case['id'] + '/'
            target = output / relative / 'index.html'
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(render_case(case,base,prefix,lang,case_date,revision))
            public_urls.add(base + relative)
            url_lastmod[base + relative] = case_date
    # Existing sample players keep their compositions. Index public entrypoints;
    # internal bundle HTML is a duplicate/implementation detail, not a search destination.
    for style in catalog['styles']:
        public = {p['page'] for p in style.get('showcases',[]) if p['access']=='release'}
        if style.get('landing'): public.add(style['landing']['page'])
        for path in (output/'styles'/style['id']).rglob('*.html'):
            relative = path.relative_to(output).as_posix()
            if relative == route(style,'en')+'index.html': continue
            source = path.read_text()
            head = Head(source); url = canonical(base,relative)
            title = head.title.strip() or style['name']+' | Codex Film Studio'
            desc = head.description.strip() or style['description']+' Explore the public showcase and production guide.'
            is_public = relative in public
            language = (
                'zh' if re.search(r'<html[^>]*lang=["\']zh', source, re.I) else
                'ja' if re.search(r'<html[^>]*lang=["\']ja', source, re.I) else
                'hi' if re.search(r'<html[^>]*lang=["\']hi', source, re.I) else 'en'
            )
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
            page = metadata(source,title,desc,url,image,lang=language,graph=graph,
                            image_alt=f'{style["name"]} — Codex Film Studio' if films or preview else SITE_IMAGE_ALT,
                            og_type='video.other' if films else 'website', extra_og=extra_og)
            backlink = (
                f'<aside style="padding:20px;font:14px/1.8 system-ui;background:#101816;color:#f0eee3">'
                f'<a style="color:inherit" href="{base+route(style,"en")}">{escape(style["name"])} — production guide</a> · '
                f'<a style="color:inherit" href="{base+route(style,"zh")}">{escape(loc(style,"name","zh"))}：制作指南</a> · '
                f'<a style="color:inherit" href="{base+route(style,LANGUAGE)}">{escape(loc(style,"name",LANGUAGE))}：製作指南</a> · '
                f'<a style="color:inherit" href="{base+route(style,"ja")}">{escape(loc(style,"name","ja"))}：制作ガイド</a> · '
                f'<a style="color:inherit" href="{base+route(style,"hi")}">{escape(loc(style,"name","hi"))} — प्रोडक्शन गाइड</a>'
                + (film_notes(films) if films else '') + '</aside>'
            )
            page = page.replace('</body>',backlink+'</body>',1)
            public_urls.add(url)
            url_lastmod[url] = (uploaded[:10] if uploaded else modified(style['guide'], 'styles.json'))
            path.write_text(page)
    ns='http://www.sitemaps.org/schemas/sitemap/0.9'; ET.register_namespace('',ns)
    xhtml='http://www.w3.org/1999/xhtml'; ET.register_namespace('xhtml',xhtml)
    video='http://www.google.com/schemas/sitemap-video/1.1'; ET.register_namespace('video',video)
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
    (output/'404.html').write_text(
        f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        f'<meta name="robots" content="noindex, follow"><title>Page not found | Codex Film Studio</title></head>'
        f'<body><h1>Page not found / 页面未找到 / ページが見つかりません / पृष्ठ नहीं मिला</h1>'
        f'<p><a href="{base}">Style library</a> · <a href="{base}zh/">风格片库</a> · '
        f'<a href="{base}ja/">スタイルライブラリ</a> · <a href="{base}hi/">स्टाइल लाइब्रेरी</a></p></body></html>'
    )
    if revision:
        script=output/'catalog/studio.mjs'
        script.write_text(script.read_text().replace("'./strings.mjs'", f"'./strings.mjs?v={revision}'"))
    print(f'Generated {len(public_urls)} canonical search destinations')
