import { frameStrip, turnPages } from '../../../catalog/strip.mjs';
const hero = document.querySelector('#overture');
const windowFrame = hero.querySelector('.glass');
const sheets = document.querySelector('#screening').dataset.passages?.split(' ') || [
  'passage-1.webp',
  'passage-2.webp',
  'passage-3.webp',
];
const draw = frameStrip(windowFrame.querySelector('canvas'), sheets);
turnPages(hero, hero.querySelector('.pin'), [0, 0.47, 0.86], (progress) => {
  draw(progress);
  hero.querySelector('.case').style.setProperty('--lean', 1.8 - 3.6 * progress + 'deg');
  hero.querySelector('.scroll-rule i').style.width = 16 + progress * 84 + '%';
  return Math.min(2, Math.floor(progress * 3));
});
