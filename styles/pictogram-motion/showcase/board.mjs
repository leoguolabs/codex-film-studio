// The picture is drawn on demand. Native scrolling supplies the film clock.
const atlas = {
  box: [0, 0, 340, 560],
  letter: [350, 0, 388, 270],
  cake: [770, 0, 330, 312],
  fold: [1110, 0, 480, 196],
};
const palettes = [
  ['#107568', '#147d6f', '#198374', '#0c6d64', '#086257', '#39a38a', '#e1e9b4'],
  ['#e5a82d', '#eab135', '#edbb48', '#dc9d25', '#c98b20', '#f5ce5d', '#8f541f'],
];
const ink = '#14243d',
  cream = '#f8f1d9',
  brass = '#f4b832';
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};
const mix = (a, b, t) => a + (b - a) * t;
const beat = (a, b, t) => ease((t - a) / (b - a));
const circle = (c, x, y, r, color) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fill();
};
const rect = (c, x, y, w, h, col) => {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
};
function line(c, x1, y1, x2, y2, weight, color) {
  c.strokeStyle = color;
  c.lineWidth = weight;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}
function stamp(c, sheet, name, x, y, width, height) {
  const area = atlas[name];
  c.drawImage(sheet, ...area, x, y, width, height ?? (width * area[3]) / area[2]);
}
function tile(c, x, y, s, n, p) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.rect(0, 0, s + 0.45, s + 0.45);
  c.clip();
  rect(c, 0, 0, s + 1, s + 1, p[n % 4]);
  c.fillStyle = p[1 + ((n + 2) % 4)];
  switch (n % 9) {
    case 0:
      circle(c, 0, s, s, p[2]);
      break;
    case 1:
      circle(c, s, s / 2, s * 0.48, p[3]);
      break;
    case 2:
      for (let i = -2; i < 5; i++) line(c, (i * s) / 3, s, ((i + 3) * s) / 3, 0, s * 0.13, p[2]);
      break;
    case 3:
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) circle(c, ((i + 0.5) * s) / 3, ((j + 0.5) * s) / 3, s * 0.066, p[3]);
      break;
    case 4:
      rect(c, 0, 0, s / 2, s / 2, p[3]);
      rect(c, s / 2, s / 2, s / 2, s / 2, p[3]);
      break;
    case 5:
      circle(c, s / 2, s / 2, s * 0.43, p[1]);
      circle(c, s / 2, s / 2, s * 0.25, p[3]);
      break;
    case 6:
      circle(c, 0, 0, s * 0.85, p[2]);
      break;
  }
  c.restore();
}
function field(c, w, h, pos, scene) {
  const p = palettes[scene],
    size = Math.max(70, Math.min(w / 9, h / 5.5));
  rect(c, 0, 0, w, h, p[0]);
  for (let row = 0; row < Math.ceil(h / size); row++) {
    const shift = (row % 2 ? 1 : -1) * (pos * 0.85 + 0.24 * scene) * size;
    for (let col = -4; col <= Math.ceil(w / size) + 3; col++) {
      const x = col * size + shift;
      if (x >= w || x + size < 0) continue;
      const n = Math.abs((row * 37 + col * 13 + scene * 53) * 17) % 71;
      tile(c, x, row * size, size, n, p);
    }
  }
}
function aperture(c, p, phase) {
  circle(c, 0, 0, 272, p[4]);
  circle(c, 0, 0, 256, p[5]);
  c.strokeStyle = p[6];
  c.lineWidth = 1.15;
  c.beginPath();
  c.arc(0, 0, 264, -1.68 + phase * 0.04, 0.25 + phase * 0.32);
  c.stroke();
  for (let i = 0; i < 5; i++) {
    const a = 2.03 + i * 0.064;
    circle(c, 263 * Math.cos(a), 263 * Math.sin(a), i === 0 ? 3.5 : 1.8, p[6]);
  }
}
function collection(c, sheet, t) {
  const slip = beat(0.1, 0.86, t);
  c.save();
  c.rotate(-0.078 + 0.078 * slip);
  c.translate(12, 4);
  stamp(c, sheet, 'box', -120, -124, 240);
  const slot = -124 + (240 * 95) / 340;
  c.save();
  c.beginPath();
  c.rect(-320, -360, 640, 360 + slot);
  c.clip();
  c.translate(mix(-56, 0, slip), mix(-217, slot + 77, slip));
  c.rotate(mix(-0.28, 0, slip));
  const width = mix(176, 146, slip);
  stamp(c, sheet, 'letter', -width / 2, -width * 0.34, width);
  c.restore();
  if (slip < 0.76) {
    const tail = 1 - slip;
    line(c, -155, -218, -135 - 5 * tail, -211, 5, cream);
    line(c, -158, -192, -139, -190, 3, cream);
  }
  c.restore();
}
function birthday(c, sheet, t) {
  const opened = beat(0.03, 0.61, t),
    pull = beat(0.7, 0.99, t);
  c.save();
  c.scale(1 - 0.18 * pull, 1 - 0.18 * pull);
  stamp(c, sheet, 'fold', -235, 44, 470);
  const rise = mix(36, 244, opened);
  stamp(c, sheet, 'cake', -133, 116 - rise, 266, rise);
  c.restore();
  const expansion = beat(0.7, 0.98, t);
  if (expansion > 0) {
    for (const [side, y] of [
      [-1, -117],
      [1, 127],
    ]) {
      c.save();
      c.translate(side * mix(350, 216, expansion), y);
      c.rotate(side * 0.19);
      stamp(c, sheet, 'letter', -48, -33, 96);
      c.restore();
    }
  }
}

const actions = [collection, birthday];
export const starts = [0, 0.5];
export function phaseAt(p) {
  return p < starts[1] ? 0 : 1;
}

export async function makeBoard(canvas) {
  const sheet = new Image();
  sheet.src = new URL('objects.webp', import.meta.url).href;
  await sheet.decode();
  const ctx = canvas.getContext('2d', { alpha: false });
  const next = document.createElement('canvas'),
    other = next.getContext('2d', { alpha: false });
  let dimensions = '';
  function scene(c, w, h, dpr, index, t) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    field(c, w, h, t, index);
    const mobile = w < 720;
    const radius = mobile ? Math.min(w * 0.415, h * 0.228) : Math.min(w * 0.218, h * 0.351);
    const x = mobile ? w * 0.54 : w * 0.735,
      y = mobile ? h * 0.56 : h * 0.48;
    c.save();
    c.translate(x, y);
    c.scale(radius / 272, radius / 272);
    aperture(c, palettes[index], t);
    c.save();
    c.beginPath();
    c.arc(0, 0, 256, 0, Math.PI * 2);
    c.clip();
    if (index === 0) {
      // The two narrow legs and the flying envelope break the printed circle.
      c.restore();
      actions[index](c, sheet, t);
    } else {
      actions[index](c, sheet, t);
      c.restore();
    }
    c.restore();
  }
  return function draw(progress, discrete = false) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.7, 2500 / w),
      key = [w, h, dpr].join(',');
    if (key !== dimensions) {
      for (const target of [canvas, next]) {
        target.width = Math.round(w * dpr);
        target.height = Math.round(h * dpr);
      }
      dimensions = key;
    }
    const index = phaseAt(progress),
      end = starts[index + 1] ?? 1;
    const t = clamp((progress - starts[index]) / (end - starts[index]));
    scene(ctx, w, h, dpr, index, t);
    if (!discrete && index < actions.length - 1 && t > 0.85) {
      const u = (t - 0.85) / 0.15;
      scene(other, w, h, dpr, index + 1, 0);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.beginPath();
      for (let row = 0; row < 6; row++) {
        const amount = ease((u - (row % 3) * 0.055) / 0.89) * canvas.width,
          top = (row * canvas.height) / 6;
        ctx.rect(row % 2 ? canvas.width - amount : 0, top, amount, canvas.height / 6 + 1);
      }
      ctx.clip();
      ctx.drawImage(next, 0, 0);
      ctx.restore();
    }
  };
}
