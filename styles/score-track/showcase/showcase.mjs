const $ = (id) => document.getElementById(id);
const assetVersion = new URL(import.meta.url).search;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let ride,
  scheduled = false;
function surface(canvas) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    ratio = Math.min(2, window.devicePixelRatio || 1);
  if (w < 1 || h < 1) return null;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
function stroke(ctx, coordinates, color, width) {
  ctx.beginPath();
  for (const [i, [x, y]] of coordinates.entries()) {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function ring(c, x, y, r, color, width = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function dial(c, x, y, r, seconds) {
  c.save();
  c.translate(x, y);
  c.lineCap = 'round';
  // The crown, minute track and three hands read as a watch at both scales.
  ring(c, 0, -r * 1.14, r * 0.105, '#555344', 1.4);
  c.fillStyle = '#575448';
  c.fillRect(-r * 0.055, -r * 1.055, r * 0.11, r * 0.085);
  ring(c, 0, 0, r, '#262620', 2.0);
  ring(c, 0, 0, r * 0.955, '#565649', 0.85);
  ring(c, 0, 0, r * 0.79, '#aaa898', 0.6);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30 - Math.PI / 2,
      major = i % 5 === 0;
    const from = r * (major ? 0.84 : 0.896),
      to = r * 0.925;
    stroke(
      c,
      [
        [from * Math.cos(a), from * Math.sin(a)],
        [to * Math.cos(a), to * Math.sin(a)],
      ],
      '#34352c',
      major ? 1.7 : 0.8
    );
  }
  c.fillStyle = '#37382e';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'italic ' + r * 0.16 + 'px Georgia';
  for (const [s, xx, yy] of [
    ['XII', 0, -0.65],
    ['III', 0.65, 0],
    ['VI', 0, 0.65],
    ['IX', -0.65, 0],
  ])
    c.fillText(s, xx * r, yy * r);
  function hand(angle, len, tail, color, width) {
    const a = angle - Math.PI / 2;
    stroke(
      c,
      [
        [-tail * Math.cos(a), -tail * Math.sin(a)],
        [len * Math.cos(a), len * Math.sin(a)],
      ],
      color,
      width
    );
  }
  const sec = seconds,
    minute = 59 + sec / 60;
  hand(((11 + minute / 60) * Math.PI) / 6, r * 0.43, r * 0.09, '#23231d', r * 0.045);
  hand((minute * Math.PI) / 30, r * 0.69, r * 0.12, '#302e26', r * 0.025);
  hand((sec * Math.PI) / 30, r * 0.815, r * 0.17, '#a14e37', 1.4);
  c.beginPath();
  c.arc(0, 0, Math.max(2.3, r * 0.04), 0, 2 * Math.PI);
  c.fillStyle = '#9c422e';
  c.fill();
  c.restore();
}
// The runner and the clockmaker use the outlines from the film. The knees,
// coat and scarf follow the recorded compression and flight of each pose.
function contours(ctx, paths, angle, compression = 0, flight = 0) {
  ctx.save();
  ctx.rotate(angle);
  for (const path of paths) {
    const vertices = path.points.slice();
    for (const [offset, amount] of [
      [path.compression, compression],
      [path.flight, flight],
    ]) {
      if (!offset || !amount) continue;
      for (let k = 0; k < vertices.length; k++) vertices[k] += amount * offset[k % offset.length];
    }
    ctx.beginPath();
    ctx.moveTo(vertices[0], vertices[1]);
    for (let k = 2; k < vertices.length; k += 2) ctx.lineTo(vertices[k], vertices[k + 1]);
    if (path.closed) ctx.closePath();
    if (path.width) {
      ctx.lineWidth = path.width;
      ctx.strokeStyle = path.color;
      ctx.stroke();
    } else {
      ctx.fillStyle = path.color;
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawRider(ctx, x, y, scale, pose) {
  const [, , , blade, body, compression, flight, ...scarf] = pose;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  contours(ctx, ride.runner, blade);
  contours(ctx, ride.rider, body, compression, flight);
  for (const [j, color] of ['#d75d3c', '#1e9566', '#3e8ccf'].entries()) {
    ctx.save();
    ctx.translate(scarf[j * 3], scarf[j * 3 + 1]);
    ctx.rotate(scarf[j * 3 + 2]);
    ctx.fillStyle = color;
    ctx.fillRect(-3, -3, 6, 6);
    ctx.restore();
  }
  ctx.restore();
}
function paint() {
  scheduled = false;
  if (!ride) return;
  const surfaceInfo = surface($('course'));
  if (!surfaceInfo) return;
  const { ctx: c, w, h } = surfaceInfo,
    run = $('overture'),
    stage = document.querySelector('.stage');
  const progress = reduce.matches
    ? 0
    : Math.min(
        1,
        Math.max(0, -run.getBoundingClientRect().top / Math.max(1, run.offsetHeight - stage.offsetHeight))
      );
  const i = Math.round(progress * (ride.frames.length - 1)),
    [x, y, t] = ride.frames[i];
  stage.style.setProperty('--travel', progress * 100 + '%');
  const small = w <= 720,
    scale = small ? Math.min(w / 670, h / 850) : Math.min(w / 1490, h / 860);
  const ax = w * (small ? 0.44 : 0.485),
    ay = h * (small ? 0.77 : 0.715);
  const project = (p, dx = 0, dy = 0) => [ax + (p[0] + dx - x) * scale, ay + (p[1] + dy - y) * scale];
  // Five faint ruled lines hold the measured rails on the same printed sheet.
  const top = h * (small ? 0.79 : 0.74);
  for (let n = 0; n < 5; n++)
    stroke(
      c,
      [
        [0, top + n * 6],
        [w, top + n * 6],
      ],
      '#d7d3c6',
      0.65
    );
  dial(
    c,
    w * (small ? 0.8 : 0.81),
    h * (small ? 0.62 : 0.295),
    Math.min(w * (small ? 0.1 : 0.079), h * (small ? 0.085 : 0.14)),
    t
  );
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const r of ride.rails) {
    const offset = r.d?.[i] || [0, 0],
      p = r.p;
    if (project(p[0])[0] > w + 25 || project(p.at(-1))[0] < -25) continue;
    stroke(
      c,
      p.map((v) => project(v, ...offset)),
      '#262720',
      Math.max(1.8, 5.2 * scale)
    );
  }
  // A few printed performance marks belong to the rail, so they travel with it.
  c.fillStyle = '#4e4e41';
  c.textAlign = 'left';
  c.font = 'italic ' + (small ? 18 : 26) + 'px Georgia';
  for (const [px, py, label] of [
    [425, 312, 'p'],
    [1960, 399, '♪'],
    [4800, 1530, 'mf'],
    [10030, 1260, 'f'],
  ]) {
    const [lx, ly] = project([px, py]);
    if (lx > -25 && lx < w + 25) c.fillText(label, lx, ly + 22);
  }
  drawRider(c, ax, ay, scale, ride.frames[i]);
}
function queuePaint() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(paint);
  }
}
async function loadRide() {
  const response = await fetch('art/ride.json' + assetVersion);
  if (!response.ok) throw new Error('The course could not be loaded.');
  ride = await response.json();
  document.documentElement.classList.add('ready');
  queuePaint();
}

addEventListener('scroll', queuePaint, { passive: true });
addEventListener('resize', queuePaint);
reduce.addEventListener('change', queuePaint);
loadRide().catch(() => {
  document.querySelector('.stage').classList.add('unavailable');
});
