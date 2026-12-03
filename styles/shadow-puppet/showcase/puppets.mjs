import { pieces } from './pieces.mjs';

const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const mix = (a, b, t) => a + (b - a) * t;
function ease(start, end, t) {
  const x = clamp((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}

// Work in the same pivot-relative units as the original puppets.
export async function lightTheatre(canvas) {
  const atlas = new Image();
  atlas.src = new URL('hide-pieces.avif', import.meta.url).href;
  await atlas.decode();
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('The stage needs a 2D drawing context.');
  const reverseAtlas = document.createElement('canvas');
  reverseAtlas.width = atlas.width;
  reverseAtlas.height = atlas.height;
  const mask = reverseAtlas.getContext('2d');
  mask.drawImage(atlas, 0, 0);
  mask.globalCompositeOperation = 'source-atop';
  mask.fillStyle = 'rgba(46,17,21,.81)';
  mask.fillRect(0, 0, atlas.width, atlas.height);
  let shadow = 0;
  function piece(name, x, y, angle = 0, scale = 1, scaleY = scale) {
    const [sx, sy, sw, sh, dx, dy, w, h] = pieces[name];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scaleY);
    ctx.drawImage(atlas, sx, sy, sw, sh, dx, dy, w, h);
    if (shadow > 0.001) {
      ctx.globalAlpha *= shadow;
      ctx.drawImage(reverseAtlas, sx, sy, sw, sh, dx, dy, w, h);
    }
    ctx.restore();
  }
  function rod(x, y, endX, endY, alpha = 0.63) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = `rgba(66,38,26,${alpha})`;
    ctx.stroke();
  }
  function pin(x, y, radius) {
    ctx.fillStyle = '#8a4724';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = '#e5b661';
    ctx.beginPath();
    ctx.arc(x - 0.45, y - 0.6, radius * 0.53, 0, 2 * Math.PI);
    ctx.fill();
  }
  function arm(x, y, tx, ty) {
    const dx = tx - x,
      dy = ty - y,
      d = clamp(Math.hypot(dx, dy), 7, 131.9);
    const a =
      Math.atan2(dy, dx) + Math.acos(clamp((d * d + 69 * 69 - 63 * 63) / (2 * d * 69), -1, 1));
    const ex = x + 69 * Math.cos(a),
      ey = y + 69 * Math.sin(a),
      b = Math.atan2(ty - ey, tx - ex);
    const wx = ex + 63 * Math.cos(b),
      wy = ey + 63 * Math.sin(b);
    piece('sleeve', x, y, a);
    piece('lower', ex, ey, b);
    piece('palm', wx, wy, b * 0.42);
    pin(x, y, 4.2);
    pin(ex, ey, 3.7);
    pin(wx, wy, 3.2);
    return [wx, wy];
  }
  function miller(x, y, q) {
    const reach = ease(0.015, 0.15, q),
      pull = ease(0.16, 0.28, q);
    const tx = 92 + 46 * reach - 39 * pull,
      ty = -52 - 19 * reach - 51 * pull;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.07, 1.07);
    ctx.rotate(0.015 + 0.045 * reach - 0.092 * pull);
    rod(-1, -108, -104, 247);
    rod(tx, ty, tx - 43, 254);
    rod(-29, -40, -67, 253, 0.39);
    for (const [hx, lean, bend] of [
      [-12, 0.09, 0.09],
      [14, -0.1, -0.06]
    ]) {
      ctx.save();
      ctx.translate(hx, 0);
      ctx.rotate(lean);
      piece('leg', 0, 0);
      piece('boot', 0, 73, bend);
      pin(0, 73, 3);
      ctx.restore();
    }
    arm(-9, -90, -30, -40);
    piece('skirt', 0, 2);
    piece('torso', 0, 0);
    ctx.save();
    ctx.translate(-1, -116);
    ctx.rotate(0.08 + 0.13 * reach - 0.25 * pull);
    piece('ribbon', -51, -76, 0.29 + 0.28 * pull);
    piece('ribbon', -48, -77, -0.27, 1.15);
    piece('head', 0, 0);
    ctx.restore();
    const wrist = arm(20, -91, tx, ty);
    piece(
      'twig',
      q < 0.15 ? 157 : wrist[0] + 19,
      q < 0.15 ? -69 : wrist[1] + 2,
      -0.18 - 0.43 * pull,
      0.66
    );
    ctx.restore();
  }
  function landscape(p, back) {
    ctx.save();
    ctx.globalAlpha *= 0.34 * (1 - back * 0.48);
    piece('hills', -80 - p * 21, 418, 0, 0.55, 0.24);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= 0.4;
    piece('willow', 717 - p * 24, 427, -0.08, 0.52);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= 0.63;
    piece('rail', -5, 488, 0, 0.45, 0.28);
    ctx.restore();
  }
  function footlight(x, y, p) {
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(0, -13, 0, 0, -13, 87);
    glow.addColorStop(0, 'rgba(255,245,190,.92)');
    glow.addColorStop(0.15, 'rgba(255,197,93,.68)');
    glow.addColorStop(1, 'rgba(255,160,70,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-90, -104, 180, 182);
    ctx.fillStyle = '#452021';
    ctx.beginPath();
    ctx.moveTo(-23, 0);
    ctx.quadraticCurveTo(-20, 10, -4, 12);
    ctx.lineTo(-3, 42);
    ctx.lineTo(-15, 45);
    ctx.lineTo(15, 45);
    ctx.lineTo(3, 42);
    ctx.lineTo(4, 12);
    ctx.quadraticCurveTo(19, 10, 23, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff5b9';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(-7, -9, 3 * Math.sin(18 * p), -22);
    ctx.quadraticCurveTo(9, -6, 4, 0);
    ctx.fill();
    ctx.restore();
  }
  function millScene(p, back) {
    const turn = ease(0.21, 0.52, p) * 2.35,
      x = 529,
      y = 316;
    landscape(p, back);
    // Axle bearer passes through the wheel hub and rests on the lower rail.
    ctx.fillStyle = '#6b472b';
    ctx.beginPath();
    ctx.moveTo(x - 7, y);
    ctx.lineTo(x + 7, y);
    ctx.lineTo(x + 12, 488);
    ctx.lineTo(x - 15, 488);
    ctx.closePath();
    ctx.fill();
    piece('wheel', x, y, turn, 0.93);
    miller(249 + 6 * ease(0.03, 0.16, p), 344, p);
    if (back > 0) {
      ctx.save();
      ctx.globalAlpha *= back * 0.95;
      const gripY = 510 - 32 * back;
      rod(255, 232, 140, gripY - 67, 0.83);
      piece('hand', 138, gripY, 0.12, 0.73);
      rod(372, 225, 403, gripY - 56, 0.85);
      piece('hand', 403, gripY, -0.2, -0.57, 0.57);
      footlight(530, 440, p);
      ctx.restore();
    }
  }
  function harbour(p) {
    const q = ease(0.55, 0.98, p),
      leave = ease(0.75, 0.95, p);
    ctx.save();
    ctx.globalAlpha *= 0.34;
    piece('hills', -65 - 18 * q, 421, 0, 0.54, 0.22);
    ctx.restore();
    piece('boat', 80 + 84 * q, 443, -0.006, 0.46);
    for (const x of [-33, 0, 33]) piece('lantern', 80 + 84 * q + x, 418, 0, 0.4);
    piece('bracket', 593, 87, 0, 0.89, 0.9);
    const swing =
      Math.sin(11 * ease(0.89, 1, p)) *
      Math.exp(-2.7 * ease(0.89, 1, p)) *
      0.15 *
      ease(0.88, 0.92, p);
    piece('striker', 447, 119, -swing * 0.76, 0.83);
    piece('bell', 447, 115, swing, 0.95);
    const bx = 204 + 8 * q,
      by = 284;
    rod(bx + 5, by - 45, bx - 61, 520);
    rod(bx + 111, by - 66, bx + 62, 520);
    piece('ada', bx, by, 0, 1.02);
    const fromX = bx + 144,
      fromY = by - 75;
    const mx = mix(fromX, 632, leave),
      my = mix(fromY, 71, leave) - 62 * Math.sin(leave * Math.PI);
    const wing =
      leave > 0 && leave < 1 ? 0.42 + 0.58 * Math.abs(Math.cos(leave * Math.PI * 4)) : 0.55;
    piece('flyer', mx, my, -0.31 - 0.3 * Math.sin(leave * 5), 0.56 * wing, 0.56);
    ctx.save();
    ctx.globalAlpha *= 0.63;
    piece('rail', -5, 488, 0, 0.45, 0.28);
    ctx.restore();
  }
  return function perform(progress) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const density = Math.min(window.devicePixelRatio || 1, 1.8);
    const pw = Math.round(w * density),
      ph = Math.round(h * density);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pw, ph);
    const close = w < 520,
      left = close ? 104 : 0,
      viewWidth = close ? 635 : 744;
    const k = Math.min(w / viewWidth, h / 508);
    ctx.setTransform(
      k * density,
      0,
      0,
      k * density,
      ((w - viewWidth * k) * 0.55 - left * k) * density,
      (h - 508 * k) * (close ? 0.39 : 0.56) * density
    );
    const reverse = ease(0.34, 0.46, progress) * (1 - ease(0.52, 0.63, progress));
    const shift = ease(0.5, 0.67, progress);
    shadow = reverse;
    if (shift < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - shift;
      ctx.translate(-shift * 82, 0);
      millScene(progress, reverse);
      ctx.restore();
    }
    if (shift > 0) {
      ctx.save();
      ctx.globalAlpha = shift;
      ctx.translate((1 - shift) * 88, 0);
      harbour(progress);
      ctx.restore();
    }
  };
}
