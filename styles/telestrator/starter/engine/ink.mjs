// Adapted from the MIT-licensed canvas primitives by Lemomo (LemoLab).
// See LICENSE-MIT.txt. Coordinates are 1920 by 1080 before delivery scaling.
export function telestrator(X) {
const W = 1920, H = 1080;
const F_ZH = 'ShowSans', F_C = 'ShowCond', F_M = 'ShowMono';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = k => 1 - Math.pow(1 - clamp(k), 3);
const eio = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const back = (k, s = 1.7) => { k = clamp(k) - 1; return k * k * ((s + 1) * k + s) + 1; };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// —— Palette ——
const COL = {
  ink: '#FFD400',      // attacking side / main line: fluorescent yellow marker
  def: '#3FD8FF',      // defending side: cyan
  space: '#FF3B30',    // space (gap): red
  chalk: '#F4F1E8',    // whiteboard pen
  board: '#0C1411',    // programme base board: dark green-black
  card: 'rgba(8,12,14,0.9)',
  paper: '#F2ECDD', pen: '#1E2A44'
};
function wob(pts, amp, seed) {
  // hand-drawn feel: small jitter along the normal (deterministic)
  return pts.map((p, i) => { if (i === 0 || i === pts.length - 1) return p; const n = (hash(seed + i * 3.1) - .5) * 2 * amp; return [p[0] + n, p[1] + n * .6]; });
}
function bez(a, c, b, n = 28) { const o = []; for (let i = 0; i <= n; i++) { const u = i / n; o.push([(1-u)*(1-u)*a[0] + 2*(1-u)*u*c[0] + u*u*b[0], (1-u)*(1-u)*a[1] + 2*(1-u)*u*c[1] + u*u*b[1]]); } return o; }
function plen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]); return L; }
function partial(pts, k) {
  const L = plen(pts) * clamp(k); const o = [pts[0]]; let acc = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]); if (acc + d >= L) { const u = (L - acc) / (d || 1); o.push([lerp(pts[i-1][0], pts[i][0], u), lerp(pts[i-1][1], pts[i][1], u)]); return o; } acc += d; o.push(pts[i]); }
  return o;
}
function path(pts) { X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) X.lineTo(pts[i][0], pts[i][1]); }
// Marker line: dark outline + bright core + glow; optional dash; arrow = arrowhead at the end
function marker(pts, k, col, w = 9, o = {}) {
  if (k <= 0) return;
  const p = partial(pts, k); if (p.length < 2) return;
  X.save(); X.lineCap = 'round'; X.lineJoin = 'round';
  if (o.dash) X.setLineDash(o.dash);
  path(p); X.strokeStyle = 'rgba(0,0,0,0.55)'; X.lineWidth = w + 6; X.stroke();
  X.shadowColor = col; X.shadowBlur = 18; path(p); X.strokeStyle = col; X.lineWidth = w; X.stroke();
  X.shadowBlur = 0; path(p); X.strokeStyle = 'rgba(255,255,255,0.55)'; X.lineWidth = Math.max(2, w * .28); X.stroke();
  X.setLineDash([]);
  if (o.arrow && k > .9) {
    const a = p[p.length - 1], b = p[Math.max(0, p.length - 4)]; const ang = Math.atan2(a[1] - b[1], a[0] - b[0]); const s = w * 3.2 * eo(seg(k, .9, 1));
    X.translate(a[0], a[1]); X.rotate(ang);
    X.beginPath(); X.moveTo(s * .4, 0); X.lineTo(-s, -s * .62); X.lineTo(-s * .62, 0); X.lineTo(-s, s * .62); X.closePath();
    X.fillStyle = 'rgba(0,0,0,0.55)'; X.lineWidth = 6; X.strokeStyle = 'rgba(0,0,0,0.55)'; X.stroke();
    X.shadowColor = col; X.shadowBlur = 16; X.fillStyle = col; X.fill();
  }
  X.restore();
}
// Player ring: perspective ellipse + rotating dashed outer ring + vertical light column
function ring(x, y, r, col, k = 1, t = 0, o = {}) {
  if (k <= 0) return;
  const ry = r * .36;
  X.save();
  if (o.beam) {
    const g = X.createLinearGradient(x, y - r * 3.2, x, y);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, col + '55');
    X.globalAlpha = k * .9; X.fillStyle = g;
    X.beginPath(); X.moveTo(x - r * .55, y - r * 3.2); X.lineTo(x + r * .55, y - r * 3.2); X.lineTo(x + r, y); X.lineTo(x - r, y); X.closePath(); X.fill();
    X.globalAlpha = 1;
  }
  X.beginPath(); X.ellipse(x, y, r * eo(k), ry * eo(k), 0, 0, Math.PI * 2); X.fillStyle = col + '30'; X.fill();
  // A completed arc beginning at a negative angle can become an empty path in Skia.
  // Use the canonical complete ellipse once the write-on finishes.
  const start = k >= 1 ? 0 : -Math.PI / 2;
  const end = k >= 1 ? 2 * Math.PI : start + 2 * Math.PI * eo(k);
  X.beginPath(); X.ellipse(x,y,r,ry,0,start,end);
  X.lineWidth = 10; X.strokeStyle = 'rgba(0,0,0,.60)'; X.stroke();
  X.lineWidth = 5; X.strokeStyle = col; X.stroke();
  X.lineWidth = 1.2; X.strokeStyle = 'rgba(255,255,255,.55)'; X.stroke();
  X.strokeStyle = col;
  X.setLineDash([16, 14]); X.lineDashOffset = -t * 60; X.lineWidth = 3; X.globalAlpha = .85 * k;
  X.beginPath(); X.ellipse(x, y, r * 1.32, ry * 1.32, 0, 0, Math.PI * 2); X.stroke();
  X.restore();
}
// Label: black box + coloured vertical bar; large Chinese text + one line of small English text
function tag(x, y, zh, en, col, k = 1, o = {}) {
  if (k <= 0) return;
  X.save();
  X.font = `900 ${o.size || 40}px ${F_ZH}`; const wz = X.measureText(zh).width;
  X.font = `600 ${o.esize || 21}px ${F_C}`; X.letterSpacing = '2px'; const we = X.measureText(en).width; X.letterSpacing = '0px';
  const w = Math.max(wz, we) + 46, h = (o.size || 40) + (o.esize || 21) + 30;
  const ax = o.right ? x - w : x;
  const kk = eo(k);
  X.beginPath(); X.rect(ax, y, w * kk, h); X.clip();
  X.fillStyle = COL.card; X.fillRect(ax, y, w, h);
  X.fillStyle = col; X.fillRect(ax, y, 8, h);
  X.fillStyle = '#fff'; X.font = `900 ${o.size || 40}px ${F_ZH}`; X.textBaseline = 'top'; X.fillText(zh, ax + 26, y + 10);
  X.fillStyle = col; X.font = `600 ${o.esize || 21}px ${F_C}`; X.letterSpacing = '2px'; X.fillText(en, ax + 27, y + 16 + (o.size || 40));
  X.restore();
}
function cover(im, sc = 1, fx = .5, fy = .5, alpha = 1) {
  if (!im) return; const iw = im.width, ih = im.height; const s = Math.max(W / iw, H / ih) * sc;
  const w = iw * s, h = ih * s; X.globalAlpha = alpha; X.drawImage(im, (W - w) * fx, (H - h) * fy, w, h); X.globalAlpha = 1;
}
// Footage frame: cross-blends two frames in slow motion; zoom is centred on (cx,cy)
function grade(o = {}) {
  // one grade for all: slightly darkened corners; on a freeze, desaturate + a bit cooler
  if (o.freeze) { X.save(); X.globalCompositeOperation = 'saturation'; X.fillStyle = `rgba(128,128,128,${0.42 * o.freeze})`; X.fillRect(0, 0, W, H); X.restore();
    X.fillStyle = `rgba(10,22,30,${0.16 * o.freeze})`; X.fillRect(0, 0, W, H); }
  const g = X.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.38 + 0.2 * (o.freeze || 0)})`); X.fillStyle = g; X.fillRect(0, 0, W, H);
}
// Spotlight: darken outside the focus ellipse
function spot(cx, cy, rx, ry, k) {
  if (k <= 0) return;
  X.save(); X.fillStyle = `rgba(0,0,0,${0.42 * k})`;
  X.beginPath(); X.rect(0, 0, W, H); X.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2, true); X.fill('evenodd');
  X.restore();
}
function flash(t, t0, d = .12, a = .65) { const k = seg(t, t0, t0 + d); if (k > 0 && k < 1) { X.fillStyle = `rgba(255,255,255,${a * (1 - k)})`; X.fillRect(0, 0, W, H); } }
function wipe(t, t0, d = .34) {
  // package transition: yellow diagonal band sweeping across (not a page turn)
  const k = seg(t, t0 - d / 2, t0 + d / 2); if (k <= 0 || k >= 1) return;
  const x = lerp(-900, W + 900, eio(k));
  X.save(); X.translate(x, 0); X.transform(1, 0, -0.38, 1, 0, 0);
  X.fillStyle = COL.ink; X.fillRect(-260, 0, 520, H);
  X.fillStyle = '#0B0F14'; X.fillRect(-300, 0, 40, H); X.fillRect(260, 0, 18, H);
  X.restore();
}

return {COL, clamp, lerp, seg, eo, eio, back, wob, bez, marker, ring, tag, cover, grade, spot, flash, wipe};
}
