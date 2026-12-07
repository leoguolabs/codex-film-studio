import { captionPose } from '../starter/lib/caption.mjs';

const root = new URL('../../../', import.meta.url);
const $ = selector => document.querySelector(selector);
const copy = {
  en: {
    skip:'Skip to content',back:'↖ All styles',eyebrow:'THE EDITORIAL SERIES / 09',subtitle:'A clear thought.<br>A bold impression.',
    intro:'Let the picture tell the story. Let the words land. Oversized captions, selective yellow emphasis and motion with a point.',
    watch:'Watch the film <span>↘</span>',explore:'Explore the visual language ↓',study:'TYPE IN MOTION / STYLE STUDY',studyNote:'An original type study, ready to replay.',replay:'↻ Replay motion',
    strap1:'PICTURE FIRST.',strap2:'WORDS THAT LAND.',strap3:'MOTION WITH INTENT.',screenEyebrow:'01 / THE SCREENING ROOM',screenTitle:'See it in motion.',screenIntro:'Picture, captions and sound.<br>One continuous editorial rhythm.',
    loading:'Loading the film preview…',localTitle:'Screen the film locally.',localDescription:'The complete film lives in the retained production project. Open this page through the local studio to watch it.',
    missing:'The retained film is not available on this machine. Restore the project registered in styles.json, then reload this page.',openLocal:'Open the local screening room ↗',localCopy:'LOCAL SCREENING COPY',
    chaptersTitle:'One film.<br>Every chapter.',chapterHelp:'Choose a chapter to jump into the film.',download:'Download MP4 ↗',captions:'English captions ↗',sourceNotes:'Sources & footage notes ↗',
    playError:'The film could not be played. Please reload the page or try the MP4 download.',
    grammarEyebrow:'02 / THE VISUAL LANGUAGE',grammarTitle:'Give every word a job.',grammarIntro:'One subject. A clear hierarchy.<br>Room for the idea to settle.',
    typeTitle:'Type that takes the lead.',typeText:'Heavy, tightly set captions. Short thought units. Highlight the phrase that carries the argument.',
    paperTitle:'Keep the context in frame.',paperText:'Warm paper for documents. Ruled ledgers for comparisons. Preserve sources, units and the subject’s space.',
    motionTitle:'Move. Land. Let it read.',motionText:'A punch of type, a highlight wipe, then a stable hold. Set the intensity to fit the story.',
    createEyebrow:'03 / YOUR NEXT STORY',createTitle:'Bring the news.<br>Make your point.',createText:'Start with a subject, an audience and a point of view. Build a new film in its own independent project.',
    starter:'AUTHORING STARTER',starterText:'Visual rules, blank inputs and caption motion helpers. Author the scenes, renderer and audio for your own story.',
    copy:'Copy',copied:'Command copied.',copyFailed:'Select and copy the command above.',guide:'Style guide ↗',prompt:'Creative prompt ↗',influence:'Visual grammar inspired by',independent:'An independently authored style package.',top:'Back to top ↑',
    metadata:'English narration + captions',chapterLabel:'Film chapters',specimenLabel:'Animated editorial typography study',
  },
  zh: {
    skip:'跳转到正文',back:'↖ 全部风格',eyebrow:'编辑叙事系列 / 09',subtitle:'让观点清晰。<br>让文字有力。',
    intro:'画面讲故事，字幕落重点。用大字、恰到好处的黄色强调与有目的的运动，让每个信息都被看见。',
    watch:'观看影片 <span>↘</span>',explore:'探索视觉语言 ↓',study:'动态字体 / 风格示意',studyNote:'原创字体示意，可重播观察动效。',replay:'↻ 重播动效',
    strap1:'画面在先。',strap2:'文字有力。',strap3:'运动有意。',screenEyebrow:'01 / 放映室',screenTitle:'看看它如何动起来。',screenIntro:'画面、字幕与声音，<br>形成连贯的叙事节奏。',
    loading:'正在加载影片预览…',localTitle:'在本机观看完整影片。',localDescription:'完整影片保存在独立制作项目中。通过本地工作室打开此页面，即可观看。',
    missing:'本机未找到保留的影片。请恢复 styles.json 中登记的制作项目，再刷新页面。',openLocal:'打开本地放映室 ↗',localCopy:'本地放映版',chaptersTitle:'一部影片。<br>逐章观看。',chapterHelp:'选择章节，从感兴趣的部分开始观看。',
    download:'下载 MP4 ↗',captions:'英文字幕 ↗',sourceNotes:'来源与素材说明 ↗',playError:'影片暂时无法播放，请刷新页面，或尝试下载 MP4。',
    grammarEyebrow:'02 / 视觉语言',grammarTitle:'每个字，都有它的作用。',grammarIntro:'一个主体，清晰的层次，<br>留出理解与阅读的时间。',
    typeTitle:'让文字引导视线。',typeText:'粗重而紧凑的字幕，以短句承载完整意思。黄色只强调真正推动论点的词句。',
    paperTitle:'让上下文留在画面里。',paperText:'用暖纸卡呈现文档，用横线图表比较数据。保留来源、单位与主体的展示空间。',
    motionTitle:'入场，落定，再读懂。',motionText:'字重冲击、重点擦入，随后留出稳定阅读时间。根据故事选择运动强度与节奏。',
    createEyebrow:'03 / 你的下一个故事',createTitle:'带上新闻。<br>说清观点。',createText:'从选题、观众与表达角度出发，在独立项目中编排一部新影片。',
    starter:'创作起步包',starterText:'包含视觉规则、空白输入与字幕动效工具。为自己的故事编写场景、渲染与音频。',
    copy:'复制',copied:'命令已复制。',copyFailed:'请选择并复制上方命令。',guide:'风格说明 ↗',prompt:'创作提示词 ↗',influence:'视觉语法灵感来自',independent:'独立编写的风格包。',top:'回到顶部 ↑',metadata:'英文旁白与字幕',chapterLabel:'影片章节',specimenLabel:'编辑风格动态字体示意',
    pageTitle:'字幕新闻 — Caption News · Codex Film Studio',fullPreview:'完整影片预览',unavailable:'影片暂时不可用。',period:'。'
  },
  ja: {
    skip:'本文へスキップ',back:'↖ すべてのスタイル',eyebrow:'エディトリアル・シリーズ / 09',subtitle:'明快な視点。<br>力強い印象。',
    intro:'映像が語り、言葉が届く。大きな字幕、要所の黄色い強調、意図のある動きで論点を際立たせます。',
    watch:'映画を見る <span>↘</span>',explore:'視覚言語を探る ↓',study:'タイポグラフィの動き / スタイル研究',studyNote:'再生して動きを確かめられるオリジナル習作。',replay:'↻ 動きを再生',
    strap1:'映像が先。',strap2:'言葉が届く。',strap3:'意図のある動き。',screenEyebrow:'01 / 上映室',screenTitle:'動きで見る。',screenIntro:'映像、字幕、音声。<br>途切れないエディトリアルのリズム。',
    loading:'映画プレビューを読み込み中…',localTitle:'ローカルで全編を上映。',localDescription:'本編は独立した制作プロジェクトに保存されています。ローカルスタジオ経由でこのページを開いてご覧ください。',
    missing:'この端末に保存済み映画が見つかりません。styles.json に登録されたプロジェクトを復元して再読み込みしてください。',openLocal:'ローカル上映室を開く ↗',localCopy:'ローカル上映版',chaptersTitle:'1本の映画。<br>すべての章。',chapterHelp:'章を選んで再生位置へ移動します。',
    download:'MP4をダウンロード ↗',captions:'英語字幕 ↗',sourceNotes:'出典と素材ノート ↗',playError:'再生できませんでした。ページを再読み込みするかMP4をダウンロードしてください。',
    grammarEyebrow:'02 / 視覚言語',grammarTitle:'すべての言葉に役割を。',grammarIntro:'ひとつの主題、明快な階層。<br>考えが定着する間を残す。',
    typeTitle:'視線を導く書体。',typeText:'太く引き締まった字幕を短い意味の単位で組む。論点を動かす語句だけに黄色を置きます。',
    paperTitle:'文脈をフレームに残す。',paperText:'資料は温かみのある紙面で、比較は罫線入りの台帳で。出典・単位・余白を保ちます。',
    motionTitle:'動き、止まり、読ませる。',motionText:'強い登場とハイライトの掃き出しのあと、安定した静止時間をおきます。物語に合う強度を選びます。',
    createEyebrow:'03 / 次の物語へ',createTitle:'ニュースを運び、<br>論点を立てる。',createText:'主題・観客・視点から始め、独立したプロジェクトで新しい映画を組み立てます。',
    starter:'制作スターター',starterText:'視覚ルール、空の入力、字幕モーション補助を収録。自分の物語のシーン・描画・音声を制作できます。',
    copy:'コピー',copied:'コマンドをコピーしました。',copyFailed:'上のコマンドを選択してコピーしてください。',guide:'スタイルガイド ↗',prompt:'制作プロンプト ↗',influence:'視覚文法の着想元：',independent:'独自に制作されたスタイルパッケージ。',top:'先頭へ戻る ↑',metadata:'英語ナレーション・字幕',chapterLabel:'映画の章',specimenLabel:'エディトリアル・タイポグラフィの動き習作',
    pageTitle:'字幕ニュース — Caption News · Codex Film Studio',fullPreview:'全編プレビュー',unavailable:'現在この映画は利用できません。',period:'。'
  },
  hi: {
    skip:'मुख्य सामग्री पर जाएँ',back:'↖ सभी शैलियाँ',eyebrow:'संपादकीय शृंखला / 09',subtitle:'स्पष्ट विचार।<br>दमदार प्रभाव।',
    intro:'तस्वीर कहानी कहे और शब्द सीधे असर करें। बड़े कैप्शन, चुनिंदा पीला उभार और उद्देश्यपूर्ण गति।',
    watch:'फ़िल्म देखें <span>↘</span>',explore:'दृश्य भाषा देखें ↓',study:'गति में टाइप / शैली अध्ययन',studyNote:'मूल टाइपोग्राफ़ी अध्ययन, फिर से चलाने के लिए तैयार।',replay:'↻ गति फिर चलाएँ',
    strap1:'तस्वीर पहले।',strap2:'असरदार शब्द।',strap3:'उद्देश्यपूर्ण गति।',screenEyebrow:'01 / स्क्रीनिंग रूम',screenTitle:'इसे चलते हुए देखें।',screenIntro:'तस्वीर, कैप्शन और ध्वनि।<br>एक निरंतर संपादकीय लय।',
    loading:'फ़िल्म प्रीव्यू लोड हो रहा है…',localTitle:'फ़िल्म को लोकल में देखें।',localDescription:'पूरी फ़िल्म प्रोजेक्ट फ़ोल्डर में है। इसे देखने के लिए लोकल स्टूडियो के ज़रिये यह पेज खोलें।',
    missing:'इस मशीन पर फ़िल्म उपलब्ध नहीं है। styles.json में दर्ज प्रोजेक्ट को बहाल करें और पेज रीलोड करें।',openLocal:'लोकल स्क्रीनिंग रूम खोलें ↗',localCopy:'लोकल स्क्रीनिंग कॉपी',chaptersTitle:'एक फ़िल्म।<br>हर अध्याय।',chapterHelp:'फ़िल्म के किसी हिस्से पर जाने के लिए अध्याय चुनें।',
    download:'MP4 डाउनलोड करें ↗',captions:'अंग्रेज़ी कैप्शन ↗',sourceNotes:'स्रोत और फ़ुटेज नोट्स ↗',playError:'फ़िल्म नहीं चल सकी। पेज रीलोड करें या MP4 डाउनलोड करें।',
    grammarEyebrow:'02 / दृश्य भाषा',grammarTitle:'हर शब्द को एक काम दें।',grammarIntro:'एक विषय। स्पष्ट क्रम।<br>विचार को ठहरने की जगह।',
    typeTitle:'आगे रहने वाला टाइप।',typeText:'भारी और सघन कैप्शन, छोटे विचार खंड। केवल मुख्य तर्क वाले वाक्यांश को पीले से उभारें।',
    paperTitle:'संदर्भ को फ़्रेम में रखें।',paperText:'दस्तावेज़ों के लिए गर्म कागज़ और तुलना के लिए रेखाबद्ध तालिका। स्रोत, इकाइयाँ और विषय का स्थान बचाए रखें।',
    motionTitle:'चलें। ठहरें। पढ़ने दें।',motionText:'टाइप का प्रवेश, हाइलाइट वाइप और फिर स्थिर ठहराव। कहानी के अनुसार गति की तीव्रता तय करें।',
    createEyebrow:'03 / आपकी अगली कहानी',createTitle:'ख़बर लाएँ।<br>अपनी बात रखें।',createText:'विषय, दर्शक और दृष्टिकोण से शुरू करें। अपने स्वतंत्र प्रोजेक्ट में नई फ़िल्म बनाएँ।',
    starter:'निर्माण स्टार्टर',starterText:'दृश्य नियम, खाली इनपुट और कैप्शन मोशन टूल्स। अपनी कहानी के दृश्य, रेंडरर और ऑडियो तैयार करें।',
    copy:'कॉपी करें',copied:'कमांड कॉपी हो गया।',copyFailed:'ऊपर दिया कमांड चुनकर कॉपी करें।',guide:'शैली मार्गदर्शिका ↗',prompt:'रचनात्मक प्रॉम्प्ट ↗',influence:'दृश्य व्याकरण की प्रेरणा:',independent:'एक स्वतंत्र रूप से निर्मित शैली पैकेज।',top:'ऊपर लौटें ↑',metadata:'अंग्रेज़ी नैरेशन + कैप्शन',chapterLabel:'फ़िल्म के अध्याय',specimenLabel:'एनिमेटेड संपादकीय टाइपोग्राफ़ी अध्ययन',
    pageTitle:'कैप्शन न्यूज़ — Caption News · Codex Film Studio',fullPreview:'पूर्ण फ़िल्म प्रीव्यू',unavailable:'फ़िल्म अस्थायी रूप से उपलब्ध नहीं है।',period:'।'
  },
};
const LANGS = ['en','zh','ja','hi'];
const LANG_ATTR = {en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
let language = 'en', manifest = null, missing = false, publicFilm = false;
const t = key => copy[language]?.[key] ?? copy.en[key] ?? key;
const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2,'0')}`;

function setLanguage(value) {
  language = LANGS.includes(value) ? value : 'en';
  document.documentElement.lang = LANG_ATTR[language] || 'en';
  document.title = copy[language]?.pageTitle || 'Caption News — Codex Film Studio';
  document.querySelectorAll('[data-i18n]').forEach(node => { node.innerHTML = t(node.dataset.i18n); });
  document.querySelectorAll('[data-language]').forEach(node => node.setAttribute('aria-pressed',node.dataset.language === language));
  document.querySelectorAll('[data-home]').forEach(node => { const url = new URL(node.getAttribute('href'),location.href); url.searchParams.set('lang',language); node.href = url.href; });
  const local = new URL($('#local-link').href); local.searchParams.set('lang',language); $('#local-link').href = local.href;
  const url = new URL(location.href); url.searchParams.set('lang',language); history.replaceState(null,'',url);
  try { localStorage.setItem('film-studio-language',language); } catch { /* Optional preference. */ }
  $('#chapters').setAttribute('aria-label',t('chapterLabel'));
  $('#specimen').setAttribute('aria-label',t('specimenLabel'));
  if (missing) showMissing();
  if (publicFilm) $('[data-i18n="localCopy"]').textContent = copy[language]?.fullPreview || 'FULL FILM PREVIEW';
  if (manifest) renderMetadata();
}

// A short, finite study shares the starter's deterministic entrance function.
// It never runs on a loop; reduced-motion users see the settled composition.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let animation = 0;
function paint(frame) {
  for (const [index,id] of ['line-one','line-two'].entries()) {
    const pose = captionPose(frame,{start:index * 7,duration:18,scaleFrom:1.22,travelY:22});
    const node = document.getElementById(id);
    node.style.opacity = pose.visible ? '1' : '0';
    node.style.transform = `translateY(${pose.offsetY}px) scale(${pose.scale})`;
    if (index === 1) node.style.clipPath = `inset(0 ${(1-pose.highlight)*100}% 0 0)`;
  }
}
function replay() {
  cancelAnimationFrame(animation);
  if (reducedMotion.matches) { paint(90); return; }
  const start = performance.now();
  const tick = now => { const frame = Math.min(90,Math.floor((now-start)*30/1000)); paint(frame); if (frame < 90) animation = requestAnimationFrame(tick); };
  animation = requestAnimationFrame(tick);
}
$('#replay').addEventListener('click',replay);
reducedMotion.addEventListener('change',replay);
document.addEventListener('visibilitychange',() => { if (document.hidden) { cancelAnimationFrame(animation); paint(90); } });

function renderMetadata() {
  $('#film-meta').textContent = `${clock(manifest.durationSeconds)} · ${manifest.format.width} × ${manifest.format.height} · ${manifest.format.fps} fps`;
  $('#film-description').textContent = `${t('chapterHelp')} ${t('metadata')}${copy[language]?.period || '.'}`;
}

function showMissing() {
  $('#availability-message').textContent = publicFilm ? t('playError') : t('missing');
  if (publicFilm) {
    $('[data-i18n="localTitle"]').textContent = copy[language]?.unavailable || 'The film is temporarily unavailable.';
    $('#film-empty code').hidden = true;
    $('#local-link').hidden = true;
  }
}

async function loadFilm() {
  try {
    const availability = await fetch(new URL('catalog-availability.json',root)).then(r => r.ok ? r.json() : null);
    const useLocal = availability?.mode === 'local' && availability.pages['caption-news-film'] === true;
    publicFilm = !useLocal;
    const project = useLocal ? new URL($('#screening').dataset.project,location.href) : new URL('./',import.meta.url);
    const response = await fetch(new URL(useLocal ? 'content/combined-delivery-manifest.json' : 'media/manifest.json',project));
    if (!response.ok) throw new Error('Missing film manifest');
    manifest = await response.json();
    // Story metadata comes from the production or approved Release bundle.
    const asset = path => {
      const url = new URL(path,project);
      if (!url.href.startsWith(project.href)) throw new Error('Asset outside retained project');
      return url.href;
    };
    const film = $('#film');
    film.poster = asset(manifest.poster);
    film.src = asset(manifest.file);
    $('#download-film').href = asset(manifest.file);
    $('#download-captions').href = asset(manifest.subtitles);
    $('#source-notes').href = asset(useLocal ? 'index.html' : manifest.credits);
    if (manifest.captionsVtt) {
      const track = document.createElement('track'); track.kind = 'captions'; track.srclang = 'en';
      track.label = 'English'; track.src = asset(manifest.captionsVtt); film.append(track);
    }
    for (const [index,chapter] of manifest.chapters.entries()) {
      const button = document.createElement('button'); button.type = 'button';
      for (const [className,text] of [['chapter-index',String(index+1).padStart(2,'0')],['chapter-time',clock(chapter.startSeconds)],['chapter-title',chapter.title]]) {
        const span = document.createElement('span'); span.className = className; span.textContent = text; button.append(span);
      }
      button.addEventListener('click',async () => {
        film.currentTime = chapter.startSeconds;
        try { await film.play(); $('#film-error').hidden = true; } catch { $('#film-error').hidden = false; }
      });
      $('#chapters').append(button);
    }
    const highlight = () => [...$('#chapters').children].forEach((button,index) => {
      const chapter = manifest.chapters[index];
      button.setAttribute('aria-current',film.currentTime >= chapter.startSeconds && film.currentTime < chapter.endSeconds ? 'true' : 'false');
    });
    film.addEventListener('timeupdate',highlight);
    film.addEventListener('error',() => { $('#film-error').hidden = false; });
    film.addEventListener('loadedmetadata',highlight);
    renderMetadata(); highlight(); $('#film-layout').hidden = false;
    if (publicFilm) $('[data-i18n="localCopy"]').textContent = copy[language]?.fullPreview || 'FULL FILM PREVIEW';
  } catch {
    missing = true;
    $('#film-layout').hidden = true; $('#film-empty').hidden = false;
    showMissing();
  } finally { $('#film-loading').hidden = true; }
}


document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click',() => setLanguage(button.dataset.language)));
const requested = new URLSearchParams(location.search).get('lang');
let saved = 'en'; try { saved = localStorage.getItem('film-studio-language'); } catch { /* Optional preference. */ }
setLanguage(LANGS.includes(requested) ? requested : LANGS.includes(saved) ? saved : 'en');
replay();
await loadFilm();
