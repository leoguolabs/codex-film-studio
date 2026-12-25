const $ = (selector) => document.querySelector(selector);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const TITLES = {
  en: 'Sunlit Card Relay · Codex Film Studio',
  zh: '日光纸卡接力 · Codex Film Studio',
  ja: '日だまりカードリレー · Codex Film Studio',
  hi: 'धूप वाला कार्ड रिले · Codex Film Studio',
};
const params = new URLSearchParams(location.search);
function initialLang() {
  const q = params.get('lang');
  if (LANGS.includes(q)) return q;
  try {
    const s = localStorage.getItem('film-studio-language');
    if (LANGS.includes(s)) return s;
  } catch {}
  return 'en';
}
let lang = initialLang();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const runway = $('.runway');
const canvas = $('#scene');
const ctx = canvas.getContext('2d');
const sheets = [
  'relay-00.webp',
  'relay-01.webp',
  'relay-02.webp',
  'relay-03.webp',
  'relay-04.webp',
  'relay-05.webp',
  'relay-06.webp',
  'relay-07.webp',
  'relay-08.webp',
  'relay-09.webp',
  'relay-10.webp',
  'relay-11.webp',
  'relay-12.webp',
  'relay-13.webp',
  'relay-14.webp',
  'relay-15.webp',
  'relay-16.webp',
  'relay-17.webp',
  'relay-18.webp',
  'relay-19.webp',
  'relay-20.webp',
  'relay-21.webp',
];
const stations = [
  { frame: 0, en: 'The book wakes', zh: '小书醒来', ja: '小さな本が目覚める', hi: 'किताब जागती है' },
  {
    frame: 47,
    en: 'Across the dotted line',
    zh: '越过蓝色虚线',
    ja: '青い点線を越えて',
    hi: 'नीली बिंदुदार रेखा के पार',
  },
  {
    frame: 91,
    en: 'A slip for bay four',
    zh: '04 号取书条出槽',
    ja: '04番の受取票が出る',
    hi: 'खाँचा 04 की पर्ची',
  },
  { frame: 131, en: 'The whole desk', zh: '整张桌面尽收眼底', ja: '机の全体を見渡す', hi: 'पूरी मेज़' },
];
let target = 0;
const cache = new Map();
const loading = new Set();
function loadSheet(i) {
  if (i < 0 || i >= sheets.length || cache.has(i) || loading.has(i)) return;
  loading.add(i);
  const im = new Image();
  im.onload = () => {
    loading.delete(i);
    cache.set(i, im);
    if (cache.size > 5) {
      const farthest = [...cache.keys()].sort(
        (a, b) => Math.abs(b - target / 6) - Math.abs(a - target / 6)
      )[0];
      cache.delete(farthest);
    }
    if (Math.floor(target / 6) === i) draw();
  };
  im.onerror = () => loading.delete(i);
  im.src = sheets[i];
}
function draw() {
  const i = Math.floor(target / 6);
  const sheet = cache.get(i);
  if (!sheet) {
    loadSheet(i);
    return;
  }
  const x = target % 3,
    y = Math.floor((target % 6) / 3);
  ctx.drawImage(sheet, x * 832, y * 468, 832, 468, 0, 0, 832, 468);
  canvas.dataset.frame = target;
}
const buttons = stations.map((station, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.addEventListener('click', () => {
    const room = runway.offsetHeight - $('.pin').offsetHeight;
    if (room < 3 || reduced.matches) setPose(station.frame);
    else
      window.scrollTo({
        top: runway.offsetTop - $('.mast').offsetHeight + (room * station.frame) / 131,
        behavior: 'instant',
      });
  });
  $('.stops').append(button);
  return button;
});
function setPose(n) {
  const direction = Math.sign(n - target);
  target = n;
  draw();
  if (direction) loadSheet(Math.floor(n / 6) + direction);
  const i = stations.findLastIndex((s, index) => !index || n >= (stations[index - 1].frame + s.frame) / 2);
  $('#beat').textContent = stations[i][lang];
  $('#pose').textContent = String(i + 1).padStart(2, '0');
  buttons.forEach((b, k) => {
    b.setAttribute('aria-pressed', String(i === k));
    b.setAttribute('aria-label', stations[k][lang]);
    b.title = stations[k][lang];
  });
}
let scheduled = false;
function measure() {
  scheduled = false;
  const pin = $('.pin');
  const span = runway.offsetHeight - pin.offsetHeight;
  if (span <= 2 || reduced.matches) return setPose(target);
  const fraction = ($('.mast').offsetHeight - runway.getBoundingClientRect().top) / span;
  setPose(Math.round(Math.min(1, Math.max(0, fraction)) * 131));
}
function requestMeasure() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(measure);
  }
}
addEventListener('scroll', requestMeasure, { passive: true });
addEventListener('resize', requestMeasure);
reduced.addEventListener('change', requestMeasure);
const translated = [...document.querySelectorAll('[data-zh]')].map((node) => [node, node.innerHTML]);
const alts = [...document.querySelectorAll('[data-alt-zh],[data-aria-zh]')].map((node) => [
  node,
  node.getAttribute('alt') ?? node.getAttribute('aria-label'),
]);
function language() {
  document.documentElement.lang = HTML_LANG[lang] || 'en';
  document.title = TITLES[lang] || TITLES.en;
  translated.forEach(([node, english]) => {
    const val = lang === 'en' ? null : node.dataset[lang];
    if (val) node.textContent = val;
    else node.innerHTML = english;
  });
  alts.forEach(([node, en]) => {
    const alt = node.hasAttribute('alt');
    const key = alt
      ? `alt${lang[0].toUpperCase()}${lang.slice(1)}`
      : `aria${lang[0].toUpperCase()}${lang.slice(1)}`;
    node.setAttribute(alt ? 'alt' : 'aria-label', lang === 'en' ? en : node.dataset[key] || en);
  });
  document
    .querySelectorAll('[data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('#all').href = '../../../?lang=' + lang + '#library';
  $('.brand').href = '../../../?lang=' + lang;
  try {
    localStorage.setItem('film-studio-language', lang);
  } catch {}
  setPose(target);
}
document.querySelectorAll('[data-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    if (!LANGS.includes(b.dataset.lang)) return;
    lang = b.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    language();
  })
);
language();
measure();
