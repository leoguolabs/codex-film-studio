import {mountLight} from './light.mjs';

const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const clamp = value => Math.max(0, Math.min(1, value));
const journey = one('#light'), hall = one('.hall'), sun = one('#sun');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stops = all('[data-stop]');
const players = all('audio,video');
const translated = all('[data-zh]').map(node => [node, node.textContent]);
const verses = [
  { en: 'A shorebird reaches for the moon. A kingfisher follows a penny under a bridge.', zh: '一只蛎鹬向月亮伸出喙。一只翠鸟追着铜币，潜入桥下。', ja: 'ミヤコドリが月に嘴を伸ばす。カワセミが銅貨を追って橋の下へ潜る。', hi: 'एक तटीय पक्षी चाँद की ओर चोंच बढ़ाता है। एक किंगफ़िशर पुल के नीचे सिक्के का पीछा करता है।' },
  { en: 'At the touch of Pip’s bill, the moon comes apart in seven pieces.', zh: '蛎鹬的喙轻轻一点，月影碎成七片。', ja: 'ピップの嘴が触れると、月は七つのかけらに分かれます。', hi: 'पिप की चोंच छूते ही चाँद सात चमकते टुकड़ों में बिखर जाता है।' },
  { en: 'The kingfisher leaves the penny in the river. Its copper comes home on her breast.', zh: '铜币留在河底。翠鸟带回的那一抹铜色，在胸前的羽毛上。', ja: 'カワセミは銅貨を川に残します。その銅色は胸の羽に宿って帰ります。', hi: 'किंगफ़िशर सिक्के को नदी में छोड़ देती है। उसका ताँबाई रंग उसकी छाती के पंखों पर लौट आता है।' },
  { en: 'Look down. There, between the joints in the stone, the windows shine again.', zh: '低头看。石板的接缝之间，三扇彩窗又亮了起来。', ja: '足元を見てください。石畳の目地のあいだに、窓が再び輝いています。', hi: 'नीचे देखें। पत्थरों की दरारों के बीच, खिड़कियाँ फिर से चमक उठती हैं।' },
];
const htmlLang = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
function initialLang() {
  const q = new URL(location.href).searchParams.get('lang');
  if (['en', 'zh', 'ja', 'hi'].includes(q)) return q;
  try { const s = localStorage.getItem('film-studio-language'); if (['en', 'zh', 'ja', 'hi'].includes(s)) return s; } catch {}
  return 'en';
}
let lang = initialLang();
let progress = 0, cue = -1, drawLight, scheduled = false;
function updateCue(force = false) {
  const index = progress < .18 ? 0 : progress < .53 ? 1 : progress < .86 ? 2 : 3;
  if (cue !== index || force) {
    cue = index;
    one('#verse').textContent = verses[index][lang] ?? verses[index].en;
    stops.forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
  }
  sun.value = String(Math.round(progress * Number(sun.max)));
  sun.setAttribute('aria-valuetext', stops[index].textContent.trim() + ' · ' + Math.round(progress * 100) + '%');
}
function localize(updateURL = false) {
  document.documentElement.lang = htmlLang[lang];
  document.title = ({
    en: 'Birds in the Glass · Stained Glass · Codex Film Studio',
    zh: '窗中双鸟 · 彩色玻璃窗 · Codex Film Studio',
    ja: '窓のなかの二羽の鳥 · ステンドグラス · Codex Film Studio',
    hi: 'काँच में पक्षी · स्टेंड ग्लास · Codex Film Studio'
  })[lang];
  translated.forEach(([node, english]) => { node.textContent = lang === 'en' ? english : (node.dataset[lang] ?? english); });
  one('#library').href = '../../../?lang=' + lang + '#library';
  one('.brand').href = '../../../?lang=' + lang;
  all('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  if (reduced.matches) one('#hint').textContent = ({
    en: 'Move the slider to carry the light',
    zh: '拖动滑块，移动光束',
    ja: 'スライダーで光を動かす',
    hi: 'रोशनी चलाने के लिए स्लाइडर खिसकाएँ'
  })[lang];
  try { localStorage.setItem('film-studio-language', lang); } catch {}
  if (updateURL) {
    const address = new URL(location.href);
    address.searchParams.set('lang', lang);
    history.replaceState(null, '', address);
  }
  updateCue(true);
}
all('[data-lang]').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  localize(true);
}));
function distance() {return Math.max(0, journey.offsetHeight - hall.offsetHeight);}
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
    const value = !reduced.matches && extent ? clamp(-journey.getBoundingClientRect().top / extent) : progress;
    if (progress !== value) paint(value);
  });
}
function moveLight(value) {
  if (distance() && !reduced.matches) window.scrollTo(0, journey.offsetTop + distance() * value);
  paint(value);
}
sun.addEventListener('input', () => moveLight(Number(sun.value) / Number(sun.max)));
stops.forEach(button => button.addEventListener('click', () => moveLight(Number(button.dataset.stop))));
window.addEventListener('scroll', scrollFrame, {passive:true});
window.addEventListener('resize', () => {drawLight?.(progress); scrollFrame();});
reduced.addEventListener('change', () => {localize(); scrollFrame();});

for (const player of players) player.addEventListener('play', () => {
  for (const other of players) if (player !== other && !other.paused) other.pause();
});
const films = all('.feature');
function selectFilm(id) {
  if (!films.some(film => film.id === id)) return;
  for (const film of films) {
    film.hidden = film.id !== id;
    if (film.hidden) film.querySelector('video').pause();
  }
  all('[data-film]').forEach(link => link.setAttribute('aria-current', String(link.dataset.film === id)));
}
function filmFromAddress() {
  const hash = location.hash.slice(1);
  if (films.some(film => film.id === hash)) return hash;
  return new URL(location.href).searchParams.get('film') === 'penny' ? 'penny' : 'moon';
}
function setFilmAddress(id) {
  const url = new URL(location.href);
  url.hash = id;
  history.replaceState(null, '', url);
}
all('[data-film]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  selectFilm(link.dataset.film);
  setFilmAddress(link.dataset.film);
}));
window.addEventListener('hashchange', () => {
  if (films.some(film => location.hash === '#' + film.id)) selectFilm(filmFromAddress());
});
function playScene(video, time) {
  video.currentTime = time;
  video.play().catch(() => {});
}
all('[data-time]').forEach(button => button.addEventListener('click', () =>
  playScene(button.closest('.feature').querySelector('video'), Number(button.dataset.time))));
all('[data-scene-link]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  const id = link.dataset.sceneLink;
  selectFilm(id);
  setFilmAddress(id);
  document.getElementById(id).scrollIntoView();
  playScene(document.getElementById(id).querySelector('video'), Number(link.dataset.at));
}));
one('#wipe').addEventListener('input', event => one('#compare').style.setProperty('--wipe', event.target.value + '%'));
for (const row of all('[data-sound]')) {
  const select = row.querySelector('select'), audio = row.querySelector('audio');
  const base = new URL('.', audio.src);
  select.addEventListener('change', () => {
    const resume = !audio.paused;
    audio.src = new URL(row.dataset.sound + '-' + select.value + '.m4a', base);
    audio.setAttribute('aria-label', row.querySelector('h3').textContent + ' · ' + select.selectedOptions[0].textContent);
    if (resume) audio.play().catch(() => {});
  });
}
localize();
selectFilm(filmFromAddress());
// Expand the scroll track before the browser restores the anchor or previous scroll position.
document.documentElement.classList.add('enhanced');
mountLight(one('#windows')).then(draw => {
  drawLight = draw;
  scrollFrame();
}).catch(() => {
  document.documentElement.classList.remove('enhanced');
  one('.light-rail').hidden = true;
});
