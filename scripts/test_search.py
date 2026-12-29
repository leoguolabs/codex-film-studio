"""Check crawler-visible HTML, language routes and canonical deployment URLs."""
from html.parser import HTMLParser
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from urllib.parse import parse_qs, urlsplit
import xml.etree.ElementTree as ET

from style_pages import primary_page, style_route
from feature_media import hosted_filename
from build_search import ROOT, build_search, site_base, metadata, renderer_summary, selection_sections, SELECTION_PATH


class Document(HTMLParser):
    def __init__(self, text):
        super().__init__(); self.tags=[]; self.text=[]; self.json=[]; self.in_json=False
        self.feed(text)

    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs); self.tags.append((tag,attrs))
        if tag=='script' and attrs.get('type')=='application/ld+json': self.in_json=True

    def handle_endtag(self,tag):
        if tag=='script': self.in_json=False

    def handle_data(self,data):
        if self.in_json: self.json.append(json.loads(data))
        else: self.text.append(data)

    def attrs(self,tag,**filters):
        return [attrs for name,attrs in self.tags if name==tag and all(attrs.get(k)==v for k,v in filters.items())]


class SearchTests(unittest.TestCase):
    def make_site(self,output,origin,path,films=False):
        catalog=json.loads((ROOT/'styles.json').read_text())
        shutil.copyfile(ROOT/'index.html',output/'index.html')
        (output/'catalog').mkdir()
        shutil.copyfile(ROOT/'catalog/studio.mjs',output/'catalog/studio.mjs')
        shutil.copyfile(ROOT/'catalog/social-card.jpg',output/'catalog/social-card.jpg')
        for s in catalog['styles']:
            # These fixtures exercise legacy players that only supply a media manifest.
            for page in s.get('showcases', []):
                if not (films and s['id'] == 'line-cutaway'):
                    page.pop('film', None)
            for key in ['preview','preview_zh','poster']:
                if s.get(key):
                    target=output/s[key]; target.parent.mkdir(parents=True,exist_ok=True)
                    shutil.copyfile(ROOT/s[key],target)
        for s in catalog['styles']:
            pages={p['page'] for p in s.get('showcases',[]) if p['access']=='release'}
            if s.get('landing'): pages.add(s['landing']['page'])
            pages.add(f"styles/{s['id']}/showcase/_assets/internal.html")
            for name in pages:
                p=output/name; p.parent.mkdir(parents=True,exist_ok=True)
                p.write_text('<html><head><title>A sample</title><meta name="description" content="A real sample."></head><body><h1>A sample</h1></body></html>')
        if films:
            premiere = json.loads((ROOT / 'catalog/premiere.json').read_text())
            (output / 'catalog/premiere').mkdir()
            for stream in premiere['streams'].values():
                (output / 'catalog/premiere' / Path(stream['url']).name).write_bytes(b'mp4')
            # A hosted asset uses project-relative player URLs and absolute schema URLs.
            master = json.loads((ROOT/'catalog/style-screenings.json').read_text())['films']['line-cutaway']
            valve = output / 'styles/line-cutaway/showcase'
            sound = valve / 'sound'
            sound.mkdir()
            filename = hosted_filename('line-cutaway', master)
            (sound / filename).write_bytes(b'mp4')
            (sound / 'poster.webp').write_bytes(b'webp')
            (sound / 'en.vtt').write_text('WEBVTT\n\n00:00:00.500 --> 00:00:02.167\nFirst line.\n')
            (valve/'index.html').write_text(
                '<html lang="en"><head><title>Valve</title></head><body><main><h1>Valve</h1>'
                f'<studio-screening data-film="{master["film"]}" data-seconds="{master["seconds"]}">'
                f'<video src="sound/{filename}" poster="sound/poster.webp">'
                '<track kind="captions" srclang="en" src="sound/en.vtt"></video>'
                '</studio-screening></main></body></html>')
            media=output/'styles/newsreel/showcase/media'; media.mkdir(parents=True,exist_ok=True)
            (media/'fixture.jpg').write_bytes(b'jpeg')
            (media/'films.json').write_text(json.dumps({'films':[
                {'id':'fixture','title':{'en':'Fixture Film','zh':'测试影片'},'description':{'en':'A fixture description.'},
                 'file':'https://example.com/fixture.mp4','poster':'fixture.jpg','duration':125,'width':1280,'height':720,
                 'captions':[{'file':'fixture.en.vtt','language':'en'}],
                 'chapters':[{'time':0,'title':{'en':'Opening'}},{'time':60,'title':{'en':'Middle part'}}],
                 'transcript':[{'en':'Hello world.'},{'en':'Second line.'}]},
                {'id':'missing','title':'No poster','file':'https://example.com/missing.mp4','poster':'absent.jpg','duration':10}]}))
            # A single-film manifest with captions but no transcript, as used by Caption News.
            media=output/'styles/lidar-survey/showcase/media'; media.mkdir(parents=True,exist_ok=True)
            (media/'poster.jpg').write_bytes(b'jpeg'); (media/'film.mp4').write_bytes(b'mp4')
            (media/'captions.vtt').write_text('WEBVTT\n\n1\n00:00:00.000 --> 00:00:02.000\n<i>First cue</i>\n\n2\n00:00:02.000 --> 00:00:04.000\nSecond cue\nwraps here\n')
            (media/'manifest.json').write_text(json.dumps({'file':'media/film.mp4','poster':'media/poster.jpg',
                'captionsVtt':'media/captions.vtt','durationSeconds':3725.4,'format':{'width':720,'height':1280}}))
        options = {'origin': origin} if origin is not None else {}
        build_search(output,catalog,base_path=path,revision='test-revision',**options)
        return catalog

    def test_film_guide_is_linked_and_discoverable_in_all_languages(self):
        with tempfile.TemporaryDirectory() as directory:
            out=Path(directory)
            self.make_site(out, 'https://films.example', '/studio/')
            base='https://films.example/studio/'
            urls=[n.text for n in ET.parse(out/'sitemap.xml').findall(
                '{http://www.sitemaps.org/schemas/sitemap/0.9}url/'
                '{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
            for prefix in ['', 'zh/', 'zh-hant/', 'ja/', 'hi/']:
                url=base+prefix+'guides/make-a-film-with-codex/'
                page=Document((out/prefix/'guides/make-a-film-with-codex/index.html').read_text())
                home=Document((out/prefix/'index.html').read_text())
                self.assertIn(url,urls)
                self.assertIn(url,[a['href'] for a in home.attrs('a')])
                self.assertEqual(len(home.attrs('nav', **{'data-locale-section': 'navigation'})), 1)
                for route in [SELECTION_PATH, 'tools/style-finder/', 'guides/codex-vs-remotion-manim-ai-video/']:
                    self.assertIn(base + prefix + route, [a['href'] for a in home.attrs('a')])
                self.assertEqual(len(page.attrs('h1')),1)
                self.assertEqual(page.attrs('link',rel='canonical')[0]['href'],url)
                self.assertEqual({a['hreflang'] for a in page.attrs('link',rel='alternate')},
                                 {'en','zh-CN','zh-Hant','ja','hi','x-default'})
                self.assertIn(base+prefix+'cases/whiteboard-rebuild/',[a['href'] for a in page.attrs('a')])
                finder_address = base + prefix + 'tools/style-finder/'
                self.assertIn(finder_address + '#style-whiteboard', [a['href'] for a in page.attrs('a')])
                finder = Document((out / prefix / 'tools/style-finder/index.html').read_text())
                self.assertEqual(finder.attrs('link', rel='canonical')[0]['href'], finder_address)
                self.assertEqual(len(finder.attrs('li', id='style-whiteboard')), 1)
                self.assertEqual(len(finder.attrs('button', id='sf-change')), 1)
                self.assertTrue(page.json)

    def test_selection_links_to_style_pages_and_retired_guides_redirect(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory)
            base = 'https://films.example/studio/'
            catalog = self.make_site(out, 'https://films.example', '/studio/')
            urls = set((out / 'sitemap.txt').read_text().splitlines())
            groups = selection_sections(catalog)
            for lang, prefix in [('en', ''), ('zh', 'zh/'), ('zh-Hant', 'zh-hant/'), ('ja', 'ja/'), ('hi', 'hi/')]:
                root = base + prefix
                url = root + SELECTION_PATH
                chooser = Document((out / prefix / SELECTION_PATH / 'index.html').read_text())
                self.assertIn(url, urls)
                self.assertEqual([link['href'] for link in chooser.attrs('link', rel='canonical')], [url])
                for code, expected in [('en', base), ('zh-CN', base + 'zh/'), ('ja', base + 'ja/'), ('hi', base + 'hi/'), ('x-default', base)]:
                    self.assertEqual(chooser.attrs('link', rel='alternate', hreflang=code)[0]['href'], expected + SELECTION_PATH)
                for entry in ['index.html', 'guides/make-a-film-with-codex/index.html']:
                    parent = Document((out / prefix / entry).read_text())
                    self.assertIn(url, [a['href'] for a in parent.attrs('a')])
                style_links = [a['href'] for a in chooser.attrs('a') if a['href'].startswith(base + 'styles/')]
                listing = next(n for n in chooser.json[0]['@graph'] if n['@type'] == 'CollectionPage')
                self.assertEqual([i['url'] for i in listing['mainEntity']['itemListElement']], style_links)
                for group in groups:
                    self.assertTrue(chooser.attrs('section', id=group['id']))
                    for style in group['styles']:
                        path = primary_page(style)
                        destination = base + style_route(style, lang)
                        self.assertIn(destination, style_links)
                        target = urlsplit(destination)
                        self.assertEqual(target.path, '/studio/' + path.removesuffix('index.html'))
                        self.assertEqual(parse_qs(target.query), {} if lang == 'en' else {'lang': [lang]})
                        self.assertIn(base + path.removesuffix('index.html'), urls)
                        old = f"styles/{style['id']}/"
                        self.assertNotIn(root + old, urls)
                        redirect = Document((out / prefix / old / 'index.html').read_text())
                        self.assertEqual(redirect.attrs('meta', **{'http-equiv': 'refresh'})[0]['content'],
                                         '0; url=' + destination)
                        self.assertIn('noindex', redirect.attrs('meta', name='robots')[0]['content'])
                        self.assertFalse(redirect.attrs('h1'))
                        self.assertEqual([a['href'] for a in redirect.attrs('a')], [destination])

    def test_editing_guide_links_resolve_in_all_languages(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory)
            base = 'https://films.example/studio/'
            self.make_site(out, 'https://films.example', '/studio/')
            sitemap = set((out / 'sitemap.txt').read_text().splitlines())
            media = base + 'styles/caption-news/showcase/media/'
            for prefix in ['', 'zh/', 'zh-hant/', 'ja/', 'hi/']:
                home = base + prefix
                home_links = {a['href'] for a in Document((out / prefix / 'index.html').read_text()).attrs('a')}
                for path in ['guides/choose-video-editing-software/', 'guides/how-to-edit-a-video-with-codex/']:
                    url = home + path
                    self.assertIn(url, sitemap & home_links)
                    doc = Document((out / prefix / path / 'index.html').read_text())
                    self.assertEqual({a['hreflang']: a['href'] for a in doc.attrs('link', rel='alternate')},
                                     {'en': base + path, 'zh-CN': base + 'zh/' + path,
                                      'zh-Hant': base + 'zh-hant/' + path, 'ja': base + 'ja/' + path,
                                      'hi': base + 'hi/' + path, 'x-default': base + path})
                    self.assertEqual(doc.attrs('link', rel='canonical')[0]['href'], url)
                    for a in doc.attrs('a'):
                        if a['href'].startswith(home + 'guides/') or a['href'].startswith(home + 'cases/'):
                            self.assertIn(a['href'].split('#')[0], sitemap)
                guide = Document((out / prefix / 'guides/how-to-edit-a-video-with-codex/index.html').read_text())
                self.assertTrue(guide.attrs('section', id='subtitles'))
                self.assertTrue(guide.attrs('a', href=media + 'captions.vtt'))
                self.assertTrue(guide.attrs('a', href=media + 'manifest.json'))
                retimer = home + 'tools/srt-subtitle-retimer/'
                self.assertIn(retimer, sitemap & home_links)
                self.assertTrue(guide.attrs('a', href=retimer))
                editor = Document((out / prefix / 'tools/srt-subtitle-retimer/index.html').read_text())
                self.assertTrue(editor.attrs('link', rel='canonical', href=retimer))
                self.assertTrue(editor.attrs('script', src='/studio/catalog/subtitle-retimer.mjs?v=test-revision'))
                workbench, = editor.attrs('div', id='retimer')
                self.assertIn('inert', workbench)
                self.assertNotIn('hidden', workbench)
                self.assertIn('00:00:00,067 → 00:00:03,133', editor.text)
                self.assertTrue(editor.attrs('a', href=home + 'guides/how-to-edit-a-video-with-codex/#subtitles'))
    def test_new_styles_are_discoverable_before_editorial_grouping(self):
        catalog = json.loads((ROOT / 'styles.json').read_text())
        groups = json.loads((ROOT / 'catalog/style-selection.json').read_text())
        group_ids = [g['id'] for g in groups]
        self.assertEqual(len(group_ids), len(set(group_ids)))
        assignments = [style_id for group in groups for style_id in group['styles']]
        self.assertEqual(len(assignments), len(set(assignments)))
        self.assertTrue(set(assignments) <= {s['id'] for s in catalog['styles']})
        reel = json.loads((ROOT / 'catalog/desk-reel.json').read_text())['transitions']
        next_style = dict(zip(reel, reel[1:] + reel[:1]))
        for group in groups:
            for origin, comparisons in group.get('related', {}).items():
                self.assertIn(origin, group['styles'])
                self.assertNotIn(origin, comparisons)
                self.assertNotIn(next_style.get(origin), comparisons)
                self.assertEqual(len(comparisons), len(set(comparisons)))
                self.assertTrue(set(comparisons) <= set(group['styles']))
        new_style = {'id': 'future-style'}
        catalog['styles'].append(new_style)
        self.assertIn(new_style, selection_sections(catalog)[-1]['styles'])

    def test_default_deployment_targets_current_pages_host(self):
        # A successful Pages deployment can otherwise publish canonical URLs
        # for a retired account. Exercise the actual default, not a test origin.
        with tempfile.TemporaryDirectory() as directory:
            out=Path(directory)
            self.make_site(out,None,'/')
            base='https://codexfilmstudio.top/'
            urls=[n.text for n in ET.parse(out/'sitemap.xml').findall(
                '{http://www.sitemaps.org/schemas/sitemap/0.9}url/'
                '{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
            self.assertIn(base+'zh/cases/whiteboard-rebuild/',urls)
            for url in urls:
                self.assertTrue(url.startswith(base),url)
                target=out/url[len(base):]
                target=target/'index.html' if url.endswith('/') else target
                source=target.read_text();doc=Document(source)
                self.assertEqual(doc.attrs('link',rel='canonical')[0]['href'],url)
                for link in doc.attrs('link',rel='alternate'):
                    self.assertIn(link['href'],urls)
                self.assertNotIn('https://visiontrail.github.io',source)
                self.assertNotIn('https://github.com/visiontrail/',source)
            self.assertIn(base+'sitemap.xml',(out/'robots.txt').read_text())
            for name in ['catalog/studio.mjs','catalog/agent-start.mjs']:
                self.assertNotIn('https://visiontrail.github.io',(ROOT/name).read_text())
                self.assertNotIn('https://github.com/visiontrail/',(ROOT/name).read_text())

    def test_static_language_pages_and_sitemap_under_root_and_project_path(self):
        for prefix in ['/', '/codex-film-studio/']:
            with self.subTest(prefix=prefix),tempfile.TemporaryDirectory() as directory:
                out=Path(directory); base='https://films.example'+prefix
                catalog=self.make_site(out,'https://films.example',prefix)
                ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
                urls=[n.text for n in ET.parse(out/'sitemap.xml').findall('s:url/s:loc',ns)]
                self.assertEqual((out/'sitemap.txt').read_text(encoding='utf-8').splitlines(), urls)
                self.assertEqual(len(urls),len(set(urls)))
                self.assertFalse(any('_assets' in u or '?' in u or '#' in u or '404' in u for u in urls))
                for u in urls:
                    self.assertTrue(u.startswith(base),u)
                    target=out/u[len(base):]; target=target/'index.html' if u.endswith('/') else target
                    self.assertTrue(target.is_file(),u)
                    doc=Document(target.read_text())
                    self.assertEqual([a['href'] for a in doc.attrs('link',rel='canonical')],[u])
                    self.assertEqual(len(doc.attrs('meta',name='description')),1)
                    self.assertNotIn('noindex',doc.attrs('meta',name='robots')[0]['content'])
                    self.assertEqual(doc.attrs('meta',property='og:url')[0]['content'],u)
                for lang in ['en','zh']:
                    home=base+('zh/' if lang=='zh' else '')
                    homepage=out/('zh/index.html' if lang=='zh' else 'index.html')
                    doc=Document(homepage.read_text())
                    self.assertEqual(len(doc.attrs('h1')),1)
                    self.assertEqual(doc.attrs('html')[0]['data-site-root'],prefix)
                    self.assertEqual(doc.attrs('html')[0]['lang'],'zh-CN' if lang=='zh' else 'en')
                    browse = [a for a in doc.attrs('a') if a.get('class') == 'desk-library']
                    self.assertEqual([a['href'] for a in browse], ['#library'])
                    text=' '.join(doc.text)
                    self.assertIn('播放序列' if lang=='zh' else 'Play sequence', text)
                    self.assertIn('时间线播放头' if lang=='zh' else 'Sequence playhead',
                                  [a.get('aria-label') for a in doc.attrs('input')])
                    self.assertNotIn('Opening the collection',text)
                    self.assertNotIn('正在打开风格片库',text)
                    self.assertIn('如何用 Codex' if lang=='zh' else 'How do you make a video',text)
                    graph=doc.json[0]['@graph']; listing=next(n for n in graph if n['@type']=='CollectionPage')['mainEntity']
                    self.assertEqual(len(listing['itemListElement']),len(catalog['styles']))
                    for style in catalog['styles']:
                        url = base + style_route(style, lang)
                        self.assertIn(url, [a['href'] for a in doc.attrs('a')])
                        showcase = Document((out / primary_page(style)).read_text())
                        self.assertEqual(len(showcase.attrs('h1')), 1)
                        self.assertEqual(len(showcase.attrs('details', id='production-notes')), 1)
                        self.assertEqual(len(showcase.attrs('nav', **{'class': 'studio-style-links'})), 1)
                        showcase_hrefs = ' '.join(a['href'] for a in showcase.attrs('a'))
                        self.assertIn(style['guide'], showcase_hrefs)
                        self.assertIn('guides/make-a-film-with-codex/', showcase_hrefs)
                        self.assertIn('tools/style-finder/#style-' + style['id'], showcase_hrefs)
                        self.assertNotIn('tools/style-finder/?style=', showcase_hrefs)
                    for attr in doc.attrs('link',rel='alternate'):
                        self.assertIn(attr['href'],urls)
                private=Document((out/'styles/whiteboard/showcase/_assets/internal.html').read_text())
                self.assertIn('noindex',private.attrs('meta',name='robots')[0]['content'])
                self.assertIn(base+'sitemap.xml',(out/'robots.txt').read_text())
                self.assertIn('OAI-SearchBot',(out/'robots.txt').read_text())
                self.assertIn('noindex',(out/'404.html').read_text())
                self.assertIn("strings.mjs?v=test-revision",(out/'catalog/studio.mjs').read_text())

    def test_film_pages_expose_video_data_transcripts_and_breadcrumbs(self):
        with tempfile.TemporaryDirectory() as directory:
            out=Path(directory); base='https://films.example/studio/'
            catalog=self.make_site(out,'https://films.example','/studio/',films=True)
            style=next(s for s in catalog['styles'] if s['id']=='newsreel')
            url=base+'styles/newsreel/showcase/'
            source=(out/'styles/newsreel/showcase/index.html').read_text(); doc=Document(source)
            graph=doc.json[0]['@graph']
            videos=[n for n in graph if n['@type']=='VideoObject']
            self.assertEqual(len(videos),1)  # the film without an available poster is omitted
            video=videos[0]
            self.assertEqual(video['name'],'Fixture Film')
            self.assertEqual(video['thumbnailUrl'],[url+'media/fixture.jpg'])
            self.assertEqual(video['contentUrl'],'https://example.com/fixture.mp4')
            self.assertEqual(video['duration'],'PT2M5S')
            self.assertEqual((video['width'],video['height'],video['inLanguage']),(1280,720,'en'))
            self.assertRegex(video['uploadDate'],r'^\d{4}-\d{2}-\d{2}T')
            self.assertIn('Hello world.',video['transcript'])
            page=next(n for n in graph if n['@id']==url+'#page')
            self.assertEqual(page['video'],[{'@id':video['@id']}])
            crumbs=next(n for n in graph if n['@type']=='BreadcrumbList')['itemListElement']
            self.assertEqual([c['item'] for c in crumbs],[base,url])
            text=' '.join(''.join(doc.text).split())
            for phrase in ['Second line.','Middle part','Fixture Film · 2:05']:
                self.assertIn(phrase,text)
            self.assertEqual(doc.attrs('meta',property='og:type')[0]['content'],'video.other')
            self.assertEqual(doc.attrs('meta',property='og:video')[0]['content'],'https://example.com/fixture.mp4')
            self.assertEqual(doc.attrs('meta',property='og:image')[0]['content'],url+'media/fixture.jpg')
            self.assertIn(style['name']+' Animation Style: Sample Films',doc.attrs('title') and ''.join(doc.text))
            ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','v':'http://www.google.com/schemas/sitemap-video/1.1'}
            valve = base + 'styles/line-cutaway/showcase/'
            watch = base + 'watch/how-a-ball-check-valve-works/'
            pages = {n.findtext('s:loc', namespaces=ns): n for n in ET.parse(out/'sitemap.xml').findall('s:url',ns)}
            trailer, = pages[base].findall('v:video', ns)
            for language in ('', 'zh/', 'zh-hant/', 'ja/', 'hi/'):
                home = Document((out / language / 'index.html').read_text())
                sources = [s['src'] for s in home.attrs('source', type='video/mp4') if 'full-stop-' in s['src']]
                self.assertEqual(len(sources), 2)
                self.assertTrue(all(src.startswith('/studio/catalog/premiere/') and '?' not in src for src in sources))
                film = next(n for n in home.json[0]['@graph'] if n['@type'] == 'VideoObject')
                self.assertEqual(film['contentUrl'], 'https://films.example' + next(s for s in sources if '1080p' in s))
                self.assertEqual(film['contentUrl'], trailer.findtext('v:content_loc', namespaces=ns))
            self.assertFalse(pages[valve].findall('v:video', ns))
            item, = pages[watch].findall('v:video', ns)
            image_tag = '{http://www.google.com/schemas/sitemap-image/1.1}'

            def images(entry):
                return [i.text for i in entry.findall(image_tag + 'image/' + image_tag + 'loc')]

            self.assertIn(base + 'docs/readme/frames/whiteboard.jpg', images(pages[base]))
            self.assertEqual(images(pages[watch]), [valve + 'sound/poster.webp'])
            self.assertNotIn(valve + 'sound/poster.webp', images(pages[valve]))
            player = Document((out/'watch/how-a-ball-check-valve-works/index.html').read_text())
            film = next(n for n in player.json[0]['@graph'] if n['@type'] == 'VideoObject')
            self.assertEqual(film['contentUrl'], item.findtext('v:content_loc', namespaces=ns))
            self.assertEqual(film['contentUrl'], 'https://films.example' + player.attrs('video')[0]['src'])
            self.assertEqual(player.attrs('link', rel='canonical')[0]['href'], watch)
            self.assertIn('First line.', film['transcript'])
            self.assertEqual([clip['url'] for clip in film['hasPart']],
                             [watch + a['href'] for a in player.attrs('a') if 'data-time' in a])
            node=next(n for n in ET.parse(out/'sitemap.xml').findall('s:url',ns) if n.find('s:loc',ns).text==url)
            entries=node.findall('v:video',ns)
            self.assertEqual(len(entries),1)
            self.assertEqual(entries[0].find('v:content_loc',ns).text,'https://example.com/fixture.mp4')
            self.assertEqual(entries[0].find('v:thumbnail_loc',ns).text,url+'media/fixture.jpg')
            self.assertEqual(entries[0].find('v:duration',ns).text,'125')
            self.assertTrue(entries[0].find('v:description',ns).text)
            private=(out/'styles/whiteboard/showcase/_assets/internal.html').read_text()
            self.assertNotIn('VideoObject',private)
            single=Document((out/'styles/lidar-survey/showcase/index.html').read_text())
            video=next(n for n in single.json[0]['@graph'] if n['@type']=='VideoObject')
            lidar=base+'styles/lidar-survey/showcase/'
            self.assertEqual(video['name'],'LiDAR Survey sample film')
            self.assertEqual((video['contentUrl'],video['thumbnailUrl']),(lidar+'media/film.mp4',[lidar+'media/poster.jpg']))
            self.assertEqual((video['duration'],video['width'],video['height']),('PT1H2M5S',720,1280))
            self.assertEqual(video['transcript'],'First cue Second cue wraps here')
            # A page without a usable manifest keeps the original title and no video markup.
            plain=Document((out/'styles/art-deco/showcase/index.html').read_text())
            self.assertFalse(any(n['@type']=='VideoObject' for n in plain.json[0]['@graph']))
            self.assertEqual(plain.attrs('meta',property='og:type')[0]['content'],'website')

    def test_style_pages_include_localized_production_notes_and_social_images(self):
        content = json.loads((ROOT / 'catalog/search-content.json').read_text())
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory)
            base = 'https://films.example/'
            catalog = self.make_site(out, 'https://films.example', '/')
            for style in catalog['styles']:
                doc = Document((out / primary_page(style)).read_text())
                self.assertEqual(len(doc.attrs('details', id='production-notes')), 1)
                for lang, copy in content[style['id']].items():
                    self.assertTrue(doc.attrs('div', **{'data-notes-lang': lang}))
                    for key in ('use', 'method', 'check'):
                        self.assertIn(copy[key], doc.text)
                preview = style.get('preview') or style.get('poster') or 'catalog/social-card.jpg'
                image = doc.attrs('meta', property='og:image')[0]['content']
                self.assertEqual(image, base + preview)
                self.assertTrue((out / preview).is_file())
                self.assertEqual(doc.attrs('meta', name='twitter:image')[0]['content'], image)

    def test_project_entity_graph_names_repository_and_author(self):
        with tempfile.TemporaryDirectory() as directory:
            out=Path(directory); base='https://films.example/'
            self.make_site(out,'https://films.example','/')
            for page in ['index.html','zh/index.html','styles/whiteboard/studio/index.html','guides/make-a-film-with-codex/index.html']:
                graph={n['@id']:n for n in Document((out/page).read_text()).json[0]['@graph'] if '@id' in n}
                software=graph[base+'#software']
                self.assertEqual(software['@type'],'SoftwareSourceCode')
                self.assertEqual(software['codeRepository'],'https://github.com/leoguolabs/codex-film-studio')
                self.assertEqual(software['license'],'https://opensource.org/licenses/MIT')
                self.assertIn('https://github.com/leoguolabs',graph[base+'#author']['sameAs'])
                self.assertEqual(graph[base+'#website']['about'],{'@id':base+'#software'})
                self.assertIn('zh-Hant', graph[base+'#website']['inLanguage'])
                self.assertIn('Codex', software['description'])
                self.assertGreaterEqual(len(software['description']), 60)
            self.assertIn('MIT',(ROOT/'LICENSE').read_text())

    def test_llms_txt_lists_agent_entry_points_and_every_style(self):
        for prefix in ['/','/codex-film-studio/']:
            with self.subTest(prefix=prefix),tempfile.TemporaryDirectory() as directory:
                out=Path(directory); base='https://films.example'+prefix
                catalog=self.make_site(out,'https://films.example',prefix)
                llms=(out/'llms.txt').read_text(encoding='utf-8')
                self.assertTrue(llms.startswith('# Codex Film Studio\n\n> '))
                ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
                urls={n.text for n in ET.parse(out/'sitemap.xml').findall('s:url/s:loc',ns)}
                for style in catalog['styles']:
                    self.assertIn(f"]({base}{primary_page(style).removesuffix('index.html')})",llms)
                import re
                for link in re.findall(r'\]\((https?://[^)\s]+)\)',llms):
                    if link.startswith(base):
                        self.assertTrue(link in urls or link==base+'sitemap.xml',link)
                    else:
                        repo='https://github.com/leoguolabs/codex-film-studio'
                        self.assertTrue(link.startswith(repo),link)
                        if '/blob/main/' in link:
                            self.assertTrue((ROOT/link.split('/blob/main/',1)[1]).is_file(),link)
                self.assertNotIn('llms.txt',' '.join(urls))

    def test_sitemap_language_alternates_are_reciprocal(self):
        with tempfile.TemporaryDirectory() as directory:
            out=Path(directory); base='https://films.example/'
            self.make_site(out,'https://films.example','/')
            ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','x':'http://www.w3.org/1999/xhtml'}
            nodes={n.find('s:loc',ns).text:{l.get('hreflang'):l.get('href') for l in n.findall('x:link',ns)}
                   for n in ET.parse(out/'sitemap.xml').findall('s:url',ns)}
            self.assertEqual(nodes[base],{'en':base,'zh-CN':base+'zh/','zh-Hant':base+'zh-hant/',
                                          'ja':base+'ja/','hi':base+'hi/','x-default':base})
            paired=[u for u,links in nodes.items() if links]
            for section in [SELECTION_PATH, 'guides/make-a-film-with-codex/', 'cases/whiteboard-rebuild/',
                            'tools/style-finder/', 'tools/srt-subtitle-retimer/']:
                self.assertTrue(nodes[base + section], section)
            for url in paired:
                links=nodes[url]
                self.assertEqual(set(links), {'en', 'zh-CN', 'zh-Hant', 'ja', 'hi', 'x-default'})
                self.assertIn(url, [links[locale] for locale in ('en', 'zh-CN', 'zh-Hant', 'ja', 'hi')])
                for href in links.values():
                    self.assertEqual(nodes[href],links)
                doc=Document((out/(url[len(base):] or '')/'index.html').read_text())
                self.assertEqual({a['hreflang']:a['href'] for a in doc.attrs('link',rel='alternate')},links)

    def test_renderer_heading_tracks_registered_capabilities(self):
        entries = [{'capabilities': {'scene_renderer': True}},
                   {'capabilities': {'scene_renderer': False}}]
        catalog = {'styles': entries}
        self.assertEqual(renderer_summary(catalog, 'zh'), '2 种风格，1 种提供场景渲染器')
        self.assertEqual(renderer_summary(catalog, 'en'), '2 styles, 1 with scene renderers')
        entries[1]['capabilities']['scene_renderer'] = True
        self.assertEqual(renderer_summary(catalog, 'zh'), '2 种风格均提供场景渲染器')
        self.assertEqual(renderer_summary(catalog, 'en'), 'All 2 styles include scene renderers')

    def test_editable_demo_is_counted_as_an_executable_kit(self):
        from update_style_index import production_kit_summary
        from build_search import capability_overview

        def entry(kind, renderer):
            return {'template_kind': kind, 'name': 'Whiteboard', 'name_zh': '白板',
                    'capabilities': {'project_creation': True, 'scene_renderer': renderer}}

        catalog = {'styles': [entry('demo', True), entry('blank', True), entry('blank', False)]}
        for lang, expected in [
            ('zh', '2 个可执行制作包，其中 1 个附完整可编辑样片工程（白板）'),
            ('en', '2 executable production kits, including 1 with a complete editable sample project (Whiteboard)'),
        ]:
            self.assertEqual(production_kit_summary(catalog, lang), expected)
            self.assertIn(expected, Document(capability_overview(catalog, lang)).text)

    def test_shared_metadata_capabilities_and_case_evidence(self):
        strings=json.loads((ROOT/'catalog/strings.mjs').read_text().split('export default ',1)[1].strip().removesuffix(';'))
        template=Document((ROOT/'index.html').read_text())
        self.assertEqual(template.attrs('meta',name='description')[0]['content'],strings['en']['pageDescription'])
        self.assertIn(strings['en']['pageTitle'],' '.join(template.text))
        with tempfile.TemporaryDirectory() as directory:
            out=Path(directory); base='https://films.example/'
            catalog=self.make_site(out,'https://films.example','/')
            for lang in ['en','zh']:
                prefix='zh/' if lang=='zh' else ''
                doc=Document((out/prefix/'index.html').read_text())
                self.assertIn(strings[lang]['pageTitle'],' '.join(doc.text))
                for attrs in [dict(name='description'),dict(property='og:description'),dict(name='twitter:description')]:
                    self.assertEqual(doc.attrs('meta',**attrs)[0]['content'],strings[lang]['pageDescription'])
                self.assertIn(strings[lang]['productDefinition'],' '.join(doc.text))
                self.assertEqual(len(doc.attrs('dl',**{'class':'capability-facts'})),len(catalog['styles']))
                self.assertEqual(len(doc.attrs('section',**{'class':'capability-overview'})),1)
                self.assertIn(renderer_summary(catalog, lang), doc.text)
                for style in catalog['styles']:
                    key='rendererIncluded' if style['capabilities']['scene_renderer'] else 'rendererAuthored'
                    self.assertIn(strings[lang][key], doc.text)
                    if style['capabilities']['original_source']=='local-source-bundle':
                        self.assertIn(strings[lang]['sourceLocal'], doc.text)
                    if style['capabilities']['original_source']=='public-source-bundle':
                        self.assertIn(strings[lang]['sourceDownload'], doc.text)
                case=Document((out/prefix/'cases/whiteboard-rebuild/index.html').read_text())
                self.assertEqual(len(case.attrs('h1')),1)
                watch = base + 'styles/whiteboard/studio/' + ('' if lang == 'en' else '?lang=' + lang)
                self.assertIn(watch + '#screening', [a['href'] for a in case.attrs('a')])
                self.assertIn(watch + '#production-notes', [a['href'] for a in case.attrs('a')])
                self.assertEqual(case.attrs('link',rel='canonical')[0]['href'],base+prefix+'cases/whiteboard-rebuild/')
                self.assertEqual(case.attrs('link',rel='alternate',hreflang='zh-CN')[0]['href'],base+'zh/cases/whiteboard-rebuild/')
                manifest=json.loads((ROOT/'styles/whiteboard/demo-assets.json').read_text())['editions']['short']
                for asset in ['inputs','video']:
                    self.assertIn(manifest[asset]['url'],[a['href'] for a in case.attrs('a')])
                self.assertIn(base+prefix+'cases/whiteboard-rebuild/',[a['href'] for a in doc.attrs('a')])
                self.assertIn('media/asr/review.json',' '.join(case.text))
                self.assertFalse(any(node['@type']=='FAQPage' for node in doc.json[0]['@graph']))

    def test_legacy_implicit_heads_keep_media_and_gain_head_metadata(self):
        examples = {
            'implicit': ('<!doctype html><html><meta charset="utf-8">'
                         '<base href="/_projects/sample/"><link rel="stylesheet" href="page.css">'
                         '<title>Test</title><main><video src="sample.mp4"></video></main></html>'),
            'inline': ('<!doctype html><html><title>Play</title><style>video{width:100%}</style>'
                       '<header>Film</header><video controls></video><script src="play.js"></script></html>'),
            'explicit': (ROOT / 'styles/scifi-sitcom/showcase/index.html').read_text(),
        }
        for name, source in examples.items():
            with self.subTest(name=name):
                before=Document(source)
                result=metadata(source,'A title','A description','https://films.example/sample/',
                                'https://films.example/image.jpg')
                after=Document(result)
                self.assertEqual(len(after.attrs('head')),1)
                self.assertEqual(len(after.attrs('body')),1)
                self.assertEqual(after.attrs('base'),before.attrs('base'))
                self.assertEqual(after.attrs('video'),before.attrs('video'))
                self.assertEqual(after.attrs('script'),before.attrs('script'))
                self.assertEqual(len(after.attrs('meta',name='description')),1)
                self.assertLess(result.index('rel="canonical"'),result.index('</head>'))
                self.assertLess(result.index('</head>'),result.index('<body>'))

    def test_body_svg_titles_survive_and_do_not_become_the_page_title(self):
        from build_search import Head
        source=('<!doctype html><html><head><title>Page</title></head><body>'
                '<svg aria-labelledby="t"><title id="t">Chart label</title></svg></body></html>')
        self.assertEqual(Head(source).title,'Page')
        result=metadata(source,'New title','A description','https://films.example/x/','https://films.example/i.jpg')
        self.assertIn('<title id="t">Chart label</title>',result)
        self.assertEqual(result.count('<title>New title</title>'),1)
        self.assertNotIn('<title>Page</title>',result)

    def test_origin_rejects_ambiguous_canonical_configuration(self):
        for origin in ['example.com','https://films.example/other','https://films.example?x=y','ftp://films.example']:
            with self.subTest(origin=origin),self.assertRaises(ValueError): site_base(origin,'/')

    def test_blue_ocean_hubs_script_timer_tech_article_llms_full_and_r2_rewrite(self):
        from build_search import rewrite_media_url, SCRIPT_TIMER_PATH
        from showcase_languages import localized_document

        # Verify R2 media origin rewrite leaves non-release URLs intact
        gh = 'https://github.com/leoguolabs/codex-film-studio/releases/download/style-sound-20261226/02a.mp4'
        self.assertEqual(
            rewrite_media_url(gh, 'https://media.codexfilmstudio.top'),
            'https://media.codexfilmstudio.top/style-sound-20261226/02a.mp4',
        )
        self.assertEqual(rewrite_media_url(gh, ''), gh)
        self.assertEqual(
            rewrite_media_url('https://codexfilmstudio.top/styles/whiteboard/studio/sound/a.mp4', 'https://media.codexfilmstudio.top'),
            'https://codexfilmstudio.top/styles/whiteboard/studio/sound/a.mp4',
        )

        # Verify index.zh-hant.html showcase copies receive noindex, follow
        sample_showcase = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
                           '<meta name="robots" content="index, follow"><link rel="canonical" href="https://codexfilmstudio.top/styles/pixel-rpg/showcase/">'
                           '<title>Test</title></head><body><button data-lang="zh">中文</button></body></html>')
        zh_copy = localized_document(sample_showcase, 'styles/pixel-rpg/showcase/index.html', '/', edition=True)
        self.assertIn('content="noindex, follow"', zh_copy)
        self.assertNotIn('content="index, follow"', zh_copy)

        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory)
            base = 'https://films.example/'
            catalog = self.make_site(out, 'https://films.example', '/')
            sitemap = set((out / 'sitemap.txt').read_text().splitlines())

            # Every style in styles.json has an explicit search_label
            self.assertEqual(sum(1 for s in catalog['styles'] if s.get('search_label')), len(catalog['styles']))

            # Core + 4 blue-ocean guides emit TechArticle schema, TL;DR, tables, and live in all 5 locales
            hubs = [
                'guides/make-a-film-with-codex/',
                'guides/codex-vs-remotion-manim-ai-video/',
                'guides/how-to-edit-a-video-with-codex/',
                'guides/choose-video-editing-software/',
                'guides/make-animated-videos-with-claude-code/',
                'guides/open-source-whiteboard-animation/',
                'guides/programmatic-video-guide/',
                'guides/make-videos-with-cursor-ai/',
            ]
            home_links = {a['href'] for a in Document((out / 'index.html').read_text()).attrs('a')}
            for rel in hubs:
                self.assertIn(base + rel, sitemap)
                self.assertIn(base + rel, home_links)
                doc = Document((out / rel / 'index.html').read_text())
                types = [n.get('@type') for n in doc.json[0]['@graph']]
                self.assertIn('TechArticle', types, rel)
                self.assertTrue(doc.attrs('aside', **{'class': 'guide-tldr'}), rel)
                self.assertTrue(doc.attrs('table', **{'class': 'guide-table'}), rel)
                for prefix in ('', 'zh/', 'zh-hant/', 'ja/', 'hi/'):
                    self.assertIn(base + prefix + rel, sitemap)

            # Script Timer tool in all 5 locales with WebApplication schema & homepage link
            self.assertIn(base + SCRIPT_TIMER_PATH, sitemap & home_links)
            timer_doc = Document((out / SCRIPT_TIMER_PATH / 'index.html').read_text())
            self.assertIn('WebApplication', [n.get('@type') for n in timer_doc.json[0]['@graph']])
            self.assertTrue(timer_doc.attrs('div', id='script-timer'))

            # SRT retimer includes FPS drift select
            retimer_doc = Document((out / 'tools/srt-subtitle-retimer/index.html').read_text())
            self.assertTrue(retimer_doc.attrs('select', id='rt-rate'))
            self.assertTrue(retimer_doc.attrs('table', **{'class': 'guide-table'}))

            # llms-full.txt exists and includes comparison table + search_labels
            llms_full = (out / 'llms-full.txt').read_text(encoding='utf-8')
            self.assertIn('# Codex Film Studio — Complete Reference', llms_full)
            self.assertIn('HyperFrames', llms_full)
            self.assertIn('16-Bit Pixel Art RPG Cutscene Animation', llms_full)


if __name__=='__main__': unittest.main()
