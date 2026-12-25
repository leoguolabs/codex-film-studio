import { turnPages } from '../../../catalog/strip.mjs';
const canvas = document.querySelector('#paper');
const ctx = canvas.getContext('2d');
const ink = '#271f1b',
  chalk = '#fffdf2',
  amber = '#ffb422';
const clamp = (n) => Math.min(1, Math.max(0, n));
function ease(x) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}
const interval = (p, a, b) => ease((p - a) / (b - a));

function pen(path, width = 4, color = ink) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke(typeof path === 'string' ? new Path2D(path) : path);
}
// Slanted strokes are clipped to each drawing. Use a small deterministic
// variation to give the marker its second, slightly offset edge.
function hatch(path, fill, shade, weight = 6, spacing = 15) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.clip(path);
  for (let i = -500; i < 511; i += spacing) {
    const dy = Math.sin(i * 0.7) * 4;
    pen(new Path2D('M-350 ' + (i + 225) + ' Q 50 ' + (i + dy) + ' 350 ' + (i - 225)), weight, shade);
  }
  ctx.restore();
  pen(path, 5);
  ctx.save();
  ctx.translate(-2.5, 2.8);
  pen(path, 1.5, '#473327a0');
  ctx.restore();
}
function oval(x, y, w, h, a = 0) {
  const circle = new Path2D();
  circle.ellipse(x, y, w, h, a, 0, Math.PI * 2);
  return circle;
}
const hull = new Path2D(
  'M-174 -123 C-132 -213 111 -231 181 -115 C231 -31 131 79 57 145 Q-9 210 -64 179 C-131 136 -221 -29 -174 -123Z'
);
const cloud = new Path2D(
  'M-209 25 C-272 -11 -247 -111 -175 -112 C-168 -161 -122 -180 -82 -161 C-18 -238 92 -210 112 -137 C180 -148 219 -108 207 -48 C293 2 237 97 179 103 C174 183 86 198 44 169 C-4 244 -116 193 -121 136 C-203 166 -252 96 -209 25 Z'
);
function kernel(p, cut) {
  ctx.save();
  ctx.rotate(-0.23 + p * 0.26);
  hatch(hull, amber, '#ffdf69', 10, 17);
  pen('M-142 -115 Q-49 -190 64 -155 M95 -147 L119 -132', 13, chalk);
  pen('M-96 130 Q-95 92 -50 75 Q-45 116 -52 168', 12, '#a65c1d');
  pen('M177 -54 Q144 31 101 61 M97 71 L89 80', 12, '#e6741b');
  pen('M-78 166 Q-116 127 -87 89 Q-53 48 -47 99 L-60 183', 4);
  if (cut > 0) {
    ctx.save();
    ctx.scale(0.83 * cut, 0.83 * cut);
    hatch(hull, chalk, '#eae2ce', 2, 19);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const y = Math.sin(a) * 136 - 22;
      const x = Math.cos(a) * (129 - y * 0.2);
      const grain = oval(x, y, 16 + (i % 4), 24, 0.8 * i);
      ctx.fillStyle = '#eadfca';
      ctx.fill(grain);
      pen(grain, 2.4);
      pen(oval(x - 4, y - 7, 5, 3), 3, '#fff');
    }
    const pressure = interval(p, 0.34, 0.66);
    ctx.scale(0.52 + 0.48 * pressure, 0.52 + 0.48 * pressure);
    ctx.translate(0, -23);
    hatch(oval(0, 0, 83, 76, -0.22), '#ffe598', '#ffca39', 9);
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.translate(28 * i, 0);
      pen('M-1 31 C-24 2 24 0 2 -34', 5);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}
function pop(t) {
  ctx.save();
  const size = 0.07 + 0.93 * interval(t, 0, 0.6) + 0.08 * Math.sin(Math.PI * t);
  ctx.scale(size, size);
  ctx.rotate((1 - t) * -0.48);
  hatch(cloud, chalk, '#f2efdf', 9);
  pen(
    'M-220 11 Q-241 -63 -179 -89 M-182 112 Q-164 129 -108 115 Q-54 210 26 160 M78 158 Q149 167 155 90 Q208 74 213 48',
    17,
    '#d8d1be'
  );
  pen(
    'M-194 9 Q-157 30 -156 67 M59 129 Q81 72 125 80 M-94 -131 Q-55 -146 -36 -99 M84 -97 Q49 -58 106 -22 M-97 48 C-65 55 -39 78 -45 110',
    4
  );
  pen('M-61 23 Q16 41 59 -60 M-75 37 Q-47 39 -33 54 M46 -71 L57 -86', 4);
  hatch(new Path2D('M-56 25 Q-6 4 30 -43 L43 -39 L42 -54 L61 -57 C49 7 12 49 -56 25 Z'), amber, '#ef882a');
  ctx.restore();
}
function draw(p) {
  ctx.setTransform(1.6, 0, 0, 1.6, 0, 0);
  ctx.clearRect(0, 0, 900, 600);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const cut = interval(p, 0.185, 0.325),
    heat = interval(p, 0.32, 0.66),
    burst = interval(p, 0.66, 0.775);
  ctx.save();
  ctx.translate(452, 299);
  ctx.rotate(-0.035);
  for (let i = 0; i < 9; i++) {
    const w = 198 - Math.abs(i - 4) * 16;
    pen('M' + -w + ' ' + (215 + i * 3) + 'L' + w + ' ' + (211 + i * 3), 3, '#7c6d5558');
  }
  const rise = 46 * Math.sin(Math.PI * burst);
  ctx.translate(0, -rise);
  if (burst < 1) {
    ctx.save();
    ctx.scale(1 + 0.08 * heat, 1 + 0.045 * heat);
    ctx.rotate(0.024 * heat * Math.sin(p * 169));
    ctx.globalAlpha = 1 - interval(burst, 0.06, 0.42);
    kernel(p, cut);
    ctx.restore();
  }
  if (burst > 0) pop(burst);
  for (let i = 0; i < 8; i++) {
    if (i === 1 || i === 2 || i === 6) continue;
    ctx.save();
    ctx.rotate((i * Math.PI) / 4 - 0.25);
    ctx.translate(238 + heat * 32 + burst * 20, 0);
    pen('M0 0 L60 -4 M2 12 L34 15', 4.8);
    pen('M4 -19 L35 -25', 8, amber);
    ctx.restore();
  }
  ctx.restore();
  ctx.save();
  ctx.setLineDash([5, 9]);
  const tip =
    burst > 0.3
      ? 'M744 525 Q687 363 534 312'
      : cut > 0.5
        ? 'M744 525 Q660 371 511 330'
        : 'M744 525 Q722 409 612 363';
  pen(tip, 3.4);
  ctx.restore();
  pen(
    burst > 0.3
      ? 'M560 306 L532 312 L550 333'
      : cut > 0.5
        ? 'M538 325 L509 329 L525 353'
        : 'M630 350 L610 363 L622 382',
    4
  );
  return burst > 0.25 ? 2 : cut > 0.59 ? 1 : 0;
}
turnPages(document.querySelector('#notebook'), document.querySelector('.sticky'), [0, 0.52, 0.89], draw);
