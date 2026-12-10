// The camera rests at each fold. Scroll spent on the rest moves the paper
// within the scene; the next unit of scroll carries the camera to the next fold.
const folds = [
  { arrive: 0, leave: .40 },
  { arrive: 1.40, leave: 1.94 },
  { arrive: 2.94, leave: 3.58 },
  { arrive: 4.58, leave: 4.83 }
];
const duration = folds.at(-1).leave;
const roll = document.querySelector('.roll');
const aperture = roll.querySelector('.aperture');
const leaves = [...roll.querySelectorAll('.leaf')];
const links = [...roll.querySelectorAll('.fold-link')];
const strip = roll.querySelector('.cover-strip');
const toggle = roll.querySelector('.answer-toggle');
const answer = roll.querySelector('#worked-answer');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const shortWindow = matchMedia('(max-height: 470px)');
const clamp = value => Math.max(0, Math.min(1, value));
let queued = false;
let manualPeel = null;
let manualAt = 0;
let position = 0;

function horizontal() {
  return document.documentElement.classList.contains('unrolled');
}
function draw() {
  queued = false;
  const mast = document.querySelector('.print-head').offsetHeight;
  const bounds = roll.getBoundingClientRect();
  const apertureHeight = aperture.offsetHeight;
  const distance = Math.max(1, roll.offsetHeight - apertureHeight);
  const progress = clamp((mast - bounds.top) / distance);
  const visibleHeight = Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, mast);
  position = progress * duration;
  const panning = horizontal();
  let pan = 0;
  for (let i = 0; i < folds.length - 1; i++) pan += clamp(position - folds[i].leave);
  if (panning && Math.abs(position - manualAt) > .05) manualPeel = null;
  const notebook = folds[2];
  const peel = manualPeel ?? (panning ? clamp((position - notebook.arrive) / (notebook.leave - notebook.arrive)) : 0);
  strip.classList.toggle('hand-lifted', manualPeel !== null);
  roll.style.setProperty('--peel', peel.toFixed(4));
  toggle.setAttribute('aria-expanded', String(peel > .5));
  answer.setAttribute('aria-hidden', String(peel <= .5));
  let active = 0;
  if (panning) {
    active = Math.round(pan);
    roll.style.setProperty('--pan', (-pan * 100).toFixed(3) + '%');
    roll.style.setProperty('--read', progress.toFixed(4));
  } else {
    leaves.forEach((leaf, i) => {
      if (leaf.getBoundingClientRect().top < innerHeight / 2) active = i;
    });
  }
  leaves.forEach((leaf, i) => {
    let exposure;
    if (panning) {
      exposure = Math.min(1 - Math.abs(pan - i), visibleHeight / apertureHeight);
      const {arrive, leave} = folds[i];
      leaf.style.setProperty('--handle', clamp((position - arrive) / (leave - arrive)).toFixed(3));
      leaf.style.setProperty('--drift', Math.max(-1, Math.min(1, pan - i)).toFixed(3));
    } else {
      const rect = leaf.getBoundingClientRect();
      exposure = (Math.min(rect.bottom, innerHeight) - Math.max(rect.top, mast)) /
        Math.min(rect.height, innerHeight - mast);
      leaf.style.removeProperty('--handle');
      leaf.style.removeProperty('--drift');
    }
    // Cock the paper just offstage, release it once there is room to see it.
    // It stays pasted down until the whole fold has left the aperture.
    if (reduced.matches || exposure <= .02) {
      if (leaf.dataset.paper) delete leaf.dataset.paper;
    } else if (leaf.dataset.paper !== 'pressed') {
      const state = exposure >= .68 ? 'pressed' : 'waiting';
      if (leaf.dataset.paper !== state) leaf.dataset.paper = state;
    }
    leaf.inert = panning && i !== active;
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
    scrollTo({top:top + distance * folds[index].arrive / duration, behavior:'instant'});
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
  const repeat = link.classList.contains('fold-link') && link.getAttribute('aria-current') === 'true';
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  turn(index);
  if (repeat && !reduced.matches) {
    for (const animation of leaves[index].getAnimations({subtree:true})) {
      if ('animationName' in animation) animation.currentTime = 0;
    }
  }
  if (index === leaves.length - 1 && !link.classList.contains('fold-link')) {
    leaves[index].querySelector('video').focus({preventScroll:true});
  }
});
toggle.addEventListener('click', () => {
  manualAt = position;
  manualPeel = toggle.getAttribute('aria-expanded') === 'true' ? 0 : 1;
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
