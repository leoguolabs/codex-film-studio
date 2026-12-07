import {waves} from './waveforms.mjs?v=gemini-v2';

const study = [
  {names:{en:'Unfold the circle',zh:'把圆环展开',ja:'輪をひらく',hi:'घेरा खोलें'}, start:51.12, end:46.68, open:'art/ring-open.webp',
    plates:['art/ring-0.webp','art/ring-1.webp','art/ring-2.webp','art/ring-3.webp']},
  {names:{en:'Meet in a handshake',zh:'在握手处相遇',ja:'握手で出会う',hi:'हाथ मिलाने पर मिलन'}, start:28.55, end:35.095, open:'art/clasp-open.webp',
    plates:['art/clasp-0.webp','art/clasp-1.webp','art/clasp-2.webp','art/clasp-3.webp']},
  {names:{en:'Follow the empty place',zh:'跟着空位走',ja:'空いた場所を追う',hi:'खाली जगह का पीछा करें'}, start:22.85, end:34, open:'art/step-open.webp',
    plates:['art/step-0.webp','art/step-1.webp','art/step-2.webp','art/step-3.webp']}
];
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const motion = $('#motion'), pinned = $('.pinned'), slider = $('#scrub'), canvas = $('#poses');
const ctx = canvas.getContext('2d'), still = $('#fallback'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
const cache = new Map(), nums = ['I','II','III'];
const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
let frame = -1, language = 'en', scheduled = false;
function getPlate(url) {
  if (!cache.has(url)) {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => { if (url === sourceFor(frame)) paint(); };
    im.onerror = () => { cache.delete(url); };
    im.src = url;
    cache.set(url,im);
  }
  return cache.get(url);
}
function sourceFor(index) {
  if(index < 0) return '';
  return study[Math.floor(index/64)].plates[Math.floor((index%64)/16)];
}
function paint() {
  const index = frame % 16, image = getPlate(sourceFor(frame));
  if (!image.complete || !image.naturalWidth) {canvas.hidden = true; return;}
  ctx.drawImage(image,index%4*720,Math.floor(index/4)*576,720,576,0,0,720,576);
  canvas.hidden = false;
  canvas.dataset.frame = String(frame);
}
function display(value,force=false) {
  const index = clamp(Math.round(value),0,191);
  if (index === frame && !force) return;
  const chapter = Math.floor(index/64), local = index%64, plate = study[chapter];
  const change = frame<0 || chapter!==Math.floor(frame/64);
  frame = index;
  if (change || force) {
    still.src = plate.open;
    $('#plate-name').textContent = plate.names[language] ?? plate.names.en;
    $('#plate-count').textContent = nums[chapter]+' / III';
    $$('.stops button').forEach((b,i)=>b.setAttribute('aria-current',String(i===chapter)));
  }
  const seconds = plate.start+(plate.end-plate.start)*local/63;
  $('#timecode').textContent = '00:'+seconds.toFixed(2).padStart(5,'0');
  $('.ring-type').style.opacity = chapter===0 ? String(clamp(1-local/15,0,1)) : '0';
  slider.value = index;
  slider.setAttribute('aria-valuetext', $('#plate-name').textContent+' · '+$('#timecode').textContent);
  slider.style.setProperty('--progress',index/191*100+'%');
  paint();
  if (local%16>8 && index<191) getPlate(sourceFor(Math.min(191,index+16-local%16)));
}
function bounds(){
  return {top:motion.offsetTop,span:Math.max(1,motion.offsetHeight-pinned.offsetHeight)};
}
function fromScroll(){
  scheduled=false;
  if (reduce.matches) return;
  const {top,span}=bounds();
  display((scrollY-top)/span*191);
}
function requestDisplay(){
  if (!scheduled) {scheduled=true; requestAnimationFrame(fromScroll);}
}
function seek(index){
  display(index);
  if (!reduce.matches) {
    const {top,span}=bounds();
    window.scrollTo({top:top+span*index/191,behavior:'instant'});
  }
}
addEventListener('scroll',requestDisplay,{passive:true});
addEventListener('resize',requestDisplay);
reduce.addEventListener('change',requestDisplay);
slider.addEventListener('input',()=>seek(Number(slider.value)));
$$('[data-stop]').forEach(b=>b.onclick=()=>seek(Number(b.dataset.stop)));

const words=$$('[data-zh]').map(el=>({el,en:el.textContent}));
const htmlLang={en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
function setLanguage(lang){
  language=['en','zh','ja','hi'].includes(lang)?lang:'en';
  document.documentElement.lang=htmlLang[language];
  document.title=({
    en:'Between Hands · Stick-figure Explainer',
    zh:'手与手之间 · 火柴人讲解',
    ja:'手と手のあいだに · 棒人間エクスプレイナー',
    hi:'हाथों के बीच · स्टिक-फ़िगर व्याख्या'
  })[language]+' · Codex Film Studio';
  words.forEach(({el,en})=>{el.textContent=language==='en'?en:(el.dataset[language]??en);});
  $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===language)));
  $$('[data-home]').forEach(a=>{a.href='../../../?lang='+language+(a.classList.contains('brand')?'':'#library');});
  slider.setAttribute('aria-label',({
    en:'Choose a motion frame',
    zh:'选择动作画格',
    ja:'モーションフレームを選択',
    hi:'गति फ़्रेम चुनें'
  })[language]);
  try{localStorage.setItem('film-studio-language',language);}catch{}
  const agent=$('film-agent-start'); if (typeof agent.render==='function') {agent.language=language;agent.render();}
  display(Math.max(frame,0),true);
}
function urlLanguage() {
  const q=new URL(location.href).searchParams.get('lang');
  if(['en','zh','ja','hi'].includes(q)) return q;
  try{const s=localStorage.getItem('film-studio-language');if(['en','zh','ja','hi'].includes(s))return s;}catch{}
  return 'en';
}
$$('[data-lang]').forEach(b=>b.onclick=()=>{
  const url=new URL(location.href);url.searchParams.set('lang',b.dataset.lang);
  history.replaceState(null,'',url);setLanguage(b.dataset.lang);
});
setLanguage(urlLanguage());
requestDisplay();

const videos=$$('video'), player=$('#sound-player');
const media=[...videos,player];
media.forEach(item=>item.addEventListener('play',()=>media.forEach(other=>{if(other!==item)other.pause();})));
$$('.film').forEach(film=>{
  const video=film.querySelector('video');
  let selected=0, waiting=false;
  film.querySelectorAll('[data-seek]').forEach(b=>b.onclick=()=>{
    selected=Number(b.dataset.seek);
    if(video.readyState>=1) video.currentTime=selected;
    else if(!waiting) {
      waiting=true;
      video.addEventListener('loadedmetadata',()=>{video.currentTime=selected;waiting=false;},{once:true});
    }
    video.play().catch(()=>{});
  });
});
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/stick-explainer-gemini-sound-v2/';
let film='middle',track='score';
function selectAudio(){
  const playing=!player.paused, position=player.currentTime || 0;
  const sameFilm=player.dataset.film===film;
  player.src=release+film+'-'+track+'.m4a';player.dataset.film=film;
  if(sameFilm && position>0) player.currentTime=position;
  if(playing) player.play().catch(()=>{});
  $$('[data-audio-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.audioFilm===film)));
  $$('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===track)));
  const peaks=waves[film][track];
  $('#wave').setAttribute('d',peaks.map((p,i)=>'M'+(5+i*590/(peaks.length-1)).toFixed(1)+' '+(43-p)+'v'+(2*p)).join(' '));
  updateNeedle();
}
function updateNeedle(){
  const progress=player.duration ? player.currentTime/player.duration : 0;
  $('#needle').setAttribute('cx',String(5+590*progress));
}
player.addEventListener('timeupdate',updateNeedle);
$$('[data-audio-film]').forEach(b=>b.onclick=()=>{if(film!==b.dataset.audioFilm){film=b.dataset.audioFilm;selectAudio();}});
$$('[data-track]').forEach(b=>b.onclick=()=>{if(track!==b.dataset.track){track=b.dataset.track;selectAudio();}});
selectAudio();
