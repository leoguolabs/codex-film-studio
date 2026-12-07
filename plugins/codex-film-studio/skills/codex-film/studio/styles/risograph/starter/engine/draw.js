// Plate-separated drawing tools: a colour = ink density on the three plates [blue, yellow, pink] (0..1)
// Normal drawing = knockout (covers all three plates); drawing inside over() = only adds ink to the given plates (overprint)
export const W = 1920, H = 1080;
export const plate = document.createElement('canvas');
plate.width = W; plate.height = H;
const G0 = plate.getContext('2d', { alpha: false, willReadFrequently: false });
export let g = G0;
// Character layer: first draw fn onto a transparent layer, then stamp a paper-white "knockout outline" (halo px) onto the plates, then put the layer on top
const layerC = document.createElement('canvas'); layerC.width = W; layerC.height = H;
const LG = layerC.getContext('2d');
export function layer(fn, halo = 5) {
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.globalCompositeOperation = 'source-over'; LG.clearRect(0, 0, W, H);
  const prev = g; LG.setTransform(prev.getTransform()); g = LG; try { fn(); } finally { g = prev; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (halo > 0) {
    g.filter = 'brightness(0)';
    const n = 12; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.drawImage(layerC, Math.cos(a) * halo, Math.sin(a) * halo); }
    g.filter = 'none';
  }
  g.drawImage(layerC, 0, 0);
  g.restore();
}

export const S = { mask: [1, 1, 1] };           // global plate mask (used by the model sheet's "plate by plate" demo)
const c255 = v => Math.round(Math.max(0, Math.min(1, v)) * 255);
export const ink = (b = 0, y = 0, p = 0) => `rgb(${c255(b * S.mask[0])},${c255(y * S.mask[1])},${c255(p * S.mask[2])})`;
export const inkA = a => ink(a[0], a[1], a[2]);
export const PAPERINK = 'rgb(0,0,0)';

export function clear(c = [0, 0, 0]) { g.globalCompositeOperation = 'source-over'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = inkA(c); g.fillRect(0, 0, W, H); }
// Overprint: drawing inside fn only adds ink, never knocks out
export function over(fn) { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; }

export function fill(c) { g.fillStyle = Array.isArray(c) ? inkA(c) : c; g.fill(); }
export function circle(x, y, r, c) { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); fill(c); }
export function ellipse(x, y, rx, ry, rot, c) { g.beginPath(); g.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, Math.PI * 2); fill(c); }
export function rect(x, y, w, h, c) { g.fillStyle = Array.isArray(c) ? inkA(c) : c; g.fillRect(x, y, w, h); }
export function rrect(x, y, w, h, r, c) { g.beginPath(); g.roundRect(x, y, w, h, r); fill(c); }
export function poly(pts, c) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); fill(c); }
// Smooth closed shape (quadratic curves through the midpoints)
export function blob(pts, c) {
  const n = pts.length; g.beginPath();
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let s = m(pts[n - 1], pts[0]); g.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], q = m(p, pts[(i + 1) % n]); g.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
  g.closePath(); fill(c);
}
export function line(pts, w, c, cap = 'round') {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.strokeStyle = Array.isArray(c) ? inkA(c) : c; g.stroke();
}
export function curve(pts, w, c) {   // smooth open curve
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const q = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
  const L = pts[pts.length - 1]; g.lineTo(L[0], L[1]);
  g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = Array.isArray(c) ? inkA(c) : c; g.stroke();
}
export function ring(x, y, r, w, c) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.lineWidth = w; g.strokeStyle = Array.isArray(c) ? inkA(c) : c; g.stroke(); }
// Capsule segment a→b, width w; with stripes: [colourA, colourB, stripe width] draws stripes perpendicular to the segment
export function limb(a, b, w, c, stripes) {
  if (!stripes) { line([a, b], w, c); return; }
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
  g.save(); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
  g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = inkA(stripes[0]); g.stroke();
  // Stripes: draw bars in the segment's coordinate frame, clipped by the segment's capsule shape
  g.translate(a[0], a[1]); g.rotate(ang);
  g.beginPath(); g.arc(0, 0, w / 2, Math.PI / 2, Math.PI * 1.5); g.lineTo(L, -w / 2); g.arc(L, 0, w / 2, -Math.PI / 2, Math.PI / 2); g.closePath(); g.clip();
  g.fillStyle = inkA(stripes[1]);
  const sw = stripes[2], off = stripes[3] || 0;
  for (let x = -w + off % (sw * 2); x < L + w; x += sw * 2) g.fillRect(x, -w, sw, w * 2);
  g.restore();
}
// 2-bone IK: root a, target t, segment lengths l1 l2, bend=+1/-1 bend direction
export function ik(a, t, l1, l2, bend = 1) {
  if (!(l1 > 0 && l2 > 0)) throw new RangeError('Joint lengths must be positive');
  const dx = t[0] - a[0], dy = t[1] - a[1];
  const base = Math.atan2(dy, dx);
  const d = Math.min(l1 + l2, Math.max(Math.abs(l1 - l2), Math.hypot(dx, dy)));
  const cosA = d === 0 ? 0 : (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const angle = base + Math.acos(Math.max(-1, Math.min(1, cosA))) * bend;
  const j = [a[0] + Math.cos(angle) * l1, a[1] + Math.sin(angle) * l1];
  const e = [a[0] + Math.cos(base) * d, a[1] + Math.sin(base) * d];
  return [j, e];
}
export const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const rot2 = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];

export function text(s, x, y, font, c, align = 'left', base = 'alphabetic', track = 0) {
  g.font = font; g.fillStyle = Array.isArray(c) ? inkA(c) : c; g.textAlign = align; g.textBaseline = base;
  if (track) { g.letterSpacing = track + 'px'; }
  g.fillText(s, x, y);
  g.letterSpacing = '0px';
}

// Convert a flat illustration into the same three ink-density channels as ink().
export async function loadPlateArt(url, swatches) {
  if (!swatches.length) throw new Error('Supply the source colours and their three ink densities');
  const colors = swatches.map(({rgb, inks}) => {
    if (rgb.length !== 3 || inks.length !== 3 ||
        !rgb.every(n => Number.isInteger(n) && n >= 0 && n <= 255) ||
        !inks.every(n => Number.isFinite(n) && n >= 0 && n <= 1)) {
      throw new Error('Use RGB bytes and blue, yellow and pink densities between zero and one');
    }
    return {rgb, plates: inks.map(c255)};
  });
  const image = new Image();
  image.src = url;
  await image.decode();
  const art = document.createElement('canvas');
  art.width = image.naturalWidth;
  art.height = image.naturalHeight;
  const ctx = art.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, art.width, art.height);
  const data = pixels.data;
  for (let p = 0; p < data.length; p += 4) {
    let nearest = colors[0], best = Infinity;
    for (const color of colors) {
      const dr = data[p] - color.rgb[0], dg = data[p+1] - color.rgb[1], db = data[p+2] - color.rgb[2];
      const distance = dr*dr + dg*dg + db*db;
      if (distance < best) { best = distance; nearest = color; }
    }
    data[p] = nearest.plates[0];
    data[p+1] = nearest.plates[1];
    data[p+2] = nearest.plates[2];
  }
  ctx.putImageData(pixels, 0, 0);
  return art;
}
