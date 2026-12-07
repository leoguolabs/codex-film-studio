const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const url = new URL(location.href);
const htmlLang = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
function initialLang() {
  const q = url.searchParams.get('lang');
  if (['en', 'zh', 'ja', 'hi'].includes(q)) return q;
  try { const s = localStorage.getItem('film-studio-language'); if (['en', 'zh', 'ja', 'hi'].includes(s)) return s; } catch {}
  return 'en';
}
let lang = initialLang();
const say = (en, cn, ja = en, hi = en) => ({ en, zh: cn, ja, hi })[lang] ?? en;
const zhNodes = all('[data-zh]').map((el) => [el, el.textContent]);

const views = [
  {
    folio: { en: 'Fig. 1 · The dark box', zh: '图一 · 暗箱', ja: '図1 · 暗箱', hi: 'चित्र 1 · अँधेरा बक्सा' },
    a: { en: 'Catch', zh: '接住', ja: '光を', hi: 'रोशनी' },
    b: { en: 'the light.', zh: '一束光。', ja: 'とらえる。', hi: 'पकड़ें।' },
    lede: {
      en: 'A candle stands upright. Its image hangs upside down. Where did the flip happen?',
      zh: '蜡烛立得好好的，纸上的火焰却倒过来了。它是在哪里翻过来的？',
      ja: 'ろうそくは真っすぐ立っているのに、紙の上の像は逆さまです。どこで反転したのでしょう？',
      hi: 'मोमबत्ती सीधी खड़ी है, पर उसकी छवि उल्टी बनती है। यह पलटाव कहाँ हुआ?'
    },
    note: { en: 'a hole in a sheet of foil', zh: '锡箔上的一个小孔', ja: 'アルミ箔に開けた小さな穴', hi: 'फ़ॉइल की शीट में एक छोटा छेद' }
  },
  {
    folio: { en: 'Fig. 2 · The aperture', zh: '图二 · 针孔', ja: '図2 · 絞り穴', hi: 'चित्र 2 · छिद्र' },
    a: { en: 'Through', zh: '穿过', ja: '穴を', hi: 'छेद से' },
    b: { en: 'the hole.', zh: '针孔。', ja: '通り抜ける。', hi: 'गुज़रकर।' },
    lede: {
      en: 'The foil stops most of the light. One narrow bundle from the tip slips through, already heading down.',
      zh: '锡箔挡住了大部分光。从火焰尖端射来的一小束光穿过针孔时，已经在往下走。',
      ja: 'アルミ箔がほとんどの光を遮ります。炎の先からの細い光束だけが穴を抜け、すでに下へ向かっています。',
      hi: 'फ़ॉइल ज़्यादातर रोशनी रोक लेता है। लौ के सिरे से एक पतली किरण छेद से निकलकर नीचे की ओर जाती है।'
    },
    note: { en: 'one narrow bundle gets through', zh: '只有一小束光穿过', ja: '細い光束だけが通り抜ける', hi: 'केवल एक पतली किरण पार जाती है' }
  },
  {
    folio: { en: 'Fig. 3 · The finished sheet', zh: '图三 · 全页', ja: '図3 · 完成した一枚', hi: 'चित्र 3 · पूरा पन्ना' },
    a: { en: 'See it', zh: '摊开', ja: '全体を', hi: 'पूरा' },
    b: { en: 'whole.', zh: '整张纸。', ja: '見渡す。', hi: 'देखें।' },
    lede: {
      en: 'The tip lands below the base. Pull back and the whole path fits on one sheet of dot paper.',
      zh: '火焰尖端落在了底部的下方。镜头退远，整条光路就画在一张点阵纸上。',
      ja: '炎の先は根元より下に着地します。カメラを引くと、光の道筋すべてが1枚のドット方眼紙に収まります。',
      hi: 'लौ का सिरा आधार के नीचे उतरता है। पीछे हटें तो पूरी प्रकाश-रेखा डॉट पेपर के एक पन्ने पर समा जाती है।'
    },
    note: { en: 'one sheet, from flame to screen', zh: '从火焰到纸屏，都在这一页', ja: '炎から紙のスクリーンまで1枚に', hi: 'लौ से परदे तक, सब एक पन्ने पर' }
  }
];
const journey = $('#notebook'),
  canvas = $('#paper'),
  ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-height:560px) and (max-width:720px)');
const stillMode = () => reduced.matches || compact.matches;
const clamp = (n) => Math.min(1, Math.max(0, n));
function ease(x) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}
const interval = (p, a, b) => ease((p - a) / (b - a));
let progress = 0,
  selected = -1,
  queued = false;
const art = {};
for (const [name, src] of Object.entries({
  box: 'dark-box.webp',
  foil: 'foil.webp',
  poster: 'media/pinhole-poster.webp',
})) {
  const image = new Image();
  art[name] = image;
  image.onload = schedule;
  image.src = src;
}
function place(image, x, y, width, opacity = 1) {
  if (!image.complete || !image.naturalWidth || opacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.drawImage(image, x, y, width, (width * image.height) / image.width);
  ctx.restore();
}
function letter(p, force = false) {
  const n = p < 0.34 ? 0 : p < 0.74 ? 1 : 2;
  if (selected === n && !force) return;
  selected = n;
  const row = views[n];
  $('#folio').textContent = row.folio[lang] ?? row.folio.en;
  $('#headline-a').textContent = row.a[lang] ?? row.a.en;
  $('#headline-b').textContent = row.b[lang] ?? row.b.en;
  $('#lede').textContent = row.lede[lang] ?? row.lede.en;
  $('#art-note').textContent = row.note[lang] ?? row.note.en;
  canvas.setAttribute('aria-label', row.lede[lang] ?? row.lede.en);
  all('[data-stop]').forEach((b, i) => {
    b.setAttribute('aria-label', views[i].folio[lang] ?? views[i].folio.en);
    b.setAttribute('aria-pressed', String(i === n));
  });
}
function marginMarks(alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#726a5c';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(58, 372);
  ctx.quadraticCurveTo(76, 316, 173, 310);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(159, 305);
  ctx.lineTo(174, 310);
  ctx.lineTo(162, 319);
  ctx.stroke();
  ctx.font = '24px Patrick, serif';
  ctx.fillStyle = '#655b4c';
  ctx.rotate(-0.06);
  ctx.fillText('f. 01', 48, 397);
  ctx.restore();
}
function draw() {
  queued = false;
  if (!stillMode()) {
    const top = journey.getBoundingClientRect().top;
    progress = clamp(-top / Math.max(1, journey.offsetHeight - $('.sticky').offsetHeight));
  }
  letter(progress);
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(rect.width * dpr),
    h = Math.round(rect.height * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const scale = innerWidth <= 720 ? Math.min(w / 740, h / 545) : Math.min(w / 900, h / 600);
  ctx.setTransform(scale, 0, 0, scale, (w - 900 * scale) / 2, (h - 600 * scale) / 2);
  const p = progress,
    zoom = interval(p, 0.015, 0.52),
    open = interval(p, 0.2, 0.52),
    pull = interval(p, 0.62, 0.97);
  const x = 475,
    y = 293;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((-0.088 + 0.088 * zoom) * (1 - pull));
  const bw = 625 * (1 + 1.36 * zoom);
  place(art.box, -bw * 0.458, -bw * 0.401, bw, 1 - open);
  ctx.restore();
  marginMarks(1 - interval(p, 0.01, 0.21));
  if (open > 0 && pull < 1) {
    ctx.save();
    ctx.translate(x, y);
    const size = 100 + 603 * open - 220 * pull;
    // Expanding circular mask follows the actual finder collar into the film's cutaway.
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.51, 0, Math.PI * 2);
    ctx.clip();
    place(art.foil, -size * 0.5, -size * 0.4, size, open * (1 - pull));
    const travel = interval(p, 0.34, 0.605);
    if (travel > 0 && pull < 0.9) {
      // Trace the straight lower ray printed on the foil, from its source through the slit.
      const ax = -0.208 * size,
        ay = -0.077 * size,
        dx = 0.412 * size,
        dy = 0.134 * size;
      ctx.globalAlpha = open * (1 - pull);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + dx * travel, ay + dy * travel);
      ctx.lineWidth = Math.max(1.5, size * 0.007);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#fff3aa';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ax + dx * travel, ay + dy * travel, Math.max(2, size * 0.009), 0, Math.PI * 2);
      ctx.fillStyle = '#fffbe0';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#6f4623';
      ctx.stroke();
    }
    ctx.restore();
  }
  if (pull > 0 && art.poster.naturalWidth) {
    const width = 1580 - 748 * pull,
      height = (width * art.poster.height) / art.poster.width;
    const left = x - width * (0.35 + 0.15 * pull),
      top = y - height * (0.44 + 0.06 * pull);
    ctx.save();
    ctx.globalAlpha = pull;
    ctx.translate(left + width / 2, top + height / 2);
    ctx.rotate(((1.4 - pull * 3.3) * Math.PI) / 180);
    ctx.shadowColor = '#59432245';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#fffdf4';
    ctx.fillRect(-width / 2 - 5, -height / 2 - 5, width + 10, height + 10);
    ctx.shadowColor = 'transparent';
    place(art.poster, -width / 2, -height / 2, width);
    ctx.restore();
  }
  $('.drawing').dataset.view = String(selected + 1);
}
function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(draw);
  }
}
window.addEventListener('scroll', schedule, { passive: true });
new ResizeObserver(schedule).observe(canvas);
for (const media of [reduced, compact]) media.addEventListener('change', schedule);
document.fonts.ready.then(schedule);
all('[data-stop]').forEach((button, index) =>
  button.addEventListener('click', () => {
    const target = [0, 0.53, 1][index];
    if (stillMode()) {
      progress = target;
      schedule();
      return;
    }
    const start = journey.getBoundingClientRect().top + scrollY;
    window.scrollTo({
      top: start + target * (journey.offsetHeight - $('.sticky').offsetHeight),
      behavior: 'instant',
    });
  }),
);
schedule();

const desc = {
  pinhole: {
    en: 'A single point of candlelight travels through a cardboard camera. Follow it all the way to the paper screen.',
    zh: '追着烛火尖上的一个亮点，穿过纸板暗箱，看它落在纸屏的什么地方。',
    ja: 'ろうそくの炎の1点がボール紙のカメラを通り抜けます。紙のスクリーンに届くまで追いかけてください。',
    hi: 'मोमबत्ती की लौ का एक बिंदु गत्ते के कैमरे से होकर गुज़रता है। काग़ज़ के परदे तक उसका पीछा करें।'
  },
  popcorn: {
    en: 'A hard gold fleck hides in a fold of popcorn. Trace it back to the coat that once held the whole kernel together.',
    zh: '爆米花的褶皱里藏着一小片金色硬壳。从这条线索倒回去，看它怎样裹住整粒玉米。',
    ja: 'ポップコーンのひだに隠れた小さな金色の硬いかけら。粒全体を包んでいた殻までさかのぼります。',
    hi: 'पॉपकॉर्न की तह में एक सख़्त सुनहरा टुकड़ा छिपा है। इसे उस आवरण तक वापस खोजें जिसने पूरे दाने को थामे रखा था।'
  }
};
const release = 'https://github.com/leoguolabs/codex-film-studio/releases/download/sketchnote-screenings-v1/';
const movie = $('#movie'),
  audio = $('#audition');
let filmId = url.searchParams.get('film') === 'popcorn' ? 'popcorn' : 'pinhole',
  stem = 'pen';
let filmData = {};
const clock = (t) => '00:' + String(Math.floor(t)).padStart(2, '0');
function sound() {
  const id = $('#sound-film').value;
  audio.pause();
  audio.src = release + id + '-' + stem + '.m4a';
  audio.setAttribute(
    'aria-label',
    (filmData[id]?.title[lang === 'zh' ? 1 : 0] || id) + ' · ' + $('[data-stem="' + stem + '"]').textContent,
  );
  all('[data-stem]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stem === stem)));
}
function setMovie(id, writeURL = false) {
  filmId = id;
  if (movie.getAttribute('src') !== release + id + '.mp4') {
    movie.pause();
    movie.src = release + id + '.mp4';
    movie.poster = 'media/' + id + '-poster.webp';
    const track = document.createElement('track');
    Object.assign(track, {
      kind: 'subtitles',
      srclang: 'en',
      label: 'English',
      src: 'media/' + id + '.vtt',
    });
    movie.replaceChildren(track);
    movie.load();
  }
  const info = filmData[id],
    names = {
      pinhole: say('The Upside-Down Flame', '倒过来的火焰', '逆さまの炎', 'उल्टी लौ'),
      popcorn: say('Inside a Popcorn Kernel', '爆米花的里面', 'ポップコーンの粒の中', 'पॉपकॉर्न के दाने के भीतर'),
    };
  all('[data-film]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.film === id)));
  $('#film-title').textContent = names[id];
  movie.setAttribute('aria-label', names[id]);
  $('#synopsis').textContent = desc[id][lang] ?? desc[id].en;
  $('#duration').textContent = (id === 'pinhole' ? '00:46' : '00:53') + ' · EN';
  $('#chapters').replaceChildren(
    ...(info?.chapters || []).map(([t, en, cn]) => {
      const b = document.createElement('button'),
        stamp = document.createElement('time');
      stamp.textContent = clock(t);
      b.append(stamp, say(en, cn));
      b.addEventListener('click', () => playAt(t));
      return b;
    }),
  );
  $('#transcript').textContent = (info?.lines || []).join('\n\n');
  if (writeURL) {
    const next = new URL(location.href);
    next.searchParams.set('film', id);
    history.replaceState(null, '', next);
  }
}
function applyLanguage(next, updateURL = false) {
  lang = ['en', 'zh', 'ja', 'hi'].includes(next) ? next : 'en';
  document.documentElement.lang = htmlLang[lang];
  document.title = say('Catch the light · Sketchnote', '接住一束光 · 视觉笔记', '光をとらえる · スケッチノート', 'रोशनी पकड़ें · स्केचनोट') + ' · Codex Film Studio';
  for (const [el, en] of zhNodes) el.textContent = lang === 'en' ? en : (el.dataset[lang] ?? en);
  all('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  all('[data-library]').forEach((a) => { a.href = '../../../?lang=' + lang + '#library'; });
  try { localStorage.setItem('film-studio-language', lang); } catch {}
  if (updateURL) {
    const nextUrl = new URL(location.href);
    nextUrl.searchParams.set('lang', lang);
    history.replaceState(null, '', nextUrl);
  }
  letter(progress, true);
  setMovie(filmId);
  sound();
}
all('[data-lang]').forEach((b) => b.addEventListener('click', () => applyLanguage(b.dataset.lang, true)));
applyLanguage(lang, false);
function playAt(t) {
  movie.currentTime = t;
  movie.play().catch(() => {
    /* Native controls remain available when autoplay is disabled. */
  });
}
all('[data-film]').forEach((b) =>
  b.addEventListener('click', () => {
    setMovie(b.dataset.film, true);
    $('#sound-film').value = filmId;
    sound();
  }),
);
all('[data-detail]').forEach((b) =>
  b.addEventListener('click', () => {
    setMovie(b.dataset.detail, true);
    $('#sound-film').value = filmId;
    sound();
    location.hash = 'screening';
    movie.scrollIntoView({ block: 'center' });
    playAt(Number(b.dataset.time));
  }),
);
all('[data-stem]').forEach((b) =>
  b.addEventListener('click', () => {
    stem = b.dataset.stem;
    sound();
    audio.play().catch(() => {});
  }),
);
$('#sound-film').addEventListener('change', sound);
movie.addEventListener('play', () => audio.pause());
audio.addEventListener('play', () => movie.pause());
$('#sound-film').value = filmId;
setMovie(filmId);
sound();
fetch('media/films.json')
  .then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.json();
  })
  .then((data) => {
    filmData = data;
    setMovie(filmId);
  })
  .catch(() => {
    $('#chapters').hidden = true;
    $('#transcript').closest('details').hidden = true;
  });
