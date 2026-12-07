import { river } from './river.mjs';

const root = document.documentElement;
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const textNodes = [...document.querySelectorAll('[data-zh]')].map((el) => [el, el.textContent]);
const ariaNodes = [...document.querySelectorAll('[data-aria-zh]')].map((el) => [el, el.getAttribute('aria-label')]);

function detectLanguage() {
  const q = (new URL(location.href).searchParams.get('lang') || '').toLowerCase();
  for (const k of LANGS) if (q.startsWith(k)) return k;
  try {
    const s = localStorage.getItem('codex-film-language') || localStorage.getItem('film-studio-language');
    if (LANGS.includes(s)) return s;
  } catch {}
  const nav = (navigator.language || '').toLowerCase();
  for (const k of ['zh', 'ja', 'hi']) if (nav.startsWith(k)) return k;
  return 'en';
}

let lang = detectLanguage();
const choose = (en, zh, ja = en, hi = en) => ({ en, zh, ja, hi }[lang] ?? en);

const titles = {
  en: 'On the Surface · Silhouette Rhythm · Codex Film Studio',
  zh: '水面之上 · 剪影律动 · Codex Film Studio',
  ja: '水面のうえで · Silhouette Rhythm · Codex Film Studio',
  hi: 'पानी की सतह पर · Silhouette Rhythm · Codex Film Studio',
};

const chapters = [
  { stop: 0, at: 0 },
  {
    stop: 0.19,
    at: 0.345,
    label: { en: 'Special Delivery', zh: '水上投递', ja: '水上の配達便', hi: 'विशेष डिलीवरी' },
    title: { en: 'A missed catch.', zh: '接了个空。', ja: '届かなかった手。', hi: 'चूक गया हाथ।' },
    text: {
      en: 'For a beat the mailbag hangs between two boats. Then the river takes its weight.',
      zh: '两条船之间，邮包在空中停了半拍，随即落进水里。',
      ja: '一瞬、郵便袋が二隻の舟のあいだに宙づりになり、やがて川がその重みを受け止める。',
      hi: 'एक पल के लिए डाक का थैला दो नावों के बीच हवा में ठहरता है, फिर नदी उसका भार ले लेती है।',
    },
  },
  {
    stop: 0.52,
    at: 0.66,
    label: { en: 'A Little Lift', zh: '轻轻一托', ja: 'そっとひと押し', hi: 'हल्का-सा सहारा' },
    title: { en: 'A held breath.', zh: '屏住一息。', ja: '息をのむ一瞬。', hi: 'थमी हुई साँस।' },
    text: {
      en: 'At the other end of the ripple, a water strider slips one foot under a sodden seed.',
      zh: '水纹的另一头，一只水黾把脚探到湿种子底下。',
      ja: '波紋の向こう側で、一匹のアメンボが濡れた種の下へそっと脚を滑り込ませる。',
      hi: 'लहरों के दूसरे छोर पर, एक जल-कीट भीगे बीज के नीचे धीरे से अपना पैर सरकाता है।',
    },
  },
  {
    stop: 0.8,
    at: 0.92,
    label: { en: 'A Little Lift', zh: '轻轻一托', ja: 'そっとひと押し', hi: 'हल्का-सा सहारा' },
    title: { en: 'Light enough.', zh: '轻到能飞。', ja: '風に乗る軽さ。', hi: 'उड़ने जितना हल्का।' },
    text: {
      en: 'The seed lets go. Its reflection is the last thing to leave the pond.',
      zh: '种子离开脚尖。它的倒影最后才从池面消失。',
      ja: '種が脚先を離れる。池の水面から最後に消えるのは、その映り影。',
      hi: 'बीज पैर की नोक छोड़ देता है। तालाब से सबसे अंत में उसकी परछाईं विदा होती है।',
    },
  },
];

const cueLabels = [
  { en: 'Scroll the water', zh: '滚动，划开水面', ja: 'スクロールして水面を進む', hi: 'पानी पर स्क्रॉल करें' },
  { en: 'Follow the ripple', zh: '跟随水纹', ja: '波紋をたどる', hi: 'लहरों के साथ चलें' },
  { en: 'Lift the seed', zh: '托起种子', ja: '種を持ち上げる', hi: 'बीज को ऊपर उठाएँ' },
  { en: 'Watch the films', zh: '观看双片', ja: '二本立てを見る', hi: 'फ़िल्में देखें' },
];

const filmLinks = [...document.querySelectorAll('[data-film]')];
function selectFilm(id) {
  for (const link of filmLinks) {
    const selected = link.dataset.film === id;
    const card = document.getElementById(link.dataset.film);
    card.hidden = !selected;
    if (selected) link.setAttribute('aria-current', 'true');
    else {
      link.removeAttribute('aria-current');
      card.querySelector('video').pause();
    }
  }
}
selectFilm(location.hash === '#lift' ? 'lift' : 'delivery');
for (const link of filmLinks)
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    selectFilm(link.dataset.film);
    const next = new URL(location.href);
    next.hash = link.hash;
    history.pushState(null, '', next);
  });
window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (filmLinks.some((link) => link.dataset.film === id)) selectFilm(id);
});

const players = [...document.querySelectorAll('audio,video')];
for (const player of players)
  player.addEventListener('play', () => {
    for (const other of players)
      if (player !== other && !other.paused) other.pause();
  });

const section = document.querySelector('.journey'),
  pin = section.querySelector('.pinned');
const poster = section.querySelector('.still'),
  canvas = section.querySelector('canvas');
const copy = section.querySelector('.opening-copy'),
  passage = section.querySelector('.passage');
const stops = [...document.querySelectorAll('[data-stop]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let draw,
  last = -1,
  chapter = -1,
  visible = true,
  queued = false,
  preparing = false;
const clamp = (n) => Math.max(0, Math.min(1, n));

function renderChapterCopy(active) {
  const onward = section.querySelector('.scroll-cue');
  const targets = ['#fall', '#hold', '#flight', '#screening'];
  onward.href = targets[active];
  onward.lastElementChild.textContent = cueLabels[active][lang] ?? cueLabels[active].en;
  for (const [i, link] of stops.entries()) {
    if (i === active) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
  if (active) {
    const part = chapters[active];
    document.querySelector('#part').textContent = part.label[lang] ?? part.label.en;
    document.querySelector('#phrase').textContent = part.title[lang] ?? part.title.en;
    document.querySelector('#verse').textContent = part.text[lang] ?? part.text.en;
  }
}

function setLanguage(next, persist = false) {
  lang = LANGS.includes(next) ? next : 'en';
  root.lang = HTML_LANG[lang];
  document.title = titles[lang] ?? titles.en;
  for (const [el, en] of textNodes) {
    el.textContent = lang === 'en' ? en : (el.dataset[lang] ?? en);
  }
  for (const [el, en] of ariaNodes) {
    const key = 'aria' + lang[0].toUpperCase() + lang.slice(1);
    el.setAttribute('aria-label', lang === 'en' ? en : (el.dataset[key] ?? en));
  }
  document.querySelector('#home').href = `../../../?lang=${lang}`;
  document.querySelector('#library').href = `../../../?lang=${lang}#library`;
  for (const btn of document.querySelectorAll('[data-lang]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  }
  if (persist) {
    try {
      localStorage.setItem('codex-film-language', lang);
      localStorage.setItem('film-studio-language', lang);
    } catch {}
    const nextUrl = new URL(location.href);
    nextUrl.searchParams.set('lang', lang);
    history.replaceState(null, '', nextUrl);
  }
  if (chapter >= 0) renderChapterCopy(chapter);
}

for (const btn of document.querySelectorAll('[data-lang]')) {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang, true));
}
setLanguage(lang, false);

function update() {
  queued = false;
  if (!visible || reduce.matches) return;
  const distance = section.offsetHeight - pin.offsetHeight;
  const p = clamp(-section.getBoundingClientRect().top / Math.max(1, distance));
  if (p === last) return;
  last = p;
  const active = chapters.reduce(
    (index, entry, i) => (p >= entry.stop ? i : index),
    0,
  );
  if (active !== chapter) {
    chapter = active;
    renderChapterCopy(active);
  }
  const opening = 1 - clamp((p - 0.048) / 0.13);
  const next = chapters[active + 1]?.stop ?? 1.12;
  const words = active
    ? Math.min(
        clamp((p - chapters[active].stop) / 0.052),
        clamp((next - p) / 0.046),
      )
    : 0;
  pin.style.setProperty('--opening', opening);
  pin.style.setProperty('--rise', -28 * (1 - opening) + 'px');
  pin.style.setProperty('--words', words);
  pin.style.setProperty('--offset', (1 - words) * 14 + 'px');
  pin.style.setProperty('--last', clamp((p - 0.48) / 0.15));
  copy.classList.toggle('gone', opening === 0);
  passage.setAttribute('aria-hidden', String(words === 0));
  stops.forEach((link, i) => {
    const end = chapters[i + 1]?.stop ?? 1;
    link.style.setProperty(
      '--fill',
      100 * clamp((p - chapters[i].stop) / (end - chapters[i].stop)) + '%',
    );
  });
  if (draw) {
    draw(p);
    pin.classList.add('rendered');
  } else {
    poster.style.transform = 'scale(' + (1 + p * 0.15) + ')';
  }
}

function schedule() {
  if (!queued && visible && !reduce.matches) {
    queued = true;
    requestAnimationFrame(update);
  }
}
async function motion() {
  root.classList.toggle('motion', !reduce.matches);
  if (reduce.matches) {
    pin.classList.remove('rendered');
    copy.classList.remove('gone');
    poster.style.transform = '';
    last = -1;
    return;
  }
  if (!draw && !preparing) {
    preparing = true;
    try {
      draw = await river(canvas);
    } catch {
      pin.classList.remove('rendered');
    }
    preparing = false;
  }
  last = -1;
  schedule();
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  draw = null;
  pin.classList.remove('rendered');
  last = -1;
  schedule();
});
canvas.addEventListener('webglcontextrestored', motion);
window.addEventListener('scroll', schedule, { passive: true });
new ResizeObserver(() => {
  last = -1;
  schedule();
}).observe(pin);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) schedule();
}).observe(section);
reduce.addEventListener('change', motion);
motion();

async function waves() {
  const response = await fetch(new URL('./waves.json', import.meta.url));
  if (!response.ok) return;
  const peaks = await response.json();
  for (const c of document.querySelectorAll('.wave')) {
    const samples = peaks[c.dataset.wave],
      audio = c.parentElement.querySelector('audio');
    const ctx = c.getContext('2d');
    function paint() {
      ctx.clearRect(0, 0, c.width, c.height);
      const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
      const dx = c.width / samples.length;
      for (let i = 0; i < samples.length; i++) {
        const height = Math.max(1, (samples[i] * 0.89 * c.height) / 255);
        ctx.fillStyle = i / samples.length < ratio ? '#ffb38b' : '#ad837e';
        ctx.fillRect(i * dx, (c.height - height) / 2, dx * 0.64, height);
      }
    }
    paint();
    audio.addEventListener('timeupdate', paint);
  }
}
waves().catch(() => {});
