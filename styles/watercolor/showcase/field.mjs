const section = document.querySelector('#field');
const canvas = document.querySelector('#drawing');
const ctx = canvas.getContext('2d');
const sheets = new Map();
// Keep native scroll frames available from this exact edition of the public repository.
const remoteArt = 'https://raw.githubusercontent.com/leoguolabs/codex-film-studio/8df6161990ab13ecadeda041a1103d4ba4c712f2/styles/watercolor/showcase/';
const onPages = location.hostname.endsWith('.github.io');
const stops = [0, .34, .59, .98];
const notes = [
  ['Assateague Island · Atlantic shore', '阿萨蒂格岛 · 大西洋岸', 'The strandline', '潮线', 'Sea rocket takes root above the wash.', '潮水退去，海芥在潮线上方扎根。'],
  ['Assateague Island · sheltered interior', '阿萨蒂格岛 · 背风处', 'Into the pines', '走进松林', 'Behind the dunes, the salt wind eases.', '沙丘挡住海风，松林在背风处生长。'],
  ['Cyathus · on fallen wood', '鸟巢菌属 · 朽木上', 'Inside the cup', '看进菌杯', 'Each little “egg” is a packet of spores.', '每一枚小小的“蛋”，都是一个孢子包。'],
  ['Cyathus · splash dispersal', '鸟巢菌属 · 雨滴传播', 'Splash & catch', '弹射与悬挂', 'A drop lifts the packet. Its cord catches a twig.', '雨滴弹起孢子包，细索随即缠上树枝。']
];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let progress = 0;
let queued = false;
let visible = false;
const clamp = x => Math.max(0, Math.min(1, x));
const between = (x,a,b) => clamp((x-a)/(b-a));
const ease = x => x*x*(3-2*x);
const buttons = [...document.querySelectorAll('[data-chapter]')];

function sheet(number) {
  if (!sheets.has(number)) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = redraw;
    img.crossOrigin = 'anonymous';
    const name = 'leaf-' + String(number).padStart(2, '0') + '.webp';
    img.src = onPages && number !== 0 ? remoteArt + name : name;
    sheets.set(number, img);
  }
  return sheets.get(number);
}
function tile(index) {
  const image = sheet(Math.floor(index/8));
  if (!image.complete || !image.naturalWidth) return false;
  const slot = index%8;
  ctx.drawImage(image, slot%2*880, Math.floor(slot/2)*370, 880,370,0,0,880,370);
  return true;
}
function paint() {
  queued = false;
  const p = progress;
  const coast = Math.round(between(p,0,.48)*79);
  const forest = p < .76 ? 80+Math.round(between(p,.51,.76)*12) : 93+Math.round(between(p,.76,1)*69);
  const changing = p > .46 && p < .54;
  const index = p < .5 ? coast : forest;
  if (visible) {
    const current = Math.floor(index/8);
    for(let n=Math.max(0,current-1);n<=Math.min(20,current+2);n++) sheet(n);
  }
  if (p >= .54) tile(forest);
  else {
    if (!tile(coast)) return;
    if (changing) {
      const part = ease(between(p,.46,.54));
      const edge = 395-(425*part);
      ctx.save(); ctx.beginPath();ctx.moveTo(0,370);
      for(let x=0;x<=880;x+=8) ctx.lineTo(x,edge+8*Math.sin(x/64+part)+3*Math.sin(x/17));
      ctx.lineTo(880,370);ctx.closePath();ctx.clip();
      tile(forest);ctx.restore();
    }
  }
  canvas.dataset.frame = String(index);
}
function redraw() {
  if (!queued) {queued=true; requestAnimationFrame(paint);}
}
function update(p) {
  progress = clamp(p);
  const chapter = progress<.25?0:progress<.5?1:progress<.76?2:3;
  const lang = document.documentElement.lang.startsWith('zh')?1:0;
  const note = notes[chapter];
  document.querySelector('#study').textContent = note[lang];
  document.querySelector('#caption').textContent = note[2+lang];
  document.querySelector('#observation').textContent = note[4+lang];
  canvas.setAttribute('aria-label',note[2+lang]+'. '+note[4+lang]);
  document.querySelector('#progress').style.transform = 'scaleX('+progress+')';
  buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===chapter)));
  redraw();
}
function scrollPosition() {
  if (reduce.matches) { update(progress); return; }
  const rect = section.getBoundingClientRect();
  update(-rect.top/Math.max(1,section.offsetHeight-section.firstElementChild.offsetHeight));
}
function go(i) {
  if (reduce.matches) { update(stops[i]); return; }
  const top = window.scrollY+section.getBoundingClientRect().top;
  window.scrollTo({top:top+stops[i]*(section.offsetHeight-section.firstElementChild.offsetHeight),behavior:'instant'});
  scrollPosition();
}
buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>go(i));
  button.addEventListener('keydown',event=>{
    if (!['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const j = event.key==='Home'?0:event.key==='End'?3:Math.max(0,Math.min(3,i+(event.key==='ArrowRight'?1:-1)));
    buttons[j].focus({preventScroll:true});go(j);
  });
});
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if (visible) {
    scrollPosition();
  }
},{rootMargin:'160px'}).observe(section);
window.addEventListener('scroll',()=>{if(visible) scrollPosition();},{passive:true});
window.addEventListener('resize',scrollPosition);
reduce.addEventListener('change',scrollPosition);

function language(zh) {
  document.documentElement.lang=zh?'zh-CN':'en';
  document.title=(zh?'水彩田野手记':'Watercolor Field Journal')+' · Codex Film Studio';
  document.querySelectorAll('[data-home]').forEach(a=>a.href=zh?'../../../zh/#library':'../../../#library');
  update(progress);
}
document.querySelector('#lang').addEventListener('click',()=>{
  const url = new URL(location.href);
  url.searchParams.set('lang',document.documentElement.lang.startsWith('zh')?'en':'zh');
  history.replaceState(null,'',url);
  language(url.searchParams.get('lang')==='zh');
  // The shared prompt widget reads the requested language when connected.
  const widget=document.querySelector('film-agent-start');
  if(widget) widget.replaceWith(widget.cloneNode());
});
document.querySelectorAll('.record').forEach(record=>{
  const player=record.querySelector('audio');
  const choices=[...record.querySelectorAll('[data-audio]')];
  choices.forEach(button=>button.addEventListener('click',()=>{
    if(player.src!==button.dataset.audio) {
      const playing=!player.paused;
      player.src=button.dataset.audio;
      if(playing) player.play().catch(()=>{});
    }
    choices.forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
  }));
});
document.addEventListener('play',event=>{
  if (!event.target.matches('video,audio')) return;
  document.querySelectorAll('video,audio').forEach(el=>{if(el!==event.target) el.pause()});
},true);
language(new URL(location.href).searchParams.get('lang')==='zh');
scrollPosition();
