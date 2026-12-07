// The cover follows ordinary document scroll, so wheel, touch and keyboard share a timeline.
const get = selector => document.querySelector(selector);
const journey = get('.journey');
const pinned = get('.pinned');
const screen = get('#screening');
const player = screen.querySelector('video');
const excerpt = get('#excerpt video');
const audio = get('.listening audio');
const still = get('#still');
const canvas = get('#sequence');
const ctx = canvas.getContext('2d');
const stops = [...document.querySelectorAll('[data-stop]')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dictionaries = [...document.querySelectorAll('[data-zh],[data-ja],[data-hi]')].map(node => [node, node.textContent]);
const ariaNodes = [...document.querySelectorAll('[data-aria-zh],[data-aria-ja],[data-aria-hi]')];
ariaNodes.forEach(node => { node.dataset.ariaEn ??= node.getAttribute('aria-label') ?? ''; });
const langTags = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'};
const isolatedLabels = {en: 'Isolated tracks', zh: '独立声轨', ja: '個別トラック', hi: 'अलग ऑडियो ट्रैक'};
const normalizeLang = value => {
  const code = (value || '').toLowerCase();
  if (/^zh(?:-|$)/.test(code)) return 'zh';
  if (/^ja(?:-|$)/.test(code)) return 'ja';
  if (/^hi(?:-|$)/.test(code)) return 'hi';
  if (/^en(?:-|$)/.test(code)) return 'en';
  return null;
};
const url = new URL(location.href);
let storedLang = null;
try { storedLang = localStorage.getItem('codex-film-language') || localStorage.getItem('film-studio-language'); } catch {}
let lang = normalizeLang(url.searchParams.get('lang')) || normalizeLang(storedLang) || normalizeLang(navigator.language) || 'en';
let cuts = [], sheets = [], index = 0, frame = 0, pending = false;
let film, stem = 0, chapter = -1;

const tr = value => typeof value === 'string' ? value : value?.[lang] ?? value?.en ?? '';
const clock = time => Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0');

function loadSheet(i) {
  if (!cuts[i] || sheets[i] || reduced.matches) return;
  const image = new Image();
  sheets[i] = image;
  image.onload = () => { if (i === index) paint(); };
  image.onerror = () => { sheets[i] = null; };
  image.src = cuts[i].sheet;
}
function paint() {
  if (!cuts[index]) return;
  const cut = cuts[index];
  const picture = sheets[index];
  const useSheet = !reduced.matches && picture?.naturalWidth > 0;
  if (useSheet) {
    const w = picture.naturalWidth / 6, h = picture.naturalHeight / 5;
    ctx.drawImage(picture, (frame % 6) * w, Math.floor(frame / 6) * h, w, h, 0, 0, canvas.width, canvas.height);
  }
  canvas.hidden = !useSheet;
  const poster = new URL('media/' + cut.still, location.href).href;
  if (still.src !== poster) still.src = poster;
  get('#scene-name').textContent = tr(cut.title);
  if (get('#clock')) {
    const t = cut.start + (useSheet ? frame / 10 : 0) - 32.5;
    get('#clock').textContent = 'T' + (t < 0 ? '−' : '+') + Math.abs(t).toFixed(1).padStart(4, '0');
  }
  stops.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
}
function drawScroll() {
  pending = false;
  if (!cuts.length) return;
  const travel = journey.offsetHeight - pinned.offsetHeight;
  if (!reduced.matches && travel > 0) {
    const progress = Math.min(1, Math.max(0, -journey.getBoundingClientRect().top / travel));
    const tick = Math.min(cuts.length * 30 - 1, Math.floor(progress * cuts.length * 30));
    index = Math.floor(tick / 30);
    frame = tick % 30;
    pinned.style.setProperty('--travel', progress);
  }
  paint();
  loadSheet(index);
  if (frame >= 15) loadSheet(index + 1);
}
function requestDraw() {
  if (!pending) { pending = true; requestAnimationFrame(drawScroll); }
}
stops.forEach((b, i) => b.addEventListener('click', () => {
  if (!cuts[i]) return;
  if (reduced.matches || journey.offsetHeight <= pinned.offsetHeight) {
    index = i; frame = 0; paint();
  } else {
    // Aim inside the first frame to absorb fractional scroll rounding.
    const start = window.scrollY + journey.getBoundingClientRect().top;
    window.scrollTo(0, start + (journey.offsetHeight - pinned.offsetHeight) * (i + .004) / cuts.length);
  }
}));
addEventListener('scroll', requestDraw, {passive: true});
addEventListener('resize', requestDraw);
reduced.addEventListener('change', requestDraw);
screen.addEventListener('programme-loaded', ({detail}) => {
  cuts = detail.study; drawScroll();
});

function seek(time) {
  player.currentTime = time;
  updateChapter();
}
function button(label, action) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = label; b.addEventListener('click', action);
  return b;
}
function updateChapter() {
  if (!film) return;
  const next = film.chapters.findLastIndex(c => c.time <= player.currentTime);
  if (next === chapter) return;
  chapter = next;
  [...get('#chapters').children].forEach((b, i) => b.setAttribute('aria-current', i === next ? 'true' : 'false'));
}
function selectStem(i) {
  stem = i;
  audio.src = film.sound[i].file;
  [...get('#tracks').children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
}
function describe() {
  if (!film) return;
  get('#synopsis').textContent = tr(film.description);
  get('#chapters').replaceChildren(...film.chapters.map(c => {
    const b = button(tr(c.title), () => seek(c.time));
    const t = document.createElement('time'); t.textContent = clock(c.time); b.prepend(t); return b;
  }));
  chapter = -1; updateChapter();
  get('#tracks').replaceChildren(...film.sound.map((s, i) => {
    const b = button(tr(s.title), () => selectStem(i));
    b.setAttribute('aria-pressed', String(i === stem)); return b;
  }));
  audio.setAttribute('aria-label', tr(film.title) + ' · ' + (isolatedLabels[lang] ?? isolatedLabels.en));
}
screen.addEventListener('film-selected', ({detail}) => {
  film = detail; stem = 0;
  excerpt.pause();
  excerpt.poster = 'media/' + film.poster;
  excerpt.src = film.preview;
  get('#transcript ol').replaceChildren(...film.transcript.map(line => {
    const item = document.createElement('li'); item.lang = 'en';
    item.append(button(clock(line.time), () => seek(line.time)), document.createTextNode(line.text)); return item;
  }));
  audio.pause(); describe(); selectStem(0);
});
get('#excerpt').addEventListener('toggle', () => {
  if (!get('#excerpt').open) excerpt.pause();
});
player.addEventListener('timeupdate', updateChapter);
for (const medium of [player, audio, excerpt]) medium.addEventListener('play', () => {
  for (const other of [player, audio, excerpt]) if (other !== medium) other.pause();
});

function setLanguage(nextLang) {
  const normalized = normalizeLang(nextLang);
  if (!normalized) return;
  lang = normalized;
  const address = new URL(location.href);
  address.searchParams.set('lang', lang);
  history.replaceState(null, '', address);
  try { localStorage.setItem('codex-film-language', lang); } catch {}
  translate();
}

function translate() {
  document.documentElement.lang = langTags[lang] || 'en';
  dictionaries.forEach(([node, en]) => {
    node.textContent = (lang === 'en' ? en : node.dataset[lang]) ?? en;
  });
  ariaNodes.forEach(node => {
    const key = 'aria' + lang[0].toUpperCase() + lang.slice(1);
    node.setAttribute('aria-label', (lang === 'en' ? node.dataset.ariaEn : node.dataset[key]) ?? node.dataset.ariaEn);
  });
  document.querySelectorAll('.lang-switch [data-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });
  const toggle = get('#language');
  if (toggle) {
    toggle.textContent = lang === 'zh' ? 'English' : '中文';
    toggle.lang = lang === 'zh' ? 'en' : 'zh-CN';
  }
  document.querySelectorAll('a.back').forEach(a => { a.href = '../../../?lang=' + lang + '#library'; });
  describe(); paint();
}
document.querySelectorAll('.lang-switch [data-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});
const legacyToggle = get('#language');
if (legacyToggle) {
  legacyToggle.addEventListener('click', () => setLanguage(lang === 'zh' ? 'en' : 'zh'));
}
canvas.hidden = true;
translate();
