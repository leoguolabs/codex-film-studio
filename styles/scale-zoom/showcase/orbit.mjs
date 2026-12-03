import { mountFlight } from './flight.mjs';
const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
let zh = new URL(location.href).searchParams.get('lang') === 'zh';
const choose = (en, cn) => (zh ? cn : en);
const translations = all('[data-zh]').map((node) => ({ node, en: node.textContent }));
const aria = all('[data-aria-zh]').map((node) => ({ node, en: node.getAttribute('aria-label') }));
const release = 'https://github.com/leoguolabs/codex-film-studio/releases/download/scale-zoom-orbit-v1/';
const films = new Map();
let selected = 'ring',
  sound = 'ring',
  stem = 'score',
  waves = {},
  screeningVisible = false;
const player = $('#film'),
  teaser = $('#teaser'),
  play = $('#play'),
  audio = $('#audio');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const refreshFlight = mountFlight(() => zh);
const summaries = {
  ring: [
    'Follow a dark stripe across Saturn’s rings until the ice resolves into a single water molecule.',
    '沿着土星环上的一道暗纹飞进去，穿过冰粒，直到看清一个水分子。',
  ],
  cat: [
    'A tabby licks its coat. Follow the saliva into a groove in the tongue, then out to a single hair.',
    '一只虎斑猫低头理毛。跟着唾液进入舌刺尖端的沟槽，再看它怎样沾到一根毛上。',
  ],
};
function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}
function labels() {
  const data = films.get(selected);
  $('#synopsis').textContent = choose(...summaries[selected]);
  if (!data) return;
  player.setAttribute('aria-label', zh ? data.titleZh : data.title);
  $('#chapters').replaceChildren(
    ...data.chapters.map(([at, en, cn]) => {
      const button = document.createElement('button');
      button.type = 'button';
      const time = document.createElement('time');
      time.textContent = clock(at);
      button.append(time, choose(en, cn));
      button.addEventListener('click', () => startFilm(at));
      return button;
    }),
  );
  $('#transcript').replaceChildren(
    ...data.lines.map(({ text }) => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    }),
  );
}
function translate() {
  document.documentElement.lang = zh ? 'zh' : 'en';
  document.title = choose(
    'Into the Rings · Scale Zoom · Codex Film Studio',
    '飞入土星环 · 扁平尺度漫游 · Codex Film Studio',
  );
  translations.forEach(({ node, en }) => (node.textContent = choose(en, node.dataset.zh)));
  aria.forEach(({ node, en }) => node.setAttribute('aria-label', choose(en, node.dataset.ariaZh)));
  for (const a of all('.library')) a.href = '../../../?lang=' + choose('en', 'zh') + '#library';
  const lang = $('#language'),
    url = new URL(location.href);
  url.searchParams.set('lang', choose('zh', 'en'));
  lang.href = url.href;
  lang.hreflang = lang.lang = choose('zh', 'en');
  lang.textContent = choose('中文', 'English');
  refreshFlight();
  labels();
}
$('#language').addEventListener('click', (e) => {
  if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  zh = !zh;
  history.replaceState(history.state, '', $('#language').href);
  translate();
});
function teaserState() {
  if (!screeningVisible || !player.hidden || reduced.matches || document.hidden) {
    teaser.pause();
    return;
  }
  if (!teaser.hasAttribute('src')) teaser.src = release + selected + '-glimpse.mp4';
  teaser.play().catch(() => {});
}
function startFilm(at = 0) {
  audio.pause();
  teaser.pause();
  teaser.hidden = true;
  play.hidden = true;
  player.hidden = false;
  const url = release + selected + '-gemini.mp4';
  if (!player.hasAttribute('src')) player.src = url;
  player.currentTime = at;
  player.play().catch((error) => {
    if (error.name === 'NotSupportedError') $('#film-error').hidden = false;
  });
}
function selectFilm(key) {
  selected = key;
  player.pause();
  player.removeAttribute('src');
  player.querySelector('track').src = 'media/' + key + '.vtt';
  player.load();
  $('#film-error').hidden = true;
  player.hidden = true;
  teaser.pause();
  teaser.removeAttribute('src');
  player.poster = teaser.poster = key + '-poster.webp';
  teaser.load();
  teaser.hidden = false;
  play.hidden = false;
  $('#download').href = release + key + '-gemini.mp4';
  all('[data-film]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.film === key)));
  labels();
  teaserState();
}
function paintWave() {
  const peaks = waves[sound + '-' + stem] || [];
  $('#waveform').replaceChildren(
    ...peaks.map((height) => {
      const bar = document.createElement('i');
      bar.style.setProperty('--h', height + '%');
      return bar;
    }),
  );
}
function loadSound() {
  audio.pause();
  const track = stem === 'score' ? 'gemini-score' : 'effects';
  audio.src = release + sound + '-' + track + '.m4a';
  all('[data-stem]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stem === stem)));
  paintWave();
}
all('[data-film]').forEach((b) =>
  b.addEventListener('click', () => {
    if (selected === b.dataset.film) return;
    selectFilm(b.dataset.film);
    sound = selected;
    $('#sound-film').value = sound;
    loadSound();
  }),
);
play.addEventListener('click', () => startFilm());
player.addEventListener('error', () => {
  if (player.hasAttribute('src')) $('#film-error').hidden = false;
});
player.addEventListener('playing', () => {
  audio.pause();
  $('#film-error').hidden = true;
});
audio.addEventListener('play', () => player.pause());
$('#sound-film').addEventListener('change', (e) => {
  sound = e.target.value;
  loadSound();
});
all('[data-stem]').forEach((b) =>
  b.addEventListener('click', () => {
    if (stem !== b.dataset.stem) {
      stem = b.dataset.stem;
      loadSound();
    }
  }),
);
new IntersectionObserver(([entry]) => {
  screeningVisible = entry.isIntersecting;
  teaserState();
}).observe($('.screen'));
document.addEventListener('visibilitychange', teaserState);
reduced.addEventListener('change', teaserState);
translate();
selectFilm('ring');
loadSound();
fetch('media/films.json')
  .then((r) => r.json())
  .then((rows) => {
    rows.forEach((row) => films.set(row.id, row));
    labels();
  });
fetch('waves.json?v=gemini-1')
  .then((r) => r.json())
  .then((data) => {
    waves = data;
    paintWave();
  });
