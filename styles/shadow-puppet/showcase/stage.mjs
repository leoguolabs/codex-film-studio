import { lightTheatre } from './puppets.mjs';

const $ = (id) => document.getElementById(id);
const journey = $('theatre');
const canvas = $('stage-canvas');
const sticky = journey.querySelector('.sticky');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = [...journey.querySelectorAll('[data-position]')];
const labels = [...document.querySelectorAll('[data-zh]')].map((el) => [el, el.textContent]);
const ariaLabels = [...document.querySelectorAll('[data-aria-zh]')].map((el) => [el, el.getAttribute('aria-label')]);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };

const films = {
  wheel: {
    title: {
      en: 'The Sleeping Wheel',
      zh: '沉睡的水车',
      ja: '眠れる水車',
      hi: 'सोई हुई पनचक्की'
    },
    score: 'Willow in the Current',
    foley: {
      en: 'Wood and water',
      zh: '木与水',
      ja: '木と水',
      hi: 'लकड़ी और पानी'
    },
    synopsis: {
      en: 'Water runs past the village, but the rice field is dry. A miller puts her ear to the wheel.',
      zh: '溪水绕过村庄，稻田却还是干的。磨坊女工把耳朵贴近水车。',
      ja: '小川は村のそばを流れているのに、田んぼは乾いたまま。粉ひきの娘が水車に耳を寄せる。',
      hi: 'पानी गाँव के पास से बहता है, पर धान का खेत सूखा है। चक्की चलाने वाली महिला पनचक्की पर कान लगाती है।'
    },
    note: {
      en: 'Listen for the wood giving way, then the first scoop of water landing in the trough.',
      zh: '先听木头松开，再听第一勺水落进槽里。',
      ja: '木がほどける音、そして最初の一杯の水が樋に落ちる音に耳を澄ませてください。',
      hi: 'पहले लकड़ी के खुलने की आवाज़ सुनें, फिर नाली में गिरते पानी की पहली धार।'
    }
  },
  bell: {
    title: {
      en: 'The Quiet Bell',
      zh: '钟响之前',
      ja: '鐘が鳴る前に',
      hi: 'घंटी बजने से पहले'
    },
    score: 'A Moth at the Landing',
    foley: {
      en: 'Wings, rope and brass',
      zh: '蛾翼、绳索与铜铃',
      ja: '翅、綱、真鍮の鐘',
      hi: 'पंख, रस्सी और पीतल'
    },
    synopsis: {
      en: 'The last ferry waits across the water. A moth is asleep on the bell that Ada must ring.',
      zh: '末班渡船在对岸等候。一只飞蛾睡在钟沿上，守钟人伸出一根手指。',
      ja: '最終の渡し舟が対岸で待っている。エイダが鳴らすべき鐘の縁で、一匹の蛾が眠っている。',
      hi: 'आख़िरी नौका पार इंतज़ार कर रही है। जिस घंटी को एडा को बजाना है, उस पर एक पतंगा सोया हुआ है।'
    },
    note: {
      en: 'The moth lands in silence. Then listen for the cord taking weight and a single bell ringing over the water.',
      zh: '飞蛾落指时，四周安静下来。随后绳索绷紧，一记钟声传过水面。',
      ja: '蛾が指に降り立つ瞬間、あたりは静まり返る。続いて綱が張り、鐘の音がひと声、水面を渡っていく。',
      hi: 'पतंगा ख़ामोशी में उँगली पर उतरता है। फिर रस्सी के खिंचने और पानी के पार गूँजती एक अकेली घंटी को सुनें।'
    }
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
    ja: [
      '中国の影絵芝居',
      '灯影の',
      '影絵座',
      '柳の小枝が水車に引っかかっています。操作棒を持ち上げて、そっと外してあげましょう。',
      '眠れる水車'
    ],
    hi: [
      'चीनी छाया कठपुतली कला',
      'दीपों का',
      'छाया मंच',
      'पनचक्की में बेंत की एक टहनी फँस गई है। छड़ उठाएँ और उसे धीरे से छुड़ाएँ।',
      'सोई हुई पनचक्की'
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
    ja: [
      'スクリーンの裏側',
      '幕の',
      '向こうへ',
      '布の裏側へ回り込みます。片手で人形を支え、もう片方の手で手首を導きます。',
      '操作棒の手元'
    ],
    hi: [
      'परदे के उस पार',
      'कपड़े के',
      'पीछे',
      'परदे के पीछे आएँ। एक हाथ आकृति को सीधा थामता है, दूसरा उसकी कलाई को दिशा देता है।',
      'छड़ों के पास'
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
    ja: [
      '渡し場のもう一幕',
      '鐘が鳴る',
      'その前に',
      '鐘守の指先に蛾がとまっています。羽を広げて飛び立ってから、鐘を鳴らしましょう。',
      '鐘が鳴る前に'
    ],
    hi: [
      'घाट का दूसरा दृश्य',
      'घंटी बजने',
      'से पहले',
      'रखवाले की उँगली पर एक पतंगा टिका है। घंटी बजाने से पहले उसे पंख फैलाकर उड़ जाने दें।',
      'घंटी बजने से पहले'
    ],
    film: 'bell'
  }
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
  const f = films[activeFilm];
  const localTitle = f.title[lang] ?? f.title.en;
  const localFoley = f.foley[lang] ?? f.foley.en;
  $('synopsis').textContent = f.synopsis[lang] ?? f.synopsis.en;
  $('sound-note').textContent = f.note[lang] ?? f.note.en;
  $('score-name').textContent = f.score;
  $('foley-name').textContent = localFoley;
  $('print-title').textContent = localTitle;
  $('film').setAttribute('aria-label', localTitle);
  $('score').setAttribute('aria-label', f.score);
  $('foley').setAttribute('aria-label', localFoley);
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
function ticketText(f) {
  if (lang === 'zh') return '观看《' + f.title.zh + '》';
  if (lang === 'ja') return '『' + f.title.ja + '』を見る';
  if (lang === 'hi') return '‘' + f.title.hi + '’ देखें';
  return 'Watch ' + f.title.en;
}
function stageLabels() {
  const scene = acts[act],
    strings = scene[lang] ?? scene.en;
  ['kicker', 'line-one', 'line-two', 'action-copy', 'scene-caption'].forEach((id, i) => {
    $(id).textContent = strings[i];
  });
  if (journey.classList.contains('still-edition'))
    journey.querySelector('.fallback').src = scene.film + '.webp';
  const f = films[scene.film];
  $('ticket-label').textContent = ticketText(f);
  $('hero-ticket').href = '#' + scene.film;
  chapters.forEach((el, i) => {
    if (i === act) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
}
const pageTitles = {
  en: 'The Lamplit Theatre · Shadow Puppetry · Codex Film Studio',
  zh: '灯下皮影 · Codex Film Studio',
  ja: '灯影の影絵座 · Shadow Puppetry · Codex Film Studio',
  hi: 'दीपों का छाया मंच · Shadow Puppetry · Codex Film Studio'
};
function applyLanguage(next, persist = false) {
  lang = LANGS.includes(next) ? next : 'en';
  document.documentElement.lang = HTML_LANG[lang];
  for (const link of document.querySelectorAll('[data-library]')) {
    const isBrand = link.classList.contains('brand');
    link.href = '../../../?lang=' + lang + (isBrand ? '' : '#library');
  }
  const creditsLink = $('credits-link');
  if (creditsLink) creditsLink.href = 'credits.html?lang=' + lang;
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
