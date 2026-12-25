const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const cover = $('.cover-scroll'),
  stage = $('.cover-leaf'),
  painting = $('.painting');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const plateNames = {
  en: ['The harbour', 'The drowned belfry', 'The returning light'],
  zh: ['白鹭过港', '水下钟楼', '归航的光'],
  ja: ['港', '沈んだ鐘楼', '帰港の光'],
  hi: ['बंदरगाह', 'डूबा घंटाघर', 'लौटती रोशनी'],
};
const inscriptions = {
  en: [
    'The sea took the bell tower.<br> On shore, one rope remained.',
    'The rope stirred on the quay.<br> Far below, the bronze bell swung.',
    'One sail turned.<br> Then two. Then three.',
  ],
  zh: [
    '海水带走了钟楼。岸上还留着一根绳。',
    '岸边的绳动了。水下，一口铜钟开始摇晃。',
    '一面帆转了向。接着是第二面、第三面。',
  ],
  ja: [
    '海が鐘楼をさらった。岸には一本の綱だけが残った。',
    '波止場の綱が揺れた。はるか水底で、青銅の鐘が動いた。',
    'ひと張りの帆が向きを変えた。そして二隻目、三隻目。',
  ],
  hi: [
    'समुद्र घंटाघर को बहा ले गया। किनारे पर बस एक रस्सी बची।',
    'घाट पर रस्सी हिली। गहरे पानी के नीचे काँसे की घंटी डोली।',
    'एक पाल मुड़ा। फिर दूसरा। फिर तीसरा।',
  ],
};
const stopAt = [0, 0.54, 1],
  TAU = Math.PI * 2;
const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

let language = 'en',
  selected = -1,
  manualStop = 0,
  pending = 0,
  coverWidth = 0,
  coverHeight = 0,
  lastPaint = -1;
function refresh() {
  language = document.documentElement.lang.split('-')[0];
  if (!Object.hasOwn(plateNames, language)) language = 'en';
  selected = -1;
  requestPaint();
}
document.addEventListener('exhibit-language', refresh);
function progress(section) {
  const rect = section.getBoundingClientRect(),
    travel = section.offsetHeight - section.firstElementChild.offsetHeight;
  return travel > 1 ? clamp(-rect.top / travel) : 0;
}
function gotoStop(value) {
  manualStop = value;
  if (!motion.matches) {
    const top =
      cover.getBoundingClientRect().top + scrollY + value * (cover.offsetHeight - stage.offsetHeight);
    window.scrollTo({ top, behavior: 'instant' });
  }
  requestPaint();
}
for (const b of $$('.stops button'))
  b.addEventListener('click', () => gotoStop(stopAt[Number(b.dataset.stop)]));
function resizeCanvas(canvas) {
  const width = canvas.clientWidth,
    height = canvas.clientHeight,
    dpr = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const c = canvas.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, width, height);
  return { c, width, height };
}
function diamond(c, x, y, r, fill) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.lineTo(x + r * 0.66, y);
  c.lineTo(x, y + r);
  c.lineTo(x - r * 0.66, y);
  c.closePath();
  if (fill) c.fill();
  else c.stroke();
}
function drawShore() {
  const { c, width: w, height: h } = resizeCanvas($('.shorelines'));
  coverWidth = w;
  coverHeight = h;
  c.lineWidth = 0.7;
  c.strokeStyle = 'rgba(200,172,115,.18)';
  // Fine tidal contours curl around the lower margin of the painted leaf.
  for (let j = 0; j < 13; j++) {
    c.beginPath();
    for (let k = 0; k <= 65; k++) {
      const x = w * (k / 65) * 1.26 - w * 0.12,
        y =
          h * (0.85 + 0.14 * Math.sin((x / w) * 5.1 + 1.2) + 0.035 * Math.sin((x / w) * 13.2 - j * 0.04)) +
          j * 6;
      if (k === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }
  c.strokeStyle = 'rgba(219,185,123,.34)';
  c.fillStyle = 'rgba(231,206,155,.65)';
  for (let n = 0; n < 9; n++) {
    const x = (0.05 + 0.119 * n) * w,
      y = h * (0.16 + 0.045 * Math.sin(n * 2.14));
    diamond(c, x, y, n % 3 === 0 ? 3 : 1.4, n % 3 !== 0);
  }
}
function drawGilding(v) {
  const { c, width: w, height: h } = resizeCanvas($('.gilding'));
  if (!w || !h) return;
  const cx = w * 0.5,
    rx = w * 0.445,
    base = h * 0.943,
    top = h * 0.061,
    ry = (base - top) * 0.58,
    cy = top + ry;
  const gold = '#c6a56a',
    pale = '#e7c990';
  c.strokeStyle = gold;
  c.fillStyle = pale;
  c.lineWidth = 1;
  function arch(pad) {
    c.beginPath();
    c.moveTo(cx - rx - pad, base + pad);
    c.lineTo(cx - rx - pad, cy);
    c.ellipse(cx, cy, rx + pad, ry + pad, 0, Math.PI, TAU);
    c.lineTo(cx + rx + pad, base + pad);
    c.closePath();
    c.stroke();
  }
  arch(4);
  c.globalAlpha = 0.7;
  arch(10);
  c.globalAlpha = 0.85;
  const normalAt = (a) => {
    const nx = Math.cos(a) / (rx + 7),
      ny = Math.sin(a) / (ry + 7),
      length = Math.hypot(nx, ny);
    return [nx / length, ny / length];
  };
  for (let i = 0; i <= 84; i++) {
    const a = Math.PI + (i * Math.PI) / 84,
      x = cx + (rx + 7) * Math.cos(a),
      y = cy + (ry + 7) * Math.sin(a);
    const [nx, ny] = normalAt(a);
    c.beginPath();
    c.moveTo(x - 2 * nx, y - 2 * ny);
    c.lineTo(x + 2 * nx + ny * 2, y + 2 * ny - nx * 2);
    c.stroke();
  }
  const crestY = Math.max(10, top - 12);
  c.fillStyle = '#23423b';
  c.strokeStyle = gold;
  c.lineWidth = 1.2;
  c.beginPath();
  c.arc(cx, crestY, 9, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = pale;
  diamond(c, cx, crestY, 6, true);
  // Opposed tendrils and their buds sit on the two bottom corners of the miniature.
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(cx + sign * (rx + 7), base + 5);
    c.scale(sign, 1);
    c.strokeStyle = gold;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-51, -1);
    c.bezierCurveTo(-24, -1, -6, -30, 2, -31);
    c.bezierCurveTo(13, -32, 15, -17, 5, -15);
    c.bezierCurveTo(-4, -13, -3, -24, 3, -23);
    c.stroke();
    c.beginPath();
    c.moveTo(0, -52);
    c.bezierCurveTo(-2, -31, -29, -12, -31, -6);
    c.quadraticCurveTo(-33, 4, -22, 3);
    c.stroke();
    for (let n = 0; n < 5; n++) {
      c.save();
      c.translate(-11 - n * 5.6, -18 + n * 3.1);
      c.rotate(-0.9);
      c.beginPath();
      c.ellipse(0, 0, 2.2, 4.6, 0, 0, TAU);
      c.stroke();
      c.restore();
    }
    diamond(c, 0, 0, 4, true);
    c.restore();
  }
  // The bead moves along the illuminated arch as the reader turns the page.
  const a = Math.PI + 0.08 + v * (Math.PI - 0.16),
    x = cx + (rx + 13) * Math.cos(a),
    y = cy + (ry + 13) * Math.sin(a);
  c.strokeStyle = pale;
  c.fillStyle = pale;
  diamond(c, x, y, 4.5, true);
}
function paint() {
  pending = 0;
  const v = motion.matches ? manualStop : progress(cover),
    a = ease((v - 0.15) / 0.36),
    b = ease((v - 0.62) / 0.32);
  const next = v < 0.35 ? 0 : v < 0.77 ? 1 : 2;
  if (next !== selected) {
    selected = next;
    $('.plate-name').textContent = plateNames[language][selected];
    $('.premise').innerHTML = inscriptions[language][selected];
    for (const [i, button] of $$('.stops button').entries())
      button.setAttribute('aria-pressed', String(i === selected));
  }
  if (v !== lastPaint) {
    lastPaint = v;
    const s = stage.style,
      bw = painting.clientWidth;
    s.setProperty('--deep-alpha', a.toFixed(4));
    s.setProperty('--sun-alpha', b.toFixed(4));
    s.setProperty('--flight-alpha', (1 - ease((v - 0.16) / 0.27)).toFixed(4));
    s.setProperty('--bird-shift', -v * bw * 0.86 + 'px');
    s.setProperty(
      '--bird-rise',
      (-Math.sin(v * Math.PI * 1.9) * 0.19 - v * 0.08) * painting.clientHeight + 'px'
    );
    s.setProperty('--bird-tilt', -7 - 14 * Math.sin(v * Math.PI * 2) + 'deg');
    s.setProperty('--reed-shift', -v * bw * 0.21 + 'px');
    s.setProperty('--land-shift', -v * 0.9 + '%');
    s.setProperty('--land-zoom', (1.045 + 0.075 * v).toFixed(4));
    s.setProperty('--current-shift', v * coverHeight * 0.035 + 'px');
    const wing = (1 + Math.floor(v * 41)) % 8;
    $('.wings').style.backgroundPosition = ((wing % 4) / 3) * 100 + '% ' + Math.floor(wing / 4) * 100 + '%';
    drawGilding(v);
  }
}
function requestPaint() {
  if (!pending) pending = requestAnimationFrame(paint);
}
function resize() {
  lastPaint = -1;
  drawShore();
  requestPaint();
}
addEventListener('scroll', requestPaint, { passive: true });
new ResizeObserver(resize).observe(stage);
new ResizeObserver(resize).observe(painting);
motion.addEventListener('change', resize);

document.documentElement.classList.add('js');
refresh();
resize();
