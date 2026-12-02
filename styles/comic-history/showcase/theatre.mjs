const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const journey = $('.journey');
const sticky = $('.sticky');
const stage = $('.stage');
const acts = all('[data-act]');
const stops = all('[data-stop]');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const restingPoints = [0, .51, .96];
const clamp = value => Math.min(1, Math.max(0, value));
function ease(value, start, end) {
  const x = clamp((value - start) / (end - start));
  return x * x * (3 - 2 * x);
}
let manual = 0;
let pending = false;
function travel() {
  pending = false;
  const length = journey.offsetHeight - sticky.offsetHeight;
  const t = still.matches || length < 5 ? manual : clamp(-journey.getBoundingClientRect().top / length);
  const harbour = ease(t, .14, .29);
  const field = ease(t, .21, .52);
  const road = ease(t, .56, .72);
  const cross = ease(t, .72, .91);
  const drive = ease(t, .91, 1);
  const change = Math.sin(Math.PI * cross);
  const opacity = [1 - harbour, harbour * (1 - road), road];
  const current = opacity.indexOf(Math.max(...opacity));
  acts.forEach((act, i) => {
    act.style.opacity = opacity[i];
    act.style.transform = 'translateY(' + ((1 - opacity[i]) * (i < current ? -12 : 12)) + 'px)';
    act.inert = i !== current;
    act.setAttribute('aria-hidden', String(i !== current));
    stops[i].setAttribute('aria-current', i === current ? 'step' : 'false');
  });
  const props = {
    '--rail': -50 * road + '%',
    '--field-opacity': field,
    '--field-x': 6 * (1 - field) + '%', '--field-y': -17 * (1 - field) + '%',
    '--field-angle': -6 * (1 - field) + 'deg',
    '--boat-x': -137 * field + '%', '--boat-r': -4 - 5 * field + 'deg',
    '--lean': -3 + 9 * Math.sin(Math.PI * field) + 'deg', '--step': 8 * field + '%',
    '--reply': 3 - 8 * Math.sin(Math.PI * field) + 'deg',
    '--cab-x': 41 + 17 * cross + '%', '--cab-y': 58 - 12 * cross - 22 * drive + '%',
    '--car-x': 56 - 17 * cross + '%', '--car-y': 12 + 11 * cross + 26 * drive + '%',
    '--cab-turn': 17 * change + 'deg'
  };
  for (const [name, value] of Object.entries(props)) stage.style.setProperty(name, value);
  stage.dataset.chapter = current;
}
function schedule() {
  if (!pending) { pending = true; requestAnimationFrame(travel); }
}
stops.forEach((stop, i) => stop.addEventListener('click', () => {
  manual = restingPoints[i];
  const length = journey.offsetHeight - sticky.offsetHeight;
  if (length >= 5 && !still.matches) {
    scrollTo({top: scrollY + journey.getBoundingClientRect().top + manual * length, behavior: 'smooth'});
  } else travel();
}));
addEventListener('scroll', schedule, {passive:true});
addEventListener('resize', schedule);
still.addEventListener('change', schedule);
travel();

const base = 'https://github.com/leoguolabs/codex-film-studio/releases/download/brass-pin-atlas-theatre-v1/';
const films = {
  harbour: {
    poster: "art/harbour-still.webp", title: ['The Harbour in the Hay','干草里的港口'],
    place: ['The Netherlands · 41.7 s','荷兰 · 41.7 秒'],
    story: ['The mooring posts are still there. Follow the islanders, the dike builders and a keeper whose harbour has outlived its shore.','系船桩还在原处。跟着岛民、筑堤人和守港人，看看这座港口怎样送走了海。'],
    shot: ['Play the pump turn','看水泵转动'], shotTime: 25.3,
    foley: ['Paper, the wooden stamp and the loaded turn of a metal crank.','纸页摩擦，木章落下，金属曲柄吃力地转过一圈。'],
    foleyJump: ['Hear the stamp','听木章落纸'], foleyTime: 14.05,
    score: ['The Wooden Pier · a lilting instrumental for a harbour that lost its sea.','《The Wooden Pier》· 轻轻摇曳的旋律，陪着这座失去了海的港口。'],
    scoreJump: ['Hear The Wooden Pier','听《The Wooden Pier》'], scoreTime: 10
  },
  breakfast: {
    poster: "art/breakfast-still.webp", title: ['Before Breakfast','早餐之前'],
    place: ['Sweden · 40.6 s','瑞典 · 40.6 秒'],
    story: ['A gloved hand lifts a road sign. On one September morning, Swedish traffic changes sides between night and breakfast.','戴着手套的工人掀开路牌。九月的一个清晨，天还没亮透，瑞典的车已经换到了另一侧。'],
    shot: ['Play the lane change','看车辆换道'], shotTime: 20.5,
    foley: ['Cloth across a sign, a car coming to rest and the engine pulling away again.','布罩滑过路牌，一辆车缓缓停稳，又踩下油门驶远。'],
    foleyJump: ['Hear traffic set off','听车流重新起步'], foleyTime: 27.15,
    score: ['Coffee on the Balcony · a morning tune for a city learning to keep right.','《Coffee on the Balcony》· 城市初醒，跟着晨曲学会靠右行驶。'],
    scoreJump: ['Hear Coffee on the Balcony','听《Coffee on the Balcony》'], scoreTime: 14
  }
};
const player = $('#player');
const sound = $('#sound-player');
let film = 'harbour';
let soundFilm = film;
let stem = 'foley';
const lang = new URLSearchParams(location.search).get('lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en');
const zh = lang === 'zh';
const local = pair => pair[zh ? 1 : 0];
document.documentElement.lang = zh ? 'zh' : 'en';
if (zh) {
  all('[data-zh]').forEach(el => { el.textContent = el.dataset.zh; });
  document.title = '铜钉地图漫画剧场 · Codex Film Studio';
  $('.stops').setAttribute('aria-label','地图章节');
  $('.film-choice').setAttribute('aria-label','选择影片');
  $('.mast nav').setAttribute('aria-label','网站导航');
  sound.setAttribute('aria-label','独立音轨');
}
all('.home').forEach(a => a.href = '../../../?lang=' + (zh ? 'zh' : 'en') + '#library');
all('[data-lang]').forEach(a => {
  const url = new URL(location.href);
  url.searchParams.set('lang', a.dataset.lang);
  a.href = url.href;
  if (a.dataset.lang === document.documentElement.lang) a.setAttribute('aria-current','true');
});
function showFilm(key, first = false) {
  const f = films[key];
  film = key;
  $('#place').textContent = local(f.place);
  $('#film-title').textContent = local(f.title);
  $('#synopsis').textContent = local(f.story);
  $('#keyshot').textContent = local(f.shot);
  $('#master').href = base + key + '-1080p.mp4';
  player.setAttribute('aria-label',local(f.title));
  if (!first) {
    player.pause();
    player.poster = f.poster;
    $('#sub').src = 'art/' + key + '.vtt';
    player.src = base + key + '-720p.mp4';
    player.load();
  }
  all('[data-select]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.select === key)));
}
function showStem() {
  sound.pause();
  sound.src = base + soundFilm + '-' + stem + '.m4a';
  $('#track-note').textContent = local(films[soundFilm][stem]);
  $('#sound-jump').textContent = local(films[soundFilm][stem + 'Jump']);
  $('#sound-film').value = soundFilm;
  all('[data-stem]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.stem === stem)));
}
function chooseFilm(key) {
  if (film !== key) showFilm(key);
  if (soundFilm !== key) { soundFilm = key; showStem(); }
}
async function playFrom(media, time) {
  media.currentTime = time;
  try { await media.play(); }
  catch (error) { if (error.name !== 'AbortError') media.controls = true; }
}
all('[data-select]').forEach(b => b.addEventListener('click', () => chooseFilm(b.dataset.select)));
all('.open-film').forEach(a => a.addEventListener('click', () => chooseFilm(a.dataset.film)));
$('#keyshot').addEventListener('click', () => playFrom(player, films[film].shotTime));
$('#sound-jump').addEventListener('click', () => playFrom(sound, films[soundFilm][stem + 'Time']));
all('[data-stem]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.stem !== stem) { stem = b.dataset.stem; showStem(); }
}));
$('#sound-film').addEventListener('change', e => { soundFilm = e.target.value; showStem(); });
for (const [key, f] of Object.entries(films)) $('#sound-film option[value='+key+']').textContent = local(f.title);
sound.addEventListener('play', () => player.pause());
player.addEventListener('play', () => sound.pause());
showFilm(film,true);
showStem();
