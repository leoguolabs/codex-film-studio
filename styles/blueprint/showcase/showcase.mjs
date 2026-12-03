import { exposePrint } from './exposure.mjs';

const $ = id => document.getElementById(id);
const all = selector => Array.from(document.querySelectorAll(selector));
const sources = {tide:'tide-screen.webp', moth:'moth-screen.webp'};
const artDescriptions = {
  tide:['A folded boat lifts above a float recorder on a cyanotype.','折起的纸船悬在蓝晒潮位记录仪上方。'],
  moth:['A moth is pressed into a bookplate beside the open dies.','印模打开，藏书票上的飞蛾压纹映着侧光。']
};
const params = new URL(location.href).searchParams;
let lang = params.get('lang') === 'en' ? 'en' : 'zh';
let active = params.get('film') === 'moth' ? 'moth' : 'tide';
let audioFilm = active, track = 'score', films = [], pendingSeek = null;
const video = $('film'), audio = $('audio');
const choose = (en, zh) => lang === 'en' ? en : zh;
const minute = seconds => {
  const time = Math.round(seconds);
  return String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
};
function changeURL(key,value) {
  const address=new URL(location.href);
  address.searchParams.set(key,value);
  history.replaceState(null,'',address);
}
function getFilm(id) { return films.find(f=>f.id===id); }
const translations=all('[data-en]').map(n=>[n,n.textContent]);
const ariaLabels=all('[data-aria-en]').map(n=>[n,n.getAttribute('aria-label')]);

function name(film) { return choose(film.title,film.titleZh); }
function updateFilmText() {
  const f=getFilm(active); if(!f) return;
  $('film-name').textContent=name(f);
  $('plate-name').textContent=choose(f.titleZh,f.title);
  $('plate-name').lang=choose('zh-CN','en');
  $('synopsis').textContent=choose(f.synopsis,f.synopsisZh);
  $('film-meta').textContent=minute(f.seconds)+' · 1080p · EN';
  $('poster').alt=choose(...artDescriptions[active]);
  $('direct').href=f.video;
  video.setAttribute('aria-label',name(f));
  $('play').setAttribute('aria-label',choose('Play ','播放正片 · ')+name(f));
  $('chapters').replaceChildren(...f.chapters.map(([time,en,zh])=>{
    const b=document.createElement('button'), clock=document.createElement('time'), label=document.createElement('span');
    b.type='button';clock.textContent=minute(time);label.textContent=choose(en,zh);b.append(clock,label);
    b.addEventListener('click',()=>screen(time));return b;
  }));
  $('words').replaceChildren(...f.transcript.map(line=>{
    const p=document.createElement('p');p.textContent=line;return p;
  }));
  all('[data-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===active)));
}
function updateSound(reload) {
  const f=getFilm(audioFilm); if(!f) return;
  const trackName = track==='foley' ? choose('Foley','拟音') : track==='performance' ? choose('full Gemini performance','Gemini 完整原曲') : choose('film score','片中配乐');
  $('sound-caption').textContent = track==='foley' ? activeFoley(f.id) : choose(...f.scoreName);
  audio.setAttribute('aria-label',name(f)+' · '+trackName);
  all('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===track)));
  $('audio-film').value=audioFilm;
  if(reload) {audio.pause();audio.src=f[track];audio.load();}
}
function activeFoley(id) {
  return id==='tide' ? choose('Graphite, mooring line, three folded facets and drops on the sheet.','铅笔划线、绳索受力、纸船折起，以及落在纸上的水滴。') : choose('A dry first pull, a packing sheet sliding in and the loaded strike of the dies.','手柄第一次空行，垫纸滑入，第二次拉下时上下模才压实。');
}
function language() {
  document.documentElement.lang=choose('en','zh-CN');
  translations.forEach(([n,zh])=>n.textContent=choose(n.dataset.en,zh));
  ariaLabels.forEach(([n,zh])=>n.setAttribute('aria-label',choose(n.dataset.ariaEn,zh)));
  $('language').textContent=choose('中文','English');$('language').lang=choose('zh-CN','en');
  document.title=choose('Paper Tides · Cyanotype Drawing Office','纸上潮汐 · 蓝晒制图室');
  document.querySelector('meta[name="description"]').content=choose('Scroll through a cyanotype. Lift a paper boat, tip an embossed moth into the light, and watch two original English films.','滚动一张蓝晒图，让纸船随潮浮起，在侧光下看飞蛾浮雕。两部英文短片，一间制图室。');
  all('.library, .studio').forEach(a=>a.href='../../../?lang='+lang+'#library');
  $('reference').href='https://lemomo-ai.github.io/lemo-opuscar/'+choose('','zh/')+'styles/blueprint/';
  updateFilmText();updateSound(false);
  document.dispatchEvent(new Event('printlanguage'));
}
function selectFilm(id) {
  if(!getFilm(id)) return;
  video.pause(); pendingSeek=null;video.removeAttribute('src');video.replaceChildren();video.load();
  active=id;audioFilm=id;$('film-error').hidden=true;
  $('aperture').classList.remove('playing');
  $('poster').src=sources[id];video.poster=sources[id];
  updateFilmText();updateSound(true);
}
function screen(time=0) {
  const f=getFilm(active);if(!f)return;
  if(!video.hasAttribute('src')){
    const sub=document.createElement('track');
    Object.assign(sub,{kind:'subtitles',srclang:'en',label:'English',src:f.captions});
    video.append(sub);video.src=f.video;
  }
  $('film-error').hidden=true;
  $('aperture').classList.add('playing');audio.pause();
  if(video.readyState>=1) video.currentTime=time;else pendingSeek=time;
  video.play().catch(err=>{
    if(err.name==='NotAllowedError') video.focus();
    else if(err.name!=='AbortError') $('film-error').hidden=false;
  });
}
video.addEventListener('loadedmetadata',()=>{if(pendingSeek!==null){video.currentTime=pendingSeek;pendingSeek=null;}});
video.addEventListener('error',()=>{if(video.hasAttribute('src')){$('film-error').hidden=false;}});
video.addEventListener('play',()=>audio.pause());
audio.addEventListener('play',()=>video.pause());
document.addEventListener('visibilitychange',()=>{if(document.hidden){video.pause();audio.pause();}});
$('language').addEventListener('click',()=>{lang=lang==='zh'?'en':'zh';changeURL('lang',lang);language();});
$('play').addEventListener('click',()=>screen());
all('[data-film]').forEach(b=>b.addEventListener('click',()=>{if(active!==b.dataset.film){selectFilm(b.dataset.film);changeURL('film',active);}}));
$('audio-film').addEventListener('change',e=>{audioFilm=e.target.value;updateSound(true);});
all('[data-track]').forEach(b=>b.addEventListener('click',()=>{if(track!==b.dataset.track){track=b.dataset.track;updateSound(true);}}));
exposePrint();language();
try{
  const response=await fetch('media/films.json?edition=sound-v2');
  if(!response.ok) throw Error('Programme '+response.status);
  films=await response.json();
  selectFilm(active);
}catch{
  $('film-error').hidden=false;
  $('play').addEventListener('click',()=>location.assign($('direct').href),{once:true});
}
