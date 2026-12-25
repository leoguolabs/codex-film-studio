import { turnPages, frameStrip } from '../../../catalog/strip.mjs';

const hero = document.querySelector('#overture');
const pin = hero.querySelector('.pin');
const intro = hero.querySelector('.intro');
const cue = hero.querySelector('#match-cut');
const time = hero.querySelector('#cut-time');
const follow = hero.querySelector('#follow');
const pause = hero.querySelector('#pause-guide');
const poster = hero.querySelector('#overture-poster');
const canvas = hero.querySelector('#projection-frame');
const video = document.querySelector('#screening video');
const sheets = document.querySelector('#screening').dataset.passages?.split(' ') || [
  'passage-1.webp',
  'passage-2.webp',
  'passage-3.webp',
];
const draw = frameStrip(canvas, sheets);
// Source frame of each three-second shot. One exposure for every three frames.
const starts = [1022, 228, 610];
let frame = starts[0];
let request;
function stop() {
  cancelAnimationFrame(request);
  pause.hidden = true;
  follow.setAttribute('aria-pressed', 'false');
}
hero.classList.add('has-projector');
turnPages(hero, pin, [0, 0.48, 0.86], (p) => {
  const retreat = Math.min(1, p / 0.123);
  const progress = Math.max(0, (p - 0.07) / 0.93);
  const cell = Math.min(89, Math.floor(progress * 90));
  const shot = Math.floor(cell / 30);
  const visible = p > 0.012;
  if (visible) draw(progress);
  canvas.hidden = !visible;
  poster.hidden = visible && canvas.hasAttribute('data-ready');
  frame = starts[shot] + (cell % 30) * 3 + 1;
  const sec = Math.floor(frame / 30);
  time.textContent = visible
    ? '0:' + String(sec).padStart(2, '0') + ' · ' + String(frame % 30).padStart(2, '0')
    : '';
  cue.hidden = !visible;
  pin.style.setProperty('--intro-opacity', 1 - retreat);
  pin.style.setProperty('--retreat', retreat);
  pin.style.setProperty('--hand', p * 360 + 'deg');
  pin.style.setProperty('--played', p);
  pin.style.setProperty('--ink-level', 1 - retreat);
  pin.style.setProperty('--signature', 0.8 * (1 - retreat));
  intro.classList.toggle('covered', retreat === 1);
  return shot;
});
pause.addEventListener('click', stop);
follow.addEventListener('click', () => {
  if (!pause.hidden) {
    stop();
    return;
  }
  const start = performance.now();
  const top = hero.getBoundingClientRect().top + scrollY;
  const distance = hero.offsetHeight - pin.offsetHeight;
  pause.hidden = false;
  follow.setAttribute('aria-pressed', 'true');
  function advance(now) {
    const progress = Math.min(1, (now - start) / 9600);
    scrollTo({ top: top + progress * distance, behavior: 'instant' });
    if (progress < 1) request = requestAnimationFrame(advance);
    else stop();
  }
  request = requestAnimationFrame(advance);
});
for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'pagehide'])
  addEventListener(
    type,
    (event) => {
      if (!follow.contains(event.target)) stop();
    },
    { passive: true }
  );
cue.addEventListener('click', () => {
  video.currentTime = frame / 30;
  video.play().catch(() => video.focus());
});
