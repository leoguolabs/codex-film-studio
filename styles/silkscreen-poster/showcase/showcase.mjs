const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const number = seconds => '00:' + String(Math.floor(seconds)).padStart(2, '0');
const clamp = x => Math.min(1, Math.max(0, x));
const params = new URL(location.href).searchParams;
let zh = (params.get('lang') || document.documentElement.dataset.pageLanguage || navigator.language).startsWith('zh');
const bilingual = $$('[data-zh]').map(el => [el, el.textContent]);
const filenames = ['art/salt-print.webp', 'art/ochre.webp', 'art/sage.webp', 'art/key.webp', 'art/canal-print.webp'];
const lockFiles = ['art/lock-wall.webp', 'art/lock-water.webp', 'art/lock-sill.webp'];
const ink = ['#d1a268', '#79988b', '#253e45', '#ce733f'];
const labels = [
  ['Salt road impression', '盐田 · 第一张印样'], ['Buff paper & ochre', '纸色与土黄'],
  ['Sage water', '鼠尾草绿 · 水面'], ['Indigo outlines', '深靛 · 船与岸线'],
  ['Orange cabin', '橙色 · 船舱'], ['Alder Canal impression', '奥尔德运河 · 第二张印样']
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const journey = $('.journey'), pin = $('.pin'), canvas = $('#press');
const ctx = canvas.getContext('2d'), images = [];
let animation = 0, proof = 0, staticPrint = 0, films, selected = 0;
function inkFront(x, y, width, reverse) {
  const bias = reverse ? -.115 : .115;
  return y + (x - width / 2) * bias + Math.sin(x * .053) * 1.5 + Math.sin(x * .122) * 1.2;
}
function impression(p) {
  if (images.length !== filenames.length || !ctx) return;
  const w = canvas.width, h = canvas.height;
  const pos = clamp((p - .035) / .91) * 4;
  const pass = Math.min(3, Math.floor(pos));
  const frac = pos - pass;
  const reverse = pass % 2 === 1;
  ctx.drawImage(images[pass], 0, 0, w, h);
  if (frac <= 0) return;
  if (frac >= 1) { ctx.drawImage(images[pass + 1], 0, 0, w, h); return; }
  const y = (reverse ? 1 - frac : frac) * (h + 220) - 110;
  const outside = reverse ? h + 160 : -160;
  ctx.beginPath();
  ctx.moveTo(-10, outside); ctx.lineTo(w + 10, outside);
  for (let x = w + 10; x >= -10; x -= 4) ctx.lineTo(x, inkFront(x,y,w,reverse));
  ctx.closePath(); ctx.save(); ctx.clip(); ctx.drawImage(images[pass+1],0,0,w,h); ctx.restore();
  // The steel edge and bead share the last printed row, even when the pull reverses.
  const direction = reverse ? -1 : 1;
  function ridge(offset,color,thickness) {
    ctx.beginPath();
    for (let x=-12; x<=w+12; x+=4) {
      const yy = inkFront(x,y,w,reverse) + offset * direction;
      if (x === -12) ctx.moveTo(x,yy); else ctx.lineTo(x,yy);
    }
    ctx.strokeStyle=color; ctx.lineWidth=thickness; ctx.stroke();
  }
  ridge(10,'#322d2950',12); ridge(3,'#302f2c',7); ridge(1,'#c4a57c',2);
  ridge(-3,ink[pass],6); ridge(-5,'#f4dfb579',1.8);
  ctx.fillStyle=ink[pass];
  for(let j=0;j<38;j++) {
    const x = ((j*157+63)%w), r=1.2+1.8*(1+Math.sin(j*7.12+frac*7));
    ctx.beginPath();ctx.ellipse(x,inkFront(x,y,w,reverse)-5*direction,r*1.8,r,.1,0,Math.PI*2);ctx.fill();
  }
}
// The four ink pulls leave a registered print. The last pull opens its lock.
const inkEnd = .60, lockStart = .63, lockOpen = .73, highWater = .97;
const stops = [.15, .30, .43, inkEnd, lockOpen, .85, highWater];
const lockPlates = [];
const visitTicket = $('.screen-link');
const lede = $('.intro .lede');
const routeNotes = [
  [lede.textContent, lede.dataset.zh],
  ['On the map, the canal is one flat blue line. The narrowboat has reached a step.', '地图上的运河只是一条蓝线。窄船驶到这里，却遇上了一级台阶。'],
  ['From the cabin window, the bricks seem to slide down. The boat is rising with the water.', '从舷窗看出去，一排排砖仿佛在下滑。水面正托着船，慢慢往上走。'],
  ['Eight feet higher, the boat floats out. A passenger pencils one small stair into the blue line.', '船升高八英尺，驶出闸室。乘客掏出铅笔，在地图的蓝线上添了一级台阶。']
];
const ease = t => t * t * (3 - 2 * t);
function chamber(p, level) {
  if (!ctx || p <= lockStart || lockPlates.length !== 3) return;
  const {width, height} = canvas;
  const opening = clamp((p-lockStart)/(lockOpen-lockStart));
  ctx.save();
  if (opening < 1) {
    // The incoming print emerges below the same angled edge as the ink passes.
    const front = (1-opening)*(height+160)-80;
    ctx.beginPath();
    ctx.moveTo(0,front+70); ctx.lineTo(width,front-70);
    ctx.lineTo(width,height); ctx.lineTo(0,height); ctx.closePath(); ctx.clip();
  }
  ctx.drawImage(lockPlates[0],0,0);
  ctx.drawImage(lockPlates[1],0,-148*level);
  ctx.drawImage(lockPlates[2],0,0);
  ctx.restore();
}
function updatePrint() {
  animation = 0;
  const range = journey.offsetHeight - pin.offsetHeight;
  const manual = range <= 3 || reduced.matches;
  const p = manual ? staticPrint : clamp(-journey.getBoundingClientRect().top / range);
  proof = p;
  const press = clamp(p / inkEnd);
  const phase = press < .035 ? 0 : press >= .945 ? 5 : Math.floor((press-.035)/.91*4)+1;
  const inLock = p >= lockOpen && lockPlates.length === 3;
  const level = ease(clamp((p-lockOpen)/(highWater-lockOpen)));
  const feet = Math.floor(8*level);
  const canal = press >= .23;
  const languageIndex = zh ? 1 : 0;
  const note = inLock ? (feet===8 ? 3 : 2) : canal ? 1 : 0;
  lede.textContent = routeNotes[note][languageIndex];
  visitTicket.dataset.lock = String(inLock);
  visitTicket.querySelector('.ticket-copy small').textContent = inLock ? (zh ? '磨坊船闸' : 'Mill Lock') : (zh ? '双片联映' : 'Double bill');
  visitTicket.querySelector('.ticket-copy strong').textContent = inLock ? (zh ? '上船看这一幕' : 'Board the boat') : (zh ? '入场看电影' : 'Admit one');
  visitTicket.querySelector('.ticket-stub small').textContent = inLock ? '00:17' : '48s / 44s';
  pin.style.setProperty('--sun-lift',(-.22*level)+'em');
  pin.classList.toggle('lock-visit',inLock);
  $('#ink-name').textContent = inLock ? (zh ? '磨坊船闸 · '+feet+' 英尺' : 'Mill Lock · '+feet+' ft') : labels[phase][zh ? 1 : 0];
  $('#gesture').textContent = inLock ? (zh ? '滚动升降水位' : 'Scroll to lift the boat') : (zh ? '滚动拉墨' : 'Scroll to pull the ink');
  $('.ink-track i').style.transform = 'scaleX('+p+')';
  $('.plate-name').textContent = inLock ? 'MILL LOCK' : canal ? 'ALDER CANAL' : 'THE SALT ROAD';
  $('.plate-no').textContent = canal ? '02' : '01';
  $('.plate-locus').textContent = inLock ? 'CHAMBER LIFT' : canal ? 'LOWER REACH' : 'WIND PUMP';
  $('.plate-time').textContent = inLock ? feet+' FT' : canal ? '0 FT' : '04·10';
  $('.folio').style.transform = 'rotate('+(-1.6+1.8*press)+'deg) scale('+(1+.02*press)+')';
  $('.folio').dataset.ink = String(Math.min(4,phase));
  $('#scene-caption').textContent = inLock
    ? (zh ? '水面和船一同升起，砖墙固定。水位 '+feet+' 英尺。' : 'The boat floats up beside the fixed brick wall. Water level '+feet+' feet.')
    : labels[phase][zh ? 1 : 0];
  const nextText = p >= highWater-.001 ? ['Print again ↺','重新套印 ↺'] : p >= inkEnd-.001
    ? (p < lockOpen-.001 ? ['Enter the lock →','进入船闸 →'] : ['Raise the water ↑','升高水位 ↑']) : ['Pull next ink ↓','印下一色 ↓'];
  $('#step').textContent = nextText[zh ? 1 : 0];
  impression(press);
  chamber(p,level);
}
function schedule() { if (!animation) animation=requestAnimationFrame(updatePrint); }
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
reduced.addEventListener('change',schedule);
$('#step').addEventListener('click',()=>{
  const range = journey.offsetHeight - pin.offsetHeight;
  const dest = stops.find(value=>value>proof+.005) ?? 0;
  if (range<=3 || reduced.matches) { staticPrint=dest; schedule(); return; }
  scrollTo({top:scrollY+journey.getBoundingClientRect().top+dest*range,behavior:'smooth'});
});
async function loadPlate(name) {
  const img = new Image();
  img.crossOrigin='anonymous';
  img.src = new URL(name,import.meta.url).href;
  await img.decode(); return img;
}
Promise.all(lockFiles.map(loadPlate)).then(loaded=>{lockPlates.push(...loaded);schedule();}).catch(()=>{
  // The four-ink proof continues to work if the separate lock illustration is unavailable.
});
Promise.all(filenames.map(loadPlate)).then(loaded=>{images.push(...loaded);schedule();}).catch(()=>{
  // Keep the native image and a direct route to the films when an ink plate is unavailable.
  canvas.hidden=true;
  $('.rail').hidden=true;
  journey.style.height='auto';pin.style.position='relative';
});

const video=$('#film');
function playFrom(seconds) {
  const seek = () => { video.currentTime=seconds; };
  if(video.readyState>=1) seek();
  else video.addEventListener('loadedmetadata',seek,{once:true,signal:filmSelection.signal});
  video.play().catch(()=>{});
}
let filmSelection = new AbortController();
function drawFilmNotes() {
  if(!films)return;
  const f=films[selected];
  $('#film-title').textContent=zh?f.zh:f.title;
  $('#synopsis').textContent=zh?f.summaryZh:f.summary;
  $('#runtime').textContent=number(f.seconds)+(zh?' · 英文旁白 · 24 帧/秒':' · English · 24 fps');
  video.setAttribute('aria-label',zh?f.zh:f.title);
  const chapters=$('#chapters');chapters.replaceChildren();
  for(const cut of f.chapters){
    const button=document.createElement('button');
    button.type='button';button.textContent=number(cut.at)+' · '+cut[zh?'zh':'en'];
    button.onclick=()=>playFrom(cut.at);
    chapters.append(button);
  }
  const transcript=$('#transcript');transcript.replaceChildren();
  for(const line of f.narration){const p=document.createElement('p');p.textContent=line;transcript.append(p);}
}
function showFilm(i){
  if(!films || (i===selected && video.dataset.ready)) return;
  filmSelection.abort(); filmSelection=new AbortController();
  selected=i;
  const f=films[i];video.pause();video.poster=$$('.programme button')[i].dataset.poster;video.src=f.film.url;
  video.querySelector('track').src=f.captions;video.load();video.dataset.ready='true';
  $('#direct').href=f.film.url;
  $$('.programme button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  drawFilmNotes();
}
$$('.programme button').forEach((btn,i)=>btn.onclick=()=>showFilm(i));
visitTicket.addEventListener('click',()=>{
  if(visitTicket.dataset.lock==='true' && films){showFilm(1);playFrom(17);}
});
$$('.scene-cut').forEach(link=>link.addEventListener('click',()=>{
  if (!films) return;
  showFilm(Number(link.dataset.filmIndex));
  playFrom(Number(link.dataset.seconds));
}));
const media=$$('audio, video');
media.forEach(el=>el.addEventListener('play',()=>media.forEach(other=>{if(other!==el)other.pause();})));
function language(){
  document.documentElement.lang=zh?'zh-CN':'en';
  document.title=zh?'盐与水 · 丝印旅行海报':'Salt & Water · Silkscreen Travel Poster';
  bilingual.forEach(([el,en])=>{el.textContent=zh?el.dataset.zh:en;});
  const btn=$('#lang');btn.textContent=zh?'English':'中文';btn.lang=zh?'en':'zh';
  $$('.library,.identity').forEach(a=>{const url=new URL(a.href);url.searchParams.set('lang',zh?'zh':'en');a.href=url;});
  $('.programme').setAttribute('aria-label',zh?'选择影片':'Film selection');
  $('film-agent-start')?.setAttribute('lang',zh?'zh':'en');
  drawFilmNotes();updatePrint();
}
$('#lang').onclick=()=>{
  zh=!zh;const u=new URL(location.href);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u);language();
};
language();
fetch(new URL('art/films.json',import.meta.url)).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(data=>{
  films=data;showFilm(0);
}).catch(()=>{$$('.programme button').forEach(b=>b.disabled=true);});
