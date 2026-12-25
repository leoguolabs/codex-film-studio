// The cover follows ordinary document scroll, so wheel, touch and keyboard share a timeline.
const get = selector => document.querySelector(selector);
const journey = get('.journey');
const pinned = get('.pinned');
const screen = get('#screening');
const still = get('#still');
const canvas = get('#sequence');
const ctx = canvas.getContext('2d');
const stops = [...document.querySelectorAll('[data-stop]')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dictionaries = [...document.querySelectorAll('[data-zh],[data-ja],[data-hi]')].map(node => [node, node.textContent]);
const ariaNodes = [...document.querySelectorAll('[data-aria-zh],[data-aria-ja],[data-aria-hi]')];
ariaNodes.forEach(node => { node.dataset.ariaEn ??= node.getAttribute('aria-label') ?? ''; });
const langTags = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'};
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
const local = screen.dataset.passages?.split(' ');
const cuts = stops.map((button, index) => ({
  label: button.querySelector('span'),
  start: Number(button.dataset.start),
  sheet: local?.[index] || button.dataset.sheet,
  still: button.dataset.still,
}));
const sheets = [];
let index = 0, frame = 0, pending = false;

function loadSheet(i) {
  if (!cuts[i] || sheets[i]) return;
  const image = new Image();
  sheets[i] = image;
  image.onload = () => { if (i === index) paint(); };
  image.onerror = () => { if (i === index) paint(); };
  image.src = cuts[i].sheet;
}
function paint() {
  if (!cuts[index]) return;
  const cut = cuts[index];
  const picture = sheets[index];
  const useSheet = picture?.naturalWidth > 0;
  if (useSheet) {
    const w = picture.naturalWidth / 6, h = picture.naturalHeight / 5;
    ctx.drawImage(picture, (frame % 6) * w, Math.floor(frame / 6) * h, w, h, 0, 0, canvas.width, canvas.height);
  }
  canvas.hidden = !useSheet;
  if (!useSheet && cut.still && !local) {
    const poster = new URL(cut.still, location.href).href;
    if (still.src !== poster) still.src = poster;
  }
  get('#scene-name').textContent = cut.label.textContent;
  if (get('#clock')) {
    const t = cut.start + (useSheet ? frame / 10 : 0) - Number(get('#clock').dataset.origin);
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
    index = i; frame = 0; paint(); loadSheet(i);
  } else {
    // Aim inside the first frame to absorb fractional scroll rounding.
    const start = window.scrollY + journey.getBoundingClientRect().top;
    window.scrollTo(0, start + (journey.offsetHeight - pinned.offsetHeight) * (i + .004) / cuts.length);
  }
}));
addEventListener('scroll', requestDraw, {passive: true});
addEventListener('resize', requestDraw);
reduced.addEventListener('change', requestDraw);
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
  document.querySelectorAll('a.back').forEach(a => { a.href = '../../../?lang=' + lang + '#library'; });
  paint();
}
document.querySelectorAll('.lang-switch [data-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});
canvas.hidden = true;
if (local) still.src = screen.querySelector('video').poster;
translate();
drawScroll();
