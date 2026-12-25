// Paint the surviving window glass once per pose. Scrolling moves the light, camera and cast image.
const clamp = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
function sample(value, points) {
  for (let i = 1; i < points.length; i++) {
    const [at, v] = points[i],
      [from, u] = points[i - 1];
    if (value <= at) return mix(u, v, ease(clamp((value - from) / (at - from))));
  }
  return points.at(-1)[1];
}
function image(path) {
  const img = new Image();
  img.src = new URL(path, import.meta.url);
  return img.decode().then(() => img);
}
function surface(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function glow(ctx, x, y, r, inside, outside) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inside);
  g.addColorStop(1, outside);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function arch(ctx, x, bottom, w, h) {
  const a = w / 2,
    spring = bottom - h + a * 1.35;
  ctx.beginPath();
  ctx.moveTo(x - a, bottom);
  ctx.lineTo(x - a, spring);
  ctx.quadraticCurveTo(x - a, spring - a * 0.85, x, bottom - h);
  ctx.quadraticCurveTo(x + a, spring - a * 0.85, x + a, spring);
  ctx.lineTo(x + a, bottom);
  ctx.stroke();
}
function paintWall(ctx, w, h, x, y, span) {
  ctx.fillStyle = '#10151a';
  ctx.fillRect(0, 0, w, h);
  glow(ctx, x - 0.24 * span, y - 0.28 * h, h * 0.91, '#333e46', 'rgba(14,20,25,0)');
  glow(ctx, x + 0.37 * span, y - 0.44 * h, h * 0.78, 'rgba(103,75,52,.48)', 'rgba(33,26,22,0)');
  const step = Math.max(36, h * 0.095);
  ctx.strokeStyle = 'rgba(7,9,12,.29)';
  ctx.lineWidth = 1;
  for (let row = 0; row * step < y; row++) {
    const top = row * step;
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(w, top);
    ctx.stroke();
    for (let col = -1; col < w / (step * 2.9); col++) {
      const off = (col + (row % 2) * 0.5) * step * 2.9 + Math.sin(col * 7.1 + row * 19) * step * 0.21;
      ctx.beginPath();
      ctx.moveTo(off, top);
      ctx.lineTo(off + 1, Math.min(y, top + step));
      ctx.stroke();
    }
  }
  for (let i = 0; i < 3; i++) {
    ctx.lineWidth = i === 1 ? 2 : 1;
    ctx.strokeStyle = i === 1 ? 'rgba(196,162,111,.18)' : 'rgba(8,13,16,.55)';
    arch(ctx, x, y, span * (1.23 + i * 0.034), h * (1.05 + i * 0.012));
  }
}
function beam(ctx, x, y, footX, footY, width, early, energy) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rgb = early ? '132,170,214' : '229,167,86';
  const gradient = ctx.createLinearGradient(x, y, footX, footY);
  gradient.addColorStop(0, 'rgba(' + rgb + ',' + 0.145 * energy + ')');
  gradient.addColorStop(0.58, 'rgba(' + rgb + ',' + 0.083 * energy + ')');
  gradient.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(x - width * 0.32, y);
  ctx.lineTo(x + width * 0.32, y);
  ctx.lineTo(footX + width * 0.91, footY);
  ctx.lineTo(footX - width * 0.65, footY);
  ctx.closePath();
  ctx.fill();
  for (let j = 0; j < 28; j++) {
    const v = ((j * 37) % 97) / 99,
      spread = Math.sin(j * 67.13) * width * (0.27 + v * 0.34);
    ctx.fillStyle = 'rgba(' + rgb + ',' + (0.12 + (0.2 * ((j * 7) % 13)) / 13) * energy + ')';
    ctx.beginPath();
    ctx.arc(mix(x, footX, v) + spread, mix(y, footY, v), j % 4 === 0 ? 1.1 : 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function flagstones(ctx, w, h, y) {
  ctx.strokeStyle = 'rgba(11,13,14,.78)';
  ctx.lineWidth = 1.5;
  const rows = [0, 0.075, 0.2, 0.39, 0.65, 1];
  for (let j = 0; j < rows.length - 1; j++) {
    const a = y + rows[j] * (h - y),
      b = y + rows[j + 1] * (h - y);
    ctx.beginPath();
    ctx.moveTo(0, a);
    ctx.lineTo(w, a);
    ctx.stroke();
    const pitch = w * (0.075 + rows[j] * 0.1);
    for (let k = -2; k < w / pitch + 1; k++) {
      const x = (k + (j % 2) * 0.5) * pitch;
      ctx.beginPath();
      ctx.moveTo(x, a);
      ctx.lineTo(x + (((x - w * 0.68) * (b - a)) / h) * 0.88, b);
      ctx.stroke();
    }
  }
}
export async function mountLight(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw Error('Canvas unavailable');

  const base = await image('silver-lancet.webp');
  const glass = surface(base.width, base.height);
  const brush = glass.getContext('2d');
  brush.drawImage(base, 0, 0);
  const sidelights = surface(base.width, base.height);
  const border = sidelights.getContext('2d');
  // Extend the diamond lattice into two unfigured side panels.
  border.drawImage(base, 0, 0);
  border.drawImage(base, 57, 308, 271, 257, 57, 579, 271, 255);
  border.drawImage(base, 57, 313, 271, 179, 57, 834, 271, 168);
  let poses = null;
  image('silver-poses.webp')
    .then((sheet) => {
      poses = sheet;
      draw(last);
    })
    .catch(() => {});
  let last = 0;
  let wall = null,
    wallSize = '';
  function draw(p) {
    last = p;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const narrow = w < 740,
      dpr = Math.min(devicePixelRatio || 1, 1.65);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = w * (narrow ? 0.51 : 0.726),
      y = h * (narrow ? 0.56 : 0.792);
    const baseH = Math.min(h * (narrow ? 0.429 : 0.7), w * (narrow ? 0.92 : 0.53));
    const span = baseH * 1.21,
      wallKey = w + 'x' + h;
    if (wallSize !== wallKey) {
      wallSize = wallKey;
      wall = surface(Math.round(w), Math.round(h));
      paintWall(wall.getContext('2d'), w, h, cx, y, span);
    }
    ctx.drawImage(wall, 0, 0, w, h);
    const floor = sample(p, [
      [0, 0],
      [0.73, 0],
      [1, 1],
    ]);
    const zoom = sample(p, [
      [0, 1],
      [0.13, 1.04],
      [0.35, 1.43],
      [0.48, 1.42],
      [0.67, 1.33],
      [0.76, 1.18],
      [1, 1.02],
    ]);

    const cam = 0;
    const builtY = y + baseH * (zoom - 1) * 0.25 - floor * baseH * (narrow ? 0.63 : 0.94);
    const floorHeight = h - builtY;
    const floorFill = ctx.createLinearGradient(0, builtY, 0, h);
    floorFill.addColorStop(0, '#323333');
    floorFill.addColorStop(0.2, '#292a2c');
    floorFill.addColorStop(1, '#111922');
    ctx.fillStyle = floorFill;
    ctx.fillRect(0, builtY, w, floorHeight);
    const sun = sample(p, [
      [0, -0.25],
      [0.15, -0.1],
      [0.35, 0],
      [0.5, 0.045],
      [0.7, 0.36],
      [1, 0.08],
    ]);

    const silverFrame = Math.round(
      sample(p, [
        [0, 0],
        [0.14, 0],
        [0.36, 9],
        [0.46, 10],
        [0.66, 17],
        [1, 17],
      ])
    );
    if (poses)
      brush.drawImage(
        poses,
        (silverFrame % 5) * 260,
        Math.floor(silverFrame / 5) * 278,
        260,
        278,
        62,
        604,
        260,
        278
      );
    const sizes = [0.69, 1, 0.69],
      positions = [-0.34, 0, 0.34];
    const windows = [sidelights, glass, sidelights];
    for (const [i, panel] of windows.entries()) {
      const ph = baseH * sizes[i] * zoom,
        pw = (ph * 386) / 1044,
        x = cx + cam + positions[i] * baseH * zoom;
      const light = Math.exp(-((sun - positions[i]) ** 2) / 0.09),
        top = builtY - ph;
      const strength = i === 1 ? 0.84 + 0.16 * light : 0.25 + 0.27 * light;
      ctx.save();
      ctx.globalAlpha = strength;
      ctx.drawImage(panel, x - pw / 2, top, pw, ph);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, builtY, w, floorHeight);
      ctx.clip();
      const cast = mix(0.35, narrow ? 0.7 : 1.08, floor),
        skew = mix(-0.15, sun * 0.62 - 0.28, floor);
      ctx.translate(x - pw / 2, builtY);
      ctx.transform(1, 0, skew, -cast, -skew * ph, cast * ph);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = (0.21 + 0.4 * floor) * strength;
      ctx.drawImage(panel, 0, 0, pw, ph);
      ctx.restore();
      if (light > 0.09)
        beam(
          ctx,
          x,
          top + ph * 0.18,
          x + pw * (1.15 - sun * 1.5),
          builtY + ph * 0.39,
          pw,
          i === 0 || sun < 0.05,
          light * (1 - floor * 0.65)
        );
    }
    flagstones(ctx, w, h, builtY);
    const vign = ctx.createRadialGradient(cx, y * 0.63, baseH * 0.34, cx, y * 0.63, Math.max(w * 0.83, h));
    vign.addColorStop(0, 'rgba(3,6,9,0)');
    vign.addColorStop(1, 'rgba(3,6,9,.70)');
    ctx.fillStyle = vign;
    ctx.fillRect(0, 0, w, h);

    canvas.dataset.silverFrame = silverFrame;
    canvas.dataset.light = p.toFixed(3);
  }
  draw(0);
  return draw;
}
