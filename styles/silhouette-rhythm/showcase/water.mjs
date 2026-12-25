import { river } from './river.mjs';

const root = document.documentElement;
const chapters = [
  { stop: 0, at: 0 },
  {
    stop: 0.28,
    at: 0.46,
    label: { en: 'A Little Lift', zh: '帮一把', ja: 'そっとひと押し', hi: 'हल्का-सा सहारा' },
    title: { en: 'A held breath.', zh: '屏住一息。', ja: '息をのむ一瞬。', hi: 'थमी हुई साँस।' },
    text: {
      en: 'At the other end of the ripple, a water strider slips one foot under a sodden seed.',
      zh: '水纹的另一头，一只水黾把脚探到湿种子底下。',
      ja: '波紋の向こう側で、一匹のアメンボが濡れた種の下へそっと脚を滑り込ませる。',
      hi: 'लहरों के दूसरे छोर पर, एक जल-कीट भीगे बीज के नीचे धीरे से अपना पैर सरकाता है।',
    },
  },
  {
    stop: 0.71,
    at: 0.92,
    label: { en: 'A Little Lift', zh: '帮一把', ja: 'そっとひと押し', hi: 'हल्का-सा सहारा' },
    title: { en: 'Light enough.', zh: '轻到能飞。', ja: '風に乗る軽さ。', hi: 'उड़ने जितना हल्का।' },
    text: {
      en: 'The seed lets go. Its reflection is the last thing to leave the pond.',
      zh: '种子离开脚尖。它的倒影最后才从池面消失。',
      ja: '種が脚先を離れる。池の水面から最後に消えるのは、その映り影。',
      hi: 'बीज पैर की नोक छोड़ देता है। तालाब से सबसे अंत में उसकी परछाईं विदा होती है।',
    },
  },
];
const cueLabels = [
  {
    en: 'Scroll the water',
    zh: '滚动，划开水面',
    ja: 'スクロールして水面を進む',
    hi: 'पानी पर स्क्रॉल करें',
  },
  { en: 'Lift the seed', zh: '托起种子', ja: '種を持ち上げる', hi: 'बीज को ऊपर उठाएँ' },
  { en: 'Watch the film', zh: '观看影片', ja: '本編を見る', hi: 'फ़िल्म देखें' },
];
const section = document.querySelector('.journey'),
  pin = section.querySelector('.pinned');
const poster = section.querySelector('.still'),
  canvas = section.querySelector('canvas');
const copy = section.querySelector('.opening-copy'),
  passage = section.querySelector('.passage');
const stops = [...document.querySelectorAll('[data-stop]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let draw,
  last = -1,
  chapter = -1,
  visible = true,
  queued = false,
  preparing = false;
const clamp = (n) => Math.max(0, Math.min(1, n));

function renderChapterCopy(active) {
  const onward = section.querySelector('.scroll-cue');
  const targets = ['#hold', '#flight', '#screening'];
  onward.href = targets[active];
  onward.lastElementChild.textContent = cueLabels[active][lang] ?? cueLabels[active].en;
  for (const [i, link] of stops.entries()) {
    if (i === active) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
  if (active) {
    const part = chapters[active];
    document.querySelector('#part').textContent = part.label[lang] ?? part.label.en;
    document.querySelector('#phrase').textContent = part.title[lang] ?? part.title.en;
    document.querySelector('#verse').textContent = part.text[lang] ?? part.text.en;
  }
}

let lang = root.lang.split('-')[0];
document.addEventListener('exhibit-language', (e) => {
  lang = e.detail;
  if (chapter >= 0) renderChapterCopy(chapter);
});
function update() {
  queued = false;
  if (!visible || reduce.matches) return;
  const distance = section.offsetHeight - pin.offsetHeight;
  const p = clamp(-section.getBoundingClientRect().top / Math.max(1, distance));
  if (p === last) return;
  last = p;
  const active = chapters.reduce((index, entry, i) => (p >= entry.stop ? i : index), 0);
  if (active !== chapter) {
    chapter = active;
    renderChapterCopy(active);
  }
  const opening = 1 - clamp((p - 0.048) / 0.13);
  const next = chapters[active + 1]?.stop ?? 1.12;
  const words = active
    ? Math.min(clamp((p - chapters[active].stop) / 0.052), clamp((next - p) / 0.046))
    : 0;
  pin.style.setProperty('--opening', opening);
  pin.style.setProperty('--rise', -28 * (1 - opening) + 'px');
  pin.style.setProperty('--words', words);
  pin.style.setProperty('--offset', (1 - words) * 14 + 'px');
  copy.classList.toggle('gone', opening === 0);
  passage.setAttribute('aria-hidden', String(words === 0));
  stops.forEach((link, i) => {
    const end = chapters[i + 1]?.stop ?? 1;
    link.style.setProperty('--fill', 100 * clamp((p - chapters[i].stop) / (end - chapters[i].stop)) + '%');
  });
  if (draw) {
    draw(p);
    pin.classList.add('rendered');
  } else {
    poster.style.transform = 'scale(' + (1 + p * 0.15) + ')';
  }
}

function schedule() {
  if (!queued && visible && !reduce.matches) {
    queued = true;
    requestAnimationFrame(update);
  }
}
async function motion() {
  root.classList.toggle('motion', !reduce.matches);
  if (reduce.matches) {
    pin.classList.remove('rendered');
    copy.classList.remove('gone');
    poster.style.transform = '';
    last = -1;
    return;
  }
  if (!draw && !preparing) {
    preparing = true;
    try {
      draw = await river(canvas);
    } catch {
      pin.classList.remove('rendered');
    }
    preparing = false;
  }
  last = -1;
  schedule();
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  draw = null;
  pin.classList.remove('rendered');
  last = -1;
  schedule();
});
canvas.addEventListener('webglcontextrestored', motion);
window.addEventListener('scroll', schedule, { passive: true });
new ResizeObserver(() => {
  last = -1;
  schedule();
}).observe(pin);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) schedule();
}).observe(section);
reduce.addEventListener('change', motion);
motion();
