const $ = selector => document.querySelector(selector);
const many = selector => Array.from(document.querySelectorAll(selector));
const full = $('#film'), teaser = $('#teaser'), audio = $('#audio'), screen = $('.projection');
const params = new URL(location.href).searchParams;
const offline = window.fieldPreview;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const LANGS = ['en','zh','ja','hi'];
const LANG_ATTR = {en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
function readStoredLang(){try{const v=localStorage.getItem('codex-film-lang');return LANGS.includes(v)?v:'';}catch{return '';}}
let lang = LANGS.includes(params.get('lang')) ? params.get('lang') : (readStoredLang() || (document.documentElement.lang.startsWith('en') ? 'en' : 'zh'));
let filmId = params.get('film') === 'creek' ? 'creek' : 'pine';
let selectedSound = filmId, selectedTrack = 'score-original';
let films = [], sound, visible = false, pendingSeek = null;
const pick = obj => obj[lang] ?? obj.en;
const clock = seconds => String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(Math.floor(seconds%60)).padStart(2,'0');
const media = name => new URL('media/'+name,document.baseURI).href;
const fallbackRoot = 'https://github.com/leoguolabs/codex-film-studio/releases/download/colored-pencil-field-notes-v1/';
const defaults = {
  pine:{id:'pine',title:{en:'After the Rain',zh:'雨后的松果',ja:'雨上がりの松ぼっくり',hi:'बारिश के बाद'},description:{en:'Follow the winged seed back to the forest floor.',zh:'一粒带翅的种子离开枝头，落回林地。',ja:'翼のある松の種が枝を離れ、森の地面へ舞い降りるまでを辿ります。',hi:'पंख वाले बीज का पीछा करते हुए जंगल की धरती तक आएँ।'},duration:4028/24,chapters:[],transcript:[]},
  creek:{id:'creek',title:{en:'Where the Creek Goes',zh:'溪流去了哪里',ja:'小川のゆくえ',hi:'धारा कहाँ जाती है'},description:{en:'Follow a vanishing creek through limestone to its spring.',zh:'跟随溪流走进石灰岩，再到山脚的泉口找它。',ja:'石灰岩へ消えた小川を辿り、山麓の湧き水で再び見つけます。',hi:'चूना पत्थर में गायब होती धारा का पीछा करते हुए उसके झरने तक जाएँ।'},duration:180,chapters:[],transcript:[]}
};
const ui = {
  pageTitle:{en:'A seed on the wind · Field Notes',zh:'松籽乘风 · 山野手记',ja:'風に舞う松の種 · 山野の手記',hi:'हवा में एक बीज · फ़ील्ड नोट्स'},
  playPrefix:{en:'Play ',zh:'播放全片 · ',ja:'再生 · ',hi:'चलाएँ · '},
  genPrefix:{en:'Generated in Google Gemini · Original ',zh:'Google Gemini 生成 · 原曲 ',ja:'Google Gemini 生成 · 原曲 ',hi:'Google Gemini में निर्मित · मूल '},
  usedPrefix:{en:' · Used in the film ',zh:' · 入片位置 ',ja:' · 本編使用 ',hi:' · फ़िल्म में उपयोग '}
};
function film(id) {return films.find(item=>item.id===id)||defaults[id];}
function filmURL(id){return offline?.movies?.[id] || film(id).file || fallbackRoot+id+'.mp4';}
function other(){return filmId==='pine'?'creek':'pine';}
function setQuery(changes){
  if(location.protocol==='file:')return;
  const u=new URL(location.href);
  for(const [key,value] of Object.entries(changes)){
    if(value===null)u.searchParams.delete(key);else u.searchParams.set(key,value);
  }
  history.replaceState(null,'',u);
}
function filmNotes(){
  const f=film(filmId), def=defaults[filmId], otherDef=defaults[other()];
  const fTitle=f.title[lang]||def.title[lang]||f.title.en;
  const oTitle=film(other()).title[lang]||otherDef.title[lang]||film(other()).title.en;
  const fDesc=f.description[lang]||def.description[lang]||f.description.en;
  $('#film-title').textContent=fTitle;$('#other-title').textContent=oTitle;
  $('#synopsis').textContent=fDesc;$('#runtime').textContent=clock(Math.round(f.duration))+' · EN';
  full.setAttribute('aria-label',fTitle);
  $('#enter-film').setAttribute('aria-label',pick(ui.playPrefix)+fTitle);
  $('#transcript').textContent=f.transcript.join('\n\n');
  $('#chapters').replaceChildren(...f.chapters.map(chapter=>{
    const b=document.createElement('button'),t=document.createElement('time');
    b.type='button';t.textContent=clock(chapter.time);b.append(t,chapter[lang]||chapter.en);
    b.addEventListener('click',()=>{startFilm(chapter.time);$('.projection').scrollIntoView({block:'center'});});return b;
  }));
}
function soundNotes(){
  $('#sound-film').value=selectedSound;
  many('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===selectedTrack)));
  const s=sound?.films[selectedSound];
  if(!s)return;
  $('#score-title').textContent=s.title;$('#music-prompt').textContent=s.prompt;
  $('#sound-edit').textContent=pick(ui.genPrefix)+clock(s.sourceIn)+'–'+clock(s.sourceOut)+pick(ui.usedPrefix)+clock(s.filmIn)+'–'+clock(s.filmOut);
  audio.setAttribute('aria-label',s.title+' · '+$('[data-track="'+selectedTrack+'"]').textContent);
}
function language(){
  document.documentElement.lang=LANG_ATTR[lang]||'en';
  document.title=pick(ui.pageTitle);
  many('[data-en]').forEach(el=>{el.dataset.zh??=el.textContent;el.textContent=el.dataset[lang]||el.dataset.en;});
  many('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
  many('.library').forEach(a=>{a.href='../../../?lang='+lang+'#library';});
  try{localStorage.setItem('codex-film-lang',lang);}catch{}
  filmNotes();soundNotes();
}
function previewPlayback(){
  if(visible && !document.hidden && !screen.classList.contains('full') && !motion.matches){
    teaser.play().catch(()=>{ /* The poster and full-film button remain available. */ });
  }else teaser.pause();
}
function selectFilm(id){
  full.pause();teaser.pause();filmId=id;pendingSeek=null;
  screen.classList.remove('full');$('.film-error').hidden=true;
  full.src=filmURL(id);full.poster=media(id+'.webp');$('#direct').href=full.src;
  const captions=document.createElement('track');
  captions.kind='subtitles';captions.srclang='en';captions.label='English';captions.src=media(id+'.vtt');
  full.replaceChildren(captions);full.load();
  teaser.poster=media(id+'.webp');
  teaser.loop=true;
  teaser.muted=true;
  teaser.src=offline?.glimpses?.[id] || media(id+'-glimpse.mp4');
  teaser.load();filmNotes();previewPlayback();
}
function seekFull(){
  if(pendingSeek!==null && full.readyState>=1){full.currentTime=Math.min(pendingSeek,full.duration-.1);pendingSeek=null;}
}
function startFilm(at){
  screen.classList.add('full');teaser.pause();audio.pause();
  pendingSeek=at;seekFull();$('.film-error').hidden=true;
  full.play().catch(()=>{if(full.error)$('.film-error').hidden=false;});
}
full.addEventListener('loadedmetadata',seekFull);
full.addEventListener('error',()=>{$('.film-error').hidden=false;});
full.addEventListener('playing',()=>{audio.pause();$('.film-error').hidden=true;});
$('#enter-film').addEventListener('click',()=>startFilm(0));
$('.other-film').addEventListener('click',()=>{
  selectFilm(other());
  audio.pause();selectedSound=filmId;soundtrack();
  setQuery({film:filmId,t:null});
});
many('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;setQuery({lang});language();}));
function soundtrack(){
  const resume=!audio.paused;
  audio.src=media(selectedSound+'-'+selectedTrack+'.m4a');audio.load();soundNotes();
  if(resume)audio.play().catch(()=>{});
}
$('#sound-film').addEventListener('change',e=>{selectedSound=e.target.value;soundtrack();});
many('[data-track]').forEach(b=>b.addEventListener('click',()=>{selectedTrack=b.dataset.track;soundtrack();}));
audio.addEventListener('playing',()=>full.pause());
new IntersectionObserver(entries=>{visible=entries[0].intersectionRatio>=.22;previewPlayback();},{threshold:.22}).observe(screen);
document.addEventListener('visibilitychange',previewPlayback);motion.addEventListener('change',previewPlayback);
document.documentElement.classList.add('has-screen');
selectFilm(filmId);language();
async function load(name){const r=await fetch(media(name));if(!r.ok)throw Error(name);return r.json();}
const data=await Promise.allSettled([offline?.films || load('films.json'),offline?.sound || load('sound.json')]);
if(data[0].status==='fulfilled'){films=data[0].value.films;filmNotes();}
const initialTime=Number(params.get('t'));
if(initialTime>0 && Number.isFinite(initialTime)){
  screen.classList.add('full');pendingSeek=initialTime;full.preload='metadata';full.load();teaser.pause();
}
if(data[1].status==='fulfilled'){
  sound=data[1].value;
  $('#credits').replaceChildren(...sound.recordings.map(r=>{
    const li=document.createElement('li'),a=document.createElement('a'),l=document.createElement('a');
    a.href=r.url;a.textContent=r.title;l.href=r.license_url;l.textContent=r.license;
    li.append(a,' · '+r.artist+' · ',l);return li;
  }));
  soundNotes();
}
if(selectedSound==='creek')soundtrack();
