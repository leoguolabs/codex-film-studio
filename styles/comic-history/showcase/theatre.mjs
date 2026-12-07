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
    poster: "art/harbour-still.webp",
    title: {en:'The Harbour in the Hay',zh:'干草里的港口',ja:'干し草の中の港',hi:'घास में बंदरगाह'},
    place: {en:'The Netherlands · 41.7 s',zh:'荷兰 · 41.7 秒',ja:'オランダ · 41.7 秒',hi:'नीदरलैंड्स · 41.7 सेकंड'},
    story: {en:'The mooring posts are still there. Follow the islanders, the dike builders and a keeper whose harbour has outlived its shore.',zh:'系船桩还在原处。跟着岛民、筑堤人和守港人，看看这座港口怎样送走了海。',ja:'係留杭はまだそこにある。島民、堤防職人、そして海を見送った港の番人を追います。',hi:'लंगर के खंभे अब भी वहीं हैं। द्वीपवासियों, बाँध निर्माताओं और उस रखवाले की कहानी देखें जिसका बंदरगाह तट से ज़्यादा जीवित रहा।'},
    shot: {en:'Play the pump turn',zh:'看水泵转动',ja:'ポンプ回転を見る',hi:'पंप घूमते देखें'}, shotTime: 25.3,
    foley: {en:'Paper, the wooden stamp and the loaded turn of a metal crank.',zh:'纸页摩擦，木章落下，金属曲柄吃力地转过一圈。',ja:'紙のこすれ、木製スタンプ、負荷のかかった金属クランクの回転音。',hi:'कागज़, लकड़ी की मोहर और धातु के क्रैंक का भारी घुमाव।'},
    foleyJump: {en:'Hear the stamp',zh:'听木章落纸',ja:'スタンプ音を聴く',hi:'मोहर की आवाज़ सुनें'}, foleyTime: 14.05,
    score: {en:'The Wooden Pier · a lilting instrumental for a harbour that lost its sea.',zh:'《The Wooden Pier》· 轻轻摇曳的旋律，陪着这座失去了海的港口。',ja:'『The Wooden Pier』· 海を失った港に寄り添う軽やかな器楽曲。',hi:'‘The Wooden Pier’ · समुद्र खो चुके बंदरगाह के लिए एक मधुर धुन।'},
    scoreJump: {en:'Hear The Wooden Pier',zh:'听《The Wooden Pier》',ja:'『The Wooden Pier』を聴く',hi:'‘The Wooden Pier’ सुनें'}, scoreTime: 10
  },
  breakfast: {
    poster: "art/breakfast-still.webp",
    title: {en:'Before Breakfast',zh:'早餐之前',ja:'朝食の前に',hi:'नाश्ते से पहले'},
    place: {en:'Sweden · 40.6 s',zh:'瑞典 · 40.6 秒',ja:'スウェーデン · 40.6 秒',hi:'स्वीडन · 40.6 सेकंड'},
    story: {en:'A gloved hand lifts a road sign. On one September morning, Swedish traffic changes sides between night and breakfast.',zh:'戴着手套的工人掀开路牌。九月的一个清晨，天还没亮透，瑞典的车已经换到了另一侧。',ja:'手袋をはめた手が標識の布を外す。9月の朝、夜明けと朝食の間にスウェーデンの交通が反対側へ移ります。',hi:'दस्ताने पहने हाथ सड़क का साइनबोर्ड खोलता है। सितंबर की एक सुबह, रात और नाश्ते के बीच स्वीडन का यातायात दिशा बदल लेता है।'},
    shot: {en:'Play the lane change',zh:'看车辆换道',ja:'車線変更を見る',hi:'लेन परिवर्तन देखें'}, shotTime: 20.5,
    foley: {en:'Cloth across a sign, a car coming to rest and the engine pulling away again.',zh:'布罩滑过路牌，一辆车缓缓停稳，又踩下油门驶远。',ja:'標識を滑る布、停車する車、再び走り出すエンジン音。',hi:'साइनबोर्ड से फिसलता कपड़ा, रुकती कार और फिर से चलता इंजन।'},
    foleyJump: {en:'Hear traffic set off',zh:'听车流重新起步',ja:'発進音を聴く',hi:'यातायात शुरू होते सुनें'}, foleyTime: 27.15,
    score: {en:'Coffee on the Balcony · a morning tune for a city learning to keep right.',zh:'《Coffee on the Balcony》· 城市初醒，跟着晨曲学会靠右行驶。',ja:'『Coffee on the Balcony』· 右側通行を覚える朝の街に流れる旋律。',hi:'‘Coffee on the Balcony’ · दाईं ओर चलना सीखते शहर की सुबह की धुन।'},
    scoreJump: {en:'Hear Coffee on the Balcony',zh:'听《Coffee on the Balcony》',ja:'『Coffee on the Balcony』を聴く',hi:'‘Coffee on the Balcony’ सुनें'}, scoreTime: 14
  }
};
const ui = {
  pageTitle: {en:'Brass-Pin Atlas Theatre',zh:'铜钉地图漫画剧场',ja:'真鍮ピン地図コミック劇場',hi:'पीतल-पिन एटलस थिएटर'},
  stops: {en:'Atlas chapters',zh:'地图章节',ja:'地図の章',hi:'एटलस अध्याय'},
  filmChoice: {en:'Choose a film',zh:'选择影片',ja:'映画を選ぶ',hi:'फ़िल्म चुनें'},
  nav: {en:'Site',zh:'网站导航',ja:'サイトナビゲーション',hi:'साइट नेविगेशन'},
  sound: {en:'Isolated soundtrack',zh:'独立音轨',ja:'単独サウンドトラック',hi:'अलग साउंडट्रैक'}
};
const LANGS = ['en','zh','ja','hi'];
const LANG_ATTR = {en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
const player = $('#player');
const sound = $('#sound-player');
let film = 'harbour';
let soundFilm = film;
let stem = 'foley';
function readStoredLang(){try{const v=localStorage.getItem('codex-film-lang');return LANGS.includes(v)?v:'';}catch{return '';}}
function detectLang(){
  const p = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(p)) return p;
  const s = readStoredLang(); if (s) return s;
  const n = (navigator.language || '').toLowerCase();
  if (n.startsWith('zh')) return 'zh';
  if (n.startsWith('ja')) return 'ja';
  if (n.startsWith('hi')) return 'hi';
  return 'en';
}
const lang = detectLang();
const local = obj => obj[lang] ?? obj.en;
document.documentElement.lang = LANG_ATTR[lang] || 'en';
try { localStorage.setItem('codex-film-lang', lang); } catch {}
all('[data-zh]').forEach(el => { if (lang !== 'en') el.textContent = el.dataset[lang] || el.textContent; });
document.title = local(ui.pageTitle) + ' · Codex Film Studio';
$('.stops').setAttribute('aria-label', local(ui.stops));
$('.film-choice').setAttribute('aria-label', local(ui.filmChoice));
$('.mast nav').setAttribute('aria-label', local(ui.nav));
sound.setAttribute('aria-label', local(ui.sound));
all('.home').forEach(a => a.href = '../../../?lang=' + lang + '#library');
all('[data-lang]').forEach(a => {
  const url = new URL(location.href);
  url.searchParams.set('lang', a.dataset.lang);
  a.href = url.href;
  if (a.dataset.lang === lang) a.setAttribute('aria-current','true');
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
