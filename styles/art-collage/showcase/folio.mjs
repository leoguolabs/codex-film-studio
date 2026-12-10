// The three paper scenes and the projection share one horizontal camera.
// A short hold on the exercise gives the cover strip time to peel back.
const stops = [0, 1, 2, 3.6];
const roll = document.querySelector('.roll');
const aperture = roll.querySelector('.aperture');
const leaves = [...roll.querySelectorAll('.leaf')];
const links = [...roll.querySelectorAll('.fold-link')];
const strip = roll.querySelector('.cover-strip');
const answer = roll.querySelector('#worked-answer');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const shortWindow = matchMedia('(max-height: 470px)');
const clamp = value => Math.max(0, Math.min(1, value));
let queued = false;
let manualPeel = null;
let lastPosition = -1;

function horizontal() {
  return document.documentElement.classList.contains('unrolled');
}
function draw() {
  queued = false;
  const mast = document.querySelector('.print-head').offsetHeight;
  const distance = Math.max(1, roll.offsetHeight - aperture.offsetHeight);
  const progress = clamp((mast - roll.getBoundingClientRect().top) / distance);
  const position = progress * stops.at(-1);
  const pan = position <= 2 ? position : 2 + clamp(position - 2.6);
  if (Math.abs(position - lastPosition) > .012) manualPeel = null;
  lastPosition = position;
  const peel = manualPeel ?? (horizontal() ? clamp((position - 2) / .56) : 0);
  roll.style.setProperty('--peel', peel.toFixed(4));
  strip.setAttribute('aria-expanded', String(peel > .5));
  answer.setAttribute('aria-hidden', String(peel <= .5));
  let active = 0;
  if (horizontal()) {
    active = Math.round(pan);
    roll.style.setProperty('--pan', (-pan * 100).toFixed(3) + '%');
    roll.style.setProperty('--read', progress.toFixed(4));
  } else {
    leaves.forEach((leaf, i) => {
      if (leaf.getBoundingClientRect().top < innerHeight / 2) active = i;
    });
  }
  leaves.forEach((leaf, i) => {
    leaf.inert = horizontal() && i !== active;
    if (horizontal()) leaf.style.setProperty('--drift', Math.max(-1, Math.min(1, pan - i)).toFixed(3));
    else leaf.style.removeProperty('--drift');
    links[i].setAttribute('aria-current', String(i === active));
  });
}
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(draw);
}
function measure() {
  document.documentElement.style.setProperty('--mast', document.querySelector('.print-head').offsetHeight + 'px');
  document.documentElement.classList.toggle('unrolled', !reduced.matches && !shortWindow.matches);
  draw();
}
function turn(index) {
  if (horizontal()) {
    const distance = roll.offsetHeight - aperture.offsetHeight;
    const top = scrollY + roll.getBoundingClientRect().top - document.querySelector('.print-head').offsetHeight;
    scrollTo({top:top + distance * stops[index] / stops.at(-1), behavior:'instant'});
  } else {
    leaves[index].scrollIntoView({block:'start',behavior:'instant'});
  }
  draw();
}
export function showScreen() {
  turn(leaves.length - 1);
}
function locateBookmark() {
  const id = location.hash.slice(1);
  const index = leaves.findIndex(leaf => leaf.id === id);
  if (index >= 0) {
    turn(index);
    return;
  }
  const target = id && document.getElementById(id);
  if (target) {
    const drawer = target.closest('.drawer');
    if (drawer) drawer.open = true;
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const index = leaves.findIndex(leaf => '#' + leaf.id === link.hash);
  if (index < 0) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  turn(index);
  if (index === leaves.length - 1 && !link.classList.contains('fold-link')) {
    leaves[index].querySelector('video').focus({preventScroll:true});
  }
});
strip.addEventListener('click', () => {
  manualPeel = strip.getAttribute('aria-expanded') === 'true' ? 0 : 1;
  draw();
});
measure();
new ResizeObserver(measure).observe(document.querySelector('.print-head'));
reduced.addEventListener('change', measure);
shortWindow.addEventListener('change', measure);
addEventListener('resize', measure);
addEventListener('scroll', schedule, {passive:true});
addEventListener('hashchange', locateBookmark);
if (location.hash) requestAnimationFrame(locateBookmark);
