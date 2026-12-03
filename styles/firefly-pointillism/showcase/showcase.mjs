import {paintNight} from './flight.mjs';
const $=s=>document.querySelector(s);
const stage=$('.night'),flight=$('#flight'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const languageButton=$('#language'), query=new URL(location.href);
let zh=query.searchParams.get('lang')==='zh', progress=0, manualProgress=0, lastPhase=-1;
const phrases=[
  ['Approach','靠近','The approach','抵达花前','At the far edge of the flower, an anther holds a single grain.','花朵边缘的花药上，停着一粒花粉。'],
  ['Contact','相触','A touch of gold','沾上一点金','The anther brushes the moth. For an instant, the two lights meet.','花药擦过蛾肩。有一瞬间，两处微光合在一起。'],
  ['Departure','离开','Across the water','越过水面','The wing rises. The moth lifts the grain over the water.','翅膀抬起，花粉跟着飞蛾离开了花。']
];
const scrub=$('#scrub');
const translations=[...document.querySelectorAll('[data-zh]')].map(n=>[n,n.textContent]);
const video=$('#film'), audio=$('#audio');
const base='https://github.com/leoguolabs/codex-film-studio/releases/download/firefly-nocturne-screenings-v1/';
const program=[
  {id:'gold',name:'A Passenger of Gold',file:'a-passenger-of-gold.mp4'},
  {id:'catch',name:'The Night Catch',file:'the-night-catch.mp4'}
];
let selected=0,activeTrack=null, mediaFailure='';
function phaseCopy(){
  const phase=progress<.25?0:progress<.52?1:2, a=phrases[phase], i=zh?1:0;
  $('#phase-name').textContent=a[i];$('#phase-count').textContent=['I / III','II / III','III / III'][phase];
  $('#phase-kicker').textContent=(zh?'飞行手记  /  ':'Flight study  /  ')+['I','II','III'][phase];
  $('#phase-title').textContent=a[2+i];$('#phase-note').textContent=a[4+i];lastPhase=phase;
}
function language(){
  document.documentElement.lang=zh?'zh-CN':'en';document.title=(zh?'萤光点彩':'Firefly Nocturne')+' · Codex Film Studio';
  translations.forEach(([el,en])=>el.textContent=zh?el.dataset.zh:en);
  languageButton.textContent=zh?'English':'中文';languageButton.lang=zh?'en':'zh-CN';
  languageButton.setAttribute('aria-label',zh?'Switch to English':'切换到中文');
  $('.library').href='../../../?lang='+(zh?'zh':'en')+'#library';$('.studio').href='../../../?lang='+(zh?'zh':'en');
  $('.study-image').setAttribute('aria-label',zh?'飞蛾与花瓣的局部。翅脉由聚在一起的金色光点组成。':'Enlarged moth wing and flower. Clusters of gold points form the veins.');
  scrub.setAttribute('aria-label',zh?'拖动或用方向键跟随花粉':'Drag or use the arrow keys to follow the pollen');
  phaseCopy(); soundLabels();if(mediaFailure)failed(mediaFailure);
}
languageButton.addEventListener('click',()=>{zh=!zh;const url=new URL(location.href);url.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',url);language();});
let scheduled=false;
function compose(){
  scheduled=false;const rect=flight.getBoundingClientRect();
  progress=reduced.matches?manualProgress:Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-stage.offsetHeight)));
  scrub.value=String(Math.round(progress*100));
  const outgoing=Math.min(1,Math.max(0,(progress-.13)/.13));
  const incoming=Math.min(1,Math.max(0,(progress-.26)/.10));
  stage.style.setProperty('--p',progress.toFixed(4));
  stage.style.setProperty('--water',Math.min(1,Math.max(0,(progress-.38)/.33)).toFixed(4));
  const opening=$('.opening'),note=$('.story-note');
  opening.style.opacity=String(1-outgoing);opening.style.transform='translateY('+(-outgoing*11)+'px)';
  opening.querySelector('a').tabIndex=outgoing>.9?-1:0;
  opening.querySelector('a').style.pointerEvents=outgoing>.9?'none':'auto';
  note.style.opacity=String(incoming);note.setAttribute('aria-hidden',String(incoming<.8));
  if((progress<.25?0:progress<.52?1:2)!==lastPhase)phaseCopy();
}
scrub.addEventListener('input',()=>{
  const value=Number(scrub.value)/100;
  if(reduced.matches){
    manualProgress=value;compose();stage.dispatchEvent(new Event('change-pose'));return;
  }
  const top=scrollY+flight.getBoundingClientRect().top;
  window.scrollTo({top:top+value*(flight.offsetHeight-stage.offsetHeight),behavior:'instant'});
});
function requestCompose(){if(!scheduled){scheduled=true;requestAnimationFrame(compose);}}
addEventListener('scroll',requestCompose,{passive:true});addEventListener('resize',requestCompose);reduced.addEventListener('change',requestCompose);
function selectFilm(index){
  if(index===selected)return;selected=index;const f=program[index];video.pause();
  video.poster='media/'+f.id+'-print.webp';video.src=base+f.file;
  video.setAttribute('aria-label',f.name);video.querySelector('track').src='media/'+f.id+'.vtt';
  $('#download').href=base+f.file;video.load();
  document.querySelectorAll('[data-film]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
document.querySelectorAll('[data-film]').forEach(b=>b.addEventListener('click',()=>selectFilm(Number(b.dataset.film))));
function soundLabels(){
  for(const b of document.querySelectorAll('[data-track]')){
    const playing=b===activeTrack&&!audio.paused;
    b.setAttribute('aria-pressed',String(playing));
    b.setAttribute('aria-label',(zh?(playing?'暂停':'播放'):(playing?'Pause ':'Play '))+b.querySelector('b').textContent);
    b.style.setProperty('--played',b===activeTrack&&audio.duration?(100*audio.currentTime/audio.duration)+'%':'0%');
  }
}
function failed(type){
  mediaFailure=type;$('#audio-state').textContent=zh?'这段声音未能载入，再点一次即可重试。':'This excerpt could not load. Select it again to retry.';
}
for(const btn of document.querySelectorAll('[data-track]'))btn.addEventListener('click',async()=>{
  if(btn===activeTrack&&!audio.paused){audio.pause();return;}
  if(btn!==activeTrack||audio.error){audio.pause();activeTrack=btn;audio.src='media/'+btn.dataset.track+'.mp3';}
  mediaFailure='';$('#audio-state').textContent='';video.pause();
  try{await audio.play();}catch{failed('audio');}soundLabels();
});
for(const event of ['play','pause','ended','timeupdate'])audio.addEventListener(event,soundLabels);
video.addEventListener('play',()=>audio.pause());
async function soundWaves(){
  const response=await fetch(new URL('waves.json',import.meta.url));if(!response.ok)return;
  const waves=await response.json(), ns='http://www.w3.org/2000/svg';
  for(const b of document.querySelectorAll('[data-track]')){
    const peaks=waves[b.dataset.track];if(!peaks)continue;
    const d=peaks.map((h,i)=>'M'+(i*2+.5)+' '+(31-h)+'v'+(2*h)).join(' ');
    for(const played of [false,true]){
      const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
      svg.setAttribute('viewBox','0 0 192 62');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
      if(played)svg.classList.add('played');path.setAttribute('d',d);path.setAttribute('stroke',played?'#ecd093':'#78886b');path.setAttribute('stroke-width','1.2');svg.append(path);b.querySelector('.wave').append(svg);
    }
  }
}
language();compose();paintNight($('#swarm'),stage,()=>progress,reduced).catch(()=>{});soundWaves().catch(()=>{});
