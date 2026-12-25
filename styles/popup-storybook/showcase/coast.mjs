import { turnPages } from '../../../catalog/strip.mjs';
import { mountBook } from './book.mjs';
const stage = document.querySelector('#book');
const pin = stage.querySelector('.pin');
let progress = 0;
let paint;
turnPages(stage, pin, [0, 0.46, 0.942], (p) => {
  progress = p;
  pin.style.setProperty('--progress', 0.025 + 0.975 * p);
  paint?.(p);
  return p < 0.33 ? 0 : p < 0.794 ? 1 : 2;
});
mountBook(stage.querySelector('canvas'))
  .then((draw) => {
    paint = draw;
    draw(progress);
    stage.querySelector('.atlas').classList.add('ready');
  })
  .catch(() => {
    /* Leave the cover visible if the paper artwork is unavailable. */
  });
