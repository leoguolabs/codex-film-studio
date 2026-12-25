const byId = (id) => document.getElementById(id);
const stage = byId('matinee'),
  canvas = byId('frames'),
  ctx = canvas.getContext('2d');
const clamp = (n) => Math.max(0, Math.min(1, n));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const sheets = ['dot-0.webp', 'dot-1.webp'].map((src) => {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = () => {
    drawn = -1;
    schedule();
  };
  image.src = src;
  return image;
});
let drawn = -1,
  scheduled = false;
function project() {
  scheduled = false;
  const sticky = stage.querySelector('.sticky');
  const progress = motion.matches
    ? 0
    : clamp(
        (document.querySelector('.mast').offsetHeight - stage.getBoundingClientRect().top) /
          Math.max(1, stage.clientHeight - sticky.clientHeight)
      );
  const reveal = clamp((progress - 0.025) / 0.17);
  const position = Math.min(47, Math.floor(clamp((progress - 0.18) / 0.8) * 48));
  stage.style.setProperty('--fade', 1 - reveal);
  stage.style.setProperty('--projection', reveal);
  stage.style.setProperty('--lift', -28 * reveal + 'px');
  stage.style.setProperty('--part', 95 * reveal + '%');
  stage.style.setProperty('--swing', 34 * reveal + 'deg');
  stage.style.setProperty('--turn', progress * 950 + 'deg');
  stage.style.setProperty('--fill', progress * 100 + '%');
  stage.classList.toggle('projecting', reveal > 0.95);
  const opening = stage.querySelector('.opening'),
    projection = stage.querySelector('.projection');
  opening.inert = reveal > 0.95;
  projection.setAttribute('aria-hidden', String(reveal < 0.5));
  byId('counter').textContent = String(reveal ? position + 1 : 0).padStart(2, '0') + ' / 48';
  if (position === drawn) return;
  const image = sheets[Math.floor(position / 24)];
  if (!image.complete || !image.naturalWidth) return;
  const cell = position % 24;
  ctx.drawImage(image, (cell % 6) * 400, Math.floor(cell / 6) * 300, 400, 300, 0, 0, 400, 300);
  drawn = position;
}
function schedule() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(project);
  }
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
motion.addEventListener('change', schedule);
schedule();
