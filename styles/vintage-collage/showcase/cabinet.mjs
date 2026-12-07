import { bindPlate } from './plate.mjs';

const $ = (s) => document.querySelector(s);
const programme = await fetch(
  new URL('programme.json' + new URL(import.meta.url).search, import.meta.url),
).then((response) => {
  if (!response.ok) throw new Error('Film programme HTTP ' + response.status);
  return response.json();
});
const films = Object.fromEntries(programme.films.map((film) => [film.id, film]));
const LANGS = ['en', 'zh', 'ja', 'hi'];
const LANG_INDEX = { en: 0, zh: 1, ja: 2, hi: 3 };
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const title = (film) => say([film.title, film.titleZh, film.titleJa || film.title, film.titleHi || film.title]);
const labels = [
  {
    chapter: ['The shell', '贝壳', '貝殻', 'शंख'],
    line: [
      'Lift the shell from its page. A pale impression stays behind.',
      '贝壳从书页上揭起，原处留下一枚淡淡的印迹。',
      '紙面から貝殻をめくると、淡い刷り跡が残ります。',
      'पन्ने से शंख उठाएँ। पीछे एक हल्की छाप रह जाती है।',
    ],
    name: 'Nautilus pompilius',
    source: ['Bevalet · 1868', '贝瓦莱 · 1868', 'ベヴァレ · 1868', 'बेवालेट · 1868'],
  },
  {
    chapter: ['The chambers', '壳腔', '殻室', 'कक्ष'],
    line: [
      'Turn the shell edge-on. Three empty chambers lift from the blue engraving.',
      '贝壳侧身翻过，蓝色刻线间的三个壳腔逐个揭起。',
      '貝殻を裏返すと、青い銅版画から3つの空の殻室が浮かび上がります。',
      'शंख को पलटें। नीले उत्कीर्णन से तीन खाली कक्ष ऊपर उठते हैं।',
    ],
    name: 'Nautilus pompilius',
    source: ['Kingsley · Fig. 106', '金斯利 · 图 106', 'キングズリー · 図106', 'किंग्सले · चित्र 106'],
  },
  {
    chapter: ['The catch', '针扣', '留め具', 'हुक'],
    line: [
      'The wire slips through the cloth. Release it and the point comes to rest inside the catch.',
      '金属丝穿过布料。轻轻松手，针尖就落入扣槽。',
      '針金が布を通り抜け、手を離すと針先が留め具の内側に収まります。',
      'तार कपड़े से गुजरता है। छोड़ते ही नोक हुक के भीतर टिक जाती है।',
    ],
    name: 'Dress-pin',
    source: ['Hunt · 1849', '亨特 · 1849', 'ハント · 1849', 'हंट · 1849'],
  },
];
const film = $('#film'),
  sound = $('#audio');
const texts = [...document.querySelectorAll('[data-zh]')].map((el) => [el, el.textContent]);
const arias = [...document.querySelectorAll('[data-aria-zh]')].map((el) => [
  el,
  el.getAttribute('aria-label'),
]);
const query = new URL(location.href);
function initialLang() {
  const q = query.searchParams.get('lang');
  if (LANGS.includes(q)) return q;
  try {
    const s = localStorage.getItem('film-studio-language');
    if (LANGS.includes(s)) return s;
  } catch {}
  return 'en';
}
let language = initialLang();
let selected = Object.hasOwn(films, query.searchParams.get('film'))
  ? query.searchParams.get('film')
  : 'nautilus';
let stem = 'score',
  phase = 0,
  transcriptToken = 0;
const say = (arr) => arr[LANG_INDEX[language]] ?? arr[0];
const selectedFilm = () => films[selected];
function translatePlate(index) {
  phase = index;
  const data = labels[index];
  $('#roman').textContent = 'PL. ' + ['I', 'II', 'III'][index];
  $('#chapter-name').textContent = say(data.chapter);
  $('#caption').textContent = say(data.line);
  $('#specimen-name').textContent = data.name;
  $('#specimen-name').lang = index === 2 ? 'en' : 'la';
  $('#specimen-source').textContent = say(data.source);
  document
    .querySelectorAll('[data-stop]')
    .forEach((b, i) => b.setAttribute('aria-pressed', String(index === i)));
}
function remember() {
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  url.searchParams.set('film', selected);
  history.replaceState(history.state, '', url);
}
function alternate() {}
function selectStem(load = true) {
  const f = selectedFilm(),
    isMusic = stem === 'score';
  $('#track-name').textContent = isMusic ? f.score : say(f.foley);
  document
    .querySelectorAll('[data-stem]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stem === stem)));
  sound.setAttribute(
    'aria-label',
    title(f) + ' · ' + (isMusic ? say(['Score', '配乐', '音楽', 'संगीत']) : say(['Foley', '拟音', 'フォーリー', 'फ़ोली'])),
  );
  if (load) {
    sound.pause();
    sound.src = isMusic ? f.music : f.effects;
  }
}
function cue(at) {
  const set = () => {
    film.currentTime = at;
  };
  if (film.readyState >= 1) set();
  else film.addEventListener('loadedmetadata', set, { once: true, signal: filmLoad.signal });
  film.play().catch(() => {});
}
function renderProgramme() {
  const f = selectedFilm();
  document.querySelectorAll('#films button').forEach((b) => {
    b.querySelector('.name').textContent = title(films[b.dataset.film]);
    b.setAttribute('aria-pressed', String(b.dataset.film === selected));
  });
  $('#synopsis').textContent = say(f.summary);
  $('#film-duration').textContent = f.duration;
  film.setAttribute('aria-label', title(f));
  $('#sound-film-title').textContent = title(f);
  $('#sound-note').textContent = say(f.heard);
  $('#chapters').replaceChildren(
    ...f.chapters.map(([at, ...names]) => {
      const b = document.createElement('button'),
        time = document.createElement('time');
      b.type = 'button';
      time.textContent = Math.floor(at / 60) + ':' + String(Math.floor(at % 60)).padStart(2, '0');
      b.append(time, say(names));
      b.addEventListener('click', () => cue(at));
      return b;
    }),
  );
  selectStem(false);
}
async function readTranscript() {
  const n = ++transcriptToken;
  const dest = $('#transcript');
  dest.replaceChildren();
  try {
    const response = await fetch(selectedFilm().vtt);
    if (!response.ok) throw Error();
    const text = await response.text();
    if (n !== transcriptToken) return;
    const lines = text
      .replace(/\r/g, '')
      .trim()
      .split(/\n\s*\n/)
      .filter((block) => block.includes('-->'));
    dest.replaceChildren(
      ...lines.map((block) => {
        const p = document.createElement('p');
        p.lang = 'en';
        const parts = block.split('\n');
        p.textContent = parts.slice(parts.findIndex((line) => line.includes('-->')) + 1).join(' ');
        return p;
      }),
    );
  } catch {
    if (n === transcriptToken) {
      const a = document.createElement('a');
      a.href = selectedFilm().vtt;
      a.textContent = 'English captions (.vtt)';
      dest.append(a);
    }
  }
}
let filmLoad = new AbortController();
function loadFilm(key) {
  const f = films[key];
  selected = key;
  film.pause();
  sound.pause();
  filmLoad.abort();
  filmLoad = new AbortController();
  const file = f.file;
  film.poster = f.poster;
  film.querySelector('source').src = file;
  film.querySelector('track').src = f.vtt;
  $('#download').href = file;
  film.load();
  renderProgramme();
  selectStem();
  readTranscript();
}
for (const [key, f] of Object.entries(films)) {
  const b = document.createElement('button'),
    img = document.createElement('img'),
    name = document.createElement('span'),
    time = document.createElement('span');
  b.type = 'button';
  b.dataset.film = key;
  img.src = f.poster;
  img.alt = '';
  img.loading = 'lazy';
  name.className = 'name';
  time.className = 'time';
  time.textContent = f.duration;
  b.append(img, name, time);
  b.addEventListener('click', () => {
    if (selected !== key) loadFilm(key);
    remember();
    alternate();
  });
  $('#films').append(b);
}
function translate() {
  document.documentElement.lang = HTML_LANG[language] || 'en';
  document.title =
    say([
      'The Engraver’s Cabinet · Vintage Engraving Collage',
      '版画珍奇柜 · 复古版画拼贴',
      '銅版画家の珍品棚 · ヴィンテージ銅版コラージュ',
      'उत्कीर्णक की अलमारी · विंटेज उत्कीर्णन कोलाज',
    ]) + ' · Codex Film Studio';
  for (const [el, en] of texts) el.textContent = language === 'en' ? en : (el.dataset[language] || en);
  const ariaKey = `aria${language[0].toUpperCase()}${language.slice(1)}`;
  for (const [el, en] of arias) el.setAttribute('aria-label', language === 'en' ? en : (el.dataset[ariaKey] || en));
  for (const a of document.querySelectorAll('.studio,.library'))
    a.href = '../../../?lang=' + language + '#library';
  $('#legacy').href = 'moving-plate.html?lang=' + language;
  document
    .querySelectorAll('.lang-switch [data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === language)));
  try {
    localStorage.setItem('film-studio-language', language);
  } catch {}
  translatePlate(phase);
  renderProgramme();
}
document.querySelectorAll('.lang-switch [data-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    if (!LANGS.includes(b.dataset.lang)) return;
    language = b.dataset.lang;
    remember();
    translate();
  }),
);
for (const b of document.querySelectorAll('[data-stem]'))
  b.addEventListener('click', () => {
    stem = b.dataset.stem;
    selectStem();
  });
sound.addEventListener('play', () => film.pause());
film.addEventListener('play', () => sound.pause());
loadFilm(selected);
translate();
bindPlate(translatePlate);
