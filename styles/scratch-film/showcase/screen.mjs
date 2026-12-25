const journey = document.querySelector('.journey');
const gate = document.querySelector('.gate');
const stops = [...document.querySelectorAll('[data-stop]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const atlas = [{ plate: document.querySelector('.samara'), url: 'samara-movement.webp' }];
const clamp = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
let raf = 0;
function printFrame(item, frame) {
  if (!item.ready || item.frame === frame) return;
  item.plate.style.backgroundSize = '400% 400%';
  item.plate.style.backgroundPosition =
    ((frame % 4) * 100) / 3 + '% ' + (Math.floor(frame / 4) * 100) / 3 + '%';
  item.frame = frame;
}
function printStrip() {
  raf = 0;
  const bounds = journey.getBoundingClientRect();
  const travel = bounds.height - gate.offsetHeight;
  const t = motion.matches || travel <= 0 ? 0 : clamp(-bounds.top / travel);
  const feed = 0.13 * t + 0.87 * smooth((t - 0.28) / 0.44);
  gate.style.setProperty('--advance', feed.toFixed(5));
  gate.style.setProperty('--tilt', (-9 + 3 * Math.sin(Math.PI * t)).toFixed(2) + 'deg');
  printFrame(atlas[0], Math.round(clamp((t - 0.45) / 0.55) * 15));
  const current = t < 0.51 ? 0 : 1;
  stops[current].setAttribute('aria-current', 'step');
  stops[1 - current].removeAttribute('aria-current');
}
function schedulePrint() {
  if (!raf) raf = requestAnimationFrame(printStrip);
}
async function loadPlate(item) {
  if (item.loading || item.ready || motion.matches) return;
  item.loading = true;
  try {
    const image = new Image();
    image.src = item.url;
    await image.decode();
    if (motion.matches) return;
    item.plate.style.backgroundImage = 'url("' + item.url + '")';
    item.ready = true;
    schedulePrint();
  } catch {
    // A single printed cover remains visible when a movement sheet is unavailable.
  } finally {
    item.loading = false;
  }
}
function motionSetting() {
  for (const item of atlas) {
    if (motion.matches) {
      item.plate.style.removeProperty('background-image');
      item.plate.style.removeProperty('background-size');
      item.plate.style.removeProperty('background-position');
      item.ready = false;
      item.frame = undefined;
    } else {
      loadPlate(item);
    }
  }
  schedulePrint();
}
window.addEventListener('scroll', schedulePrint, { passive: true });
window.addEventListener('resize', schedulePrint);
motion.addEventListener('change', motionSetting);
motionSetting();
