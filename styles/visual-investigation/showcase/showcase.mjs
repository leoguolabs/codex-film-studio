const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const journey = $('#journey');
const stage = $('.stage');
const scenes = all('.scene');
const steps = all('[data-step]');
const mars = $('.mars-print'),
  rear = $('.rear');
const circle = $('.mars-ink .trace'),
  leader = $('.mars-ink .leader');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const limit = (n) => Math.max(0, Math.min(1, n));
function ramp(n, from, to) {
  const x = limit((n - from) / (to - from));
  return x * x * (3 - 2 * x);
}
let raf = 0;
function paint() {
  raf = 0;
  if (reduced.matches) return;
  const p = limit(-journey.getBoundingClientRect().top / (journey.offsetHeight - stage.offsetHeight));

  const inspect = ramp(p, 0.025, 0.9);
  mars.style.transform =
    'translate(' +
    -8 * inspect +
    '%,' +
    (-42 - 10 * inspect) +
    '%) rotate(' +
    (5 - 7 * inspect) +
    'deg) scale(' +
    (1 + 0.13 * inspect) +
    ')';
  rear.style.transform =
    'translate(' + 9 * inspect + '%,' + (-85 - 13 * inspect) + '%) rotate(' + (-9 + 5 * inspect) + 'deg)';
  rear.style.opacity = 1 - 0.45 * inspect;
  circle.style.strokeDashoffset = 0.8 * (1 - ramp(p, 0.05, 0.67));
  leader.style.strokeDashoffset = 1 - ramp(p, 0.53, 0.9);
  const read = ramp(p, 0.24, 0.54);
  const weights = [1 - read, read];
  const active = weights.indexOf(Math.max(...weights));
  scenes.forEach((scene, i) => {
    scene.style.visibility = weights[i] > 0 ? 'visible' : 'hidden';
    scene.style.opacity = weights[i];
    scene.style.transform = 'translateY(' + (i < active ? -1 : 1) * (1 - weights[i]) * 14 + 'px)';
    scene.inert = i !== active;
    scene.setAttribute('aria-hidden', String(i !== active));
  });
  steps.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
}
function requestPaint() {
  if (!raf) raf = requestAnimationFrame(paint);
}
function configure() {
  root.classList.toggle('animated', !reduced.matches);
  if (reduced.matches) {
    scenes.forEach((el) => {
      el.removeAttribute('style');
      el.inert = false;
      el.removeAttribute('aria-hidden');
    });
    steps.forEach((el) => el.removeAttribute('aria-current'));
  } else paint();
}
configure();
reduced.addEventListener('change', configure);
addEventListener('resize', requestPaint);
addEventListener('scroll', requestPaint, { passive: true });

const stops = { '#journey': 0, '#mars-study': 0.93 };
function goToStudy(hash, smooth) {
  if (!(hash in stops) || reduced.matches) return false;
  const start = journey.getBoundingClientRect().top + scrollY;
  scrollTo({
    top: start + stops[hash] * (journey.offsetHeight - stage.offsetHeight),
    behavior: smooth ? 'smooth' : 'instant',
  });
  return true;
}
all('.steps a,.scroll-cue').forEach((el) =>
  el.addEventListener('click', (event) => {
    if (goToStudy(el.hash, true)) {
      event.preventDefault();
      history.replaceState(null, '', el.hash);
    }
  })
);
if (location.hash in stops) addEventListener('load', () => goToStudy(location.hash, false), { once: true });
