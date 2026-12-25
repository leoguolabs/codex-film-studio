const $ = (selector) => document.querySelector(selector);
let lang = document.documentElement.lang.split('-')[0];
const text = (map) => map[lang] || map.en;
const journey = $('.journey'),
  pinned = $('.pinned'),
  press = $('.press');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phaseNames = [
  { en: 'The finished sheet', zh: '成品印张', ja: '刷り上がり', hi: 'तैयार प्रिंट' },
  { en: 'Blue impression', zh: '第一版 · 蓝墨', ja: '第1版 · 青インク', hi: 'नीली छाप' },
  { en: 'Yellow over blue', zh: '第二版 · 黄墨', ja: '第2版 · 黄インク', hi: 'नीले पर पीला' },
  { en: 'Fluorescent pink', zh: '第三版 · 荧光粉', ja: '第3版 · 蛍光ピンク', hi: 'फ़्लोरोसेंट गुलाबी' },
  { en: 'All three in register', zh: '三色套齐', ja: '3色見当合わせ完了', hi: 'तीनों रंग संरेखित' },
];
const proofNames = ['BLUE', 'BLUE', 'BLUE + YELLOW', 'BLUE + YELLOW + PINK', 'BLUE + YELLOW + PINK'];
const clamp = (n) => Math.max(0, Math.min(1, n));
const ramp = (p, from, to) => clamp((p - from) / (to - from));
const ease = (n) => n * n * (3 - 2 * n);
let queued = false,
  prevPhase = -1,
  start = 0,
  travel = 1;
let printPlate = null,
  lastImpression = -1;
async function preparePress() {
  if (reduced.matches) return;
  const canvas = $('.live-print'),
    density = new Image();
  density.crossOrigin = 'anonymous';
  density.src = 'separations.webp';
  try {
    const [{ makeRiso }] = await Promise.all([import('../starter/engine/riso.js'), density.decode()]);
    const print = makeRiso(canvas, canvas.width, canvas.height);
    // Feed the original density map to the film compositor. The two sweeps are
    // physical positions in the print, so reversing the wheel unwinds the run.
    printPlate = (yellow, pink) => {
      const edge = (n) => -70 + (canvas.width + 160) * n;
      const kick = (n) => Math.sin(n * Math.PI * 3) * Math.exp(-6 * n) * 7;
      print(density, {
        gate: [1, Number(yellow > 0), Number(pink > 0)],
        sweep: [1e5, edge(yellow), edge(pink)],
        off: [
          [0, 0],
          [2.2 + kick(yellow), -1.5],
          [-3 - kick(pink), 1.5],
        ],
        rot: [0, 0.0004, -0.0004],
        sheet: 5,
        seed: 16,
        period: 5.25,
        grain: 0.7,
      });
    };
    canvas.addEventListener('webglcontextlost', () => {
      printPlate = null;
      canvas.hidden = true;
    });
    drawPrint();
    canvas.hidden = false;
  } catch {
    canvas.hidden = true;
  }
}
function drawPrint() {
  queued = false;
  const p = reduced.matches ? 0 : clamp((scrollY - start) / travel);
  const lift = ease(ramp(p, 0, 0.24)),
    yellow = ease(ramp(p, 0.29, 0.58)),
    pink = ease(ramp(p, 0.61, 0.9));
  const settle = ease(ramp(p, 0.9, 1));
  if (printPlate && p !== lastImpression) {
    printPlate(yellow, pink);
    lastImpression = p;
  }
  press.style.setProperty('--liftX', -13 * lift + '%');
  press.style.setProperty('--liftY', -55 * lift + '%');
  press.style.setProperty('--roll', -3 - 11 * lift + 'deg');
  press.style.setProperty('--topOpacity', 1 - ease(ramp(p, 0.065, 0.22)));
  press.style.setProperty('--unprintedY', 100 - 100 * yellow + '%');
  press.style.setProperty('--unprintedP', 100 - 100 * pink + '%');
  press.style.setProperty('--tilt', -1.1 * yellow + 0.7 * pink - 1.5 * settle + 'deg');
  journey.style.setProperty('--feed', Math.max(0.9, p * 100) + '%');
  const phase = p < 0.12 ? 0 : p < 0.3 ? 1 : p < 0.61 ? 2 : p < 0.91 ? 3 : 4;
  if (phase !== prevPhase) {
    $('.phase').textContent = text(phaseNames[phase]);
    $('.proof-label').textContent = proofNames[phase];
    prevPhase = phase;
  }
}
function requestPaint() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(drawPrint);
  }
}
function measure() {
  start = journey.getBoundingClientRect().top + scrollY;
  travel = Math.max(1, journey.offsetHeight - pinned.offsetHeight);
  requestPaint();
}
window.addEventListener('scroll', requestPaint, { passive: true });
window.addEventListener('resize', measure);
reduced.addEventListener('change', measure);
new ResizeObserver(measure).observe(journey);

document.addEventListener('exhibit-language', (e) => {
  lang = e.detail;
  prevPhase = -1;
  measure();
});
measure();
preparePress();
