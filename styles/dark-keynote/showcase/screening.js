const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (n) => Math.max(0, Math.min(1, n));
const ease = (n) => n * n * (3 - 2 * n);
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const harbor = $('.harbor-run');
const strips = $$('.strip');
const offsets = [-11, 7, -4, 13];
const langButtons = $$('.lang-switch [data-lang]');
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const TITLES = {
  en: 'Midnight Keynote · Codex Film Studio',
  zh: '午夜发布会 · Codex Film Studio',
  ja: 'ミッドナイト・キーノート · Codex Film Studio',
  hi: 'मिडनाइट कीनोट · Codex Film Studio',
};
const EDIT_ARIA = {
  en: 'Four harbor camera strips slide into sync at the clap',
  zh: '四条港口影像与拍板的波峰逐渐对齐',
  ja: '4本の港湾カメラ映像がカチンコの音に合わせて同期する',
  hi: 'चार बंदरगाह कैमरा स्ट्रिप्स क्लैप की आवाज़ पर सिंक में आ जाती हैं',
};
let currentLang = 'en';
let pending = false;

function resolveLang() {
  const param = new URL(location.href).searchParams.get('lang');
  if (LANGS.includes(param)) return param;
  try {
    const saved = localStorage.getItem('codex-film-studio.lang');
    if (LANGS.includes(saved)) return saved;
  } catch {}
  return 'en';
}

function setLanguage(lang) {
  currentLang = LANGS.includes(lang) ? lang : resolveLang();
  document.documentElement.lang = HTML_LANG[currentLang];
  document.title = TITLES[currentLang] || TITLES.en;
  for (const btn of langButtons) btn.setAttribute('aria-pressed', String(btn.dataset.lang === currentLang));
  for (const link of $$('.library, .brand')) link.href = '../../../?lang=' + currentLang + '#library';
  $('.edit-figure').setAttribute('aria-label', EDIT_ARIA[currentLang] || EDIT_ARIA.en);
}
for (const btn of langButtons) {
  btn.addEventListener('click', () => {
    const next = btn.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    history.replaceState(null, '', url);
    try {
      localStorage.setItem('codex-film-studio.lang', next);
    } catch {}
    setLanguage(next);
  });
}
window.addEventListener('popstate', () => setLanguage());
window.addEventListener('hashchange', () => setLanguage());
setLanguage();

function progress(section, pin) {
  const bounds = section.getBoundingClientRect();
  return clamp(-bounds.top / Math.max(1, bounds.height - pin.offsetHeight));
}
const harborPin = $('.harbor-pin');
const figure = $('.edit-figure');
const residual = $('.residual');

function drawScroll() {
  pending = false;
  const q = motion.matches ? 1 : progress(harbor, harborPin);
  const alignment = ease(clamp((q - 0.03) / 0.87));
  let remaining = 0;
  strips.forEach((strip, i) => {
    const phase = ease(clamp((q - i * 0.045) / 0.74));
    const frames = offsets[i] * (1 - phase);
    remaining = Math.max(remaining, Math.abs(frames));
    strip.style.transform = 'translateX(' + frames * 1.44 + '%)';
  });
  figure.style.transform =
    'perspective(1000px) rotateY(' + -6 * (1 - alignment) + 'deg) rotateZ(' + -2 * (1 - alignment) + 'deg)';
  residual.textContent = Math.round(remaining) === 0 ? '00:00' : Math.round(remaining) + ' fr';
}
function queueScroll() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(drawScroll);
  }
}
window.addEventListener('scroll', queueScroll, { passive: true });
window.addEventListener('resize', queueScroll);
window.addEventListener('pageshow', queueScroll);
motion.addEventListener('change', queueScroll);
document.documentElement.classList.add('js');
drawScroll();
