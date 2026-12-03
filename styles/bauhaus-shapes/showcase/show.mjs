import {mountGeometry} from './geometry.mjs';

const one = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const langParam = new URL(location.href).searchParams.get('lang');
let zh = langParam ? langParam === 'zh' : navigator.language.startsWith('zh');
let films = [], current = 'rolling', soundFilm = 'rolling', stem = 'score';
const player = one('#film'), audio = one('#audio'), wave = one('#wave'), scrub = one('#scrub');
const redraw = mountGeometry(() => zh);
const fmt = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2,'0');
const lookup = id => films.find(f => f.id === id);
const synopsis = {
  rolling:['Follow the green mark on the rim. Each turn leaves one arch and lays one circumference along the ruler.','盯住轮缘上的绿点。圆轮每转一圈，绿点就画出一道拱，圆周的长度也落在地面的刻度上。'],
  square:['Draw a square on the diagonal of the first. Separate it into four triangles. How many of the original squares can they cover?','以第一个正方形的对角线为边，再画一个正方形。把它切成四块三角形，能铺满几个原来的正方形？']
};
for (const el of all('[data-zh]')) el.dataset.en = el.textContent;
function title(f) { return zh ? f.titleZh : f.title; }
function captions() {
  const f = lookup(current);
  if (!f) return;
  player.setAttribute('aria-label',title(f));
  one('#projection-name').textContent = title(f);
  one('#synopsis').textContent = synopsis[current][+zh];
  const chapters = one('#chapters');
  chapters.replaceChildren();
  for (const [seconds,en,cn] of f.chapters) {
    const btn = document.createElement('button'), time = document.createElement('b');
    btn.type = 'button'; time.textContent = fmt(seconds); btn.append(time,zh ? cn : en);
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
  one('#play').textContent = audio.paused ? (zh ? '▶ 播放' : '▶ Play') : (zh ? 'Ⅱ 暂停' : 'Ⅱ Pause');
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
  one('#status').textContent = zh ? '媒体未能加载，请检查网络后重试。' : 'The media could not load. Check your connection and try again.';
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
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  document.title = (zh ? '包豪斯几何' : 'Bauhaus Shapes') + ' · Codex Film Studio';
  all('[data-zh]').forEach(el => {el.textContent = zh ? el.dataset.zh : el.dataset.en;});
  const button = one('#language');
  button.textContent = zh ? 'EN' : '中文'; button.lang = zh ? 'en' : 'zh-CN';
  all('.library').forEach(a => a.href = '../../../?lang=' + (zh ? 'zh' : 'en') + '#library');
  one('film-agent-start').setAttribute('lang',zh ? 'zh' : 'en');
  one('#chapters').setAttribute('aria-label', zh ? '影片章节' : 'Chapters');
  one('.programme').setAttribute('aria-label',zh ? '选择影片' : 'Film selection');
  scrub.setAttribute('aria-label',zh ? '声音播放进度' : 'Seek soundtrack');
  captions(); transport(); redraw();
}
one('#language').onclick = () => {
  zh = !zh;
  const url = new URL(location.href); url.searchParams.set('lang',zh ? 'zh' : 'en');
  history.replaceState(null,'',url); localize();
};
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
