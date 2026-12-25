import { frameStrip, turnPages } from '../../../catalog/strip.mjs';

const stage = document.querySelector('#press');
const pin = stage.querySelector('.worktable');
const draw = frameStrip(stage.querySelector('canvas'), ['art/gallop.webp'], 4, 3);
const number = stage.querySelector('#plate');
// The historical sheet has eleven poses and one empty cell. End on
// exposure three, where there is daylight under every hoof.
turnPages(stage, pin, [0, 0.93], (progress) => {
  const phase = Math.min(1, progress / 0.79);
  const exposure = Math.floor(phase * 24) % 11;
  draw((exposure + 0.5) / 12);
  number.textContent = String(exposure + 1).padStart(2, '0');
  pin.style.setProperty('--travel', progress);
  pin.style.setProperty('--run', -3 + 6 * phase + '%');
  pin.style.setProperty('--mount-angle', -5 + 5 * phase + 'deg');
  return phase === 1 ? 1 : 0;
});
