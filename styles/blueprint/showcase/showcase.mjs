import { exposePrint } from './exposure.mjs';

const $ = id => document.getElementById(id);
const all = selector => Array.from(document.querySelectorAll(selector));
const LANGS = ['en', 'zh', 'ja', 'hi'];
const LANG_ATTR = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'};
const sources = {tide:'tide-screen.webp', moth:'moth-screen.webp'};
const artDescriptions = {
  tide:{en:'A folded boat lifts above a float recorder on a cyanotype.',zh:'折起的纸船悬在蓝晒潮位记录仪上方。',ja:'サイアノタイプの潮位計の上に折り紙の舟が浮かび上がる。',hi:'सायनोटाइप पर फ़्लोट रिकॉर्डर के ऊपर मुड़ी हुई कागज़ की नाव उठती है।'},
  moth:{en:'A moth is pressed into a bookplate beside the open dies.',zh:'印模打开，藏书票上的飞蛾压纹映着侧光。',ja:'開いた印型のそばで、蔵書票に蛾の空押しが刻まれている。',hi:'खुले डाइज़ के पास बुकप्लेट पर पतंगे की उभार उभरी हुई है।'}
};
const filmTitles = {
  tide:{en:'The Tide Scribe',zh:'潮汐记录仪',ja:'潮汐記録計',hi:'द टाइड स्क्राइब'},
  moth:{en:'The Moth Press',zh:'飞蛾压印机',ja:'蛾の空押し機',hi:'द मॉथ प्रेस'}
};
const foleyDesc = {
  tide:{en:'Graphite, mooring line, three folded facets and drops on the sheet.',zh:'铅笔划线、绳索受力、纸船折起，以及落在纸上的水滴。',ja:'黒鉛の線、係留索の張り、3つの折り面、そして紙に落ちる水滴。',hi:'ग्रेफ़ाइट, रस्सी का खिंचाव, तीन मुड़ी हुई सतहें और कागज़ पर गिरती बूँदें।'},
  moth:{en:'A dry first pull, a packing sheet sliding in and the loaded strike of the dies.',zh:'手柄第一次空行，垫纸滑入，第二次拉下时上下模才压实。',ja:'最初の空引き、当て紙の差し込み、そして上下型が噛み合う圧印の響き。',hi:'पहला सूखा खिंचाव, पैकिंग शीट का सरकना और डाइज़ का पूरा दबाव।'}
};
const ui = {
  pageTitle:{en:'Paper Tides · Cyanotype Drawing Office',zh:'纸上潮汐 · 蓝晒制图室',ja:'紙の上の潮汐 · サイアノタイプ製図室',hi:'कागज़ की लहरें · सायनोटाइप ड्राइंग ऑफ़िस'},
  metaDesc:{en:'Scroll through a cyanotype. Lift a paper boat, tip an embossed moth into the light, and watch two original English films.',zh:'滚动一张蓝晒图，让纸船随潮浮起，在侧光下看飞蛾浮雕。两部英文短片，一间制图室。',ja:'サイアノタイプをスクロールして紙舟を浮かべ、空押しの蛾を光に傾けて、2本のオリジナル英語短編をご覧ください。',hi:'सायनोटाइप स्क्रॉल करें। कागज़ की नाव उठाएँ, उभरे पतंगे को रोशनी में झुकाएँ और दो मूल अंग्रेज़ी फ़िल्में देखें।'},
  playPrefix:{en:'Play ',zh:'播放正片 · ',ja:'再生 · ',hi:'चलाएँ · '},
  foley:{en:'Foley',zh:'拟音',ja:'フォーリー',hi:'फ़ोली'},
  performance:{en:'full Gemini performance',zh:'Gemini 完整原曲',ja:'Gemini フル演奏',hi:'पूरी Gemini प्रस्तुति'},
  score:{en:'film score',zh:'片中配乐',ja:'本編音楽',hi:'फ़िल्म संगीत'}
};
const params = new URL(location.href).searchParams;
function readStoredLang(){try{const v=localStorage.getItem('codex-film-lang');return LANGS.includes(v)?v:'';}catch{return '';}}
let lang = LANGS.includes(params.get('lang')) ? params.get('lang') : (readStoredLang() || 'zh');
let active = params.get('film') === 'moth' ? 'moth' : 'tide';
let audioFilm = active, track = 'score', films = [], pendingSeek = null;
const video = $('film'), audio = $('audio');
const pick = obj => obj[lang] ?? obj.en;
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

function name(film) { return filmTitles[film.id]?.[lang] || (lang==='zh'?film.titleZh:film.title); }
function updateFilmText() {
  const f=getFilm(active); if(!f) return;
  $('film-name').textContent=name(f);
  $('plate-name').textContent=lang==='en'?f.titleZh:f.title;
  $('plate-name').lang=lang==='en'?'zh-CN':'en';
  $('synopsis').textContent=lang==='zh'?f.synopsisZh:f.synopsis;
  $('film-meta').textContent=minute(f.seconds)+' · 1080p · EN';
  $('poster').alt=pick(artDescriptions[active]);
  $('direct').href=f.video;
  video.setAttribute('aria-label',name(f));
  $('play').setAttribute('aria-label',pick(ui.playPrefix)+name(f));
  $('chapters').replaceChildren(...f.chapters.map(([time,en,zh])=>{
    const b=document.createElement('button'), clock=document.createElement('time'), label=document.createElement('span');
    b.type='button';clock.textContent=minute(time);label.textContent=lang==='zh'?zh:en;b.append(clock,label);
    b.addEventListener('click',()=>screen(time));return b;
  }));
  $('words').replaceChildren(...f.transcript.map(line=>{
    const p=document.createElement('p');p.textContent=line;return p;
  }));
  all('[data-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===active)));
}
function updateSound(reload) {
  const f=getFilm(audioFilm); if(!f) return;
  const trackName = track==='foley' ? pick(ui.foley) : track==='performance' ? pick(ui.performance) : pick(ui.score);
  $('sound-caption').textContent = track==='foley' ? activeFoley(f.id) : (lang==='zh'?f.scoreName[1]:f.scoreName[0]);
  audio.setAttribute('aria-label',name(f)+' · '+trackName);
  all('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===track)));
  $('audio-film').value=audioFilm;
  if(reload) {audio.pause();audio.src=f[track];audio.load();}
}
function activeFoley(id) {
  return pick(foleyDesc[id] || foleyDesc.tide);
}
function language() {
  document.documentElement.lang=LANG_ATTR[lang]||'en';
  translations.forEach(([n,zh])=>n.textContent=lang==='zh'?zh:(n.dataset[lang]||n.dataset.en));
  ariaLabels.forEach(([n,zh])=>{
    const key='aria'+lang[0].toUpperCase()+lang.slice(1);
    n.setAttribute('aria-label',lang==='zh'?zh:(n.dataset[key]||n.dataset.ariaEn));
  });
  all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
  document.title=pick(ui.pageTitle);
  document.querySelector('meta[name="description"]').content=pick(ui.metaDesc);
  all('.library, .studio').forEach(a=>a.href='../../../?lang='+lang+'#library');
  $('reference').href='https://lemomo-ai.github.io/lemo-opuscar/'+(lang==='zh'?'zh/':'')+'styles/blueprint/';
  try{localStorage.setItem('codex-film-lang',lang);}catch{}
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
all('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;changeURL('lang',lang);language();}));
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
