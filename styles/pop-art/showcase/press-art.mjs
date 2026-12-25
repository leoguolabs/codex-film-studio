// All coordinates are in the poster's 810 × 610 print area.
const C = {
  paper: '#f7efda',
  ink: '#1c2026',
  blue: '#265cc3',
  red: '#ed4437',
  yellow: '#ffcd32',
  orange: '#ef842c',
};
const clamp = (x) => Math.min(1, Math.max(0, x));
function ease(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function shape(c, d, color, stroke = 0) {
  const path = new Path2D(d);
  if (color) {
    c.fillStyle = color;
    c.fill(path);
  }
  if (stroke) {
    c.strokeStyle = C.ink;
    c.lineWidth = stroke;
    c.stroke(path);
  }
}
function circle(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function place(c, x, y, angle, scale, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  draw();
  c.restore();
}
function dotPattern(c, color, spacing, radius) {
  const swatch = document.createElement('canvas');
  swatch.width = swatch.height = spacing * 2;
  const ink = swatch.getContext('2d');
  for (const [x, y] of [
    [spacing / 2, spacing / 2],
    [spacing * 1.5, spacing * 1.5],
  ])
    circle(ink, x, y, radius, color);
  return c.createPattern(swatch, 'repeat');
}
function domino(c, patterns, color) {
  const face =
    'M -30 -148 Q -33 -151 -33 -143 L -33 -5 Q -33 0 -27 0 L 31 0 Q 35 0 35 -5 L 35 -145 Q 35 -150 29 -150Z';
  shape(c, 'M -32 -146 L -21 -156 L 36 -156 L 46 -150 L 46 -7 L 34 1 L 28 -8Z', C.ink, 3);
  shape(c, 'M 34 -146 L 43 -151 L 43 -9 L 34 -3Z', patterns.light);
  shape(c, face, color, 3);
  shape(c, 'M -28 -75 L 30 -75', null, 2.4);
  for (const [x, y] of [
    [-14, -127],
    [14, -98],
    [-14, -55],
    [14, -55],
    [-14, -20],
    [14, -20],
  ]) {
    circle(c, x + 1.8, y + 1.2, 6.7, C.paper);
    circle(c, x, y, 6.3, C.ink);
  }
}
function printedWall() {
  const sheet = document.createElement('canvas');
  sheet.width = 960;
  sheet.height = 540;
  const c = sheet.getContext('2d'),
    pips = [
      [10, 6],
      [15, 10],
      [20, 6],
      [24, 6],
      [20, 10],
      [24, 10],
    ];
  for (let y = 0; y < 18; y++)
    for (let x = 0; x < 32; x++) {
      const body = x >= 7 && x <= 26 && y >= 3 && y <= 13;
      const edge = body && (x === 7 || x === 26 || y === 3 || y === 13 || x === 17);
      const pip = pips.some(([px, py]) => Math.hypot(x - px, y - py) < 1.38);
      const shade = body && (edge || pip);
      const fill = body ? (shade ? C.blue : C.yellow) : C.red;
      c.fillStyle = fill;
      c.fillRect(x * 30, y * 30, 30, 30);
      c.save();
      c.translate(x * 30 + 15, y * 30 + 15);
      c.rotate((((x + y) % 3) - 1) * 0.18 - 0.38);
      c.globalAlpha = 0.54;
      circle(c, 0, 0, 10.4, body ? (shade ? C.ink : C.paper) : '#ff9174');
      c.fillStyle = body ? (shade ? C.paper : C.orange) : '#8f282c';
      c.fillRect(-3.7, -7, 7.4, 14);
      c.fillStyle = body && !shade ? C.blue : C.paper;
      for (const q of [-4, 0, 4]) c.fillRect(-1, q - 1, 2, 2);
      c.restore();
    }
  return sheet;
}
function registration(c, x, y) {
  c.save();
  c.translate(x, y);
  c.lineWidth = 1.3;
  c.strokeStyle = C.ink;
  c.beginPath();
  c.arc(0, 0, 5.5, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(-11, 0);
  c.lineTo(11, 0);
  c.moveTo(0, -11);
  c.lineTo(0, 11);
  c.stroke();
  c.restore();
}
export function makePoster(canvas) {
  const c = canvas.getContext('2d');
  if (!c) return () => {};
  const patterns = {
    red: dotPattern(c, C.red, 7, 3.2),
    blue: dotPattern(c, C.blue, 6, 2.4),
    light: dotPattern(c, '#839fd0', 4, 1.2),
    ground: dotPattern(c, '#183e96', 8, 2.8),
  };
  const wall = printedWall();
  return function draw(t) {
    const box = canvas.getBoundingClientRect(),
      scale = (Math.min(2, window.devicePixelRatio || 1) * box.width) / 810;
    if (!scale) return;
    const w = Math.round(810 * scale),
      h = Math.round(610 * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    c.setTransform(w / 810, 0, 0, h / 610, 0, 0);
    c.clearRect(0, 0, 810, 610);
    c.lineJoin = 'round';
    c.lineCap = 'round';

    const reveal = ease(0.76, 0.98, t);
    c.save();
    // The three slightly misregistered paper edges are visible throughout the pull.
    c.translate(405, 310);
    c.rotate(-0.052 + 0.06 * reveal);
    c.translate(-405, -310);
    const rect = 'M 45 76 L 751 57 L 769 520 L 61 543 Z';
    place(c, 9, 12, 0, 1, () => shape(c, rect, C.ink));
    place(c, 5, 6, 0, 1, () => shape(c, rect, C.red, 2));
    shape(c, rect, C.blue, 3);
    shape(c, rect, patterns.ground);
    c.save();
    c.clip(new Path2D(rect));

    circle(c, 412, 294, 229, C.paper);
    const palette = [C.yellow, C.red, C.paper, C.yellow, C.red];
    const size = 1.24;
    const width = 68 * size;
    const height = 150 * size;
    const pitch = 108;
    const fall = 5 * ease(0.03, 0.76, t);
    const moving = Math.min(4, Math.floor(fall));
    const angles = Array(5).fill(0);
    // A face starts to turn only after the preceding corner reaches it.
    const firstContact = Math.asin((pitch - width) / height);
    const travel = fall - moving;
    angles[moving] = moving === 4 ? (travel * travel * Math.PI) / 2 : travel * firstContact;
    for (let i = moving - 1; i >= 0; i--) {
      const next = angles[i + 1];
      angles[i] = next + Math.asin((pitch * Math.cos(next) - width) / height);
    }
    place(c, 130, 163, 0.98, 0.97, () => {
      const x = -14 + 19 * Math.sin(Math.PI * ease(0, 0.14, t));
      c.translate(x, 0);
      shape(c, 'M -44 -9 L -15 -9 L -15 -25 L 14 0 L -15 25 L -15 9 L -44 9Z', C.yellow, 3);
    });
    for (let i = 4; i >= 0; i--) {
      place(c, 148 + i * pitch, 410, angles[i], size, () => {
        c.translate(-35, 0);
        domino(c, patterns, palette[i]);
      });
    }
    if (reveal > 0) {
      c.save();
      c.translate(405, 299);
      c.rotate(-0.1 * (1 - reveal));
      const zoom = 1 + 3.6 * (1 - reveal);
      c.scale(zoom, zoom);
      // Map the whole 32 × 18 sheet into the corners of the blue print.
      c.transform(704 / 960, -19 / 960, 16 / 540, 461 / 540, -359, -222);
      c.beginPath();
      c.rect(0, 0, 960, 540 * reveal);
      c.clip();
      c.drawImage(wall, 0, 0);
      c.restore();
    }
    c.restore();
    for (const [x, y] of [
      [39, 56],
      [754, 42],
      [55, 559],
      [776, 540],
    ])
      registration(c, x, y);
    c.restore();
  };
}
