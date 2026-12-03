// The print layers share the film's registration coordinates. Camera travel follows the page.
const clamp = (n) => Math.max(0, Math.min(1, n));
const mix = (a, b, t) => a + (b - a) * t;
function ease(t, a, b) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
const plates =
  'https://raw.githubusercontent.com/leoguolabs/codex-film-studio/420e03198c2ebfb1c867cca18ad540431cc0fd32/styles/vintage-collage/showcase/art/folio/';
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

function paper(color, seed) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 160;
  const pen = tile.getContext('2d');
  pen.fillStyle = color;
  pen.fillRect(0, 0, 160, 160);
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 6800; i++) {
    pen.fillStyle = random() > 0.45 ? 'rgba(250,230,185,.12)' : 'rgba(31,22,14,.10)';
    pen.fillRect(random() * 160, random() * 160, 0.45 + random() * 2, 0.5 + random() * 1.15);
  }
  return tile;
}
function torn(points, seed) {
  const path = new Path2D();
  path.moveTo(...points[0]);
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i],
      [u, v] = points[(i + 1) % points.length];
    const length = Math.hypot(u - x, v - y),
      steps = Math.max(2, Math.ceil(length / 6));
    for (let j = 1; j <= steps; j++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const d = j === steps ? 0 : (seed / 4294967296 - 0.5) * 4.1;
      path.lineTo(
        mix(x, u, j / steps) - ((v - y) * d) / length,
        mix(y, v, j / steps) + ((u - x) * d) / length,
      );
    }
  }
  path.closePath();
  return path;
}
export function bindPlate(onFrame) {
  const journey = document.querySelector('#press'),
    sticky = journey.querySelector('.worktable');
  const canvas = document.querySelector('#table'),
    ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const assets = new Map();
  const copper = ctx.createPattern(paper('#a94f32', 77), 'repeat');
  const teal = ctx.createPattern(paper('#3c6b61', 335), 'repeat');
  const mustard = ctx.createPattern(paper('#c99d50', 48), 'repeat');
  const ivory = ctx.createPattern(paper('#f0e4c5', 17), 'repeat');
  const ticket = torn(
    [
      [93, 238],
      [558, 187],
      [641, 402],
      [172, 505],
    ],
    781,
  );
  const tornBlue = torn(
    [
      [199, 117],
      [658, 96],
      [749, 421],
      [283, 502],
      [176, 382],
    ],
    77,
  );
  const rustStrip = torn(
    [
      [28, 432],
      [342, 369],
      [384, 421],
      [56, 477],
    ],
    541,
  );
  const bill = torn(
    [
      [165, 100],
      [705, 124],
      [688, 488],
      [146, 460],
    ],
    79,
  );
  const chips = [
    [349.776, 74.206, 105.171],
    [369.198, 98.208, 108.103],
    [379.092, 129.723, 108.103],
  ];
  const parts = {
    bar_trim: [497.576, 246.061, 812.121],
    arm_trim: [473.636, 281.818, 667.273],
    lip_trim: [159.697, 275.455, 91.515],
  };
  const tickMarks = new Path2D();
  for (let i = 0; i <= 56; i++) {
    const x = 90 + i * 10;
    tickMarks.moveTo(x, 529);
    tickMarks.lineTo(x, 529 + (i % 5 === 0 ? 11 : 4));
  }
  let manual = 0,
    pending = false,
    lastPhase = -1;
  function drawImage(name, x, y, w, angle = 0, shadow = 0, flip = 1) {
    const img = assets.get(name);
    if (!img || Math.abs(flip) < 0.002) return;
    const h = (w * img.naturalHeight) / img.naturalWidth;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.scale(flip, 1);
    if (shadow) {
      ctx.shadowColor = '#25190764';
      ctx.shadowBlur = shadow * 1.5;
      ctx.shadowOffsetX = shadow * 0.55;
      ctx.shadowOffsetY = shadow;
    }
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function stamp(text, x, y, size, angle = 0, color = '#443a2f', font = 'CourierPrint, monospace') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.fillStyle = color;
    ctx.font = size + 'px ' + font;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  function guides() {
    ctx.save();
    ctx.strokeStyle = '#4d5142a5';
    ctx.lineWidth = 0.9;
    ctx.stroke(tickMarks);
    ctx.beginPath();
    ctx.moveTo(90, 529);
    ctx.lineTo(650, 529);
    ctx.stroke();
    for (const [x, y] of [
      [90, 109],
      [689, 110],
      [696, 496],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x, y + 7);
      ctx.stroke();
    }
    ctx.restore();
  }
  function shell(p) {
    const lift = ease(p, 0.015, 0.21),
      hinge = ease(p, 0.22, 0.43),
      expose = ease(p, 0.4, 0.57);
    const x = mix(421, 484, lift) - 39 * expose,
      y = 295 - 40 * Math.sin(lift * Math.PI) - 10 * expose;
    const width = mix(371, 455, lift) - 40 * expose;
    ctx.save();
    ctx.translate(-128 * lift, 40 * lift);
    ctx.rotate(-0.035 * lift);
    ctx.fillStyle = mustard;
    ctx.fill(ticket);
    ctx.fillStyle = teal;
    ctx.fill(tornBlue);
    ctx.fillStyle = copper;
    ctx.fill(rustStrip);
    ctx.save();
    const pull = ease(p, 0.3, 0.47);
    ctx.translate(-440 * pull, 64 * pull);
    ctx.globalAlpha = 1 - pull;
    drawImage('mount', 400, 290, 540, -8, 7);
    drawImage('impression', 421, 295, 371, -8);
    ctx.restore();
    ctx.restore();
    // A ruled brass-coloured disc sits behind the raised shell, as it does on the film's paper table.
    ctx.save();
    ctx.translate(581 + 40 * expose, 191 - 25 * lift);
    ctx.rotate(0.14);
    ctx.fillStyle = mustard;
    ctx.beginPath();
    ctx.arc(0, 0, 99, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7b5c3077';
    ctx.lineWidth = 1;
    for (const r of [87, 92]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 64; i++) {
      ctx.rotate(Math.PI / 32);
      ctx.beginPath();
      ctx.moveTo(0, -91);
      ctx.lineTo(0, i % 4 ? -86 : -80);
      ctx.stroke();
    }
    ctx.restore();
    const folded = Math.cos(Math.PI * hinge);
    const starts = [0.415, 0.462, 0.51];
    const n = starts.filter((v) => p > v).length;
    const reverse = n ? 'section-cut-' + n : 'section';
    drawImage(
      folded >= 0 ? 'outside' : reverse,
      x,
      y,
      width,
      mix(-8, 4, lift) - 4 * expose,
      5 + 13 * Math.sin(lift * Math.PI) + 5 * (1 - Math.abs(folded)),
      Math.abs(folded),
    );
    chips.forEach(([cx, cy, cw], i) => {
      if (p <= starts[i]) return;
      const u = ease(p, starts[i], starts[i] + 0.088);
      const startX = x + ((cx - 225) * width) / 450,
        startY = y + ((cy - 185.5) * width) / 450;
      const finalX = 166 + i * 30,
        finalY = 200 + i * 96;
      const qx = mix(startX, finalX, u),
        qy = mix(startY, finalY, u) - 48 * Math.sin(Math.PI * u);
      drawImage(
        'chip-' + i,
        qx,
        qy,
        mix((cw * width) / 450, 129, u),
        [-18, 4, 22][i] * u,
        2 + 6 * Math.sin(Math.PI * u),
      );
      if (u > 0.88) stamp(['I', 'II', 'III'][i], qx - 75, qy + 8, 13, 0, '#393323');
    });
    if (p < 0.24) {
      ctx.save();
      ctx.globalAlpha = 1 - ease(p, 0.1, 0.24);
      stamp('Fig. 331.', 600, 425, 23, -8, '#4c4537', 'Fell, Georgia');
      ctx.restore();
    }
  }
  function pin(p) {
    ctx.fillStyle = teal;
    ctx.fill(tornBlue);
    ctx.fillStyle = copper;
    ctx.fill(ticket);
    ctx.fillStyle = ivory;
    ctx.fill(bill);
    const released = ease(p, 0.7, 0.83);
    ctx.save();
    ctx.globalAlpha = 1 - 0.79 * released;
    drawImage('plate', 425 - released * 95, 294, 431, -5, 3);
    ctx.restore();
    ctx.save();
    ctx.translate(55, 92);
    ctx.scale(0.78, 0.78);
    const drawPart = (name) => {
      const [x, y, w] = parts[name];
      drawImage(name, x, y, w);
    };
    const fabric = ease(p, 0.815, 0.89),
      thread = ease(p, 0.875, 0.935);
    const clothX = mix(-260, 350, fabric),
      clothY = mix(396, 306, thread),
      clothR = mix(-4, 4, thread);
    ctx.save();
    ctx.globalAlpha = released;
    drawImage('cloth', clothX, clothY, 342, clothR, 1);
    const armAngle = -12 * ease(p, 0.775, 0.85) + 14.2 * thread - 2.4 * ease(p, 0.936, 0.969);
    ctx.save();
    ctx.translate(807, 285.6);
    ctx.rotate((armAngle * Math.PI) / 180);
    ctx.translate(-807, -285.6);
    drawPart('arm_trim');
    ctx.restore();
    drawImage('cloth_front', clothX, clothY, 342, clothR);
    drawPart('bar_trim');
    drawPart('lip_trim');
    ctx.restore();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = released;
    ctx.strokeStyle = '#675943';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(675, 308);
    ctx.lineTo(707, 262);
    ctx.lineTo(740, 262);
    ctx.stroke();
    stamp('B', 714, 251, 19, 0, '#655230', 'Fell, Georgia');
    ctx.restore();
  }
  // Read the actual layered compositing surface: the loupe shows the wire in front
  // of the cloth at the entry and behind the fold where it returns to the hook.
  const lens = document.createElement('canvas');
  lens.width = lens.height = 260;
  const lensInk = lens.getContext('2d');
  function magnify(p, scale, ox, oy) {
    const amount = ease(p, 0.882, 0.957);
    if (!amount) return;
    const focusX = 185,
      focusY = 305,
      targetX = mix(360, 306, amount),
      targetY = 167;
    const radius = 69,
      aperture = 42;
    lensInk.clearRect(0, 0, 260, 260);
    lensInk.drawImage(
      canvas,
      ox + (focusX - aperture) * scale,
      oy + (focusY - aperture) * scale,
      2 * aperture * scale,
      2 * aperture * scale,
      0,
      0,
      260,
      260,
    );
    ctx.save();
    ctx.globalAlpha = amount;
    ctx.strokeStyle = '#665741';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(focusX, focusY);
    ctx.lineTo(targetX, targetY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#a3472b';
    ctx.beginPath();
    ctx.arc(focusX, focusY, 9, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.translate(targetX, targetY);
    ctx.scale(0.68 + 0.32 * amount, 0.68 + 0.32 * amount);
    ctx.shadowColor = '#2b1c1159';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = mustard;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#4d4432';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 1, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#eee1c3';
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    ctx.drawImage(lens, -radius, -radius, 2 * radius, 2 * radius);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  function progress() {
    if (reduce.matches) return manual;
    const start = parseFloat(getComputedStyle(sticky).top) || 0;
    return clamp(
      (-journey.getBoundingClientRect().top + start) /
        Math.max(1, journey.offsetHeight - sticky.offsetHeight),
    );
  }
  function paint() {
    pending = false;
    const p = progress(),
      box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(box.width * dpr),
      h = Math.round(box.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const scale = Math.min(w / 800, h / 600);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(scale, 0, 0, scale, (w - 800 * scale) / 2, (h - 600 * scale) / 2);
    const turn = ease(p, 0.61, 0.755);
    if (turn < 1) {
      ctx.save();
      ctx.translate(-865 * turn, 88 * turn);
      ctx.rotate(-0.06 * turn);
      shell(p);
      ctx.restore();
    }
    if (turn > 0) {
      ctx.save();
      ctx.translate(820 * (1 - turn), -54 * (1 - turn));
      ctx.rotate(0.06 * (1 - turn));
      pin(p);
      ctx.restore();
    }
    if (turn === 1) magnify(p, scale, (w - 800 * scale) / 2, (h - 600 * scale) / 2);
    guides();
    if (assets.has('outside') && assets.has('mount')) canvas.parentElement.classList.add('ready');
    sticky.style.setProperty('--travel', p.toFixed(4));
    const phase = p < 0.32 ? 0 : p < 0.695 ? 1 : 2;
    if (phase !== lastPhase) {
      lastPhase = phase;
      onFrame(phase);
    }
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(paint);
    }
  }
  for (const name of [
    'outside',
    'mount',
    'impression',
    'section',
    'section-cut-1',
    'section-cut-2',
    'section-cut-3',
    'chip-0',
    'chip-1',
    'chip-2',
    'plate',
    'bar_trim',
    'arm_trim',
    'lip_trim',
    'cloth',
    'cloth_front',
  ]) {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      assets.set(name, image);
      schedule();
    };
    if (local)
      image.onerror = () => {
        image.onerror = null;
        image.src = plates + name + '.webp';
      };
    image.src = (local ? 'art/folio/' : plates) + name + '.webp';
  }
  for (const button of document.querySelectorAll('[data-stop]')) {
    button.addEventListener('click', () => {
      manual = Number(button.dataset.stop);
      if (!reduce.matches) {
        const start =
          scrollY + journey.getBoundingClientRect().top - (parseFloat(getComputedStyle(sticky).top) || 0);
        window.scrollTo({
          top: start + manual * (journey.offsetHeight - sticky.offsetHeight),
          behavior: 'instant',
        });
      }
      schedule();
    });
  }
  window.addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(schedule).observe(canvas.parentElement);
  reduce.addEventListener('change', schedule);
  document.fonts?.ready.then(schedule);
  schedule();
}
