import { bindPlate } from './plate.mjs';

const $ = (s) => document.querySelector(s);
const programme = await fetch(
  new URL('programme.json' + new URL(import.meta.url).search, import.meta.url),
).then((response) => {
  if (!response.ok) throw new Error('Film programme HTTP ' + response.status);
  return response.json();
});
const films = Object.fromEntries(programme.films.map((film) => [film.id, film]));
const title = (film) => say([film.title, film.titleZh]);
const labels = [
  {
    chapter: ['The shell', '贝壳'],
    line: [
      'Lift the shell from its page. A pale impression stays behind.',
      '贝壳从书页上揭起，原处留下一枚淡淡的印迹。',
    ],
    name: 'Nautilus pompilius',
    source: ['Bevalet · 1868', '贝瓦莱 · 1868'],
  },
  {
    chapter: ['The chambers', '壳腔'],
    line: [
      'Turn the shell edge-on. Three empty chambers lift from the blue engraving.',
      '贝壳侧身翻过，蓝色刻线间的三个壳腔逐个揭起。',
    ],
    name: 'Nautilus pompilius',
    source: ['Kingsley · Fig. 106', '金斯利 · 图 106'],
  },
  {
    chapter: ['The catch', '针扣'],
    line: [
      'The wire slips through the cloth. Release it and the point comes to rest inside the catch.',
      '金属丝穿过布料。轻轻松手，针尖就落入扣槽。',
    ],
    name: 'Dress-pin',
    source: ['Hunt · 1849', '亨特 · 1849'],
  },
];
const otherLanguage = $('#language'),
  film = $('#film'),
  sound = $('#audio');
const texts = [...document.querySelectorAll('[data-zh]')].map((el) => [el, el.textContent]);
const arias = [...document.querySelectorAll('[data-aria-zh]')].map((el) => [
  el,
  el.getAttribute('aria-label'),
]);
const query = new URL(location.href);
let language = query.searchParams.get('lang') === 'zh' ? 'zh' : 'en';
let selected = Object.hasOwn(films, query.searchParams.get('film'))
  ? query.searchParams.get('film')
  : 'nautilus';
let stem = 'score',
  phase = 0,
  transcriptToken = 0;
const say = ([en, zh]) => (language === 'zh' ? zh : en);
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
function alternate() {
  const url = new URL(location.href);
  url.searchParams.set('lang', language === 'en' ? 'zh' : 'en');
  otherLanguage.href = url.href;
}
function selectStem(load = true) {
  const f = selectedFilm(),
    isMusic = stem === 'score';
  $('#track-name').textContent = isMusic ? f.score : say(f.foley);
  document
    .querySelectorAll('[data-stem]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stem === stem)));
  sound.setAttribute(
    'aria-label',
    title(f) + ' · ' + (isMusic ? say(['Score', '配乐']) : say(['Foley', '拟音'])),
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
    ...f.chapters.map(([at, en, zh]) => {
      const b = document.createElement('button'),
        time = document.createElement('time');
      b.type = 'button';
      time.textContent = Math.floor(at / 60) + ':' + String(Math.floor(at % 60)).padStart(2, '0');
      b.append(time, say([en, zh]));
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
  document.documentElement.lang = language;
  document.title =
    say(['The Engraver’s Cabinet · Vintage Engraving Collage', '版画珍奇柜 · 复古版画拼贴']) +
    ' · Codex Film Studio';
  for (const [el, en] of texts) el.textContent = say([en, el.dataset.zh]);
  for (const [el, en] of arias) el.setAttribute('aria-label', say([en, el.dataset.ariaZh]));
  for (const a of document.querySelectorAll('.studio,.library'))
    a.href = '../../../?lang=' + language + '#library';
  $('#legacy').href = 'moving-plate.html?lang=' + language;
  otherLanguage.lang = otherLanguage.hreflang = language === 'en' ? 'zh' : 'en';
  otherLanguage.textContent = say(['中文', 'English']);
  alternate();
  translatePlate(phase);
  renderProgramme();
}
otherLanguage.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  language = language === 'en' ? 'zh' : 'en';
  remember();
  translate();
});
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
