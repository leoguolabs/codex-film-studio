import { frameStrip, turnPages } from '../../../catalog/strip.mjs';

const stage = document.querySelector('.journey');
const sheets = ['art/turn-0.webp', 'art/turn-1.webp', 'art/turn-2.webp', 'art/turn-3.webp'];
const draw = frameStrip(document.querySelector('#paper-canvas'), sheets, 3, 3);
const counter = document.getElementById('level');

turnPages(stage, stage.querySelector('.pinned'), [0, 0.52, 1], (progress) => {
  draw(progress);
  stage.style.setProperty('--lift', progress * 100 + '%');
  counter.textContent = String(Math.min(36, 1 + Math.floor(progress * 36))).padStart(2, '0') + ' / 36';
  return progress < 12 / 36 ? 0 : progress < 23 / 36 ? 1 : 2;
});
