const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const number = seconds => '00:' + String(Math.floor(seconds)).padStart(2, '0');
const clamp = x => Math.min(1, Math.max(0, x));
const params = new URL(location.href).searchParams;
let zh = (params.get('lang') || document.documentElement.dataset.pageLanguage || navigator.language).startsWith('zh');
const bilingual = $$('[data-zh]').map(el => [el, el.textContent]);
const filenames = ['art/salt-print.webp', 'art/ochre.webp', 'art/sage.webp', 'art/key.webp', 'art/canal-print.webp'];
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
function updatePrint() {
  animation = 0;
  const range = journey.offsetHeight - pin.offsetHeight;
  const p = range > 3 && !reduced.matches ? clamp(-journey.getBoundingClientRect().top / range) : staticPrint;
  const phase = p < .035 ? 0 : p >= .945 ? 5 : Math.floor((p-.035)/.91*4)+1;
  proof=p;
  $('#ink-name').textContent=labels[phase][zh ? 1 : 0];
  $('.ink-track i').style.transform='scaleX('+p+')';
  const canal = p >= .23;
  $('.plate-name').textContent=canal?'ALDER CANAL':'THE SALT ROAD';
  $('.plate-no').textContent=canal?'02':'01';
  $('.plate-locus').textContent=canal?'LOWER REACH':'WIND PUMP';
  $('.plate-time').textContent=canal?'0 FT':'04·10';
  $('.folio').style.transform='rotate('+(-1.6+2.2*p)+'deg)';
  $('#step').textContent=range<=3 || reduced.matches ? (p ? (zh?'看盐田海报 ↺':'See salt print ↺') : (zh?'看运河海报 →':'See canal print →')) :
    (p>=.944 ? (zh?'重新套印 ↺':'Print again ↺') : (zh?'印下一色 ↓':'Pull next ink ↓'));
  impression(p);
}
function schedule() { if (!animation) animation=requestAnimationFrame(updatePrint); }
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
reduced.addEventListener('change',schedule);
$('#step').addEventListener('click',()=>{
  const range = journey.offsetHeight - pin.offsetHeight;
  if (range<=3 || reduced.matches) { staticPrint=staticPrint ? 0 : 1; schedule();return; }
  const dest=[.2625,.49,.7175,.95].find(x=>x>proof+.005)??0;
  scrollTo({top:scrollY+journey.getBoundingClientRect().top+dest*range,behavior:'smooth'});
});
Promise.all(filenames.map(async name=>{
  const img = new Image();
  img.crossOrigin='anonymous';
  img.src=new URL(name,import.meta.url).href;
  await img.decode();return img;
})).then(loaded=>{images.push(...loaded);schedule();}).catch(()=>{
  // Keep the native image and a direct route to the films when an ink plate is unavailable.
  canvas.hidden=true;
  $('.rail').hidden=true;
  journey.style.height='auto';pin.style.position='relative';
});

const video=$('#film');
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
    button.onclick=()=>{
      const seek=()=>{video.currentTime=cut.at;};
      if(video.readyState>=1)seek();else video.addEventListener('loadedmetadata',seek,{once:true});
      video.play().catch(()=>{});
    };chapters.append(button);
  }
  const transcript=$('#transcript');transcript.replaceChildren();
  for(const line of f.narration){const p=document.createElement('p');p.textContent=line;transcript.append(p);}
}
function showFilm(i){
  if(!films || (i===selected && video.dataset.ready)) return;
  selected=i;
  const f=films[i];video.pause();video.poster=$$('.programme button')[i].dataset.poster;video.src=f.film.url;
  video.querySelector('track').src=f.captions;video.load();video.dataset.ready='true';
  $('#direct').href=f.film.url;
  $$('.programme button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  drawFilmNotes();
}
$$('.programme button').forEach((btn,i)=>btn.onclick=()=>showFilm(i));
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
