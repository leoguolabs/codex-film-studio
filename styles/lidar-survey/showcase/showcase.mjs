import { poses } from '../../../catalog/exhibit.mjs';
const controls = document.querySelectorAll('[data-pose]');
const $ = (selector) => document.querySelector(selector);
const phaseNames = {
  en: ['RETURNS', 'CANOPY PEEL', 'SURFACE', 'SECTION', 'CONTEXT'],
  zh: ['点云回波', '树冠剥离', '地表显现', '剖面', '环境回归'],
  ja: ['点群反射', '樹冠除去', '地表出現', '断面', '文脈復帰'],
  hi: ['रिटर्न', 'छतरी हटाना', 'सतह', 'सेक्शन', 'संदर्भ'],
};

let time = 3.5;
let language = 'en';
// Entirely synthetic, deterministic geometry. No geographic coordinates or
// empirical measurements: the study demonstrates visual grammar only.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
let seed = 5711;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function terrain(x, z) {
  return (
    3 +
    18 * Math.exp(-((x + 30) ** 2 / 2500 + (z - 15) ** 2 / 4000)) +
    10 * Math.exp(-((x - 65) ** 2 / 1900 + (z + 45) ** 2 / 1300)) +
    4 * Math.sin(x * 0.035 + z * 0.025) +
    2.2 * Math.sin(z * 0.085) * Math.cos(x * 0.026)
  );
}
const points = [];
for (let z = -105; z <= 105; z += 2.4)
  for (let x = -110; x <= 110; x += 2.4) {
    const px = x + (random() - 0.5) * 1.5,
      pz = z + (random() - 0.5) * 1.5;
    points.push({ x: px, z: pz, y: terrain(px, pz), canopy: false, tone: random() });
  }
for (let n = 0; n < 65; n++) {
  const x = (random() - 0.5) * 205,
    z = (random() - 0.5) * 195,
    base = terrain(x, z),
    radius = 7 + random() * 6,
    height = 16 + random() * 19;
  for (let k = 0; k < 145; k++) {
    const a = random() * Math.PI * 2,
      r = Math.sqrt(random()) * radius;
    const px = x + Math.cos(a) * r,
      pz = z + Math.sin(a) * r;
    const y = base + height + Math.sqrt(1 - (r / radius) ** 2) * radius * 0.7 + (random() - 0.5) * 2;
    points.push({ x: px, z: pz, y, canopy: true, tone: random() });
  }
}
const cells = [];
for (let z = -105; z < 105; z += 5)
  for (let x = -110; x < 110; x += 5) {
    const dx = (terrain(x + 1, z) - terrain(x - 1, z)) / 2,
      dz = (terrain(x, z + 1) - terrain(x, z - 1)) / 2;
    const shade = clamp((0.38 - dx * 0.42 - dz * 0.32) / Math.sqrt(1 + dx * dx + dz * dz), 0.15, 0.87);
    const c = [x, z, x + 5, z, x + 5, z + 5, x, z + 5];
    cells.push({ x: x + 2.5, z: z + 2.5, c, shade });
  }
const canvas = $('#cloud'),
  ctx = canvas.getContext('2d');
let width = 0,
  height = 0;
function line(vertices, color, lineWidth = 1) {
  ctx.beginPath();
  vertices.forEach((v, i) => (i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1])));
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}
function draw() {
  if (!ctx || !width || !height) return;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#080f12';
  ctx.fillRect(0, 0, width, height);
  const yaw = -0.52 + time * 0.018,
    pitch = 0.52 + Math.sin(time * 0.13) * 0.07,
    cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const scale = Math.min(width / 340, height / 182),
    centerX = width * 0.49,
    centerY = height * 0.61;
  const depth = (x, z) => -x * sy + z * cy;
  const project = (x, y, z) => {
    const d = depth(x, z),
      q = 1 / (1 + d * 0.0015);
    return [centerX + (x * cy + z * sy) * scale * q, centerY + (d * sp - y * cp) * scale * q];
  };
  // Ground instruments are quiet spatial guides, not an invented HUD.
  for (let v = -130; v <= 130; v += 26) {
    line([project(v, -5, -126), project(v, -5, 126)], '#142528', 0.7);
    line([project(-130, -5, v), project(130, -5, v)], '#142528', 0.7);
  }
  const front = -115 + 230 * smooth((time - 8) / 3.8);
  if (time >= 8) {
    const sorted = [...cells].sort((a, b) => depth(b.x, b.z) - depth(a.x, a.z));
    for (const cell of sorted) {
      const alpha = smooth((front - cell.x) / 9);
      if (!alpha) continue;
      const color = cell.shade;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = `rgb(${Math.round(95 + 114 * color)},${Math.round(93 + 109 * color)},${Math.round(85 + 97 * color)})`;
      ctx.beginPath();
      for (let j = 0; j < 8; j += 2) {
        const x = cell.c[j],
          z = cell.c[j + 1],
          p = project(x, terrain(x, z), z);
        j ? ctx.lineTo(...p) : ctx.moveTo(...p);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
  }
  const cut = 60 * (1 - smooth((time - 4) / 3.6)) - 3;
  const ghost = 0.22 * smooth((time - 16) / 3.3);
  const reveal = -120 + 240 * smooth(time / 3.2);
  const sortedPoints = points.map((p) => [p, depth(p.x, p.z)]).sort((a, b) => b[1] - a[1]);
  for (const [p] of sortedPoints) {
    let alpha = time < 4 ? smooth((reveal - p.x) / 10) : 1;
    if (p.canopy) alpha *= Math.max(1 - smooth((p.y - cut) / 5), ghost);
    else if (time >= 8) alpha *= 1 - smooth((front - p.x) / 9);
    if (alpha < 0.015) continue;
    const s = project(p.x, p.y, p.z);
    ctx.globalAlpha = alpha * (p.canopy ? 0.55 + p.tone * 0.4 : 0.55 + p.tone * 0.35);
    const lum = p.tone * 0.6 + clamp(p.y / 65) * 0.4;
    ctx.fillStyle = p.canopy
      ? `rgb(${Math.round(43 + 126 * lum)},${Math.round(88 + 132 * lum)},${Math.round(73 + 111 * lum)})`
      : `rgb(${Math.round(142 + 53 * lum)},${Math.round(130 + 52 * lum)},${Math.round(106 + 50 * lum)})`;
    const size = Math.max(0.65, scale * 0.35);
    ctx.fillRect(s[0], s[1], size, size);
  }
  ctx.globalAlpha = 1;
  if (time > 4 && time < 7.6 && cut > 0) {
    const corners = [
      [-110, -105],
      [110, -105],
      [110, 105],
      [-110, 105],
      [-110, -105],
    ].map(([x, z]) => project(x, cut, z));
    ctx.fillStyle = '#b5ffe30b';
    ctx.beginPath();
    corners.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    ctx.closePath();
    ctx.fill();
    line(corners, '#b3d9c36b', 0.8);
  }
  if (time > 8 && time < 11.8) {
    const seam = [];
    for (let z = -105; z <= 105; z += 2) seam.push(project(front, terrain(front, z) + 0.4, z));
    line(seam, '#d4fff0', 1.5);
  }
  if (time >= 12) {
    const section = [];
    const end = -92 + 184 * smooth((time - 12) / 1.4);
    for (let x = -92; x <= end; x += 2) section.push(project(x, terrain(x, 8) + 0.65, 8));
    line(section, '#ffb347', 1.6);
    const a = project(-92, terrain(-92, 8), 8),
      b = project(92, terrain(92, 8), 8);
    ctx.fillStyle = '#ffb347';
    for (const p of [a, b]) {
      ctx.beginPath();
      ctx.arc(...p, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    const boxW = Math.min(width * 0.29, 260),
      boxH = height * 0.2,
      bx = width - boxW - 24,
      by = height * 0.19;
    ctx.globalAlpha = smooth((time - 12.3) / 0.8);
    ctx.fillStyle = '#080f12e8';
    ctx.fillRect(bx - 10, by - 15, boxW + 18, boxH + 38);
    ctx.font = `${Math.max(7, Math.min(10, width / 120))}px Plex, monospace`;
    ctx.fillStyle = '#c3d4c9';
    const sectionLabel = {
      en: 'SYNTHETIC SECTION / UNITLESS',
      zh: '合成剖面 / 无量纲',
      ja: '合成断面 / 単位なし',
      hi: 'सिंथेटिक सेक्शन / इकाई-रहित',
    };
    ctx.fillText(sectionLabel[language] || sectionLabel.en, bx, by);
    const profile = [];
    for (let x = -92; x <= 92; x += 2)
      profile.push([bx + ((x + 92) / 184) * boxW, by + boxH - (terrain(x, 8) / 32) * (boxH - 12)]);
    line(
      [
        [bx, by + boxH],
        [bx + boxW, by + boxH],
      ],
      '#52605b',
      0.7
    );
    line(profile, '#ffb347', 1.3);
    ctx.globalAlpha = 1;
  }
  // Small registration marks frame the study without adding data-like claims.
  for (const [x, y, dx, dy] of [
    [12, 12, 1, 1],
    [width - 12, 12, -1, 1],
    [12, height - 12, 1, -1],
    [width - 12, height - 12, -1, -1],
  ])
    line(
      [
        [x + 8 * dx, y],
        [x, y],
        [x, y + 8 * dy],
      ],
      '#50625d',
      1
    );
  canvas.dataset.time = time.toFixed(2);
  document.querySelector('.viewport').classList.add('canvas-ready');
}
function resize() {
  const bounds = canvas.getBoundingClientRect();
  width = bounds.width;
  height = bounds.height;
  if (!ctx) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw();
}

new ResizeObserver(resize).observe(canvas);
poses(controls, [3.5, 6.3, 10.7, 14.3, 18.5], (at, index, lang) => {
  time = at;
  language = lang;
  $('#phase-label').textContent = phaseNames[lang][index];
  draw();
});
