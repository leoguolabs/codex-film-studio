import {createAtlas} from './atlas.mjs';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const page = new URL(location.href);
let zh = (page.searchParams.get('lang') || document.documentElement.lang) === 'zh';
const lang = tuple => tuple[zh ? 1 : 0];
const stops = [
  [0,['North Quay','北码头'],['A postcard for the lighthouse.','一张去灯塔的明信片。'],['A child drew the sun on the back. Carry it across this little stretch of sea.','孩子把太阳画在背面。这张明信片要搭一班船，去海峡那头。']],
  [.36,['Sorting room','分拣所'],['Twelve places for a letter.','十二个信格。'],['The van stops at the sorting room. Among the cream envelopes, look for one red stamp.','邮车停在分拣所门前。一排米色信封里，只有一枚红邮票。']],
  [.52,['Mail quay','邮运码头'],['A bag goes aboard.','邮袋上船了。'],['At the end of the road, the post changes hands. The little ferry is waiting by the piles.','陆路在木栈桥前到了头。递过邮袋，渡船就要解缆。']],
  [.685,['The crossing','横渡海峡'],['Out on the blue water.','驶向那片蓝。'],['The stamp is out of sight below the rail. Follow the red hull across the current.','红邮票藏在船舷后。跟着船底的红色，就能看见它怎样渡海。']],
  [1,['East Light','东灯塔'],['Sunshine for the keeper.','寄给守塔人的太阳。'],['The keeper turns the card over. A little sun has travelled all the way around the island.','守塔人翻过明信片。孩子画的太阳，终于到了灯塔。']]
];
const phases=[0,.19,.44,.60,.86];
const reflect=(node,attr,on)=>node.setAttribute(attr,String(on));
let activeFilm=0,soundFilm=0,track='music',progress=0,renderMap,frameRequest=0,manual=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/isometric-postroads-screening-v1/';
const films = [
  {id:'red-stamp',title:['The Red Stamp','红邮票'],poster:'art/post-screen.webp',note:['A child draws the sun on a postcard. A van, twelve pigeonholes and a ferry stand between the drawing and the lighthouse keeper.','孩子在明信片上画了一轮太阳。从书桌到守塔人手里，它要经过邮车、十二个信格和一班渡船。'],chapters:[[0,'The stamp','贴邮票'],[18.5,'The sorting room','分拣所'],[31.5,'The ferry','搭渡船'],[47,'The keeper','守塔人']]},
  {id:'round-trip',title:['The Round Trip','弹珠环游记'],poster:'art/marble-screen.webp',note:['A cream marble with one red stripe climbs in a brass cup, threads two gates, rings a bell and finds its way home.','一颗带红纹的弹珠坐上黄铜升降杯，经过两道岔门，敲响一只钟，又回到出发的地方。'],chapters:[[0,'The stripe','红纹'],[8,'The brass wheel','黄铜轮'],[30,'Under the roof','打开隧道'],[38.6,'The bell','敲钟']]}
];
const readings = await fetch('art/lines.json').then(r=>r.json());
const source = (film,suffix) => release+films[film].id+suffix;
const video=$('#film'),audio=$('#audio');
function filmText() {
  const film=films[activeFilm];
  $('#film-title').textContent=lang(film.title);
  $('#synopsis').textContent=lang(film.note);
  video.setAttribute('aria-label',lang(film.title));
  all('[data-film]').forEach((button,i)=>reflect(button,'aria-pressed',i===activeFilm));
  $('#chapters').replaceChildren(...film.chapters.map(([time,en,cn])=>{
    const button=document.createElement('button');
    button.type='button';button.textContent='0:'+String(Math.floor(time)).padStart(2,'0')+' · '+lang([en,cn]);
    button.onclick=()=>{video.currentTime=time;void video.play().catch(()=>{});};
    return button;
  }));
  $('#lines').replaceChildren(...readings[film.id].map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
}
function selectFilm(index) {
  activeFilm=index;video.pause();video.poster=films[index].poster;
  video.src=source(index,'.mp4');$('#captions').src='art/'+films[index].id+'.vtt';
  $('#open-mp4').href=video.src;video.load();filmText();
}
function soundSource(){
  audio.pause();audio.src=source(soundFilm,'-'+track+'.m4a');
  all('[data-track]').forEach(b=>reflect(b,'aria-pressed',b.dataset.track===track));
}
video.addEventListener('play',()=>audio.pause());
audio.addEventListener('play',()=>video.pause());
all('[data-film]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.film);if(i!==activeFilm)selectFilm(i);});
$('#sound-film').onchange=e=>{soundFilm=Number(e.target.value);soundSource();};
all('[data-track]').forEach(b=>b.onclick=()=>{if(track!==b.dataset.track){track=b.dataset.track;soundSource();}});
const stageIndex=()=>phases.reduce((found,edge,i)=>progress>=edge?i:found,0);
function paint(){
  frameRequest=0;
  const route=$('#route'),pin=$('.pin');
  if(renderMap && !manual && !motion.matches){
    const distance=route.offsetHeight-pin.offsetHeight;
    progress=Math.min(1,Math.max(0,(parseFloat(getComputedStyle(pin).top)-route.getBoundingClientRect().top)/Math.max(1,distance)));
  }
  const i=stageIndex(),stage=stops[i];
  $('#stage-title').textContent=lang(stage[2]);$('#stage-line').textContent=lang(stage[3]);
  $('#way-count').textContent='0'+(i+1)+' — 05';
  all('.stop').forEach((b,j)=>reflect(b,'aria-pressed',j===i));
  renderMap?.(progress,lang(stage[1]));
}
function schedule(){if(!frameRequest)frameRequest=requestAnimationFrame(paint);}
function jump(fraction){
  if(motion.matches || !renderMap){manual=true;progress=fraction;paint();return;}
  const route=$('#route'),pin=$('.pin');
  const y=scrollY+route.getBoundingClientRect().top-parseFloat(getComputedStyle(pin).top)+(route.offsetHeight-pin.offsetHeight)*fraction;
  window.scrollTo(0,Math.round(y));schedule();
}
function localization(){
  document.documentElement.lang=zh?'zh-CN':'en';
  document.title=lang(['Island Post · Isometric Route Atlas','海岛邮路 · 等距路线图']);
  for(const n of all('[data-zh]')){
    if(!n.dataset.en)n.dataset.en=n.textContent;
    n.textContent=zh?n.dataset.zh:n.dataset.en;
  }
  for(const n of all('[data-zh-alt]')){if(!n.dataset.enAlt)n.dataset.enAlt=n.alt;n.alt=zh?n.dataset.zhAlt:n.dataset.enAlt;}
  $('.back').href='../../../?lang='+(zh?'zh':'en')+'#library';
  $('#lang').textContent=zh?'English':'中文';$('#lang').lang=zh?'en':'zh';
  $('#stops').replaceChildren(...stops.map(([fraction,name])=>{
    const b=document.createElement('button');b.type='button';b.className='stop';b.title=lang(name);b.setAttribute('aria-label',lang(name));b.append(document.createElement('i'));b.onclick=()=>jump(fraction);return b;
  }));
  if(motion.matches)$('.scroll-sign b').textContent=lang(['Choose a stop','选择站点']);
  const starter=$('film-agent-start');starter.language=zh?'zh':'en';starter.render?.();
  filmText();paint();
}
$('#lang').onclick=()=>{zh=!zh;const url=new URL(location.href);url.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',url);localization();};
localization();soundSource();
try{
  const route=await fetch('art/route.json').then(r=>r.json());
  renderMap=await createAtlas($('#atlas'),route);
  document.documentElement.classList.add('ready','motion');
  const updateMode=()=>{manual=false;$('.scroll-sign b').textContent=motion.matches?lang(['Choose a stop','选择站点']):lang(['Scroll to deliver','滚动投递']);schedule();};
  motion.addEventListener('change',updateMode);updateMode();
  window.addEventListener('scroll',schedule,{passive:true});new ResizeObserver(schedule).observe($('#atlas'));
  document.fonts.ready.then(schedule);
  if(location.hash && document.getElementById(location.hash.slice(1)))document.getElementById(location.hash.slice(1)).scrollIntoView();
} catch(error){console.warn('The printed map is available while the interactive plate is offline.',error);}
