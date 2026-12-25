const $ = (selector) => document.querySelector(selector);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const params = new URLSearchParams(location.search);
function resolveLang() {
  const q = params.get('lang');
  if (LANGS.includes(q)) return q;
  try {
    const s = localStorage.getItem('codex-film-lang');
    if (LANGS.includes(s)) return s;
  } catch {}
  return 'en';
}
let lang = resolveLang();
const say = (map) => map[lang] || map.en;
const words = [...document.querySelectorAll('[data-zh]')].map((node) => [node, node.textContent]);
function changeUrl(changes) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(changes))
    value === null ? url.searchParams.delete(key) : url.searchParams.set(key, value);
  history.replaceState(null, '', url);
}
const plate = $('#plate'),
  pen = plate.getContext('2d'),
  crank = $('#crank'),
  journey = $('.journey'),
  pinned = $('.pinned');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const files = ['wheel-0.webp', 'wheel-1.webp', 'wheel-2.webp', 'wheel-3.webp', 'wheel-4.webp'];
const plates = new Map();
let position = 0,
  painted = -1;
function render() {
  const frame = position,
    img = plates.get(Math.floor(frame / 16));
  if (!img?.naturalWidth || painted === frame) return;
  pen.drawImage(img, (frame % 4) * 768, Math.floor((frame % 16) / 4) * 512, 768, 512, 0, 0, 768, 512);
  painted = frame;
  plate.dataset.frame = String(frame);
}
function fetchSheet(index) {
  if (index < 0 || index >= files.length || plates.has(index)) return;
  const image = new Image();
  plates.set(index, image);
  image.onload = render;
  image.onerror = () => plates.delete(index);
  image.src = files[index];
}
function arm(frame) {
  position = Math.min(64, Math.max(0, Math.round(frame)));
  crank.value = position;
  const angle = Math.round((position / 64) * 360),
    phase =
      position < 8
        ? { en: 'Pin approaching', zh: '拨销靠近', ja: 'ピン接近中', hi: 'पिन पास आ रही है' }
        : position <= 24
          ? { en: 'Film advancing', zh: '胶片前进', ja: 'フィルム送り中', hi: 'फ़िल्म आगे बढ़ रही है' }
          : { en: 'Picture held', zh: '画面停住', ja: 'コマ静止中', hi: 'तस्वीर स्थिर है' };
  $('#phase').textContent = say(phase);
  $('#angle').textContent = String(angle).padStart(3, '0') + '°';
  crank.setAttribute('aria-valuetext', angle + '° · ' + say(phase));
  const index = Math.floor(position / 16);
  fetchSheet(index);
  render();
  fetchSheet(index + 1);
}
function startTop() {
  return parseFloat(getComputedStyle(pinned).top) || 0;
}
function travel() {
  return Math.max(0, journey.offsetHeight - pinned.offsetHeight);
}
function fromScroll() {
  if (reduced.matches || !travel()) return;
  arm(((startTop() - journey.getBoundingClientRect().top) / travel()) * 64);
}
let pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    fromScroll();
  });
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
crank.addEventListener('input', () => {
  arm(Number(crank.value));
  if (!reduced.matches && travel())
    scrollTo(
      0,
      window.scrollY + journey.getBoundingClientRect().top - startTop() + (travel() * position) / 64
    );
});
function language() {
  document.documentElement.lang = HTML_LANG[lang] || 'en';
  document.title =
    say({
      en: 'Mechanism Atlas · A turn, a pause',
      zh: '分色机械图谱 · 一转，一停',
      ja: '精密機構アトラス · ひと回し、ひと休み',
      hi: 'मैकेनिज़्म एटलस · एक घुमाव, एक ठहराव',
    }) + ' | Codex Film Studio';
  for (const [node, en] of words) node.textContent = lang === 'en' ? en : node.dataset[lang] || en;
  document
    .querySelectorAll('[data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('.brand').href = '../../../?lang=' + lang;
  document.querySelectorAll('.library').forEach((a) => (a.href = '../../../?lang=' + lang + '#library'));
  plate.setAttribute(
    'aria-label',
    say({
      en: 'Cutaway of a film transport with a brass driver, green Geneva wheel and violet sprocket',
      zh: '胶片输送装置剖面，黄铜主动轮、绿色槽轮和紫色链轮随手柄转动',
      ja: '真鍮の駆動輪、緑のゼネバ車、紫のスプロケットを備えたフィルム送り機構の断面図',
      hi: 'पीतल के ड्राइवर, हरे जिनेवा पहिये और बैंगनी स्प्रॉकेट वाले फ़िल्म ट्रांसपोर्ट का कटअवे',
    })
  );
  arm(position);
}
document.querySelectorAll('[data-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    lang = b.dataset.lang;
    try {
      localStorage.setItem('codex-film-lang', lang);
    } catch {}
    changeUrl({ lang });
    language();
  })
);
language();
fromScroll();
