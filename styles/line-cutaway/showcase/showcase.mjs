import { turnPages } from '../../../catalog/strip.mjs';

const plate = document.querySelector('#plate');
const ctx = plate.getContext('2d');
const ink = '#242521',
  red = '#b53d20',
  paper = '#fffefa';
const clamp = (t) => Math.min(1, Math.max(0, t));
function smooth(a, b, t) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
function rule(x, y, X, Y, color = ink, thickness = 1.6) {
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(X, Y);
  ctx.stroke();
}
function arrow(x, y, X, Y, weight = 4) {
  const a = Math.atan2(Y - y, X - x);
  ctx.save();
  ctx.translate(X, Y);
  ctx.rotate(a);
  const d = Math.hypot(X - x, Y - y);
  rule(-d, 0, -14, 0, red, weight);
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-25, 11);
  ctx.lineTo(-19, 0);
  ctx.lineTo(-25, -11);
  ctx.fill();
  ctx.restore();
}
function dimension(x, X, y, label) {
  ctx.save();
  const width = X - x;
  rule(x, y, X, y);
  for (const [at, sign] of [
    [x, 1],
    [X, -1],
  ]) {
    rule(at, y - 20, at, y + 20);
    rule(at, y, at + 13 * sign, y - 6);
    rule(at, y, at + 13 * sign, y + 6);
  }
  ctx.fillStyle = ink;
  ctx.font = '32px PlateMono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + width / 2, y - 13);
  ctx.restore();
}
// The same machined profile appears above and below the centre line.
const body = new Path2D(
  'M60 400 L100 360 H140 L140 333 L210 359 L210 327 L270 349 L290 287 L310 261 H762 L789 289 V345 L845 326 V358 L909 334 V380 L950 407 V453 H736 V337 H338 V401 H60 Z'
);
function housing() {
  ctx.fillStyle = '#deddd6';
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  for (let x = -250; x < 995; x += 10) rule(x, 245, x + 282, 527, '#696a63', 0.88);
  for (const x of [286, 707, 768]) rule(x, 250, x, 451, '#6a695d', 1.8);
  ctx.fillStyle = '#cb522b';
  ctx.fillRect(315, 370, 24, 32);
  ctx.restore();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.stroke(body);
}
function coil(x) {
  const span = 736 - x;
  // The wire keeps its turns and the distance between turns changes.
  const wire = new Path2D();
  wire.moveTo(x, 500);
  for (let i = 0; i <= 480; i++) {
    const u = i / 480;
    wire.lineTo(x + span * u, 500 + Math.sin(10 * Math.PI * u) * 92);
  }
  ctx.lineCap = 'round';
  for (const [color, w] of [
    [ink, 14],
    ['#8b8b86', 10],
    ['#ededdf', 3],
  ]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke(wire);
  }
}
function paint(progress) {
  ctx.setTransform(1.44, 0, 0, 1.44, 0, 0);
  ctx.clearRect(0, 0, 1000, 1000);
  ctx.lineCap = 'butt';
  const back = smooth(0.66, 0.805, progress);
  const open = smooth(0.125, 0.32, progress) * (1 - back);
  const mm = 33,
    radius = 4 * mm;
  // The rim touches the sphere 3 mm either side of its axis.
  const seated = 338 + Math.sqrt(radius ** 2 - (3 * mm) ** 2);
  const x = seated + 2 * mm * open;
  ctx.save();
  ctx.setLineDash([46, 9, 5, 9]);
  rule(0, 500, 1000, 500, '#9b9281', 1.4);
  ctx.restore();
  ctx.fillStyle = paper;
  ctx.fillRect(338, 337, 398, 326);
  housing();
  ctx.save();
  ctx.translate(0, 1000);
  ctx.scale(1, -1);
  housing();
  ctx.restore();
  ctx.save();
  const steel = ctx.createRadialGradient(x - 54, 438, 5, x - 18, 490, 161);
  for (const [stop, tint] of [
    [0, '#fcfbf5'],
    [0.27, '#d9d8cc'],
    [0.7, '#81817a'],
    [0.88, '#53554f'],
    [1, '#abaea8'],
  ])
    steel.addColorStop(stop, tint);
  ctx.fillStyle = steel;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, 500, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.clip();
  for (let i = 0; i < 388; i += 6) rule(x + i - 151, 356, x + i - 268, 678, '#2a2a2220', 0.8);
  ctx.restore();
  coil(x + radius + 6);
  ctx.save();
  ctx.globalAlpha = 1 - back;
  arrow(81, 500, Math.min(298, x - radius - 14), 500, 6);
  if (open > 0.05) {
    ctx.globalAlpha = smooth(0.1, 0.87, open);
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.translate(0, 500);
      ctx.scale(1, sign);
      const stream = new Path2D('M81 52 H285 C351 52 348 148 493 148 Q622 147 672 89 Q708 24 767 24 H926');
      ctx.strokeStyle = red;
      ctx.lineWidth = 5;
      ctx.setLineDash([19, 12]);
      ctx.lineDashOffset = -progress * 375;
      ctx.stroke(stream);
      ctx.restore();
    }
    arrow(914, 500, 982, 500, 6);
  }
  ctx.globalAlpha = back;
  arrow(985, 500, 758, 500, 8);
  ctx.restore();
  dimension(x - radius, x + radius, 186, 'Ø 8 mm');
  ctx.save();
  ctx.translate(134, 500);
  ctx.rotate(-Math.PI / 2);
  dimension(-99, 99, -90, 'Ø 6 mm');
  ctx.restore();
  if (open > 0.9) {
    dimension(seated, x, 836, '2 mm');
    ctx.save();
    ctx.setLineDash([4, 6]);
    for (const at of [seated, x]) rule(at, 726, at, 815, '#5d5e58');
    ctx.restore();
  } else {
    for (const at of [401, 599]) {
      ctx.beginPath();
      ctx.arc(338, at, 11, 0, 2 * Math.PI);
      ctx.fillStyle = red;
      ctx.fill();
    }
  }
  document.querySelector('.dial').style.setProperty('--turn', progress * 178 + 'deg');
  return progress < 0.215 ? 0 : progress < 0.754 ? 1 : 2;
}
turnPages(document.querySelector('#opening'), document.querySelector('.folio'), [0, 0.53, 0.96], paint);
