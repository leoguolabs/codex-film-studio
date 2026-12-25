import { turnPages, frameStrip } from '../../../catalog/strip.mjs';
const $ = (selector) => document.querySelector(selector);
const scenes = [
  {
    id: 'cut',
    time: 26.2,
    stop: 0.52,
    en: 'Cut',
    zh: '剪口',
    ja: '切る',
    hi: 'कटाई',
    about: {
      en: 'Scissors move along the edge. Each shard lets go as the blades meet.',
      zh: '剪刀沿纸边推进。每次合刃，才有一片纸屑松开。',
      ja: 'ハサミが紙の縁を進む。刃が合わさるたびに、紙片がほどける。',
      hi: 'कैंची किनारे के साथ चलती है। हर बार ब्लेड मिलने पर एक टुकड़ा अलग होता है।',
    },
  },
  {
    id: 'fold',
    time: 30.5,
    stop: 0.62,
    en: 'Unfold',
    zh: '展开',
    ja: '開く',
    hi: 'खोलना',
    about: {
      en: 'The fold opens into two matching tails. The tiny bridges hold the pattern together.',
      zh: '折痕张开，露出两条镜像的纸尾。纹样之间细小的纸桥，把它们连在一起。',
      ja: '折り目が開き、対になる二本の尾が現れる。細い紙の橋が文様をつなぎ止める。',
      hi: 'तह खुलकर दो समान पूँछें बनाती है। बारीक काग़ज़ी पुल पूरे पैटर्न को जोड़े रखते हैं।',
    },
  },
  {
    id: 'turn',
    time: 40.5,
    stop: 0.53,
    en: 'Turn',
    zh: '翻页',
    ja: 'めくる',
    hi: 'पलटना',
    about: {
      en: 'A diagonal fold carries away the indigo night to uncover an ivory morning.',
      zh: '一道斜折痕掀过靛蓝夜色，露出米纸色的早晨。',
      ja: '斜めの折り目が藍色の夜を運び去り、生成り色の朝を現す。',
      hi: 'एक तिरछी तह नीली रात को हटाकर हाथीदाँत जैसी सुबह उजागर करती है।',
    },
  },
];

const stage = $('#paper-motion'),
  hero = $('#cover');
const sheets = $('#screening').dataset.passages?.split(' ') || [
  'passage-1.webp',
  'passage-2.webp',
  'passage-3.webp',
];
const turn = frameStrip($('#cover-frame'), [sheets[2]]);
const paint = frameStrip($('#motion-frame'), sheets);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active = -1;
function describe(index) {
  const language = document.documentElement.lang.split('-')[0];
  const scene = scenes[index];
  $('#study-title').textContent = scene[language] || scene.en;
  $('#study-copy').textContent = scene.about[language] || scene.about.en;
  active = index;
}
document.addEventListener('exhibit-language', () => describe(Math.max(0, active)));
document.documentElement.classList.add('motion-ready');
turnPages(
  stage,
  $('.motion-sticky'),
  scenes.map((scene, i) => (i + scene.stop) / 3),
  (progress) => {
    const amount = scrollY / (hero.offsetHeight * 0.66);
    const show = !reduced.matches && amount > 0.012;
    if (show && stage.getBoundingClientRect().top > 0) turn(0.45 + 0.55 * Math.min(1, amount));
    $('#cover-frame').classList.toggle('visible', show);
    const index = Math.min(2, Math.floor(3 * progress));
    if (active !== index) describe(index);
    paint(progress);
    $('.seam span').style.transform = 'scaleX(' + progress + ')';
    return index;
  }
);
$('#scene-jump').addEventListener('click', () => {
  const film = $('#screening video');
  film.currentTime = scenes[active].time;
  film.play().catch(() => film.focus());
});
