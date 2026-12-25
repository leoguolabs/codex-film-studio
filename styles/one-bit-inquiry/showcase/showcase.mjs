const $ = (selector) => document.querySelector(selector);
const journey = $('.journey');
journey.dataset.enhanced = '';
const mount = $('.mount');
const cover = $('.cover');
const canvas = $('#walk');
const context = canvas.getContext('2d', { alpha: false });
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stations = [
  {
    at: 0,
    en: ['The iron stair', 'A gloved hand finds the ladder.'],
    zh: ['山梯', '手扶铁梯，往高处走。'],
    ja: ['鉄の階段', '手袋をはめた手が梯子をつかむ。'],
    hi: ['लोहे की सीढ़ी', 'दस्ताने पहना हाथ सीढ़ी थामता है।'],
  },
  {
    at: 0.2,
    en: ['The landing', 'Beyond the railing, the valley opens.'],
    zh: ['站台', '越过栏杆，山谷出现在脚下。'],
    ja: ['踊り場', '手すりの向こうに谷が開ける。'],
    hi: ['चबूतरा', 'रेलिंग के पार घाटी खुलती है।'],
  },
  {
    at: 0.55,
    en: ['The noon signal', 'Follow the mast to the ball above the roof.'],
    zh: ['正午信号', '顺着桅杆往上看，报时球还悬在屋顶上方。'],
    ja: ['正午の信号', 'マストをたどると屋根の上に報時球が浮かぶ。'],
    hi: ['दोपहर का सिग्नल', 'मस्तूल के ऊपर छत पर सिग्नल बॉल लटकी है।'],
  },
  {
    at: 0.91,
    en: ['The plumb sight', 'The inspector raises the instrument.'],
    zh: ['瞄准仪', '调查员举起手中的仪器。'],
    ja: ['照準器', '捜査官が器具を掲げる。'],
    hi: ['निशाना यंत्र', 'इंस्पेक्टर यंत्र ऊपर उठाता है।'],
  },
];

const phrases = {
  en: ['Scroll to climb', 'Continue the climb', 'Enter the screening room'],
  zh: ['滚动，登上山梯', '继续向山顶走', '进入放映室'],
  ja: ['スクロールして登る', '登り続ける', '試写室へ入る'],
  hi: ['चढ़ने के लिए स्क्रॉल करें', 'चढ़ते रहें', 'स्क्रीनिंग रूम में जाएँ'],
};
let lang = document.documentElement.lang.split('-')[0];
document.addEventListener('exhibit-language', (event) => {
  lang = event.detail;
  fieldNotes();
});
let stop = 0;
let progress = 0;
let journeyFrame = 0;
let request = 0;
let atlas;
let sheets = [];
let lastFrame = -1;
const limit = (value) => Math.max(0, Math.min(1, value));
function fieldNotes() {
  const [title, note] = stations[stop][lang] ?? stations[stop].en;
  $('#station-name').textContent = title;
  $('#station-note').textContent = note;
  const p = phrases[lang] ?? phrases.en;
  $('#advance-text').textContent = p[motion.matches || progress >= 0.94 ? 2 : progress < 0.13 ? 0 : 1];
}
function draw() {
  request = 0;
  const mastHeight = $('.mast').offsetHeight;
  progress = motion.matches
    ? 0
    : limit(
        (mastHeight - journey.getBoundingClientRect().top) /
          Math.max(1, journey.offsetHeight - mount.offsetHeight)
      );
  const opening = limit((progress - 0.018) / 0.145);
  cover.style.setProperty('--lift', (opening * 100).toFixed(2) + '%');
  journey.style.setProperty('--seam', ((1 - opening) * 100).toFixed(2) + '%');
  journey.style.setProperty('--fold', String(Math.min(1, opening * 12, (1 - opening) * 12)));
  cover.inert = opening >= 0.99;
  $('.reading').setAttribute('aria-hidden', String(opening < 0.98));
  journey.style.setProperty('--pos', (progress * 100).toFixed(2) + '%');
  const travel = limit((progress - 0.13) / 0.85);
  const aim = 50 - 20 * limit((travel - 0.82) / 0.16);
  canvas.style.setProperty('--aim', aim.toFixed(2) + '%');
  const nextStop = stations.reduce((active, station, i) => (travel >= station.at ? i : active), 0);
  stop = nextStop;
  fieldNotes();
  if (!atlas || motion.matches || !context) return;
  journeyFrame = Math.round(travel * (atlas.count - 1));
  if (journeyFrame === lastFrame) return;
  const sheetSize = atlas.columns * atlas.rows;
  const sheet = sheets[Math.floor(journeyFrame / sheetSize)];
  if (!sheet?.complete || !sheet.naturalWidth) return;
  const index = journeyFrame % sheetSize;
  const x = (index % atlas.columns) * atlas.width;
  const y = Math.floor(index / atlas.columns) * atlas.height;
  context.drawImage(sheet, x, y, atlas.width, atlas.height, 0, 0, canvas.width, canvas.height);
  canvas.dataset.frame = String(journeyFrame);
  lastFrame = journeyFrame;
  journey.dataset.ready = '';
}
function schedule() {
  if (!request) request = requestAnimationFrame(draw);
}
async function loadWalk() {
  if (atlas || motion.matches) return;
  try {
    const response = await fetch('art/approach.json');
    if (!response.ok) return;
    atlas = await response.json();
    sheets = atlas.sheets.map((file) => {
      const img = new Image();
      img.onload = schedule;
      img.src = 'art/' + file;
      return img;
    });
    schedule();
  } catch {
    /* The printed opening and native player are available offline. */
  }
}
function toScreen() {
  $('#screening').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
}
$('#advance').addEventListener('click', () => {
  if (motion.matches || progress >= 0.94) {
    toScreen();
    return;
  }
  const stages = [0.17, 0.32, 0.62, 0.94, 1];
  const next = stages.find((point) => point > progress + 0.025) ?? 1;
  const top = scrollY + journey.getBoundingClientRect().top - $('.mast').offsetHeight;
  scrollTo({ top: top + next * (journey.offsetHeight - mount.offsetHeight), behavior: 'smooth' });
});
motion.addEventListener('change', () => {
  loadWalk();
  schedule();
});
addEventListener('resize', schedule);
addEventListener('scroll', schedule, { passive: true });
fieldNotes();
draw();
loadWalk();
