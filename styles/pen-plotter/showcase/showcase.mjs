import { frameStrip, turnPages } from '../../../catalog/strip.mjs';

const stage = document.querySelector('.journey');
const draw = frameStrip(
  document.querySelector('#frames'),
  ['art/lift-0.webp', 'art/lift-1.webp', 'art/lift-2.webp', 'art/lift-3.webp'],
  3,
  3
);
const diagram = document.querySelector('#drawing').getContext('2d');
const marker = document.querySelector('#ruler-mark');
const number = document.querySelector('#plate-no');

function diagramPath(count, sample, color, width) {
  diagram.beginPath();
  for (let i = 0; i <= count; i++) {
    const [x, y] = sample(i);
    if (i === 0) diagram.moveTo(x, y);
    else diagram.lineTo(x, y);
  }
  diagram.strokeStyle = color;
  diagram.lineWidth = width;
  diagram.stroke();
}

function trace(progress) {
  const phase = Math.PI * progress;
  const profile = (i, shift) => [70 + i, 106 + 43 * Math.sin((i * 6 * Math.PI) / 460 + shift)];
  diagram.clearRect(0, 0, 600, 212);
  diagramPath(1, (i) => [70 + 460 * i, 106], '#ad9e82', 1);
  diagramPath(1, (i) => [300, 8 + 196 * i], '#ad9e82', 1);
  diagramPath(460, (i) => profile(i, 0), '#77664c', 2.5);
  diagramPath(460, (i) => profile(i, phase), '#b49f76', 2.5);
  // The red trace adds the displacements of equal-amplitude waves.
  diagramPath(460, (i) => [70 + i, profile(i, 0)[1] + profile(i, phase)[1] - 106], '#a52e1f', 3.4);
}

turnPages(stage, stage.querySelector('.sticky'), [0, 0.51, 1], (progress) => {
  const step = progress < 0.3 ? 0 : progress < 0.76 ? 1 : 2;
  marker.style.left = 'calc(' + progress * 100 + '% - ' + progress * 8 + 'px)';
  number.textContent = '0' + (step + 1);
  draw(progress);
  trace(progress);
  return step;
});
