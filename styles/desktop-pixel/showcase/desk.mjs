const $ = (s) => document.querySelector(s);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const TITLES = {
  en: 'Desktop Pixel Theatre · Codex Film Studio',
  zh: '像素桌面剧场 · Codex Film Studio',
  ja: 'デスクトップ・ピクセル劇場 · Codex Film Studio',
  hi: 'डेस्कटॉप पिक्सेल थिएटर · Codex Film Studio',
};
function resolveLang() {
  const p = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(p)) return p;
  try {
    const s = localStorage.getItem('codex-film-studio.lang');
    if (LANGS.includes(s)) return s;
  } catch {}
  return 'en';
}
const lang = resolveLang();
document.documentElement.lang = HTML_LANG[lang];
document.title = TITLES[lang] || TITLES.en;
const tr = (map) => map[lang] || map.en;
const stations = [
  { en: 'The desk wakes', zh: '桌面醒来', ja: '机が目覚める', hi: 'डेस्क जागता है', win: 'Night desk' },
  {
    en: 'The moth lands',
    zh: '飞蛾落下',
    ja: '蛾がとまる',
    hi: 'पतंगा उतरा',
    win: 'Slipnote / platform.vtt',
  },
  {
    en: 'Move the cue',
    zh: '字幕后移',
    ja: '字幕をずらす',
    hi: 'समय खिसकाएँ',
    win: 'Slipnote / platform.vtt',
  },
  {
    en: 'The doors can open',
    zh: '现在，开门',
    ja: 'ドアが開く',
    hi: 'अब दरवाज़े खुले',
    win: 'Slipnote / platform.vtt',
  },
];
const marks = [0, 0.36, 0.67, 1];
document.querySelectorAll('[data-home]').forEach((a) => {
  const u = new URL(a.href);
  u.searchParams.set('lang', lang);
  a.href = u.href;
});
document.querySelectorAll('.switch a').forEach((a) => {
  const code = a.dataset.lang || a.lang;
  a.setAttribute('aria-current', String(code === lang));
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const u = new URL(location.href);
    u.searchParams.set('lang', code);
    try {
      localStorage.setItem('codex-film-studio.lang', code);
    } catch {}
    sessionStorage.setItem('desktop-pixel-scroll', JSON.stringify({ url: u.href, y: scrollY }));
    location.assign(u);
  });
});

const canvas = $('#stage');
const g = canvas.getContext('2d');
const imgs = {};
const names = ['platform.png', 'moth-0.png', 'moth-1.png', 'grain.png'];
let position = 0,
  tick = false,
  selected = -1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const smallLandscape = matchMedia('(max-height:500px) and (orientation:landscape)');
const clamp = (x) => Math.max(0, Math.min(1, x));
function ramp(x, a, b) {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
}
function between(a, b, u) {
  return a + (b - a) * u;
}
function box(x, y, w, h, r, fill, stroke) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.2;
    g.stroke();
  }
}
function type(value, x, y, size, color = '#302d2a', family = 'Georgia', spec = '') {
  g.font = (spec ? spec + ' ' : '') + size + 'px ' + family;
  g.fillStyle = color;
  g.fillText(value, x, y);
}
function line(x, y, x2, y2, color, width = 1) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x2, y2);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}
function image(key, x, y, w, h) {
  const im = imgs[key];
  if (im?.naturalWidth) g.drawImage(im, x, y, w, h);
}
function floating(x, y, angle, scale, callback) {
  g.save();
  g.translate(x, y);
  g.rotate((angle * Math.PI) / 180);
  g.scale(scale, scale);
  callback();
  g.restore();
}
function shadowBox(x, y, w, h, r, fill) {
  g.save();
  g.shadowColor = '#3023184a';
  g.shadowBlur = 24;
  g.shadowOffsetY = 11;
  box(x, y, w, h, r, fill);
  g.restore();
}
function sprite(name, pose, x, feet, w) {
  const h = w * (name === 'moth' ? 148 / 210 : 144 / 196);
  g.save();
  g.imageSmoothingEnabled = false;
  image(name + '-' + pose + '.png', x - w / 2, feet - h, w, h);
  g.restore();
}
function wallpaper(p) {
  const night = ramp(p, 0.74, 0.97);
  const bg = g.createLinearGradient(0, 0, 805, 555);
  bg.addColorStop(0, '#f8d4b6');
  bg.addColorStop(0.47, '#e9dfcc');
  bg.addColorStop(1, '#dbb7a7');
  g.fillStyle = bg;
  g.fillRect(0, 0, 800, 590);
  g.save();
  g.globalAlpha = 0.56;
  for (let i = 0; i < 12; i++) {
    const x = 590 + i * 31;
    line(x, 0, x - 350, 590, '#faf0dc', i % 4 === 0 ? 2 : 1);
  }
  g.restore();
  g.fillStyle = 'rgba(33,34,42,' + 0.94 * night + ')';
  g.fillRect(0, 0, 800, 590);
  if (imgs['grain.png']?.naturalWidth) {
    g.save();
    g.globalAlpha = 0.15;
    g.fillStyle = g.createPattern(imgs['grain.png'], 'repeat');
    g.fillRect(0, 0, 800, 590);
    g.restore();
  }
}
const mono = 'monospace',
  sans = 'Arial, sans-serif';
function terminal() {
  shadowBox(0, 0, 408, 294, 8, '#262723');
  box(0, 0, 408, 294, 8, null, '#514d45');
  line(0, 36, 408, 36, '#56564b');
  for (let i = 0; i < 3; i++) box(13 + i * 11, 16, 5, 5, 1, ['#b88169', '#c1aa7f', '#899989'][i]);
  type('SLIPNOTE   /   PLAYBACK', 119, 23, 10, '#dcd7c7', mono);
  type('Platform study', 18, 71, 25, '#f0ebde', 'Georgia', 'italic');
  image('platform.png', 18, 86, 372, 168);
  box(141, 226, 121, 18, 2, '#282c26');
  type('The train pulls in.', 149, 239, 11, '#fcf7e4', sans);
  type('▶', 19, 278, 13, '#ebe4d5', sans);
  type('00:02.500   /   00:08.000', 43, 277, 10, '#c4c1b3', mono);
}
function cueDesk(s) {
  shadowBox(0, 0, 416, 143, 5, '#f8f5eb');
  box(0, 0, 416, 143, 5, null, '#938779');
  type('Caption timeline', 16, 27, 20, '#39322e', 'Georgia', 'italic');
  type('CUE 02', 335, 24, 10, '#805b4d', mono);
  line(15, 37, 400, 37, '#c0b8ab');
  for (let k = 0; k <= 8; k++) {
    const x = 20 + 47 * k;
    line(x, 48, x, 125, '#dcd5c8');
    type(String(k) + 's', x, 53, 8, '#84776a', mono);
  }
  box(20, 65, 141, 23, 2, '#dce1cf');
  type('The train pulls in.', 27, 80, 11, '#495241', sans);
  const start = 20 + 47 * (2.5 + 0.5 * s);
  box(start, 91, 47 * (3 - 0.5 * s), 24, 2, '#dcc6b7');
  type('The doors open.', start + 7, 107, 11, '#603f35', sans);
  const x = 20 + 3 * 47;
  line(x, 52, x, 127, '#ad6348', 1.6);
  box(x - 3, 49, 6, 6, 0, '#ad6348');
  type((2.5 + 0.5 * s).toFixed(3) + ' s', 318, 132, 11, '#7e4734', mono);
}

function art(p) {
  const zoom = ramp(p, 0, 0.45);
  const fix = ramp(p, 0.5, 0.85);
  const phase = Math.floor(p * 38) % 2;
  wallpaper(p);
  floating(182 + 17 * zoom, 38 - 12 * zoom, -4 + 4 * zoom, 1 + 0.05 * zoom, terminal);
  const cueX = between(120, 61, zoom),
    cueY = between(377, 319, zoom);
  const scale = 1.2 + 0.43 * zoom;
  floating(cueX, cueY, between(-2, 0, zoom), scale, () => cueDesk(fix));
  const step = ramp(p, 0.03, 0.39);
  const x = cueX + scale * between(123, 138.5 + 23.5 * fix, step);
  const feet =
    cueY -
    5 +
    step * 90 * scale -
    88 * Math.sin(Math.PI * step) -
    Math.abs(Math.sin(fix * 5 * Math.PI)) * 7;
  sprite('moth', phase, x, feet, between(89, 111, zoom));
  if (p > 0.42 && p < 0.91) {
    const x = cueX + scale * (132 + 23.5 * fix),
      y = cueY + 162;
    g.save();
    g.translate(x + 19, y + 4);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(3, 24);
    g.lineTo(9, 17);
    g.lineTo(15, 26);
    g.lineTo(20, 23);
    g.lineTo(14, 15);
    g.lineTo(23, 13);
    g.closePath();
    g.fillStyle = '#302b28';
    g.fill();
    g.strokeStyle = '#fff8eb';
    g.stroke();
    g.restore();
  }
}
function draw() {
  const scale = (Math.min(2, window.devicePixelRatio || 1) * canvas.clientWidth) / 800;
  const width = Math.round(800 * scale),
    height = Math.round(590 * scale);
  if (width < 1) return;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  g.setTransform(width / 800, 0, 0, height / 590, 0, 0);
  art(position);
}
const buttons = stations.map((s, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.title = tr(s);
  b.setAttribute('aria-label', b.title);
  b.addEventListener('click', () => {
    if (reduced.matches || smallLandscape.matches) {
      set(marks[i]);
      return;
    }
    const section = $('.runway'),
      pin = $('.pin');
    const top =
      window.scrollY + section.getBoundingClientRect().top - parseFloat(getComputedStyle(pin).top);
    window.scrollTo({
      top: top + marks[i] * (section.offsetHeight - pin.offsetHeight),
      behavior: 'instant',
    });
  });
  $('#dots').append(b);
  return b;
});
function set(p) {
  position = clamp(p);
  canvas.dataset.position = position.toFixed(4);
  draw();
  const i = position < 0.24 ? 0 : position < 0.5 ? 1 : position < 0.86 ? 2 : 3;
  if (i !== selected) {
    selected = i;
    $('#reel').textContent = '0' + (i + 1) + ' / 04';
    $('#beat').textContent = tr(stations[i]);
    $('#windowName').textContent = stations[i].win;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  }
}
function measure() {
  tick = false;
  const r = $('.runway'),
    pin = $('.pin'),
    span = r.offsetHeight - pin.offsetHeight;
  if (reduced.matches || smallLandscape.matches || span <= 0) {
    set(position);
    return;
  }
  set((parseFloat(getComputedStyle(pin).top) - r.getBoundingClientRect().top) / span);
}
function schedule() {
  if (!tick) {
    tick = true;
    requestAnimationFrame(measure);
  }
}
for (const name of names) {
  const im = new Image();
  imgs[name] = im;
  im.onload = schedule;
  im.src = name;
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
schedule();
try {
  const state = JSON.parse(sessionStorage.getItem('desktop-pixel-scroll'));
  if (state?.url === location.href) {
    sessionStorage.removeItem('desktop-pixel-scroll');
    requestAnimationFrame(() => scrollTo(0, state.y));
  }
} catch {}
