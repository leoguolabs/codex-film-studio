import { mountLight } from './light.mjs';

const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const clamp = (value) => Math.max(0, Math.min(1, value));
const journey = one('#light'),
  hall = one('.hall'),
  sun = one('#sun');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stops = all('[data-stop]');
const verses = [
  {
    en: 'At low tide, Pip looks for lost things. Tonight, the sea brings her the moon.',
    zh: '退潮时，皮普总去找遗失的东西。今晚，大海送来了一轮月亮。',
    ja: '引き潮に落とし物を探すピップ。今夜、海が届けたのは月だった。',
    hi: 'भाटे में पिप खोई चीज़ें ढूँढ़ती है। आज रात समंदर उसके लिए चाँद लाया है।',
  },
  {
    en: 'At the touch of Pip’s bill, the moon comes apart in seven pieces.',
    zh: '蛎鹬的喙轻轻一点，月影碎成七片。',
    ja: 'ピップの嘴が触れると、月は七つのかけらに分かれます。',
    hi: 'पिप की चोंच छूते ही चाँद सात चमकते टुकड़ों में बिखर जाता है।',
  },

  {
    en: 'Pip holds still. Seven pieces drift back into one moon.',
    zh: '皮普屏住呼吸。七片碎银慢慢合成了一轮月亮。',
    ja: 'ピップは動きを止めた。七つのかけらが寄り合い、一つの月に戻る。',
    hi: 'पिप चुपचाप खड़ी रहती है। सात टुकड़े बहते हुए फिर से एक चाँद बन जाते हैं।',
  },
  {
    en: 'Look down. There, between the joints in the stone, the windows shine again.',
    zh: '低头看。石板的接缝之间，三扇彩窗又亮了起来。',
    ja: '足元を見てください。石畳の目地のあいだに、窓が再び輝いています。',
    hi: 'नीचे देखें। पत्थरों की दरारों के बीच, खिड़कियाँ फिर से चमक उठती हैं।',
  },
];

let lang = document.documentElement.lang.split('-')[0];
let progress = 0,
  cue = -1,
  drawLight,
  scheduled = false;
function updateCue(force = false) {
  const index = progress < 0.18 ? 0 : progress < 0.53 ? 1 : progress < 0.86 ? 2 : 3;
  if (cue !== index || force) {
    cue = index;
    one('#verse').textContent = verses[index][lang] ?? verses[index].en;
    stops.forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
  }
  sun.value = String(Math.round(progress * Number(sun.max)));
  sun.setAttribute(
    'aria-valuetext',
    stops[index].textContent.trim() + ' · ' + Math.round(progress * 100) + '%'
  );
}

document.addEventListener('exhibit-language', (event) => {
  lang = event.detail;
  updateCue(true);
});
updateCue();
function distance() {
  return Math.max(0, journey.offsetHeight - hall.offsetHeight);
}
function paint(value) {
  progress = clamp(value);
  drawLight?.(progress);
  updateCue();
}
function scrollFrame() {
  if (scheduled || !drawLight) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    const extent = distance();
    const value =
      !reduced.matches && extent ? clamp(-journey.getBoundingClientRect().top / extent) : progress;
    if (progress !== value) paint(value);
  });
}
function moveLight(value) {
  if (distance() && !reduced.matches) window.scrollTo(0, journey.offsetTop + distance() * value);
  paint(value);
}
sun.addEventListener('input', () => moveLight(Number(sun.value) / Number(sun.max)));
stops.forEach((button) => button.addEventListener('click', () => moveLight(Number(button.dataset.stop))));
window.addEventListener('scroll', scrollFrame, { passive: true });
window.addEventListener('resize', () => {
  drawLight?.(progress);
  scrollFrame();
});
reduced.addEventListener('change', () => {
  updateCue(true);
  scrollFrame();
});
// Expand the scroll track before the browser restores the anchor or previous scroll position.
document.documentElement.classList.add('enhanced');
mountLight(one('#windows'))
  .then((draw) => {
    drawLight = draw;
    scrollFrame();
  })
  .catch(() => {
    document.documentElement.classList.remove('enhanced');
    one('.light-rail').hidden = true;
  });
