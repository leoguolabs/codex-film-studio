// Printed plates share one scroll position and a pair of overlapping exposure curves.
const section = document.querySelector('#exposure');
const room = section.querySelector('.room');
const canvas = section.querySelector('canvas');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [0, 0.49, 1];
const tabs = [...section.querySelectorAll('[data-stop]')];
const captions = [...section.querySelectorAll('.exposure-copy')];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function develop(a, b, value) {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const assets = ['train.webp', 'arches.webp', 'lamplight.webp'];
let plates;
let queued = false;
let lastStop = -1;
function cover(image, w, h, focus) {
  const k = Math.max(w / image.width, h / image.height);
  return [(w - image.width * k) * focus, (h - image.height * k) * 0.52, image.width * k, image.height * k];
}
function expose(context, image, box, opacity = 1) {
  context.globalAlpha = opacity;
  context.drawImage(image, ...box);
  context.globalAlpha = 1;
}

function print(progress, w, h, density) {
  ctx.setTransform(density, 0, 0, density, 0, 0);
  const fadeIn = develop(0.08, 0.54, progress);
  const fadeOut = develop(0.54, 0.96, progress);
  ctx.fillStyle = '#141717';
  ctx.fillRect(0, 0, w, h);
  // The luminous areas of each exposure add together on the same emulsion.
  ctx.globalCompositeOperation = 'lighter';
  const weights = [1 - fadeIn, fadeIn - fadeOut, fadeOut];
  plates.forEach((image, index) => {
    if (!weights[index]) return;
    const narrow = w < h;
    const areaHeight = narrow ? h * 0.56 : h;
    const plate = cover(image, w, areaHeight, 0.49);
    if (narrow) plate[1] += (h - areaHeight) * 0.53;
    expose(ctx, image, plate, weights[index]);
  });
  ctx.globalCompositeOperation = 'source-over';
}

function update() {
  queued = false;
  const w = room.clientWidth,
    h = room.clientHeight;
  const distance = Math.max(1, section.offsetHeight - h);
  const progress = clamp(-section.getBoundingClientRect().top / distance);
  const stop = progress < 0.28 ? 0 : progress < 0.73 ? 1 : 2;
  const visual = motion.matches ? stops[stop] : progress;
  if (plates && ctx) {
    const density = Math.min(window.devicePixelRatio || 1, 1.5, 2200 / w);
    const width = Math.round(w * density),
      height = Math.round(h * density);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    print(visual, w, h, density);
    canvas.classList.add('ready');
  }
  room.style.setProperty('--exposure', progress.toFixed(4));
  if (stop !== lastStop) {
    room.dataset.exposure = String(stop);
    for (const [i, tab] of tabs.entries()) tab.setAttribute('aria-pressed', String(i === stop));
    for (const [i, part] of captions.entries()) part.inert = i !== stop;
    lastStop = stop;
  }
}
function requestPrint() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(update);
  }
}
for (const [i, tab] of tabs.entries())
  tab.addEventListener('click', () => {
    const distance = section.offsetHeight - room.clientHeight;
    window.scrollTo({
      top: scrollY + section.getBoundingClientRect().top + Math.round(distance * stops[i]),
      behavior: motion.matches ? 'instant' : 'smooth',
    });
  });
addEventListener('scroll', requestPrint, { passive: true });
addEventListener('resize', requestPrint);
motion.addEventListener('change', requestPrint);
requestPrint();
if (ctx) {
  Promise.all(
    assets.map(
      (src) =>
        new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = new URL(src, import.meta.url);
        })
    )
  )
    .then((images) => {
      plates = images;
      requestPrint();
    })
    .catch(() => room.classList.add('still-exposure'));
}
