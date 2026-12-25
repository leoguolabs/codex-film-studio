import { turnPages } from '../../../catalog/strip.mjs';
const $ = (selector) => document.querySelector(selector);
const clamp = (n) => Math.max(0, Math.min(1, n));
const journey = $('.journey'),
  pinned = $('.pinned'),
  mount = $('.mount');
const glass = $('.glass'),
  specimen = $('.specimen img'),
  toggle = $('.lens-toggle');
let locked = false;
function lensAt(x, y) {
  const w = specimen.offsetWidth,
    h = specimen.offsetHeight;
  const host = specimen.offsetParent;
  const lx = host.offsetLeft + specimen.offsetLeft + w * x,
    ly = host.offsetTop + specimen.offsetTop + h * y;
  glass.classList.add('on');
  glass.style.left = lx + 'px';
  glass.style.top = ly + 'px';
  const radius = glass.clientWidth / 2,
    zoom = 2.25;
  glass.style.backgroundImage = 'url("' + specimen.currentSrc + '")';
  glass.style.backgroundSize = w * zoom + 'px ' + h * zoom + 'px';
  glass.style.backgroundPosition = radius - w * x * zoom + 'px ' + (radius - h * y * zoom) + 'px';
}

let phase = 0;
function followLens(progress) {
  mount.style.setProperty('--arrive', clamp(progress * 3));
  phase = progress < 0.17 ? 0 : progress < 0.58 ? 1 : 2;
  $('#counter').textContent = ['I', 'II', 'III'][phase] + ' / III';
  const slide = clamp((progress - 0.44) / 0.52);
  const eased = slide * slide * (3 - 2 * slide);
  if (locked) lensAt(0.69, 0.47);
  else if (phase) lensAt(0.432 + 0.41 * eased, 0.34 - 0.02 * eased + 0.31 * eased * eased);
  else glass.classList.remove('on');
  return phase;
}

function move(event) {
  if (locked || event.pointerType !== 'mouse') return;
  lensAt(clamp(event.offsetX / specimen.offsetWidth), clamp(event.offsetY / specimen.offsetHeight));
}
specimen.addEventListener('pointermove', move);
specimen.addEventListener('pointerleave', () => {
  if (!locked && !phase) glass.classList.remove('on');
});
function lockLens() {
  locked = !locked;
  toggle.setAttribute('aria-pressed', String(locked));
  if (locked) lensAt(0.69, 0.47);
  else glass.classList.remove('on');
}
toggle.addEventListener('click', lockLens);
specimen.addEventListener('click', lockLens);
turnPages(journey, pinned, [0, 0.39, 0.91], followLens);
