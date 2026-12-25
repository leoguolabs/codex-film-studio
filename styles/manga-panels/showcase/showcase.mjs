const folio = document.querySelector('.folio');
const sheet = folio.querySelector('.sticky');
const pages = [...folio.querySelectorAll('[data-leaf]')];
const copies = [...folio.querySelectorAll('.leaf-copy')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [0, 1];
let active = -1;
let chosen = 0;
let pending = false;
let painted = -1;
function interval(value, start, end) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}
function draw() {
  pending = false;
  const bounds = folio.getBoundingClientRect();
  const travel = Math.max(1, bounds.height - sheet.offsetHeight);
  const p = reduced.matches ? stops[chosen] : Math.max(0, Math.min(1, -bounds.top / travel));
  if (p === painted) return;
  painted = p;

  const arrival = interval(p, 0, 0.52);
  const punch = interval(p, 0.16, 0.58);
  const contact = interval(p, 0.41, 0.81);
  const releaseHand = interval(p, 0.88, 1);
  const hit = interval(p, 0.8, 0.87);
  const css = folio.style;
  css.setProperty('--turn', 100 * p + '%');
  css.setProperty('--punch', 101 - 112 * punch + '%');
  css.setProperty('--clerk', -7 * arrival + '%');
  css.setProperty('--station-pan', 2 - 5 * arrival + '%');
  css.setProperty('--left', -34 * (1 - contact) - 10 * releaseHand + '%');
  css.setProperty('--right', 34 * (1 - contact) + 3 * releaseHand + '%');
  css.setProperty('--sound', hit);
  css.setProperty('--bite', 1.25 * hit + '%');
  css.setProperty('--pulse', 0.84 + 0.16 * hit + 0.08 * Math.sin(Math.PI * hit));
  const leaf = p < 0.38 ? 0 : 1;
  if (leaf !== active) {
    active = leaf;
    copies.forEach((copy, i) => {
      copy.hidden = i !== leaf;
    });
    pages.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === leaf));
    });
  }
}
function schedule() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(draw);
  }
}
pages.forEach((button, i) =>
  button.addEventListener('click', () => {
    chosen = i;
    if (reduced.matches) {
      draw();
      return;
    }
    const bounds = folio.getBoundingClientRect();
    window.scrollTo({
      top: scrollY + bounds.top + (bounds.height - sheet.offsetHeight) * stops[i],
      behavior: 'smooth',
    });
  })
);
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
draw();
