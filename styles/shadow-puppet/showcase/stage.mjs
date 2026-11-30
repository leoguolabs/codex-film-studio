import { lightTheatre } from './puppets.mjs';

const $ = (id) => document.getElementById(id);
const journey = $('theatre');
const canvas = $('stage-canvas');
const sticky = journey.querySelector('.sticky');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = [...journey.querySelectorAll('[data-position]')];
const labels = [...document.querySelectorAll('[data-zh]')].map((el) => [el, el.textContent]);
const films = {
  wheel: {
    title: 'The Sleeping Wheel',
    zh: '沉睡的水车',
    score: 'Willow in the Current',
    foley: ['Wood and water', '木与水'],
    synopsis: [
      'Water runs past the village, but the rice field is dry. A miller puts her ear to the wheel.',
      '溪水绕过村庄，稻田却还是干的。磨坊女工把耳朵贴近水车。'
    ],
    note: [
      'Listen for the wood giving way, then the first scoop of water landing in the trough.',
      '先听木头松开，再听第一勺水落进槽里。'
    ]
  },
  bell: {
    title: 'The Quiet Bell',
    zh: '钟响之前',
    score: 'A Moth at the Landing',
    foley: ['Wings, rope and brass', '蛾翼、绳索与铜铃'],
    synopsis: [
      'The last ferry waits across the water. A moth is asleep on the bell that Ada must ring.',
      '末班渡船在对岸等候。一只飞蛾睡在钟沿上，守钟人伸出一根手指。'
    ],
    note: [
      'The moth lands in silence. Then listen for the cord taking weight and a single bell ringing over the water.',
      '飞蛾落指时，四周安静下来。随后绳索绷紧，一记钟声传过水面。'
    ]
  }
};
const acts = [
  {
    en: [
      'Chinese shadow puppetry',
      'The Lamplit',
      'Theatre',
      'A willow twig has caught in the mill wheel. Lift the rod and ease it free.',
      'The Sleeping Wheel'
    ],
    zh: [
      '中国皮影戏',
      '灯下',
      '皮影',
      '一根柳枝卡住了水车。提起操杆，帮磨坊女工把它取出来。',
      '沉睡的水车'
    ],
    film: 'wheel'
  },
  {
    en: [
      'On the other side',
      'Behind',
      'the cloth',
      'Step behind the screen. One hand holds the figure upright. The other guides her wrist.',
      'At the rods'
    ],
    zh: [
      '影窗另一侧',
      '转到',
      '幕后',
      '绕到幕布背面。一只手托住人物，另一只手牵动她的手腕。',
      '幕后操杆'
    ],
    film: 'wheel'
  },
  {
    en: [
      'At the ferry landing',
      'Before',
      'the bell',
      'A moth rests on the keeper’s finger. Let it open its wings before you ring the bell.',
      'The Quiet Bell'
    ],
    zh: [
      '渡口的另一出戏',
      '钟声',
      '未起',
      '一只飞蛾停在守钟人的指尖。让它先展翅飞走，再拉响铜钟。',
      '钟响之前'
    ],
    film: 'bell'
  }
];
let lang = new URL(location.href).searchParams.get('lang') === 'zh' ? 'zh' : 'en';
let activeFilm = null;
let manuallySelected = ['#wheel', '#bell', '#screening'].includes(location.hash);
let act = 0,
  progress = 0,
  reducedPosition = 0,
  paint = null,
  queued = false;
const release =
  'https://github.com/leoguolabs/codex-film-studio/releases/download/shadow-puppet-sound-v1/';
const media = [$('film'), $('score'), $('foley')];
for (const item of media)
  item.addEventListener('play', () =>
    media.forEach((other) => {
      if (other !== item && !other.paused) other.pause();
    })
  );

function filmLabels() {
  const f = films[activeFilm],
    index = Number(lang === 'zh');
  $('synopsis').textContent = f.synopsis[index];
  $('sound-note').textContent = f.note[index];
  $('score-name').textContent = f.score;
  $('foley-name').textContent = f.foley[index];
  $('print-title').textContent = f.title;
  $('film').setAttribute('aria-label', f.title);
  $('score').setAttribute('aria-label', f.score);
  $('foley').setAttribute('aria-label', f.foley[index]);
}
function selectFilm(key) {
  if (!Object.hasOwn(films, key)) return;
  if (key !== activeFilm) {
    const video = $('film');
    if (activeFilm !== null || key !== 'wheel') {
      for (const item of media) item.pause();
      video.poster = key + '.webp';
      video.src = release + key + '.mp4';
      $('score').src = release + key + '-score.m4a';
      $('foley').src = release + key + '-foley.m4a';
    }
    $('download').href = release + key + '-hd.mp4';
    for (const name of Object.keys(films)) {
      if (name === key) $(name).setAttribute('aria-current', 'true');
      else $(name).removeAttribute('aria-current');
    }
    activeFilm = key;
  }
  filmLabels();
}
function stageLabels() {
  const scene = acts[act],
    strings = scene[lang];
  ['kicker', 'line-one', 'line-two', 'action-copy', 'scene-caption'].forEach((id, i) => {
    $(id).textContent = strings[i];
  });
  if (journey.classList.contains('still-edition'))
    journey.querySelector('.fallback').src = scene.film + '.webp';
  const f = films[scene.film];
  $('ticket-label').textContent = lang === 'zh' ? '观看《' + f.zh + '》' : 'Watch ' + f.title;
  $('hero-ticket').href = '#' + scene.film;
  chapters.forEach((el, i) => {
    if (i === act) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
}
function language() {
  document.documentElement.lang = lang;
  for (const link of document.querySelectorAll('[data-library]'))
    link.href = '../../../?lang=' + lang + '#library';
  for (const [el, en] of labels) el.textContent = lang === 'zh' ? el.dataset.zh : en;
  $('language').textContent = lang === 'zh' ? 'English' : '中文';
  document.title =
    lang === 'zh'
      ? '灯下皮影 · Codex Film Studio'
      : 'The Lamplit Theatre · Shadow Puppetry · Codex Film Studio';
  stageLabels();
  filmLabels();
}
function showFilm(key) {
  manuallySelected = true;
  selectFilm(key);
  if (location.hash !== '#' + key) history.pushState(null, '', '#' + key);
  $('screening').scrollIntoView({ behavior: 'instant' });
}
for (const key of Object.keys(films))
  $(key).addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showFilm(key);
  });
$('hero-ticket').addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showFilm(acts[act].film);
});
function syncLocation() {
  selectFilm(location.hash === '#bell' ? 'bell' : 'wheel');
}
window.addEventListener('hashchange', syncLocation);
syncLocation();
language();
$('language').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  language();
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
});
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
  if (!manuallySelected && (progress >= 0.99 || progress <= 0.01)) {
    const nextFilm = progress >= 0.99 ? 'bell' : 'wheel';
    if (activeFilm !== nextFilm) selectFilm(nextFilm);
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
      scrollY +
      journey.getBoundingClientRect().top +
      pos * (journey.offsetHeight - sticky.offsetHeight);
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
