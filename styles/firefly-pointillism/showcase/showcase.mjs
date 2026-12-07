import {paintNight} from './flight.mjs';
const $=s=>document.querySelector(s);
const stage=$('.night'),flight=$('#flight'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const LANGS=['en','zh','ja','hi'];
const HTML_LANG={en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
const TITLES={en:'Firefly Nocturne',zh:'萤光点彩',ja:'蛍光の点描',hi:'जुगनू बिंदुचित्रण'};
const KICKERS={en:'Flight study  /  ',zh:'飞行手记  /  ',ja:'飛行ノート  /  ',hi:'उड़ान अध्ययन  /  '};
const STUDY_ARIA={
  en:'Enlarged moth wing and flower. Clusters of gold points form the veins.',
  zh:'飞蛾与花瓣的局部。翅脉由聚在一起的金色光点组成。',
  ja:'蛾の翅と花びらの拡大図。集まった金色の光点が翅脈を描いている。',
  hi:'पतंगे के पंख और फूल का बड़ा दृश्य। सुनहरे बिंदुओं के समूह शिराएँ बनाते हैं。',
};
const SCRUB_ARIA={
  en:'Drag or use the arrow keys to follow the pollen',
  zh:'拖动或用方向键跟随花粉',
  ja:'ドラッグまたは矢印キーで花粉を追う',
  hi:'पराग का पीछा करने के लिए खींचें या तीर कुंजियों का उपयोग करें',
};
const PLAY_VERB={en:'Play ',zh:'播放',ja:'再生 ',hi:'चलाएँ '};
const PAUSE_VERB={en:'Pause ',zh:'暂停',ja:'一時停止 ',hi:'रोकें '};
const AUDIO_ERR={
  en:'This excerpt could not load. Select it again to retry.',
  zh:'这段声音未能载入，再点一次即可重试。',
  ja:'この抜粋を読み込めませんでした。もう一度選んで再試行してください。',
  hi:'यह अंश लोड नहीं हो सका। पुनः प्रयास करने के लिए इसे फिर से चुनें।',
};
const query=new URL(location.href);
function resolveLang(){
  const p=query.searchParams.get('lang');
  if(LANGS.includes(p))return p;
  try{const s=localStorage.getItem('codex-film-studio.lang');if(LANGS.includes(s))return s;}catch{}
  return 'en';
}
let lang=resolveLang(), progress=0, manualProgress=0, lastPhase=-1;
const phrases=[
  {
    name:{en:'Approach',zh:'靠近',ja:'接近',hi:'निकट आना'},
    title:{en:'The approach',zh:'抵达花前',ja:'花へ近づく',hi:'फूल के पास'},
    note:{en:'At the far edge of the flower, an anther holds a single grain.',zh:'花朵边缘的花药上，停着一粒花粉。',ja:'花の縁の葯に、ひと粒の花粉が留まっている。',hi:'फूल के दूर किनारे पर एक परागकोष में एक कण ठहरा है।'},
  },
  {
    name:{en:'Contact',zh:'相触',ja:'接触',hi:'स्पर्श'},
    title:{en:'A touch of gold',zh:'沾上一点金',ja:'金色のひと触れ',hi:'सुनहरा स्पर्श'},
    note:{en:'The anther brushes the moth. For an instant, the two lights meet.',zh:'花药擦过蛾肩。有一瞬间，两处微光合在一起。',ja:'葯が蛾の肩をかすめる。一瞬だけ、ふたつの光が重なる。',hi:'परागकोष पतंगे को छूता है। एक पल के लिए दोनों प्रकाश मिलते हैं।'},
  },
  {
    name:{en:'Departure',zh:'离开',ja:'旅立ち',hi:'प्रस्थान'},
    title:{en:'Across the water',zh:'越过水面',ja:'水面を越えて',hi:'पानी के पार'},
    note:{en:'The wing rises. The moth lifts the grain over the water.',zh:'翅膀抬起，花粉跟着飞蛾离开了花。',ja:'翅が上がり、蛾は花粉を運んで水面の上へと飛び立つ。',hi:'पंख उठते हैं। पतंगा उस कण को पानी के ऊपर ले जाता है।'},
  }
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
  const phase=progress<.25?0:progress<.52?1:2, a=phrases[phase];
  $('#phase-name').textContent=a.name[lang]||a.name.en;$('#phase-count').textContent=['I / III','II / III','III / III'][phase];
  $('#phase-kicker').textContent=(KICKERS[lang]||KICKERS.en)+['I','II','III'][phase];
  $('#phase-title').textContent=a.title[lang]||a.title.en;$('#phase-note').textContent=a.note[lang]||a.note.en;lastPhase=phase;
}
function language(){
  document.documentElement.lang=HTML_LANG[lang]||'en';document.title=(TITLES[lang]||TITLES.en)+' · Codex Film Studio';
  translations.forEach(([el,en])=>el.textContent=lang==='en'?en:(el.dataset[lang]||en));
  for(const btn of document.querySelectorAll('.lang-switch [data-lang]'))btn.setAttribute('aria-pressed',String(btn.dataset.lang===lang));
  $('.library').href='../../../?lang='+lang+'#library';$('.studio').href='../../../?lang='+lang;
  $('.study-image').setAttribute('aria-label',STUDY_ARIA[lang]||STUDY_ARIA.en);
  scrub.setAttribute('aria-label',SCRUB_ARIA[lang]||SCRUB_ARIA.en);
  phaseCopy(); soundLabels();if(mediaFailure)failed(mediaFailure);
}
for(const btn of document.querySelectorAll('.lang-switch [data-lang]'))btn.addEventListener('click',()=>{
  lang=btn.dataset.lang;
  const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
  try{localStorage.setItem('codex-film-studio.lang',lang);}catch{}
  language();
});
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
    b.setAttribute('aria-label',(playing?(PAUSE_VERB[lang]||PAUSE_VERB.en):(PLAY_VERB[lang]||PLAY_VERB.en))+b.querySelector('b').textContent);
    b.style.setProperty('--played',b===activeTrack&&audio.duration?(100*audio.currentTime/audio.duration)+'%':'0%');
  }
}
function failed(type){
  mediaFailure=type;$('#audio-state').textContent=AUDIO_ERR[lang]||AUDIO_ERR.en;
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
