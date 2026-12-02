const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
let lang = params.get('lang') === 'zh' || (!params.has('lang') && navigator.language.startsWith('zh')) ? 'zh' : 'en';
const bilingual = (en, zh) => lang === 'zh' ? zh : en;
const words = [...document.querySelectorAll('[data-zh]')].map(node => [node, node.textContent]);
const film = $('#film'), audio = $('#audio'), record = $('#record'), chapters = $('#chapters');
const sources = 'https://github.com/leoguolabs/codex-film-studio/releases/download/mechanism-atlas-sound-v2/';
const films = {
 picture: {title:['One Picture at Rest','静止的一格'], format:'35 mm · 00:49 · EN',poster:'picture-poster.webp',
  desc:['A four-slot Geneva wheel advances the film by exactly four perforations. For the rest of the turn, the picture waits in the gate.','四槽槽轮每次带动胶片走过四个齿孔。手柄转完余下的角度时，这一格画面稳稳地留在片门里。'],
  stops:[[12.05,'The brass driver','黄铜主动轮'],[22,'Four perforations','四个齿孔'],[35.43,'The instant of release','拨销离槽的瞬间']]},
 note: {title:['Where Does a Note Begin?','音符从哪里开始？'], format:'C · E · G / 00:40 · EN',poster:'note-poster.webp',
  desc:['Three pins take different paths around a cylinder. Each lifts a steel tooth. The note begins at the instant the pin lets go.','三根拨针分布在圆筒的不同位置。每一根都抬起一片钢簧，拨针松开的那一刻，音符才响起。'],
  stops:[[11,'Pins and teeth','拨针与簧齿'],[24,'The fixed end','簧梳的固定端'],[31.165,'The first vibration','第一次振动']]}
};
let selected = Object.hasOwn(films,params.get('film')) ? params.get('film') : 'picture';
const stamp = x => '00:'+String(Math.floor(x)).padStart(2,'0');
function changeUrl(changes){
 const url=new URL(location.href);
 for(const [key,value] of Object.entries(changes)) value===null ? url.searchParams.delete(key) : url.searchParams.set(key,value);
 history.replaceState(null,'',url);
}
function cue(time, play){
 if (!Number.isFinite(time) || time<0) return;
 function seek(){film.currentTime=Math.min(time,Math.max(0,film.duration-.05));}
 if (film.readyState>=1) seek(); else {film.addEventListener('loadedmetadata',seek,{once:true}); film.load();}
 if(play) film.play().catch(()=>{});
}
function programme(load=false){
 const item=films[selected];
 document.querySelectorAll('[data-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===selected)));
 if(load){
  film.pause();film.replaceChildren();film.poster=item.poster;film.src=sources+selected+'.mp4';
  const track=document.createElement('track');Object.assign(track,{kind:'captions',srclang:'en',label:'English',src:'media/'+selected+'.vtt'});film.append(track);film.load();
 }
 $('#metadata').textContent=item.format;$('#film-title').textContent=bilingual(...item.title);film.setAttribute('aria-label',bilingual(...item.title));$('#synopsis').textContent=bilingual(...item.desc);
 $('#download').href=sources+selected+'.mp4';chapters.replaceChildren();
 for(const [time,en,zh] of item.stops){
  const btn=document.createElement('button'), clock=document.createElement('time');
  clock.textContent=stamp(time);btn.append(clock,bilingual(en,zh));btn.addEventListener('click',()=>{changeUrl({film:selected,t:time});cue(time,true)});chapters.append(btn);
 }
}
const plate = $('#plate'), pen=plate.getContext('2d'), crank=$('#crank'), journey=$('.journey'), pinned=$('.pinned');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const files=['wheel-0.webp','wheel-1.webp','wheel-2.webp','wheel-3.webp','wheel-4.webp'];
const plates=new Map();
let position=0, painted=-1;
function render(){
 const frame=position,img=plates.get(Math.floor(frame/16));
 if(!img?.naturalWidth || painted===frame) return;
 pen.drawImage(img,frame%4*768,Math.floor(frame%16/4)*512,768,512,0,0,768,512);
 painted=frame;plate.dataset.frame=String(frame);
}
function fetchSheet(index){
 if(index<0 || index>=files.length || plates.has(index))return;
 const image=new Image();plates.set(index,image);image.onload=render;image.onerror=()=>plates.delete(index);image.src=files[index];
}
function arm(frame){
 position=Math.min(64,Math.max(0,Math.round(frame)));crank.value=position;
 const angle=Math.round(position/64*360),phase=position<8?['Pin approaching','拨销靠近']:position<=24?['Film advancing','胶片前进']:['Picture held','画面停住'];
 $('#phase').textContent=bilingual(...phase);$('#angle').textContent=String(angle).padStart(3,'0')+'°';crank.setAttribute('aria-valuetext',angle+'° · '+bilingual(...phase));
 const index=Math.floor(position/16);fetchSheet(index);render();fetchSheet(index+1);
}
function startTop(){return parseFloat(getComputedStyle(pinned).top)||0}
function travel(){return Math.max(0,journey.offsetHeight-pinned.offsetHeight)}
function fromScroll(){
 if(reduced.matches || !travel())return;
 arm((startTop()-journey.getBoundingClientRect().top)/travel()*64);
}
let pending=false;
function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;fromScroll()})}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);
crank.addEventListener('input',()=>{
 arm(Number(crank.value));
 if(!reduced.matches && travel())scrollTo(0,window.scrollY+journey.getBoundingClientRect().top-startTop()+travel()*position/64);
});
function language(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 document.title=bilingual('Mechanism Atlas · A turn, a pause','分色机械图谱 · 一转，一停')+' | Codex Film Studio';
 for(const [node,en] of words)node.textContent=bilingual(en,node.dataset.zh);
 $('#language').textContent=bilingual('中文','English');$('#language').lang=bilingual('zh-CN','en');
 $('.brand').href='../../../?lang='+lang;document.querySelectorAll('.library').forEach(a=>a.href='../../../?lang='+lang+'#library');
 $('#guide').href=bilingual('../','../../../zh/styles/precise-mechanism/');
 plate.setAttribute('aria-label',bilingual('Cutaway of a film transport with a brass driver, green Geneva wheel and violet sprocket','胶片输送装置剖面，黄铜主动轮、绿色槽轮和紫色链轮随手柄转动'));
 arm(position);programme();contactLabel();
}
$('#language').addEventListener('click',()=>{lang=lang==='en'?'zh':'en';changeUrl({lang});language()});
document.querySelectorAll('[data-film]').forEach(b=>b.addEventListener('click',()=>{
 const id=b.dataset.film;if(selected===id)return;selected=id;changeUrl({film:id,t:null});programme(true);
 record.value=id+'-'+record.value.split('-')[1];loadSound();
}));
const wave=$('#wave'),ink=wave.getContext('2d');let amplitudes={};
function drawWave(){
 const values=amplitudes[record.value]||[];ink.clearRect(0,0,wave.width,wave.height);
 const played=audio.duration ? audio.currentTime/audio.duration : 0;
 for(const [i,value] of values.entries()){
  const x=i*wave.width/values.length,h=Math.max(1,value*.46);
  ink.fillStyle=i/values.length<played?'#e9bb65':'#9fc2aa';ink.fillRect(x,50-h,Math.max(1,wave.width/values.length-1),2*h);
 }
}
function contactLabel(){
 const isPin=record.value.startsWith('picture-');
 $('#hear-contact').textContent=isPin?bilingual('Hear the pin leave · 00:35','试听拨销离槽 · 00:35'):bilingual('Hear the tooth release · 00:31','试听钢簧释放 · 00:31');
}
function loadSound(){contactLabel();audio.pause();audio.src=sources+record.value+'.m4a';audio.load();drawWave()}
$('#hear-contact').addEventListener('click',()=>{
 const id=record.value.split('-')[0];
 const time=id==='picture'?34.94:30.68;
 if(record.value!==id+'-foley'){record.value=id+'-foley';loadSound()}
 function seek(){audio.currentTime=time}
 if(audio.readyState>=1){seek()}else{audio.addEventListener('loadedmetadata',seek,{once:true});audio.load()}
 audio.play().catch(()=>{});
});
record.addEventListener('change',loadSound);audio.addEventListener('timeupdate',drawWave);audio.addEventListener('play',()=>film.pause());film.addEventListener('play',()=>audio.pause());
fetch('waveforms.json'+new URL(import.meta.url).search).then(r=>r.json()).then(rows=>{amplitudes=rows;drawWave()}).catch(()=>{});
record.value=selected+'-foley';programme(true);language();loadSound();fromScroll();
if(params.has('t'))cue(Number(params.get('t')),false);
