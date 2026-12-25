const study = [
  {
    names: { en: 'Unfold the circle', zh: '把圆环展开', ja: '輪をひらく', hi: 'घेरा खोलें' },
    start: 51.12,
    end: 46.68,
    open: 'art/ring-open.webp',
    plates: ['art/ring-0.webp', 'art/ring-1.webp', 'art/ring-2.webp', 'art/ring-3.webp'],
  },
  {
    names: { en: 'Meet in a handshake', zh: '在握手处相遇', ja: '握手で出会う', hi: 'हाथ मिलाने पर मिलन' },
    start: 28.55,
    end: 35.095,
    open: 'art/clasp-open.webp',
    plates: ['art/clasp-0.webp', 'art/clasp-1.webp', 'art/clasp-2.webp', 'art/clasp-3.webp'],
  },
];
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const motion = $('#motion'),
  pinned = $('.pinned'),
  slider = $('#scrub'),
  canvas = $('#poses');
const ctx = canvas.getContext('2d'),
  still = $('#fallback'),
  reduce = matchMedia('(prefers-reduced-motion: reduce)');
const cache = new Map(),
  nums = ['I', 'II'];
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
let frame = -1,
  language = 'en',
  scheduled = false;
function getPlate(url) {
  if (!cache.has(url)) {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      if (url === sourceFor(frame)) paint();
    };
    im.onerror = () => {
      cache.delete(url);
    };
    im.src = url;
    cache.set(url, im);
  }
  return cache.get(url);
}
function sourceFor(index) {
  if (index < 0) return '';
  return study[Math.floor(index / 64)].plates[Math.floor((index % 64) / 16)];
}
function paint() {
  const index = frame % 16,
    image = getPlate(sourceFor(frame));
  if (!image.complete || !image.naturalWidth) {
    canvas.hidden = true;
    return;
  }
  ctx.drawImage(image, (index % 4) * 720, Math.floor(index / 4) * 576, 720, 576, 0, 0, 720, 576);
  canvas.hidden = false;
  canvas.dataset.frame = String(frame);
}
function display(value, force = false) {
  const index = clamp(Math.round(value), 0, 127);
  if (index === frame && !force) return;
  const chapter = Math.floor(index / 64),
    local = index % 64,
    plate = study[chapter];
  const change = frame < 0 || chapter !== Math.floor(frame / 64);
  frame = index;
  if (change || force) {
    still.src = plate.open;
    $('#plate-name').textContent = plate.names[language] ?? plate.names.en;
    $('#plate-count').textContent = nums[chapter] + ' / II';
    $$('.stops button').forEach((b, i) => b.setAttribute('aria-current', String(i === chapter)));
  }
  const seconds = plate.start + ((plate.end - plate.start) * local) / 63;
  $('#timecode').textContent = '00:' + seconds.toFixed(2).padStart(5, '0');
  $('.ring-type').style.opacity = chapter === 0 ? String(clamp(1 - local / 15, 0, 1)) : '0';
  slider.value = index;
  slider.setAttribute('aria-valuetext', $('#plate-name').textContent + ' · ' + $('#timecode').textContent);
  slider.style.setProperty('--progress', (index / 127) * 100 + '%');
  paint();
  if (local % 16 > 8 && index < 127) getPlate(sourceFor(Math.min(127, index + 16 - (local % 16))));
}
function bounds() {
  return { top: motion.offsetTop, span: Math.max(1, motion.offsetHeight - pinned.offsetHeight) };
}
function fromScroll() {
  scheduled = false;
  if (reduce.matches) return;
  const { top, span } = bounds();
  display(((scrollY - top) / span) * 127);
}
function requestDisplay() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(fromScroll);
  }
}
function seek(index) {
  display(index);
  if (!reduce.matches) {
    const { top, span } = bounds();
    window.scrollTo({ top: top + (span * index) / 127, behavior: 'instant' });
  }
}
addEventListener('scroll', requestDisplay, { passive: true });
addEventListener('resize', requestDisplay);
reduce.addEventListener('change', requestDisplay);
slider.addEventListener('input', () => seek(Number(slider.value)));
$$('[data-stop]').forEach((b) => (b.onclick = () => seek(Number(b.dataset.stop))));

function localize() {
  language = document.documentElement.lang.split('-')[0];
  display(Math.max(frame, 0), true);
}
document.addEventListener('exhibit-language', localize);
localize();
requestDisplay();
