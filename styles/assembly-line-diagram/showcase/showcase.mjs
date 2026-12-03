import {setStageLanguage} from './movement.mjs';
const $=id=>document.getElementById(id);
const params=new URL(location.href).searchParams;
let lang=params.get('lang')==='en'?'en':'zh';
let active=params.get('film')==='point'?'point':'clockwork';
let soundFilm=active,track='score',films=[];
const posters={clockwork:'clockwork-screen.webp',point:'point-screen.webp'};
const copy={
  clockwork:{synopsis:['A brass pin plucks a steel tooth. Follow the tune back through the little workshops to the first turn of the key.','音筒上的销钉依次拨动钢齿。木盒里响起的曲子，能一路追回钥匙的第一转。'],score:['The Brass Key Waltz pairs felt piano and pizzicato cello. Listen for the space it leaves for the steel teeth.','《黄铜钥匙圆舞曲》里，弱音钢琴和大提琴拨弦踏着三拍子，给钢齿留出回响的空隙。'],foley:['A hand winch gives the key its ratchet. Each pin releases a recorded music-box note.','上弦的咔嗒声取自手摇绞盘。销钉每松开一枚钢齿，就响起一个实录的八音盒单音。']},
  point:{synopsis:['A blunt pencil clocks in for its shift. Inside a hand-cranked sharpener, a spinning steel cutter takes off ribbons of wood and leaves a point for the first line.','一支钝铅笔来上早班。手摇削笔器里，滚刀一圈圈削下木屑，露出能在白纸上画出第一道线的笔尖。'],score:['First Line on Paper gives the pencil a quick swing on clarinet, acoustic guitar and upright bass.','《纸上第一笔》让单簧管、木吉他和低音提琴摇摆起来，陪铅笔走过早班。'],foley:['A real pencil sharpener rasps under load. In the last shot the blade falls quiet and graphite drags across paper.','滚刀吃力时，听到的是实录的削笔声。最后一幕刀声停住，只留笔尖划过纸面的沙沙声。']}
};
const choose=(en,zh)=>lang==='en'?en:zh;
const name=f=>choose(f.title,f.titleZh);
const time=t=>new Date(Math.floor(t)*1000).toISOString().slice(14,19);
const labels=[...document.querySelectorAll('[data-en]')].map(n=>[n,n.textContent]);
const video=$('film'),audio=$('sound');
function query(key,value){const u=new URL(location.href);u.searchParams.set(key,value);history.replaceState(null,'',u);}
function selectFilm(id,reset){
  active=id;const f=films.find(f=>f.id===id);if(!f)return;
  if(reset){
    video.pause();video.poster=posters[id];video.src=f.video;
    const sub=document.createElement('track');sub.kind='subtitles';sub.srclang='en';sub.label='English';sub.src=f.captions;
    video.replaceChildren(sub);video.load();
  }
  $('film-no').textContent=id==='clockwork'?'A':'B';$('film-name').textContent=name(f);$('original').textContent=choose(f.titleZh,f.title);$('original').lang=choose('zh-CN','en');$('synopsis').textContent=choose(...copy[id].synopsis);
  $('runtime').textContent=time(Math.round(f.seconds))+' · 1080p · '+choose('English','英语');$('direct').href=f.video;video.setAttribute('aria-label',name(f));
  document.querySelectorAll('[data-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===id)));
  $('chapters').replaceChildren(...f.chapters.map(([seconds,en,zh])=>{
    const b=document.createElement('button'),stamp=document.createElement('time');b.type='button';stamp.textContent=time(seconds);b.append(stamp,choose(en,zh));
    b.onclick=()=>{audio.pause();video.currentTime=seconds;video.play().catch(()=>{});};return b;
  }));
  $('transcript').replaceChildren(...f.transcript.map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
}
function setSound(reset){
  const f=films.find(f=>f.id===soundFilm);if(!f)return;
  $('sound-film').value=soundFilm;$('sound-note').textContent=choose(...copy[soundFilm][track]);
  $('original-score').href=new URL(soundFilm+'-original.mp3',f.score).href;
  audio.setAttribute('aria-label',name(f)+' · '+choose(track==='score'?'Score':'Machine sounds',track==='score'?'原创配乐':'机械拟音'));
  document.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===track)));
  if(reset){audio.pause();audio.src=f[track];audio.load();}
}
function language(){
  document.documentElement.lang=choose('en','zh-CN');
  document.title=choose('One Turn, a Tune · Factory Cutaway Theatre','一转，成曲。 · 剖面工厂剧场')+' | Codex Film Studio';
  labels.forEach(([n,zh])=>n.textContent=choose(n.dataset.en,zh));
  $('language').textContent=choose('中文','English');$('language').lang=choose('zh-CN','en');
  document.querySelectorAll('.library').forEach(a=>a.href='../../../?lang='+lang+'#library');
  document.querySelector('.switch').setAttribute('aria-label',choose('Choose a film','选择影片'));
  setStageLanguage(lang);selectFilm(active,false);setSound(false);
}
$('language').onclick=()=>{lang=choose('zh','en');query('lang',lang);language();};
document.querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{query('film',b.dataset.film);selectFilm(b.dataset.film,true);soundFilm=active;setSound(true);});
$('sound-film').onchange=e=>{soundFilm=e.target.value;setSound(true);};
document.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>{track=b.dataset.track;setSound(true);});
audio.addEventListener('play',()=>video.pause());video.addEventListener('play',()=>audio.pause());
language();
try{
  const r=await fetch('media/films.json?v=sound-edition-2');if(!r.ok)throw new Error('Programme unavailable');
  films=(await r.json()).films;selectFilm(active,true);setSound(true);
}catch{ $('synopsis').textContent=choose('Open the films and sound recordings in the published programme.','可从已发布的节目单打开影片和原声。');$('direct').href='https://github.com/leoguolabs/codex-film-studio/releases/tag/factory-cutaway-sound-edition-v2';$('direct').textContent=choose('Open programme ↗','打开节目单 ↗'); }
