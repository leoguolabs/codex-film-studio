import { frameStrip } from '../../../catalog/strip.mjs';

const $ = (selector) => document.querySelector(selector);
const stage = $('.night');
const flight = $('#flight');
const scrub = $('#scrub');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const local = $('#screening').dataset.passages;
const sheets = local?.split(' ') ?? ['passage-1.webp', 'passage-2.webp', 'passage-3.webp'];
const draw = frameStrip($('#swarm'), sheets);
const names = {
  en: ['Approach', 'Reach', 'Catch'],
  zh: ['进弯', '伸臂', '接邮'],
  ja: ['接近', '腕を伸ばす', '受け取る'],
  hi: ['मोड़', 'बाँह बढ़ी', 'थैला मिला'],
};
let manualProgress = 0;
let progress = 0;
let scheduled = false;
function compose() {
  scheduled = false;
  const rect = flight.getBoundingClientRect();
  progress = reduced.matches
    ? manualProgress
    : Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - stage.offsetHeight)));
  scrub.value = String(Math.round(progress * 100));

  stage.style.setProperty('--p', progress.toFixed(4));
  const part = Math.min(2, Math.floor(progress * 3));
  const code = document.documentElement.lang.split('-')[0];
  $('#phase-name').textContent = (names[code] || names.en)[part];
  $('#phase-count').textContent = ['I / III', 'II / III', 'III / III'][part];
  draw(progress);
}
scrub.addEventListener('input', () => {
  const value = Number(scrub.value) / 100;
  if (reduced.matches) {
    manualProgress = value;
    compose();
    return;
  }
  const top = scrollY + flight.getBoundingClientRect().top;
  window.scrollTo({ top: top + value * (flight.offsetHeight - stage.offsetHeight), behavior: 'instant' });
});
function requestCompose() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(compose);
  }
}
addEventListener('scroll', requestCompose, { passive: true });
addEventListener('resize', requestCompose);
reduced.addEventListener('change', requestCompose);

document.addEventListener('exhibit-language', requestCompose);
compose();
