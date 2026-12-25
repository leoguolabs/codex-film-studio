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
    if (shadow > 0.001 && name !== 'hand') {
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
  function harbour(p, back) {
    const q = ease(0, 1, p),
      leave = ease(0.52, 0.8, p);
    ctx.save();
    ctx.globalAlpha *= 0.34;
    piece('hills', -65 - 18 * q, 421, 0, 0.54, 0.22);
    ctx.restore();
    piece('boat', 80 + 84 * q, 443, -0.006, 0.46);
    for (const x of [-33, 0, 33]) piece('lantern', 80 + 84 * q + x, 418, 0, 0.4);
    piece('bracket', 593, 87, 0, 0.89, 0.9);
    const swing =
      Math.sin(11 * ease(0.75, 1, p)) *
      Math.exp(-2.7 * ease(0.75, 1, p)) *
      0.15 *
      ease(0.745, 0.8, p);
    piece('striker', 447, 119, -swing * 0.76, 0.83);
    piece('bell', 447, 115, swing, 0.95);
    const bx = 204 + 8 * q,
      by = 284;
    const grip = 510 - 24 * back;
    rod(bx + 5, by - 45, bx - 61, grip - 65 * back);
    rod(bx + 111, by - 66, bx + 110, grip - 52 * back);
    if (back) {
      ctx.save();
      ctx.globalAlpha *= back;
      piece('hand', bx - 61, grip, 0.12, 0.73);
      piece('hand', bx + 110, grip, -0.2, -0.57, 0.57);
      footlight(530, 440, p);
      ctx.restore();
    }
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
      left = close ? 28 : 0,
      viewWidth = close ? 680 : 744;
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
    shadow = reverse;
    harbour(progress, reverse);
  };
}
