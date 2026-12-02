import {mountPlate} from './plate.mjs';

const posters={book:'book-still.webp',sparrows:'sparrows-still.webp'};
const byId=id=>document.getElementById(id);
const all=sel=>[...document.querySelectorAll(sel)];
const params=new URL(location.href).searchParams;
let lang=params.get('lang')==='zh'?'zh':'en';
let selection=params.get('film')==='sparrows'?'sparrows':'book';
let soundFilm=selection, stem='score', films=[], progress=0, currentStep=-1;
const textNodes=all('[data-zh]').map(el=>[el,el.textContent]);
const ariaNodes=all('[data-alt-zh]').map(el=>[el,el.getAttribute('aria-label')]);
const captions=[['Lower the roof.','让屋顶落位。'],['Slide the shelf into its grooves.','沿着凹槽，把层板推到底。'],['Leave a book for the next reader.','给下一位读者留一本书。']];
const positions=[0,.5,.98];
const video=byId('film'),audio=byId('audio');
const tr=(en,zh)=>lang==='zh'?zh:en;
const findFilm=id=>films.find(f=>f.id===id);
const title=f=>tr(f.title,f.titleZh);
function updateQuery(key,value) {
  const url=new URL(location.href);url.searchParams.set(key,value);history.replaceState(null,'',url);
}
function buttons(selector,key,value) {
  all(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)));
}
function showStep(p,force=false) {
  progress=p;const i=p<.37?0:p<.675?1:2;
  if(i===currentStep&&!force)return;
  currentStep=i;byId('fig-no').textContent='0'+(i+1);byId('plate-caption').textContent=tr(...captions[i]);
  buttons('[data-step]','step',String(i));
}
const journey=byId('journey'),leaf=journey.querySelector('.leaf');
const manual=matchMedia('(prefers-reduced-motion: reduce), (max-height: 510px)');
const draw=mountPlate(byId('assembly'),p=>{showStep(p);document.querySelector('.plate').classList.add('live');});
function journeyDistance(){return Math.max(1,journey.offsetHeight-leaf.offsetHeight);}
function syncScroll(){
  if(!manual.matches)draw(-journey.getBoundingClientRect().top/journeyDistance());
}
function resetMotion(){if(manual.matches)draw(.98);else syncScroll();}
window.addEventListener('scroll',syncScroll,{passive:true});window.addEventListener('resize',syncScroll);
manual.addEventListener('change',resetMotion);resetMotion();
all('[data-step]').forEach(b=>b.addEventListener('click',()=>{
  const p=positions[Number(b.dataset.step)];
  if(manual.matches)draw(p);
  else window.scrollTo({top:window.scrollY+journey.getBoundingClientRect().top+p*journeyDistance(),behavior:'instant'});
}));
function stamp(t){
  const n=Math.floor(t);
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
function playFrom(t) {
  audio.pause();
  if(video.readyState>=1)video.currentTime=t;
  else {
    const chosen=selection;
    video.addEventListener('loadedmetadata',()=>{if(selection===chosen)video.currentTime=t;},{once:true});
  }
  video.play().catch(()=>{});
}
function seekButton(seconds,label){
  const button=document.createElement('button');button.type='button';
  const time=document.createElement('time');time.textContent=stamp(seconds);
  button.append(time,document.createTextNode(label));button.addEventListener('click',()=>playFrom(seconds));return button;
}
function filmText(){
  const f=findFilm(selection);if(!f)return;
  byId('film-name').textContent=title(f);video.setAttribute('aria-label',title(f));
  byId('synopsis').textContent=tr(f.synopsis,f.synopsisZh);byId('film-meta').textContent=(f.id==='book'?'A　/　00:54.4':'B　/　00:54')+'　·　1080p';
  byId('direct').href=f.src;
  byId('chapters').replaceChildren(...f.chapters.map(([t,en,zh])=>seekButton(t,tr(en,zh))));
  byId('cues').replaceChildren(...f.cues.map(c=>{const li=document.createElement('li');li.append(seekButton(c.start,c.text));return li;}));
  buttons('[data-film]','film',selection);
}
function selectFilm(id,initial=false){
  const f=findFilm(id);if(!f)return;
  selection=id;
  if(!initial)updateQuery('film',id);
  if(video.getAttribute('src')!==f.src){
    video.pause();video.poster=posters[id];
    const track=document.createElement('track');track.kind='subtitles';track.srclang='en';track.label='English';track.src=f.captions;
    video.replaceChildren(track);video.src=f.src;video.load();
  }
  filmText();
}
function sound(){
  const f=findFilm(soundFilm);if(!f)return;
  byId('sound-film').value=soundFilm;buttons('[data-track]','track',stem);
  byId('track-title').textContent=stem==='score'?f.scoreTitle:tr('Recorded material sounds','材料接触录音');
  audio.setAttribute('aria-label',title(f)+' · '+(stem==='score'?tr('Gemini score','Gemini 配乐'):tr('Foley','动作拟音')));
  if(audio.getAttribute('src')!==f[stem]){audio.pause();audio.src=f[stem];audio.load();}
}
function language() {
  document.documentElement.lang=tr('en','zh-CN');
  document.title=tr('The Last Piece · Foldout Manual · Codex Film Studio','最后一件 · 折页装配说明书 · Codex Film Studio');
  textNodes.forEach(([e,en])=>e.textContent=tr(en,e.dataset.zh));
  ariaNodes.forEach(([e,en])=>e.setAttribute('aria-label',tr(en,e.dataset.altZh)));
  const toggle=byId('language');toggle.textContent=tr('中文','EN');toggle.lang=tr('zh-CN','en');
  all('[data-home]').forEach(a=>a.href='../../../?lang='+lang+'#library');
  showStep(progress,true);filmText();sound();
}
byId('language').addEventListener('click',()=>{lang=tr('zh','en');updateQuery('lang',lang);language();});
all('[data-film]').forEach(b=>b.addEventListener('click',()=>{if(selection!==b.dataset.film){selectFilm(b.dataset.film);soundFilm=selection;sound();}}));
all('[data-track]').forEach(b=>b.addEventListener('click',()=>{stem=b.dataset.track;sound();}));
byId('sound-film').addEventListener('change',event=>{soundFilm=event.target.value;sound();});
video.addEventListener('play',()=>audio.pause());audio.addEventListener('play',()=>video.pause());
language();
try{
  const programme=new URL('media/films.json',import.meta.url);
  programme.search=new URL(import.meta.url).search;
  const response=await fetch(programme);
  if(!response.ok)throw Error(response.status);
  films=(await response.json()).films;selectFilm(selection,true);sound();
}catch{
  byId('direct').textContent=tr('Open the film on GitHub ↗','在 GitHub 打开影片 ↗');
  byId('direct').href='https://github.com/leoguolabs/codex-film-studio/releases/tag/foldout-sound-edition-v2';
}
