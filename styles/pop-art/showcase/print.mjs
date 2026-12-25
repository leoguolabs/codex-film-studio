import { makePoster } from './press-art.mjs';
const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const cover = $('#cover'),
  pin = $('.pin');
const draw = makePoster($('#poster')),
  stops = [0, 0.71, 1];
let selectedStop = 0,
  pendingFrame = 0,
  lastProgress = -1;
function paint() {
  pendingFrame = 0;
  const pinned = getComputedStyle(pin).position === 'sticky';
  const offset = cover.getBoundingClientRect().top - $('.mast').offsetHeight;
  const travel = Math.max(1, cover.offsetHeight - pin.offsetHeight);
  const progress = pinned ? Math.max(0, Math.min(1, -offset / travel)) : stops[selectedStop];
  if (progress === lastProgress) return;
  lastProgress = progress;
  const active = progress < 0.37 ? 0 : progress < 0.83 ? 1 : 2;
  all('[data-stop]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === active)));
  draw(progress);
}
function queuePaint() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(paint);
}
window.addEventListener('scroll', queuePaint, { passive: true });
new ResizeObserver(() => {
  lastProgress = -1;
  queuePaint();
}).observe($('.cover-layout'));
for (const b of all('[data-stop]')) {
  b.onclick = () => {
    selectedStop = Number(b.dataset.stop);
    if (getComputedStyle(pin).position === 'sticky') {
      const top = window.scrollY + cover.getBoundingClientRect().top - $('.mast').offsetHeight;
      window.scrollTo({
        top: top + stops[selectedStop] * (cover.offsetHeight - pin.offsetHeight),
        behavior: 'smooth',
      });
    } else {
      queuePaint();
    }
  };
}
queuePaint();
