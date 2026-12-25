const LANGS = ['en', 'zh', 'ja', 'hi'];
const htmlLang = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const params = new URLSearchParams(location.search);
function initialLang() {
  const q = params.get('lang');
  if (LANGS.includes(q)) return q;
  try {
    const s = localStorage.getItem('film-studio-language');
    if (LANGS.includes(s)) return s;
  } catch {}
  if (navigator.language.startsWith('zh')) return 'zh';
  if (navigator.language.startsWith('ja')) return 'ja';
  if (navigator.language.startsWith('hi')) return 'hi';
  return 'en';
}
let language = initialLang();
const local = (en, zh, ja = en, hi = en) => ({ en, zh, ja, hi })[language] ?? en;
const localizedNodes = [...document.querySelectorAll('[data-en]')];
localizedNodes.forEach((node) => {
  node.dataset.zh ??= node.textContent;
});
function applyLanguage(next, update = false) {
  language = LANGS.includes(next) ? next : 'en';
  document.documentElement.lang = htmlLang[language];
  document.title =
    local('A Hair Apart', '毫厘之间', 'わずかな差', 'बाल भर का फ़ासला') + ' · Phosphor Scope';
  localizedNodes.forEach((node) => {
    node.textContent = node.dataset[language] ?? node.dataset.en;
  });
  document.querySelectorAll('.back').forEach((link) => {
    link.href = '../../../?lang=' + language + '#library';
  });
  document.querySelectorAll('[data-language]').forEach((link) => {
    const target = new URL(location.href);
    target.searchParams.set('lang', link.dataset.language);
    link.href = target;
    if (link.dataset.language === language) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  try {
    localStorage.setItem('film-studio-language', language);
  } catch {}
  if (update) {
    const target = new URL(location.href);
    target.searchParams.set('lang', language);
    history.replaceState(null, '', target);
  }
}
document.querySelectorAll('[data-language]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    applyLanguage(link.dataset.language, true);
    soundLabel();
  });
});
applyLanguage(language);

const svgNS = 'http://www.w3.org/2000/svg';
const byId = (id) => document.getElementById(id);

const range = byId('interval');
const control = byId('audition');
const video = document.querySelector('studio-screening video');
const baseFrequency = 220;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let manual = false;
let context;
let active;
let request = 0;

// One second across the glass. The two sinusoids have equal amplitude.
// The fine trace is the sum, the bright outline its exact envelope.
const grid = byId('grid');
for (let col = 0; col <= 10; col++) {
  const x = 38 + 58.4 * col;
  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', 'M' + x + ' 128V452');
  grid.append(path);
}
for (let row = 0; row <= 6; row++) {
  const y = 128 + row * 54;
  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', 'M38 ' + y + 'H622');
  grid.append(path);
}

function paint() {
  const gap = Number(range.value);
  const frequency = baseFrequency + gap;
  byId('gap').textContent = gap + ' Hz';
  byId('beats').textContent = 'Δf = ' + gap + ' Hz';
  byId('tones').textContent = baseFrequency + ' Hz + ' + frequency + ' Hz';
  byId('diagram-title').textContent = byId('tones').textContent;
  range.setAttribute('aria-valuetext', gap + ' Hz');
  const decimals = (n) => n.toFixed(2);
  let trace = '',
    upper = '',
    lower = '';
  for (let sample = 0; sample <= 4096; sample++) {
    const t = sample / 4096;
    const x = decimals(38 + 584 * t);
    const prefix = (sample ? 'L' : 'M') + x + ' ';
    const level = 144 * Math.cos(Math.PI * gap * t);
    const carrier = Math.sin(Math.PI * (baseFrequency + frequency) * t);
    trace += prefix + decimals(290 - level * carrier);
    if (sample % 8 === 0) {
      upper += prefix + decimals(290 - Math.abs(level));
      lower += prefix + decimals(290 + Math.abs(level));
    }
  }
  byId('trace').setAttribute('d', trace);
  byId('envelope').setAttribute('d', upper + lower);
  byId('light').setAttribute('d', upper + lower);
  if (active) active.second.frequency.setTargetAtTime(frequency, context.currentTime, 0.012);
}

function followScroll() {
  request = 0;
  if (manual || reduced.matches) return;
  const journey = byId('glass');
  const travel = journey.offsetHeight - journey.firstElementChild.offsetHeight;
  if (travel <= 0) return;
  const progress = Math.max(0, Math.min(1, -journey.getBoundingClientRect().top / travel));
  const gap = 2 + Math.round(16 * progress) / 4;
  if (+range.value !== gap) {
    range.value = gap;
    paint();
  }
}

addEventListener(
  'scroll',
  () => {
    if (!request) request = requestAnimationFrame(followScroll);
  },
  { passive: true }
);
range.addEventListener('input', () => {
  manual = true;
  paint();
});
paint();

// Opt-in, short and at low gain. Never layer the test tones over the film.
function soundLabel() {
  control.setAttribute('aria-pressed', String(Boolean(active)));
  byId('sound-label').textContent = active
    ? local('Stop', '停止试听', '停止', 'रोकें')
    : local('Hear both notes', '听这两个音', '二つの音を聴く', 'दोनों सुर सुनें');
}
function stop() {
  if (!active) return;
  const { gain, first, second } = active;
  const now = context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(0, now, 0.012);
  first.stop(now + 0.07);
  second.stop(now + 0.07);
  active = null;
  soundLabel();
}
if (window.AudioContext) {
  control.hidden = false;
  control.addEventListener('click', async () => {
    if (active) return stop();
    context ??= new AudioContext();
    await context.resume();
    if (active) return;
    video.pause();
    const gain = context.createGain();
    const first = context.createOscillator();
    const second = context.createOscillator();
    const start = context.currentTime + 0.015;
    first.frequency.value = baseFrequency;
    second.frequency.value = baseFrequency + Number(range.value);
    gain.gain.value = 0;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.052, start + 0.045);
    gain.gain.setValueAtTime(0.052, start + 5);
    gain.gain.linearRampToValueAtTime(0, start + 5.08);
    gain.connect(context.destination);
    active = { first, second, gain };
    first.onended = () => {
      gain.disconnect();
      if (active?.first === first) {
        active = null;
        soundLabel();
      }
    };
    for (const tone of [first, second]) {
      tone.connect(gain);
      tone.start(start);
      tone.stop(start + 5.1);
    }
    soundLabel();
  });
  video.addEventListener('play', stop);
  addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
}
