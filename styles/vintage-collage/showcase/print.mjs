const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const english = new Map($$('[data-zh]').map((node) => [node, node.textContent]));
const englishAria = new Map($$('[data-aria-zh]').map((node) => [node, node.getAttribute('aria-label')]));
const release =
  'https://github.com/leoguolabs/codex-film-studio/releases/download/vintage-engraving-gemini-v2/';
const press = $('#press'),
  pinned = $('.pinned'),
  scene = $('.scene'),
  film = $('#film'),
  audio = $('#audio');
const atlas = new Image();
const cut = $('#horse canvas'),
  ink = cut.getContext('2d');
let atlasReady = false;
atlas.addEventListener('load', () => {
  cut.width = atlas.naturalWidth / 4;
  cut.height = atlas.naturalHeight / 3;
  atlasReady = true;
  frameShown = 0;
  schedulePaint();
});
atlas.src =
  'https://raw.githubusercontent.com/leoguolabs/codex-film-studio/e1b164e3c4042c6062cc3a179e347fdd60926551/styles/vintage-collage/showcase/art/gallop.webp';
const LANGS = ['en', 'zh', 'ja', 'hi'];
const LANG_INDEX = { en: 0, zh: 1, ja: 2, hi: 3 };
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const titles = {
  horse: ['Four Hooves in the Air', '四蹄腾空', '四蹄、宙に浮く', 'चारों खुर हवा में'],
  flea: ['The Flea and the Folding Rule', '跳蚤与折尺', 'ノミと折り尺', 'पिस्सू और मुड़ने वाला पैमाना'],
};
const descriptions = {
  horse: [
    'Twelve cameras catch Sallie Gardner in mid-stride. One exposure settles the question of her hooves.',
    '十二台相机拍下萨莉·加德纳的一个步幅。只要看清其中一张，就知道马蹄何时离地。',
    '12台のカメラが駆けるサリー・ガードナーを捉えます。1枚の露光が蹄の謎に答えを出します。',
    'बारह कैमरे दौड़ती सैली गार्डनर को क़ैद करते हैं। एक फ़्रेम उसके खुरों के सवाल का जवाब देता है।',
  ],
  flea: [
    'Robert Hooke gave his flea a foldout. Follow the long hind leg to see what it shares with a folding rule.',
    '胡克为一只跳蚤留出一张折页。顺着后腿看下去，它竟跟一把折尺有相似之处。',
    'ロバート・フックはノミに折り込み図を与えました。長い後ろ脚をたどり、折り尺との共通点を見ます。',
    'रॉबर्ट हुक ने अपने पिस्सू को एक फ़ोल्डआउट दिया। उसकी लंबी पिछली टाँग को देखें कि वह मुड़ने वाले पैमाने जैसी कैसे है।',
  ],
};
function initialLang() {
  const q = new URL(location.href).searchParams.get('lang');
  if (LANGS.includes(q)) return q;
  try {
    const s = localStorage.getItem('film-studio-language');
    if (LANGS.includes(s)) return s;
  } catch {}
  return 'en';
}
let lang = initialLang();
let selected = 'horse',
  stem = 'score',
  edition = new Map(),
  fixedStop = 0,
  queued = false;
let frameShown = 1,
  captionState = '';
const choose = (...vals) => vals[LANG_INDEX[lang]] ?? vals[0];
const unit = (n) => Math.max(0, Math.min(1, n));
const ramp = (p, begin, end) => unit((p - begin) / (end - begin));
function smooth(p, begin, end) {
  const n = ramp(p, begin, end);
  return n * n * (3 - 2 * n);
}
function paintPress() {
  queued = false;
  const range = press.offsetHeight - pinned.offsetHeight;
  const p = reduced.matches ? fixedStop : unit(-press.getBoundingClientRect().top / Math.max(1, range));
  const reveal = smooth(p, 0.56, 0.78);
  const opening = smooth(p, 0.71, 0.94);
  const showFlea = p >= 0.65;
  // Eleven moving exposures are followed by a hold on the third, where all four hooves clear the ground.
  const pose = p < 0.43 ? (Math.floor(35 * ramp(p, 0, 0.43)) % 11) + 1 : 3;
  if (pose !== frameShown) {
    if (atlasReady) {
      const index = pose - 1,
        width = cut.width,
        height = cut.height;
      ink.clearRect(0, 0, width, height);
      ink.drawImage(
        atlas,
        (index % 4) * width,
        Math.floor(index / 4) * height,
        width,
        height,
        0,
        0,
        width,
        height,
      );
      cut.hidden = false;
      $('#horse img').hidden = true;
    }
    $('#plate').textContent = String(pose).padStart(2, '0');
    frameShown = pose;
  }
  const css = scene.style;
  css.setProperty('--travel', p.toFixed(4));
  css.setProperty('--run', -3 + 6 * ramp(p, 0, 0.43) + '%');
  css.setProperty('--mark', (smooth(p, 0.41, 0.46) * (1 - reveal)).toFixed(3));
  css.setProperty('--mount-x', -122 * reveal + '%');
  css.setProperty('--mount-y', 34 * reveal + '%');
  css.setProperty('--mount-angle', -5 - 15 * reveal + 'deg');
  $('.mount').style.opacity = 1 - smooth(p, 0.63, 0.76);
  css.setProperty('--fold-x', (1 - reveal) * 150 + '%');
  css.setProperty('--fold-y', (1 - reveal) * 19 + '%');
  css.setProperty('--fold-angle', 8 - 13 * reveal + 'deg');
  $('.foldout').style.opacity = smooth(p, 0.56, 0.66);
  css.setProperty('--hinge2', -78 * (1 - opening) + 'deg');
  css.setProperty('--hinge3', 86 * (1 - opening) + 'deg');
  css.setProperty('--rule-x', (1 - smooth(p, 0.79, 0.92)) * 330 + '%');
  css.setProperty('--rule-angle', -155 + 127 * smooth(p, 0.85, 1) + 'deg');
  $('.rule-prop').style.opacity = smooth(p, 0.79, 0.9);
  const state = (showFlea ? 'flea' : p >= 0.43 ? 'hold' : 'horse') + '-' + lang;
  if (state === captionState) return;
  captionState = state;
  $('#art-label').textContent = showFlea ? 'Pulex' : 'Sallie Gardner';
  $('#art-date').textContent = showFlea
    ? choose('London · 1665', '伦敦 · 1665', 'ロンドン · 1665', 'लंदन · 1665')
    : choose('Palo Alto · 1878', '帕洛阿尔托 · 1878', 'パロアルト · 1878', 'पालो ऑल्टो · 1878');
  $('#blurb').textContent = showFlea
    ? choose(
        'A flea fills a foldout in Micrographia. Follow its hind leg as the paper rule opens.',
        '一只跳蚤占满《显微图谱》的一张折页。顺着它的后腿，看纸上的折尺慢慢打开。',
        '1匹のノミが『ミクログラフィア』の折り込み図を満たします。紙の折り尺が開くにつれ、後ろ脚をたどってください。',
        'माइक्रोग्राफ़िया के फ़ोल्डआउट में एक पिस्सू फैला है। काग़ज़ का पैमाना खुलते समय उसकी पिछली टाँग देखें।',
      )
    : p >= 0.43
      ? choose(
          'Hold the third exposure. Her legs tuck beneath her belly. There is daylight under every hoof.',
          '停在第三张。马腿收在腹下，每只蹄子和地面之间，都有一道空隙。',
          '3枚目の露光で止めます。脚が腹の下に収まり、すべての蹄の下に光が見えます。',
          'तीसरे फ़्रेम पर रुकें। पैर पेट के नीचे सिमटे हैं और हर खुर के नीचे रोशनी दिखती है।',
        )
      : (lang === 'en' ? english.get($('#blurb')) : ($('#blurb').dataset[lang] || english.get($('#blurb'))));
  $$('.stops button').forEach((b) =>
    b.setAttribute('aria-pressed', String((b.dataset.stop === '1') === showFlea)),
  );
}
function schedulePaint() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(paintPress);
  }
}
for (const b of $$('.stops button'))
  b.addEventListener('click', () => {
    fixedStop = Number(b.dataset.stop);
    if (reduced.matches) {
      paintPress();
      return;
    }
    const start = window.scrollY + press.getBoundingClientRect().top;
    window.scrollTo({
      top: start + fixedStop * (press.offsetHeight - pinned.offsetHeight),
      behavior: 'instant',
    });
    schedulePaint();
  });
window.addEventListener('scroll', schedulePaint, { passive: true });
window.addEventListener('resize', schedulePaint);
reduced.addEventListener('change', schedulePaint);

function program() {
  $('#synopsis').textContent = choose(...descriptions[selected]);
  const info = edition.get(selected);
  $('#film-title').textContent = choose(...titles[selected]);
  film.setAttribute('aria-label', choose(...titles[selected]));
  if (!info) return;
  $('#chapters').replaceChildren(
    ...info.chapters.map(([at, en, cn]) => {
      const b = document.createElement('button'),
        t = document.createElement('time');
      b.type = 'button';
      t.textContent = Math.floor(at / 60) + ':' + String(Math.floor(at) % 60).padStart(2, '0');
      b.append(t, choose(en, cn));
      b.addEventListener('click', () => {
        film.currentTime = at;
        film.play().catch(() => {});
      });
      return b;
    }),
  );
  $('#transcript').replaceChildren(
    ...info.lines.map((line) => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }),
  );
}
function changeFilm(key) {
  if (selected === key) return;
  selected = key;
  film.pause();
  film.poster =
    'https://raw.githubusercontent.com/leoguolabs/codex-film-studio/e1b164e3c4042c6062cc3a179e347fdd60926551/styles/vintage-collage/showcase/art/' +
    key +
    '-poster.webp';
  film.querySelector('source').src = release + key + '.mp4';
  film.querySelector('track').src = 'media/' + key + '.vtt';
  $('#download').href = release + key + '.mp4';
  film.load();
  $$('.film-tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.film === key)));
  program();
}
for (const b of $$('.film-tabs button')) b.addEventListener('click', () => changeFilm(b.dataset.film));
function selectTrack() {
  audio.pause();
  audio.src = release + $('#sound-film').value + '-' + stem + '.m4a';
  $$('.stem-tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stem === stem)));
}
$('#sound-film').addEventListener('change', selectTrack);
for (const b of $$('.stem-tabs button'))
  b.addEventListener('click', () => {
    stem = b.dataset.stem;
    selectTrack();
  });
film.addEventListener('play', () => audio.pause());
audio.addEventListener('play', () => film.pause());
function translate() {
  document.documentElement.lang = HTML_LANG[lang] || 'en';
  document.title =
    choose(
      'The Moving Plate · Vintage Engraving Collage',
      '会动的版画 · 复古版画拼贴',
      '動く銅版画 · ヴィンテージ銅版コラージュ',
      'चलती हुई प्लेट · विंटेज उत्कीर्णन कोलाज',
    ) + ' · Codex Film Studio';
  for (const [node, en] of english) node.textContent = lang === 'en' ? en : (node.dataset[lang] || en);
  const ariaKey = `aria${lang[0].toUpperCase()}${lang.slice(1)}`;
  for (const [node, en] of englishAria)
    node.setAttribute('aria-label', lang === 'en' ? en : (node.dataset[ariaKey] || en));
  $$('.lang-switch [data-lang]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang)),
  );
  for (const link of $$('.library')) link.href = '../../../?lang=' + lang + '#library';
  const cabinetHome = $('#cabinet-home');
  if (cabinetHome) cabinetHome.href = 'index.html?lang=' + lang;
  try {
    localStorage.setItem('film-studio-language', lang);
  } catch {}
  captionState = '';
  paintPress();
  program();
}
$$('.lang-switch [data-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    if (!LANGS.includes(b.dataset.lang)) return;
    lang = b.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(history.state, '', url);
    translate();
  }),
);
selectTrack();
translate();
fetch('media/films.json')
  .then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.json();
  })
  .then((data) => {
    edition = new Map(data.films.map((f) => [f.id, f]));
    program();
  })
  .catch(() => {
    program();
  });

document.addEventListener('play', (event) => {
  if (!(event.target instanceof HTMLMediaElement)) return;
  for (const other of document.querySelectorAll('audio, video')) {
    if (other !== event.target && !other.paused) other.pause();
  }
}, true);
