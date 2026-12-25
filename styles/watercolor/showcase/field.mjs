const section = document.querySelector('#field');
const canvas = document.querySelector('#drawing');
const ctx = canvas.getContext('2d');
const sheets = new Map();
const stops = [0.12, 0.87];
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const TITLES = {
  en: 'Watercolor Field Journal · Codex Film Studio',
  zh: '水彩田野手记 · Codex Film Studio',
  ja: '水彩フィールドノート · Codex Film Studio',
  hi: 'जलरंग फ़ील्ड जर्नल · Codex Film Studio',
};
const notes = [
  {
    en: ['Cyathus · on fallen wood', 'Inside the cup', 'Each little “egg” is a packet of spores.'],
    zh: ['鸟巢菌属 · 朽木上', '看进菌杯', '每一枚小小的“蛋”，都是一个孢子包。'],
    ja: ['チャダイゴケ属 · 倒木の上', '杯の中', '小さな「卵」の一つひとつが胞子塊です。'],
    hi: ['साइथस · गिरी लकड़ी पर', 'प्याले के भीतर', 'हर छोटा “अंडा” बीजाणुओं का पैकेट है।'],
  },
  {
    en: [
      'Cyathus · splash dispersal',
      'Splash & catch',
      'A drop lifts the packet. Its cord catches a twig.',
    ],
    zh: ['鸟巢菌属 · 雨滴传播', '弹射与悬挂', '雨滴弹起孢子包，细索随即缠上树枝。'],
    ja: ['チャダイゴケ属 · 雨滴散布', '飛沫と捕捉', '雨粒が胞子塊を弾き上げ、細い糸が小枝に絡みます。'],
    hi: [
      'साइथस · बूँद प्रकीर्णन',
      'छींटा और पकड़',
      'एक बूँद पैकेट को उछालती है और उसकी डोर टहनी पकड़ लेती है।',
    ],
  },
];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let progress = 0;
let queued = false;
let visible = false;
const clamp = (x) => Math.max(0, Math.min(1, x));
const between = (x, a, b) => clamp((x - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const buttons = [...document.querySelectorAll('[data-chapter]')];

function sheet(number) {
  if (!sheets.has(number)) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = redraw;
    img.crossOrigin = 'anonymous';
    const name = 'leaf-' + String(number).padStart(2, '0') + '.webp';
    img.src = name;
    sheets.set(number, img);
  }
  return sheets.get(number);
}
function tile(index) {
  const image = sheet(Math.floor(index / 8));
  if (!image.complete || !image.naturalWidth) return false;
  const slot = index % 8;
  ctx.drawImage(image, (slot % 2) * 880, Math.floor(slot / 2) * 370, 880, 370, 0, 0, 880, 370);
  return true;
}
function paint() {
  queued = false;
  const p = progress;

  const index =
    p < 0.35 ? 80 + Math.round(between(p, 0, 0.35) * 12) : 93 + Math.round(between(p, 0.35, 1) * 69);
  if (visible) {
    const current = Math.floor(index / 8);
    for (let n = Math.max(10, current - 1); n <= Math.min(20, current + 2); n++) sheet(n);
  }
  tile(index);
  canvas.dataset.frame = String(index);
}
function redraw() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(paint);
  }
}
function update(p) {
  progress = clamp(p);
  const chapter = progress < 0.35 ? 0 : 1;
  const raw = document.documentElement.lang;
  const code = raw.startsWith('zh') ? 'zh' : LANGS.includes(raw) ? raw : 'en';
  const note = notes[chapter][code] || notes[chapter].en;
  document.querySelector('#study').textContent = note[0];
  document.querySelector('#caption').textContent = note[1];
  document.querySelector('#observation').textContent = note[2];
  canvas.setAttribute('aria-label', note[1] + '. ' + note[2]);
  document.querySelector('#progress').style.transform = 'scaleX(' + progress + ')';
  buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === chapter)));
  redraw();
}
function scrollPosition() {
  if (reduce.matches) {
    update(progress);
    return;
  }
  const rect = section.getBoundingClientRect();
  update(-rect.top / Math.max(1, section.offsetHeight - section.firstElementChild.offsetHeight));
}
function go(i) {
  if (reduce.matches) {
    update(stops[i]);
    return;
  }
  const top = window.scrollY + section.getBoundingClientRect().top;
  window.scrollTo({
    top: top + stops[i] * (section.offsetHeight - section.firstElementChild.offsetHeight),
    behavior: 'instant',
  });
  scrollPosition();
}
buttons.forEach((button, i) => {
  button.addEventListener('click', () => go(i));
  button.addEventListener('keydown', (event) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const j =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? 1
          : Math.max(0, Math.min(1, i + (event.key === 'ArrowRight' ? 1 : -1)));
    buttons[j].focus({ preventScroll: true });
    go(j);
  });
});
new IntersectionObserver(
  ([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      scrollPosition();
    }
  },
  { rootMargin: '160px' }
).observe(section);
window.addEventListener(
  'scroll',
  () => {
    if (visible) scrollPosition();
  },
  { passive: true }
);
window.addEventListener('resize', scrollPosition);
reduce.addEventListener('change', scrollPosition);

function language(code) {
  const safe = LANGS.includes(code) ? code : 'en';
  document.documentElement.lang = HTML_LANG[safe];
  document.title = TITLES[safe];
  document.querySelectorAll('[data-home]').forEach((a) => (a.href = '../../../?lang=' + safe + '#library'));
  document
    .querySelectorAll('.lang-switch [data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === safe)));
  try {
    localStorage.setItem('film-studio-language', safe);
  } catch {}
  update(progress);
}
document.querySelectorAll('.lang-switch [data-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    const code = b.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    history.replaceState(null, '', url);
    language(code);
    // The shared prompt widget reads the requested language when connected.
    const widget = document.querySelector('film-agent-start');
    if (widget) widget.replaceWith(widget.cloneNode());
  })
);
const req = new URL(location.href).searchParams.get('lang');
let savedLang;
try {
  savedLang = localStorage.getItem('film-studio-language');
} catch {}
language(LANGS.includes(req) ? req : LANGS.includes(savedLang) ? savedLang : 'en');
scrollPosition();
