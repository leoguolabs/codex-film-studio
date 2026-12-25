import { turnPages, frameStrip } from '../../../catalog/strip.mjs';
const $ = (selector) => document.querySelector(selector);
const revision = new URL(import.meta.url).searchParams.get('v');
function asset(file) {
  const url = new URL(file, import.meta.url);
  if (revision && url.origin === location.origin) url.searchParams.set('v', revision);
  return url.href;
}
const journey = $('#folio'),
  holder = $('.pinned'),
  cover = $('.cover-copy');
const medallion = $('.medallion'),
  illumination = $('.illumination');
const emblem = $('#emblem'),
  metal = emblem.getContext('2d');
const exposure = document.createElement('canvas');
exposure.width = exposure.height = 1100;

const glaze = exposure.getContext('2d');
const draw = frameStrip(
  $('#picture'),
  [0, 1, 2, 3].map((i) => asset('heron-leaf-' + i + '.webp')),
  4,
  3
);
const art = new Map();
const coverArt = ['oriel.webp', 'heron-poster.webp', 'oriel-metal.webp'];
let position = 0;
const clamp = (value) => Math.max(0, Math.min(1, value));
const along = (p, first, last) => clamp((p - first) / (last - first));
const ease = (value) => value * value * (3 - 2 * value);

for (const file of coverArt) {
  const image = new Image();
  image.onload = () => {
    art.set(file, image);
    illuminate(position);
  };
  image.src = asset(file);
}
function illuminate(p) {
  const [base, heron, mask] = coverArt.map((file) => art.get(file));
  if (!base || !heron || !mask) return;
  metal.clearRect(0, 0, 1100, 1100);
  metal.drawImage(base, 0, 0);
  // The four lobes leave the ruled gold border visible.
  metal.save();
  metal.beginPath();
  for (const [x, y] of [
    [550, 380],
    [720, 550],
    [550, 720],
    [380, 550],
  ]) {
    metal.moveTo(x + 171, y);
    metal.arc(x, y, 171, 0, 2 * Math.PI);
  }
  metal.clip();
  const width = 1440 + 100 * along(p, 0, 0.4);
  const height = (width * heron.naturalHeight) / heron.naturalWidth;
  metal.drawImage(heron, 550 - width * 0.425, 550 - height * 0.5, width, height);
  metal.restore();
  // The light is clipped to the artist’s metal plate, leaving the mineral wash matte.
  const x = 140 + 1100 * ease(along(p, 0, 0.31));
  glaze.clearRect(0, 0, 1100, 1100);
  const beam = glaze.createLinearGradient(x - 110, 600, x + 145, 510);
  beam.addColorStop(0, 'rgba(255,237,180,0)');
  beam.addColorStop(0.46, 'rgba(255,231,166,.70)');
  beam.addColorStop(0.57, 'rgba(255,248,208,.92)');
  beam.addColorStop(1, 'rgba(255,225,169,0)');
  glaze.fillStyle = beam;
  glaze.fillRect(0, 0, 1100, 1100);
  glaze.globalCompositeOperation = 'destination-in';
  glaze.drawImage(mask, 0, 0);
  glaze.globalCompositeOperation = 'source-over';
  metal.globalCompositeOperation = 'screen';
  metal.drawImage(exposure, 0, 0);
  metal.globalCompositeOperation = 'source-over';
  emblem.style.opacity = '1';
  $('.plate-fallback').style.visibility = 'hidden';
}

turnPages(journey, holder, [0, 0.96], (p) => {
  position = p;
  const open = ease(along(p, 0.21, 0.39));
  if (open < 1) illuminate(p);
  // The final contact print has a single exposed cell.
  draw((along(p, 0.335, 1) * 36) / 48);
  medallion.style.opacity = cover.style.opacity = String(1 - open);
  medallion.style.transform = 'translate(-50%,-50%) scale(' + (1 + p * 0.76) + ')';
  cover.inert = open > 0.6;
  illumination.style.opacity = String(open);
  return open < 0.5 ? 0 : 1;
});
