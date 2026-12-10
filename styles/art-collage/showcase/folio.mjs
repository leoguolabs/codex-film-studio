// A paper run is wider than its sheet. While the sheet rests against the
// left edge, that extra travel moves the cutouts within the composition.
const aperture = document.querySelector('.aperture');
const binding = document.querySelector('.binding');
const runs = [...aperture.querySelectorAll('.paper-run')];
const leaves = runs.map(run => run.querySelector('.leaf'));
const holds = [.40, .54, .64];
const links = [...document.querySelectorAll('.fold-link')];
const screen = document.querySelector('#film');
const mast = document.querySelector('.print-head');
const strip = aperture.querySelector('.cover-strip');
const toggle = aperture.querySelector('.answer-toggle');
const answer = aperture.querySelector('#worked-answer');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0, Math.min(1, value));
let queued = false;
let manualPeel = null;
let manualAt = 0;
let measuredWidth = 0;
let staticPaper = reduced.matches;
let lastFraction = 0;
let lastFold = 0;

function draw() {
  queued = false;
  const view = aperture.getBoundingClientRect();
  const width = aperture.clientWidth;
  const left = aperture.scrollLeft;
  const visibleHeight = clamp((Math.min(view.bottom, innerHeight) - Math.max(view.top, mast.offsetHeight)) / view.height);
  const max = aperture.scrollWidth - width;
  const fraction = max ? left / max : 0;
  binding.style.setProperty('--read', fraction);
  if (Math.abs(left - manualAt) > width * .05) manualPeel = null;

  let active;
  runs.forEach((run, i) => {
    const leaf = leaves[i];
    const offset = left - run.offsetLeft;
    const hold = run.offsetWidth - width;
    const handling = hold > 0 ? clamp(offset / hold) : 0;
    const drift = (offset - Math.max(0, Math.min(offset, hold))) / width;
    const exposure = 1 - Math.abs(drift);
    leaf.style.setProperty('--handle', handling.toFixed(3));
    leaf.style.setProperty('--drift', Math.max(-1, Math.min(1, drift)).toFixed(3));
    if (reduced.matches || Math.min(exposure, visibleHeight) <= .02) {
      if (leaf.dataset.paper) delete leaf.dataset.paper;
    } else if (leaf.dataset.paper !== 'pressed') {
      leaf.dataset.paper = Math.min(exposure, visibleHeight) >= .68 ? 'pressed' : 'waiting';
    }
    if (exposure >= .5) active = leaf;
    if (leaf.id === 'recall') {
      const peel = manualPeel ?? handling;
      leaf.style.setProperty('--peel', peel.toFixed(4));
      strip.classList.toggle('hand-lifted', manualPeel !== null);
      toggle.setAttribute('aria-expanded', String(peel > .5));
      answer.setAttribute('aria-hidden', String(peel <= .5));
    }
  });
  const watching = screen.getBoundingClientRect().top <= mast.offsetHeight + 2;
  if (width === measuredWidth && reduced.matches === staticPaper && active) {
    lastFold = leaves.indexOf(active);
    lastFraction = fraction;
  }
  for (const leaf of leaves) leaf.inert = leaf !== active;
  for (const link of links) {
    link.setAttribute('aria-current', String(link.hash === '#' + (watching ? 'film' : active?.id)));
  }
}
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(draw);
}
function measure() {
  document.documentElement.style.setProperty('--mast', mast.offsetHeight + 'px');
  runs.forEach((run, i) => run.style.setProperty('--rest', reduced.matches ? '0%' : (holds[i] * 100) + '%'));
  if (staticPaper !== reduced.matches) {
    aperture.scrollLeft = runs[lastFold].offsetLeft;
  } else if (measuredWidth && measuredWidth !== aperture.clientWidth) {
    aperture.scrollLeft = lastFraction * (aperture.scrollWidth - aperture.clientWidth);
  }
  measuredWidth = aperture.clientWidth;
  staticPaper = reduced.matches;
  draw();
}
function turn(index) {
  aperture.scrollLeft = runs[index].offsetLeft;
  aperture.scrollIntoView({block:'start', behavior:'instant'});
  draw();
}
export function showScreen() {
  screen.scrollIntoView({block:'start', behavior:'instant'});
  draw();
}
function locateBookmark() {
  const id = location.hash.slice(1);
  const index = leaves.findIndex(leaf => leaf.id === id);
  if (index >= 0) return turn(index);
  const target = id && document.getElementById(id);
  if (target) {
    const drawer = target.closest('.drawer, details');
    if (drawer) drawer.open = true;
    target.scrollIntoView({block:'start', behavior:'instant'});
  }
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const index = leaves.findIndex(leaf => '#' + leaf.id === link.hash);
  if (index < 0) return;
  event.preventDefault();
  const repeat = link.getAttribute('aria-current') === 'true';
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  turn(index);
  if (repeat && !reduced.matches) {
    for (const animation of leaves[index].getAnimations({subtree:true})) {
      if ('animationName' in animation) animation.currentTime = 0;
    }
  }
});
// The scroll wheel over the binding turns the folds. Over the artwork it
// scrolls down to the film; Shift + wheel and horizontal swipes turn the paper.
function turnWithWheel(event) {
  if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  if (event.currentTarget === aperture && !event.shiftKey) return;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? aperture.clientHeight : 1;
  const distance = event.deltaY * unit * aperture.clientWidth / aperture.clientHeight;
  const next = Math.max(0, Math.min(aperture.scrollWidth - aperture.clientWidth, aperture.scrollLeft + distance));
  if (Math.abs(next - aperture.scrollLeft) < 1) return;
  event.preventDefault();
  aperture.scrollLeft = next;
}
binding.addEventListener('wheel', turnWithWheel, {passive:false});
aperture.addEventListener('wheel', turnWithWheel, {passive:false});
toggle.addEventListener('click', () => {
  manualAt = aperture.scrollLeft;
  manualPeel = toggle.getAttribute('aria-expanded') === 'true' ? 0 : 1;
  draw();
});
const tapeObserver = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && !reduced.matches) screen.dataset.paper = 'pressed';
  else delete screen.dataset.paper;
}, {threshold:.3});
tapeObserver.observe(screen);
measure();
const observer = new ResizeObserver(measure);
observer.observe(mast);
observer.observe(aperture);
reduced.addEventListener('change', measure);
aperture.addEventListener('scroll', schedule, {passive:true});
addEventListener('scroll', schedule, {passive:true});
addEventListener('hashchange', locateBookmark);
if (location.hash) requestAnimationFrame(locateBookmark);
