const $ = selector => document.querySelector(selector);
const journey = $('.journey');
journey.dataset.enhanced = '';
const mount = $('.mount');
const cover = $('.cover');
const canvas = $('#walk');
const context = canvas.getContext('2d', {alpha:false});
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const video = $('#film');
const audio = $('#audio');
const soundButtons = [...document.querySelectorAll('[data-sound]')];
const release = 'https://github.com/leoguolabs/codex-film-studio/releases/download/one-bit-inquiry-black-fell-v1/';
const stations = [
  {at:0, en:['The iron stair','A gloved hand finds the ladder.'], zh:['山梯','手扶铁梯，往高处走。']},
  {at:.20, en:['The landing','Beyond the railing, the valley opens.'], zh:['站台','越过栏杆，山谷出现在脚下。']},
  {at:.55, en:['The noon signal','Follow the mast to the ball above the roof.'], zh:['正午信号','顺着桅杆往上看，报时球还悬在屋顶上方。']},
  {at:.91, en:['The plumb sight','The inspector raises the instrument.'], zh:['瞄准仪','调查员举起手中的仪器。']}
];
const phrases = {
  en:['Scroll to climb','Continue the climb','Enter the screening room','Original score','Recorded effects','Timber, ratchet & stone'],
  zh:['滚动，登上山梯','继续向山顶走','进入放映室','原创配乐','现场拟音','木板、棘轮与落石']
};
const choice = new URL(location.href).searchParams.get('lang');
let lang = choice === 'en' || (choice !== 'zh' && !navigator.language.startsWith('zh')) ? 'en' : 'zh';
let selectedSound = 'score';
let stop = 0;
let progress = 0;
let journeyFrame = 0;
let request = 0;
let atlas;
let sheets = [];
let lastFrame = -1;
const staticText = [...document.querySelectorAll('[data-en]')].map(node => [node,node.textContent,node.dataset.en]);
const alternates = [...document.querySelectorAll('[data-alt-en]')].map(node => [node,node.alt,node.dataset.altEn]);
const limit = value => Math.max(0,Math.min(1,value));
function fieldNotes() {
  const [title,note] = stations[stop][lang];
  $('#station-name').textContent = title;
  $('#station-note').textContent = note;
  $('#advance-text').textContent = phrases[lang][motion.matches || progress >= .94 ? 2 : progress < .13 ? 0 : 1];
}
function soundLabel() {
  $('#track-title').textContent = selectedSound === 'score' ? 'A Minute Held' : phrases[lang][5];
  $('#track-title').lang = selectedSound === 'score' ? 'en' : lang;
  $('#track-by').textContent = phrases[lang][selectedSound === 'score' ? 3 : 4];
  audio.setAttribute('aria-label',$('#track-title').textContent);
}
function language() {
  const english = lang === 'en';
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  document.title = english ? 'The Missing Minute at Black Fell · One-Bit Inquiry' : '黑岭消失的一分钟 · 双色探案';
  document.querySelector('meta[name="description"]').content = english
    ? 'Climb the stairs at Black Fell and investigate a missing minute in 1884. Watch the two-ink film, examine its evidence and hear the score and Foley.'
    : '沿山梯登上黑岭缆车站，调查一宗发生在 1884 年的正午悬案。观看双色短片，翻阅证物，试听配乐与拟音。';
  for (const [node,zh,en] of staticText) node.textContent = english ? en : zh;
  for (const [node,zh,en] of alternates) node.alt = english ? en : zh;
  for (const link of document.querySelectorAll('.library')) link.href = '../../../' + (english ? '' : 'zh/') + '#library';
  const next = english ? 'zh' : 'en';
  const address = new URL(location.href);
  address.searchParams.set('lang', next);
  const link = $('.language');
  link.href = address.href;
  link.textContent = english ? '中文' : 'EN';
  link.lang = next;
  link.setAttribute('aria-label', english ? '切换到中文' : 'Switch to English');
  fieldNotes();
  soundLabel();
}
$('.language').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  lang = lang === 'en' ? 'zh' : 'en';
  const url = new URL(location.href);
  url.searchParams.set('lang',lang);
  history.replaceState(history.state,'',url);
  language();
});
addEventListener('hashchange',language);
function draw() {
  request = 0;
  const mastHeight = $('.mast').offsetHeight;
  progress = motion.matches ? 0 : limit((mastHeight - journey.getBoundingClientRect().top) / Math.max(1,journey.offsetHeight - mount.offsetHeight));
  const opening = limit((progress - .018) / .145);
  cover.style.setProperty('--lift',(opening * 100).toFixed(2) + '%');
  journey.style.setProperty('--seam',((1 - opening) * 100).toFixed(2) + '%');
  journey.style.setProperty('--fold',String(Math.min(1,opening * 12,(1 - opening) * 12)));
  cover.inert = opening >= .99;
  $('.reading').setAttribute('aria-hidden',String(opening < .98));
  journey.style.setProperty('--pos',(progress * 100).toFixed(2) + '%');
  const travel = limit((progress - .13) / .85);
  const aim = 50 - 20 * limit((travel - .82) / .16);
  canvas.style.setProperty('--aim',aim.toFixed(2) + '%');
  const nextStop = stations.reduce((active,station,i) => travel >= station.at ? i : active, 0);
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
  context.drawImage(sheet,x,y,atlas.width,atlas.height,0,0,canvas.width,canvas.height);
  canvas.dataset.frame = String(journeyFrame);
  lastFrame = journeyFrame;
  journey.dataset.ready = '';
}
function schedule() { if (!request) request = requestAnimationFrame(draw); }
async function loadWalk() {
  if (atlas || motion.matches) return;
  try {
    const response = await fetch('art/approach.json');
    if (!response.ok) return;
    atlas = await response.json();
    sheets = atlas.sheets.map(file => {
      const img = new Image();
      img.onload = schedule;
      img.src = 'art/' + file;
      return img;
    });
    schedule();
  } catch { /* The printed opening and native player are available offline. */ }
}
function toScreen() { $('#screening').scrollIntoView({behavior:motion.matches?'instant':'smooth'}); }
$('#advance').addEventListener('click',() => {
  if (motion.matches || progress >= .94) { toScreen(); return; }
  const stages = [.17,.32,.62,.94,1];
  const next = stages.find(point => point > progress + .025) ?? 1;
  const top = scrollY + journey.getBoundingClientRect().top - $('.mast').offsetHeight;
  scrollTo({top:top + next * (journey.offsetHeight - mount.offsetHeight),behavior:'smooth'});
});
document.querySelectorAll('[data-at]').forEach(button => button.addEventListener('click',() => {
  const time = Number(button.dataset.at);
  const seek = () => { video.currentTime = time; };
  if (video.readyState) seek();
  else video.addEventListener('loadedmetadata',seek,{once:true});
  video.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
  video.play().catch(() => { video.focus({preventScroll:true}); });
}));
video.addEventListener('play',() => audio.pause());
audio.addEventListener('play',() => video.pause());
for (const button of soundButtons) button.addEventListener('click',() => {
  const track = button.dataset.sound;
  if (track === selectedSound) return;
  const continuePlaying = !audio.paused;
  selectedSound = track;
  audio.src = release + (track === 'score' ? 'a-minute-held.m4a' : 'foley.m4a');
  for (const item of soundButtons) item.setAttribute('aria-pressed',String(item === button));
  soundLabel();
  if (continuePlaying) audio.play().catch(() => {});
});
motion.addEventListener('change',() => { loadWalk(); schedule(); });
addEventListener('resize',schedule);
addEventListener('scroll',schedule,{passive:true});
language();
draw();
loadWalk();
