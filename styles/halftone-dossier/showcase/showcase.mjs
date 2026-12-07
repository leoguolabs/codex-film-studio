const key='codex-film-studio.lang';
const legacyKey='film-studio-language';
const LANGS=['en','zh','ja','hi'];
const HTML_LANG={en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
const TITLES={
  en:'Halftone Dossier — Codex Film Studio',
  zh:'网点档案 — Codex Film Studio',
  ja:'ハーフトーン調書 — Codex Film Studio',
  hi:'हाफ़टोन डोज़ियर — Codex Film Studio',
};
let currentLang='en';
const language=()=>currentLang;
function stored(){try{return localStorage.getItem(key)||localStorage.getItem(legacyKey)}catch{return null}}
function setLanguage(lang){
 currentLang=LANGS.includes(lang)?lang:'en';
 document.documentElement.lang=HTML_LANG[currentLang]||'en';
 document.title=TITLES[currentLang]||TITLES.en;
 document.querySelectorAll('[data-en]').forEach(n=>{n.textContent=n.dataset[currentLang]||n.dataset.en});
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===currentLang)));
 document.querySelectorAll('[data-home]').forEach(a=>{const url=new URL(a.getAttribute('href'),location.href);url.searchParams.set('lang',currentLang);a.href=url.href});
 const url=new URL(location.href);url.searchParams.set('lang',currentLang);history.replaceState(null,'',url);
 try{localStorage.setItem(key,currentLang);localStorage.setItem(legacyKey,currentLang)}catch{}
 renderChapters();renderFilm();
}
let chapters=[],film=null;const player=document.querySelector('video');
function renderChapters(){
 const nav=document.querySelector('[data-chapters]');nav.replaceChildren();
 chapters.forEach(c=>{const b=document.createElement('button');b.type='button';const time=document.createElement('b');time.textContent=`${Math.floor(c.time/60)}:${String(c.time%60).padStart(2,'0')}`;const label=document.createElement('span');label.textContent=c.label[language()]??c.label.en;b.append(time,label);b.addEventListener('click',()=>{player.currentTime=c.time;player.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});nav.append(b)});
}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.lang)));
const requested=new URLSearchParams(location.search).get('lang');const saved=stored();setLanguage(LANGS.includes(requested)?requested:(LANGS.includes(saved)?saved:'en'));
const density=document.querySelector('#density');density.addEventListener('input',()=>document.querySelector('.print-lab').style.setProperty('--dot',`${density.value}px`));
function renderFilm(){
 const k='film'+currentLang[0].toUpperCase()+currentLang.slice(1);
 document.querySelectorAll('[data-film-en]').forEach(n=>n.textContent=n.dataset[k]||n.dataset.filmEn);
 if(film){document.querySelector('[data-film-title]').textContent=film.title[language()]??film.title.en;document.querySelector('[data-film-meta]').textContent=`3:00 · ${film.width} × ${film.height} · ${film.fps} FPS`;}
}
const filmStatus=document.querySelector('[data-film-status]');
const LOAD_ERR={
  en:'The film could not load. Retry or open the MP4 below.',
  zh:'影片未能加载，请重试或打开下方 MP4。',
  ja:'動画を読み込めませんでした。再試行するか下の MP4 を開いてください。',
  hi:'फ़िल्म लोड नहीं हो सकी। पुनः प्रयास करें या नीचे MP4 खोलें।',
};
const PLAY_ERR={
  en:'Retry playback or open the MP4.',
  zh:'请重试播放或打开 MP4。',
  ja:'再生を再試行するか MP4 を開いてください。',
  hi:'प्लेबैक पुनः प्रयास करें या MP4 खोलें।',
};
player.addEventListener('error',()=>{filmStatus.hidden=false;filmStatus.textContent=LOAD_ERR[language()]||LOAD_ERR.en});
player.addEventListener('playing',()=>{filmStatus.hidden=true});
document.querySelector('[data-film-play]').addEventListener('click',async()=>{if(player.error)player.load();try{await player.play()}catch{filmStatus.hidden=false;filmStatus.textContent=PLAY_ERR[language()]||PLAY_ERR.en}});
const stamp=document.querySelector('.lab-stamp');document.querySelector('#stamp').addEventListener('click',()=>{stamp.classList.remove('slam');void stamp.offsetWidth;stamp.classList.add('visible','slam')});
try{
 const url=new URL('media/films.json',location.href);const response=await fetch(url);if(!response.ok)throw new Error(response.status);const data=await response.json();film=data.films?.[0];
 if(!film || film.file!=='https://github.com/leoguolabs/codex-film-studio/releases/download/halftone-dossier-preview-v1/coffee-case-en.mp4')throw new Error('Unexpected film source');
 chapters=film.chapters??[];renderChapters();renderFilm();document.querySelector('[data-film-screening]').dataset.ready='true';
 const transcript=await fetch(new URL('media/transcript.json',location.href));if(!transcript.ok)throw new Error(transcript.status);const rows=await transcript.json();const box=document.querySelector('[data-transcript]');rows.forEach(s=>{const p=document.createElement('p');p.textContent=s.text;box.append(p)});
}catch(e){document.querySelector('[data-chapters]').hidden=true;document.querySelector('.transcript').hidden=true;console.error('Optional film details unavailable',e)}
