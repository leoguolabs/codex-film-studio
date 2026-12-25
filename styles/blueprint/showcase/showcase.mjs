import { turnPages } from '../../../catalog/strip.mjs';

const pin = document.querySelector('.pinned');
turnPages(document.querySelector('.journey'), pin, [0, 1], (progress) => {
  const tilt = progress * progress * (3 - 2 * progress);
  pin.style.setProperty('--p', progress);
  pin.style.setProperty('--board', 0.16 + tilt * 0.84);
  pin.style.setProperty('--light', tilt);
  return progress < 0.5 ? 0 : 1;
});
