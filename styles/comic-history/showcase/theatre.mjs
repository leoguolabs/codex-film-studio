const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const journey = $('.journey');
const sticky = $('.sticky');
const stage = $('.stage');
const acts = all('[data-act]');
const stops = all('[data-stop]');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const restingPoints = [0, 1];
const clamp = (value) => Math.min(1, Math.max(0, value));
function ease(value, start, end) {
  const x = clamp((value - start) / (end - start));
  return x * x * (3 - 2 * x);
}
let manual = 0;
let pending = false;
function travel() {
  pending = false;
  const length = journey.offsetHeight - sticky.offsetHeight;
  const t = still.matches || length < 5 ? manual : clamp(-journey.getBoundingClientRect().top / length);

  const road = ease(t, 0.26, 0.5);
  const cross = ease(t, 0.12, 0.52);
  const drive = ease(t, 0.68, 1);
  const change = Math.sin(Math.PI * cross);
  const opacity = [1 - road, road];
  const current = opacity.indexOf(Math.max(...opacity));
  acts.forEach((act, i) => {
    act.style.opacity = opacity[i];
    act.style.transform = 'translateY(' + (1 - opacity[i]) * (i < current ? -12 : 12) + 'px)';
    act.inert = i !== current;
    act.setAttribute('aria-hidden', String(i !== current));
    stops[i].setAttribute('aria-current', i === current ? 'step' : 'false');
  });
  const props = {
    '--cab-x': 41 + 17 * cross + '%',
    '--cab-y': 58 - 12 * cross - 22 * drive + '%',
    '--car-x': 56 - 17 * cross + '%',
    '--car-y': 12 + 11 * cross + 26 * drive + '%',
    '--cab-turn': 17 * change + 'deg',
  };
  for (const [name, value] of Object.entries(props)) stage.style.setProperty(name, value);
  stage.dataset.chapter = current;
}
function schedule() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(travel);
  }
}
stops.forEach((stop, i) =>
  stop.addEventListener('click', () => {
    manual = restingPoints[i];
    const length = journey.offsetHeight - sticky.offsetHeight;
    if (length >= 5 && !still.matches) {
      scrollTo({
        top: scrollY + journey.getBoundingClientRect().top + manual * length,
        behavior: 'smooth',
      });
    } else travel();
  })
);
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
still.addEventListener('change', schedule);
travel();
