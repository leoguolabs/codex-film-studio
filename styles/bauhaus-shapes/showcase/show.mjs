import {mountGeometry} from './geometry.mjs';

const LANGS = ['en', 'zh', 'ja', 'hi'];
const LANG_ATTR = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'};
const one = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const langParam = new URL(location.href).searchParams.get('lang');
function readStoredLang() { try { const v = localStorage.getItem('codex-film-lang'); return LANGS.includes(v) ? v : ''; } catch { return ''; } }
function detectLang() {
  if (LANGS.includes(langParam)) return langParam;
  const stored = readStoredLang(); if (stored) return stored;
  const nav = (navigator.language || '').toLowerCase();
  if (nav.startsWith('zh')) return 'zh';
  if (nav.startsWith('ja')) return 'ja';
  if (nav.startsWith('hi')) return 'hi';
  return 'en';
}
let lang = detectLang();
let films = [], current = 'rolling', soundFilm = 'rolling', stem = 'score';
const player = one('#film'), audio = one('#audio'), wave = one('#wave'), scrub = one('#scrub');
const redraw = mountGeometry(() => lang);
const fmt = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2,'0');
const lookup = id => films.find(f => f.id === id);
const filmTitles = {
  rolling: {en:'Rolling Once', zh:'滚动一圈', ja:'ひと転がり', hi:'एक घुमाव'},
  square: {en:'Double the Square', zh:'正方形的两倍', ja:'正方形を2倍に', hi:'वर्ग को दोगुना करें'}
};
const synopsis = {
  rolling:{
    en:'Follow the green mark on the rim. Each turn leaves one arch and lays one circumference along the ruler.',
    zh:'盯住轮缘上的绿点。圆轮每转一圈，绿点就画出一道拱，圆周的长度也落在地面的刻度上。',
    ja:'輪縁の緑の点を追ってください。1回転するごとに弧が描かれ、円周の長さが定規の上に刻まれます。',
    hi:'रिम पर हरे निशान को देखें। हर चक्कर एक चाप बनाता है और पैमाने पर एक परिधि अंकित करता है।'
  },
  square:{
    en:'Draw a square on the diagonal of the first. Separate it into four triangles. How many of the original squares can they cover?',
    zh:'以第一个正方形的对角线为边，再画一个正方形。把它切成四块三角形，能铺满几个原来的正方形？',
    ja:'最初の正方形の対角線を一辺とする正方形を描き、4つの三角形に分けます。元の正方形をいくつ覆えるでしょうか？',
    hi:'पहले वर्ग के विकर्ण पर एक नया वर्ग बनाएँ। उसे चार त्रिभुजों में बाँटें। वे मूल वर्गों में से कितनों को ढक सकते हैं?'
  }
};
const ui = {
  pageTitle: {en:'Bauhaus Shapes', zh:'包豪斯几何', ja:'バウハウス幾何学', hi:'बाउहाउस ज्यामिति'},
  play: {en:'▶ Play', zh:'▶ 播放', ja:'▶ 再生', hi:'▶ चलाएँ'},
  pause: {en:'Ⅱ Pause', zh:'Ⅱ 暂停', ja:'Ⅱ 一時停止', hi:'Ⅱ रोकें'},
  error: {en:'The media could not load. Check your connection and try again.', zh:'媒体未能加载，请检查网络后重试。', ja:'メディアを読み込めませんでした。接続を確認して再試行してください。', hi:'मीडिया लोड नहीं हो सका। कनेक्शन जाँचें और फिर से प्रयास करें।'},
  chapters: {en:'Chapters', zh:'影片章节', ja:'チャプター', hi:'अध्याय'},
  filmSelection: {en:'Film selection', zh:'选择影片', ja:'映画の選択', hi:'फ़िल्म चयन'},
  seek: {en:'Seek soundtrack', zh:'声音播放进度', ja:'サウンドトラックのシーク', hi:'साउंडट्रैक आगे-पीछे करें'}
};
const pick = obj => obj[lang] ?? obj.en;
for (const el of all('[data-zh]')) el.dataset.en = el.textContent;
function title(f) { return filmTitles[f.id]?.[lang] || (lang === 'zh' ? f.titleZh : f.title); }
function captions() {
  const f = lookup(current);
  if (!f) return;
  player.setAttribute('aria-label',title(f));
  one('#projection-name').textContent = title(f);
  one('#synopsis').textContent = pick(synopsis[current]);
  const chapters = one('#chapters');
  chapters.replaceChildren();
  for (const [seconds,en,cn] of f.chapters) {
    const btn = document.createElement('button'), time = document.createElement('b');
    btn.type = 'button'; time.textContent = fmt(seconds); btn.append(time,lang === 'zh' ? cn : en);
    btn.onclick = () => {
      player.currentTime = seconds;
      player.play().catch(() => mediaError());
    };
    chapters.append(btn);
  }
}
function transport() {
  const f = lookup(soundFilm);
  if (!f) return;
  const length = Number.isFinite(audio.duration) ? audio.duration : f.duration;
  scrub.value = Math.round(audio.currentTime / length * 1000) || 0;
  scrub.setAttribute('aria-valuetext',fmt(audio.currentTime) + ' / ' + fmt(length));
  one('#clock').textContent = fmt(audio.currentTime) + ' / ' + fmt(length);
  one('#play').textContent = audio.paused ? pick(ui.play) : pick(ui.pause);
  drawWave();
}
function drawWave() {
  const f = lookup(soundFilm);
  if (!f) return;
  const vals = f[stem].wave, w = wave.clientWidth, h = wave.clientHeight, dpr = Math.min(devicePixelRatio || 1,2);
  if (!w || !h) return;
  if (wave.width !== Math.round(w*dpr) || wave.height !== Math.round(h*dpr)) {
    wave.width = Math.round(w*dpr); wave.height = Math.round(h*dpr);
  }
  const ctx = wave.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
  const step = w / vals.length;
  vals.forEach((v,i) => {
    const bar = Math.max(2,v*h*.86);
    ctx.fillStyle = i/vals.length < scrub.value/1000 ? '#f4e04d' : (stem === 'score' ? '#b8c4fa' : '#4bc8a6');
    ctx.fillRect(step*i,(h-bar)/2,Math.max(1,step*.62),bar);
  });
}
function mediaError() {
  one('#status').textContent = pick(ui.error);
}
function selectSound() {
  const f = lookup(soundFilm);
  if (!f) return;
  audio.pause(); audio.src = f[stem].url;
  one('#sound-film').value = soundFilm;
  all('[data-stem]').forEach(b => b.setAttribute('aria-pressed', b.dataset.stem === stem));
  transport();
}
function selectFilm(id) {
  current = id;
  const f = lookup(id);
  player.pause(); player.poster = f.poster; player.src = f.file;
  const track = document.createElement('track');
  track.kind='captions'; track.srclang='en'; track.label='English'; track.src=f.captions;
  player.replaceChildren(track);
  all('[data-film]').forEach(b => b.setAttribute('aria-pressed',b.dataset.film === id));
  captions(); soundFilm = id; selectSound();
}
function localize() {
  document.documentElement.lang = LANG_ATTR[lang] || 'en';
  document.title = pick(ui.pageTitle) + ' · Codex Film Studio';
  all('[data-zh]').forEach(el => {el.textContent = el.dataset[lang] || el.dataset.en;});
  all('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  all('.library').forEach(a => a.href = '../../../?lang=' + lang + '#library');
  one('film-agent-start').setAttribute('lang', lang);
  one('#chapters').setAttribute('aria-label', pick(ui.chapters));
  one('.programme').setAttribute('aria-label', pick(ui.filmSelection));
  scrub.setAttribute('aria-label', pick(ui.seek));
  try { localStorage.setItem('codex-film-lang', lang); } catch {}
  captions(); transport(); redraw();
}
all('[data-lang]').forEach(b => b.onclick = () => {
  lang = b.dataset.lang;
  const url = new URL(location.href); url.searchParams.set('lang', lang);
  history.replaceState(null,'',url); localize();
});
all('[data-film]').forEach(b => b.onclick = () => {if (films.length) selectFilm(b.dataset.film);});
all('[data-stem]').forEach(b => b.onclick = () => {stem=b.dataset.stem; selectSound();});
one('#sound-film').onchange = e => {soundFilm=e.target.value; selectSound();};
one('#play').onclick = () => {
  if (!films.length) return;
  if (audio.paused) audio.play().catch(() => mediaError()); else audio.pause();
};
scrub.oninput = () => {
  const f = lookup(soundFilm);
  if (!f) return;
  audio.currentTime = Number(scrub.value) / 1000 * (Number.isFinite(audio.duration) ? audio.duration : f.duration);
  transport();
};
player.addEventListener('play',() => audio.pause());
audio.addEventListener('play',() => player.pause());
for (const event of ['play','pause','loadedmetadata','timeupdate','ended']) audio.addEventListener(event,transport);
for (const media of [player,audio]) {
  media.addEventListener('error',mediaError);
  media.addEventListener('playing',() => {one('#status').textContent='';});
}
new ResizeObserver(drawWave).observe(wave);
localize();
try {
  const response = await fetch('media/films.json');
  if (!response.ok) throw Error('Programme unavailable');
  films = (await response.json()).films; selectFilm(current);
} catch { mediaError(); }
