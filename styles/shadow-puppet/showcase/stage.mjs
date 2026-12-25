import { lightTheatre } from './puppets.mjs';

const $ = (id) => document.getElementById(id);
const journey = $('theatre');
const canvas = $('stage-canvas');
const sticky = journey.querySelector('.sticky');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = [...journey.querySelectorAll('[data-position]')];
const labels = [...document.querySelectorAll('[data-zh]')].map((el) => [el, el.textContent]);
const ariaLabels = [...document.querySelectorAll('[data-aria-zh]')].map((el) => [
  el,
  el.getAttribute('aria-label'),
]);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };

const acts = [
  {
    en: [
      'Chinese shadow puppetry',
      'The Lamplit',
      'Theatre',
      'A moth rests on the keeper’s fingertip. Wait for its wings to open before ringing the bell.',
      'The Quiet Bell',
    ],
    zh: ['中国皮影戏', '灯下', '皮影', '守钟人指尖停着一只飞蛾。等它展开翅膀，再敲钟。', '钟响之前'],
    ja: [
      '中国の影絵芝居',
      '灯影の',
      '影絵座',
      '鐘守の指先に蛾が一匹。羽を広げるまで、鐘を鳴らすのは待ちましょう。',
      '鐘が鳴る前に',
    ],
    hi: [
      'चीनी छाया कठपुतली कला',
      'दीपों का',
      'छाया मंच',
      'रखवाले की उँगली पर एक पतंगा बैठा है। उसके पंख खुलने पर ही घंटी बजाएँ।',
      'घंटी बजने से पहले',
    ],
  },
  {
    en: [
      'On the other side',
      'Behind',
      'the cloth',
      'Step behind the screen. One hand holds the figure upright. The other guides her wrist.',
      'At the rods',
    ],
    zh: ['影窗另一侧', '转到', '幕后', '绕到幕布背面。一只手托住人物，另一只手牵动她的手腕。', '幕后操杆'],
    ja: [
      'スクリーンの裏側',
      '幕の',
      '向こうへ',
      '布の裏側へ回り込みます。片手で人形を支え、もう片方の手で手首を導きます。',
      '操作棒の手元',
    ],
    hi: [
      'परदे के उस पार',
      'कपड़े के',
      'पीछे',
      'परदे के पीछे आएँ। एक हाथ आकृति को सीधा थामता है, दूसरा उसकी कलाई को दिशा देता है।',
      'छड़ों के पास',
    ],
  },
  {
    en: [
      'At the ferry landing',
      'The first',
      'chime',
      'The moth lifts off. The bell rocks on its pin and three lanterns drift toward the pier.',
      'The Quiet Bell',
    ],
    zh: ['渡口', '一声', '钟响', '蛾子飞起，铜钟轻晃。河心的三盏灯慢慢靠岸。', '钟响之前'],
    ja: [
      '渡し場',
      '最初の',
      '鐘の音',
      '蛾が飛び立ち、鐘が揺れます。三つの灯りがゆっくりと岸に近づきます。',
      '鐘が鳴る前に',
    ],
    hi: [
      'घाट पर',
      'पहली',
      'टनकार',
      'पतंगा उड़ता है। घंटी झूलती है और तीन लालटेन धीरे-धीरे किनारे आती हैं।',
      'घंटी बजने से पहले',
    ],
  },
];

function detectLanguage() {
  const q = (new URL(location.href).searchParams.get('lang') || '').toLowerCase();
  if (q.startsWith('zh')) return 'zh';
  if (q.startsWith('ja')) return 'ja';
  if (q.startsWith('hi')) return 'hi';
  if (q.startsWith('en')) return 'en';
  try {
    const s = localStorage.getItem('codex-film-language') || localStorage.getItem('film-studio-language');
    if (LANGS.includes(s)) return s;
  } catch {}
  const nav = (navigator.language || '').toLowerCase();
  if (nav.startsWith('zh')) return 'zh';
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('hi')) return 'hi';
  return 'en';
}

let lang = detectLanguage();
let act = 0,
  progress = 0,
  reducedPosition = 0,
  paint = null,
  queued = false;
function stageLabels() {
  const scene = acts[act],
    strings = scene[lang] ?? scene.en;
  ['kicker', 'line-one', 'line-two', 'action-copy', 'scene-caption'].forEach((id, i) => {
    $(id).textContent = strings[i];
  });
  chapters.forEach((el, i) => {
    if (i === act) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
}
const pageTitles = {
  en: 'The Lamplit Theatre · Shadow Puppetry · Codex Film Studio',
  zh: '灯下皮影 · Codex Film Studio',
  ja: '灯影の影絵座 · Shadow Puppetry · Codex Film Studio',
  hi: 'दीपों का छाया मंच · Shadow Puppetry · Codex Film Studio',
};
function applyLanguage(next, persist = false) {
  lang = LANGS.includes(next) ? next : 'en';
  document.documentElement.lang = HTML_LANG[lang];
  for (const link of document.querySelectorAll('[data-library]')) {
    const isBrand = link.classList.contains('brand');
    link.href = '../../../?lang=' + lang + (isBrand ? '' : '#library');
  }
  for (const [el, en] of labels) {
    el.textContent = lang === 'en' ? en : (el.dataset[lang] ?? en);
  }
  for (const [el, en] of ariaLabels) {
    const key = 'aria' + lang[0].toUpperCase() + lang.slice(1);
    el.setAttribute('aria-label', lang === 'en' ? en : (el.dataset[key] ?? en));
  }
  for (const btn of document.querySelectorAll('[data-lang]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  }
  document.title = pageTitles[lang] ?? pageTitles.en;
  if (persist) {
    try {
      localStorage.setItem('codex-film-language', lang);
      localStorage.setItem('film-studio-language', lang);
    } catch {}
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
  }
  stageLabels();
}
applyLanguage(lang, false);
for (const btn of document.querySelectorAll('[data-lang]')) {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang, true));
}
function draw() {
  queued = false;
  const rect = journey.getBoundingClientRect(),
    distance = journey.offsetHeight - sticky.offsetHeight;
  progress = reduced.matches
    ? reducedPosition
    : Math.max(0, Math.min(1, -rect.top / Math.max(1, distance)));
  const next = progress < 0.397 ? 0 : progress < 0.606 ? 1 : 2;
  if (next !== act) {
    act = next;
    stageLabels();
  }
  const back = Math.min(1, Math.max(0, 1 - Math.abs((progress - 0.477) / 0.125)));
  journey.style.setProperty('--back', back.toFixed(3));
  journey.style.setProperty('--lamp', 67 - 14 * Math.sin(progress * Math.PI) + '%');
  journey.classList.toggle('is-back', back > 0.63);
  if (paint) paint(progress);
}
function requestDraw() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(draw);
  }
}
chapters.forEach((link) =>
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const pos = Number(link.dataset.position);
    if (reduced.matches) {
      reducedPosition = pos;
      requestDraw();
      return;
    }
    const y =
      scrollY + journey.getBoundingClientRect().top + pos * (journey.offsetHeight - sticky.offsetHeight);
    scrollTo({ top: y, behavior: 'smooth' });
  })
);
addEventListener('scroll', requestDraw, { passive: true });
addEventListener('resize', requestDraw);
reduced.addEventListener('change', requestDraw);
new ResizeObserver(requestDraw).observe(sticky);
lightTheatre(canvas)
  .then((perform) => {
    paint = perform;
    draw();
    journey.classList.add('ready');
  })
  .catch(() => {
    journey.classList.add('still-edition');
    stageLabels();
  });
requestDraw();
