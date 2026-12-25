// The camera follows the page. Only the paper actor's drawing is quantized.
const palette = { paper: '#eee2c6', ink: '#201b17', red: '#c33b25', gold: '#dea32f', shadow: '#ad7925' };
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const phase = (p, a, b) => smooth((p - a) / (b - a));
const angle = Math.PI * 2;
const images = {};

const marks = [0, 0.86];
const words = {
  en: ['Overture', 'Letter street'],
  zh: ['序曲', '字母街'],
  ja: ['序曲', '文字通り'],
  hi: ['प्रस्तावना', 'अक्षरों की गली'],
};
const cutLabels = {
  en: 'Walk the letters on film',
  zh: '看正片里的字母街',
  ja: '本編で文字通りを見る',
  hi: 'फ़िल्म में अक्षरों की गली देखें',
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export function mountTheatre(getLanguage) {
  const roll = document.querySelector('#roll'),
    stage = document.querySelector('#theatre'),
    canvas = document.querySelector('#rostrum'),
    ctx = canvas.getContext('2d');
  const lead = stage.querySelector('.lead'),
    stops = [...stage.querySelectorAll('[data-stop]')],
    cue = document.querySelector('#cue-label'),
    where = document.querySelector('#where');
  let manual = 0,
    frame = 0;
  const assets = { stride: 'stride.webp', note: 'note.webp', street: 'street.webp' };
  for (const [name, file] of Object.entries(assets)) {
    const im = new Image();
    im.onload = schedule;
    im.src = new URL(file, import.meta.url).href;
    images[name] = im;
  }
  function graphic(name, x, y, w, h) {
    const img = images[name];
    if (img?.naturalWidth) ctx.drawImage(img, x, y, w, h);
  }
  function polygon(points, color) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function stroke(points, width, color) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function fill(w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
  }
  function disc(x, y, r, color) {
    ctx.beginPath();
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * angle,
        k = r * (1 + 0.0032 * Math.sin(a * 9 + 0.6) + 0.0018 * Math.cos(a * 17));
      const xx = x + Math.cos(a) * k,
        yy = y + Math.sin(a) * k;
      i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function runner(x, floor, h, t) {
    const im = images.stride;
    if (!im?.naturalWidth) return;
    const cell = im.naturalWidth / 8,
      i = ((Math.floor(t) % 8) + 8) % 8,
      w = (h * cell) / im.naturalHeight;
    ctx.drawImage(im, i * cell, 0, cell, im.naturalHeight, x - w * 0.5, floor - h * 0.945, w, h);
  }
  function opening(w, h, p) {
    fill(w, h, palette.paper);
    const slim = w < 760;
    const rad = Math.min(w * (slim ? 0.36 : 0.223), h * (slim ? 0.235 : 0.37)),
      x = w * (slim ? 0.64 : 0.748) + p * rad * 0.35,
      y = h * (slim ? 0.638 : 0.47);
    // A slit in a vermilion paper sun exposes the backing sheet.
    disc(x + 3, y + 5, rad, '#baa98c');
    disc(x, y, rad, palette.red);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, angle);
    ctx.clip();
    for (let i = 0; i < 4; i++)
      stroke(
        [
          [x - rad, y + rad * (0.86 + i * 0.14)],
          [x + rad * 1.35, y - rad * (0.28 - i * 0.15)],
        ],
        Math.max(1, rad * 0.007),
        '#a82f20'
      );
    ctx.restore();
    const floor = y + rad * 0.76,
      rx = x - rad * 0.14 + p * rad * 0.8;
    const x1 = slim ? -w * 0.05 : w * 0.432,
      baseY = (xv) => floor - (xv - rx) * 0.19;
    for (let i = 0; i < 5; i++) {
      const xa = x1 + i * w * 0.046,
        xb = w + 40,
        dy = i * rad * 0.105;
      polygon(
        [
          [xa, baseY(xa) + dy],
          [xb, baseY(xb) + dy - 1],
          [xb, baseY(xb) + dy + 3],
          [xa + 3, baseY(xa) + dy + (i ? 1 : 5)],
        ],
        i === 0 ? palette.ink : '#70604a'
      );
    }
    runner(rx, floor + 1, rad * 1.66, 3 + p * 100);
    ctx.save();
    ctx.translate(x + rad * 0.68 + p * rad, y - rad * 0.48 - Math.sin(p * 10) * rad * 0.16);
    ctx.rotate(0.19 - p * 0.8);
    graphic('note', -rad * 0.17, -rad * 0.26, rad * 0.34, rad * 0.51);
    ctx.restore();
    const bx = x + rad * 0.69,
      by = y + rad * 0.7;
    polygon(
      [
        [bx, by],
        [bx + rad * 0.24, by - rad * 0.09],
        [bx + rad * 0.31, by - rad * 0.026],
        [bx + rad * 0.1, by + rad * 0.025],
      ],
      palette.gold
    );
  }
  function street(w, h, p) {
    fill(w, h, palette.gold);
    const k = phase(p, 0.22, 0.49),
      slim = w < 760;
    const sw = Math.max(w * (1.12 + k * 0.68), h * (slim ? 1.5 : 1.72)),
      sh = (sw * 440) / 1600;
    const left = w * 0.48 - sw * (0.47 + k * 0.08),
      bottom = h * (slim ? 0.72 : 0.74),
      sy = bottom - sh * 0.947;
    for (let i = -1; i < 8; i++) {
      const xx = w * (i * 0.19 - 0.08) - k * w * 0.09;
      stroke(
        [
          [xx, 0],
          [xx - 2, bottom],
        ],
        1.4,
        palette.shadow
      );
    }
    graphic('street', left, sy, sw, sh);
    polygon(
      [
        [-3, bottom],
        [w + 3, bottom - 2],
        [w + 3, h],
        [-3, h],
      ],
      palette.ink
    );
    for (let i = -1; i < 13; i++) {
      const x = w * (i * 0.14 - k * 0.18);
      polygon(
        [
          [x, bottom + h * 0.065],
          [x + w * 0.078, bottom + h * 0.064],
          [x + w * 0.076, bottom + h * 0.07],
          [x + 1, bottom + h * 0.072],
        ],
        palette.paper
      );
    }
    const x = left + sw * (0.485 + k * 0.033),
      rh = Math.min(h * 0.36, sw * 0.135);
    runner(x, bottom, rh, 3 + p * 145);
    graphic(
      'note',
      x + rh * 0.21,
      bottom - rh * (0.39 + 0.16 * Math.sin(k * angle)),
      rh * 0.15,
      rh * 0.225
    );
  }
  function reveal(w, h, x, draw) {
    if (x <= 0) return;
    if (x >= 1) {
      draw();
      return;
    }
    const edge = (w + h * 0.37) * x;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(edge, 0);
    ctx.lineTo(edge - h * 0.37, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.clip();
    draw();
    ctx.restore();
  }
  function render() {
    frame = 0;
    const w = stage.clientWidth,
      h = stage.clientHeight,
      scale = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    const cw = Math.round(w * scale),
      ch = Math.round(h * scale);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    ctx.setTransform(cw / w, 0, 0, ch / h, 0, 0);
    const mast = document.querySelector('.mast').offsetHeight;

    const progress = reduced.matches
      ? manual
      : clamp((mast - roll.getBoundingClientRect().top) / Math.max(1, roll.offsetHeight - h));
    const p = progress * 0.49;
    const a = p < 0.215 ? 0 : 1;
    if (p < 0.263) {
      opening(w, h, p);
      reveal(w, h, phase(p, 0.145, 0.263), () => street(w, h, p));
    } else street(w, h, p);
    const v = 1 - phase(p, 0.085, 0.174);
    lead.style.opacity = v;
    lead.style.transform = 'translateX(' + -32 * (1 - v) + 'px)';
    lead.style.visibility = v === 0 ? 'hidden' : 'visible';
    stage.dataset.act = a;
    const l = getLanguage();

    cue.textContent = cutLabels[l];
    where.textContent = words[l][a];
    stage.dataset.position = progress.toFixed(4);
    stops.forEach((b, i) => b.setAttribute('aria-current', String(i === a)));
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function go(p) {
    manual = p;
    if (reduced.matches) {
      schedule();
      return;
    }
    const top =
      window.scrollY + roll.getBoundingClientRect().top - document.querySelector('.mast').offsetHeight;
    window.scrollTo({ top: top + p * (roll.offsetHeight - stage.offsetHeight), behavior: 'auto' });
    schedule();
  }
  stops.forEach((b, i) => (b.onclick = () => go(marks[i])));
  reduced.addEventListener('change', schedule);
  addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(schedule).observe(stage);
  schedule();
  return schedule;
}
