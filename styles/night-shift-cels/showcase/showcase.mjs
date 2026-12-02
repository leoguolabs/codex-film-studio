const films = {
  'borrowed-light': {
    name: ['Borrowed Light', '借来的光'], seconds: 44, poster: 'art/borrowed.webp',
    synopsis: ['The lamp is burning, but its clock has stopped. With a ferry closing on the rocks, the keeper takes the handle herself.', '灯还亮着，带动它旋转的钟却停了。渡船离礁石越来越近，守夜人握住摇柄，亲手转动灯光。'],
    cues: [[16.5,'Up the stairs','赶上灯塔'],[20.96,'The handle catches','手柄落位'],[28.25,'The beam returns','灯束重新扫过海面']],
    sound: [['Warm keys, muted guitar and flugelhorn carry the ferry into dawn.', '温润的电钢琴、闷音吉他和柔音号，伴着渡船驶进晨光。'],['Follow the boots up the stairs. The socket wrench supplies the teeth of the hand-cranked drive.', '跟着靴声走上楼梯。摇柄咬合的声音，取自套筒扳手里一颗颗棘齿。']]
  },
  'the-dark-mile': {
    name: ['The Dark Mile','暗河一程'], seconds: 40, poster: 'art/moon.webp',
    synopsis: ['A flock circles a lit glass tower. The operator has one switch and a moonlit stretch of river to give them.', '鹤群绕着通亮的玻璃塔打转。值守员眼前有一只开关，窗外有一程洒满月光的河。'],
    cues: [[19.22,'A hand on the switch','手伸向开关'],[24.12,'Three lights go dark','三层灯光依次熄灭'],[25.92,'Alongside the wings','与鹤并飞']],
    sound: [['A breathy flute rides above brushed drums and fretless bass as the river opens.', '河面渐宽，长笛浮在鼓刷和无品贝斯之上。'],['The switch lands against its metal casing. Close wingbeats use the rush of a bed sheet swung through air.', '开关撞上金属外壳。近处鹤翼推开空气的声音，来自挥动床单的实录。']]
  }
};
const release = 'https://github.com/leoguolabs/codex-film-studio/releases/download/night-shift-cels-screening-v1/';
const byId = id => document.getElementById(id);
const video = byId('film'), audio = byId('audio'), wave = byId('wave');
const url = new URL(location.href);
let film = Object.hasOwn(films,url.searchParams.get('film')) ? url.searchParams.get('film') : 'borrowed-light';
let stem = 'score', waveforms = {}, language = 0;
const localized = [...document.querySelectorAll('[data-zh]')];
for (const el of localized) el.dataset.en = el.textContent;
const altText = [...document.querySelectorAll('[data-zh-alt]')];
for (const el of altText) el.dataset.enAlt = el.alt;
const ariaText = [...document.querySelectorAll('[data-zh-aria]')];
for (const el of ariaText) el.dataset.enAria = el.getAttribute('aria-label');
function rememberURL() { history.replaceState(null,'',url.pathname+url.search+location.hash); }
function playAt(seconds) {
  const start = () => { video.currentTime = seconds; video.play().catch(()=>{}); };
  if (video.readyState) start();
  else {video.addEventListener('loadedmetadata',start,{once:true});video.load();}
}
function renderProgram() {
  const entry = films[film];
  byId('film-name').textContent = entry.name[language];
  byId('runtime').textContent = language ? entry.seconds+' 秒 · 英语对白' : entry.seconds+' s · English';
  byId('synopsis').textContent = entry.synopsis[language];
  byId('original').href = release+film+'.mp4';
  video.setAttribute('aria-label',entry.name[language]);
  const list = byId('chapters');list.replaceChildren();
  for(const [seconds,en,zh] of entry.cues) {
    const btn=document.createElement('button'), time=document.createElement('time');
    btn.type='button';time.textContent='0:'+String(Math.floor(seconds)).padStart(2,'0');btn.append(time,language?zh:en);
    btn.addEventListener('click',()=>playAt(seconds));list.append(btn);
  }
  document.querySelectorAll('[data-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===film)));
  document.querySelectorAll('[data-stem]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stem===stem)));
  byId('track-film').value=film;
  byId('sound-note').textContent=entry.sound[stem==='score'?0:1][language];
  audio.setAttribute('aria-label',entry.name[language]+' · '+(stem==='score'?(language?'配乐':'Score'):(language?'拟音':'Foley')));
}
function setAudio() {
  audio.pause();audio.src=release+film+'-'+stem+'.m4a';audio.load();drawWave();
}
function setVideo() {
  video.pause();video.poster=films[film].poster;video.querySelector('source').src=release+film+'.mp4';
  video.querySelectorAll('track').forEach(t=>t.src='art/'+film+'-'+t.srclang+'.vtt');
  video.load();
}
function selectFilm(key) {
  if(film===key || !Object.hasOwn(films,key)) return;
  film=key;url.searchParams.set('film',film);rememberURL();setVideo();setAudio();renderProgram();
}
document.querySelectorAll('[data-film]').forEach(b=>b.addEventListener('click',()=>selectFilm(b.dataset.film)));
byId('track-film').addEventListener('change',event=>selectFilm(event.target.value));
document.querySelectorAll('[data-stem]').forEach(b=>b.addEventListener('click',()=>{
  if(stem===b.dataset.stem)return;
  stem=b.dataset.stem;setAudio();renderProgram();
}));
video.addEventListener('play',()=>audio.pause());
audio.addEventListener('play',()=>{video.pause();document.querySelector('.deck').classList.add('playing');});
for (const event of ['pause','ended','emptied']) audio.addEventListener(event,()=>document.querySelector('.deck').classList.remove('playing'));
function drawWave(){
  const bars=waveforms[film+'-'+stem];if(!bars)return;
  const ctx=wave.getContext('2d'),w=wave.width,h=wave.height;ctx.clearRect(0,0,w,h);
  const position=audio.currentTime/(audio.duration||films[film].seconds);
  bars.forEach((value,i)=>{const height=Math.max(2,value*(h-5));ctx.fillStyle=i/bars.length<position?'#f1a4aa':'#9acac3';ctx.fillRect(i*w/bars.length,(h-height)/2,w/bars.length*.58,height);});
}
audio.addEventListener('timeupdate',drawWave);
fetch('art/waves.json').then(r=>r.json()).then(data=>{waveforms=data;drawWave();}).catch(()=>{});

const stage=document.querySelector('.journey'),pin=document.querySelector('.pin'),bird=document.querySelector('.crane');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=x=>Math.max(0,Math.min(1,x));
function smooth(x){x=clamp(x);return x*x*(3-2*x);}
let scheduled=false;
function expose(){
  scheduled=false;
  const width=pin.clientWidth,height=pin.clientHeight;
  const progress=reduce.matches?0:clamp(-stage.getBoundingClientRect().top/Math.max(1,stage.offsetHeight-height));
  const dawn=smooth((progress-.26)/.52),flight=clamp((progress-.35)/.65),face=smooth((progress-.14)/.39);
  const props={
    '--progress':progress,'--copy':1-smooth((progress-.18)/.27),'--face':1-face,'--face-x':(width*.18*face)+'px','--face-y':(height*.11*face)+'px',
    '--dawn':dawn,'--sky-x':(-width*.045*progress)+'px','--island-x':(-width*.07*progress)+'px',
    '--beam':Math.cos(.36+progress*Math.PI*1.85),'--lit':1-smooth((progress-.54)/.14),
    '--flight':smooth(flight/.2),'--bird-x':(width*(-.33+flight*1.03))+'px',
    '--bird-y':(height*(.48-.28*flight)-height*.09*Math.sin(flight*Math.PI))+'px','--bird-tilt':(-6+8*flight)+'deg',
    '--quote':smooth((progress-.52)/.24)
  };
  for(const [key,value] of Object.entries(props)) stage.style.setProperty(key,value);
  const exposure=Math.min(31,Math.floor(flight*32))%8;
  bird.style.backgroundPosition=(exposure%4*100/3)+'% '+(Math.floor(exposure/4)*100)+'%';
  const scene=progress<.30?0:progress<.64?1:2;
  byId('phase').textContent=(language?['夜港','灯束扫过','月下飞行']:['Night harbour','Beam sweep','Moon flight'])[scene];
  const link=document.querySelector('.hero-copy');link.inert=progress>.48;
}
function requestExposure(){if(!scheduled){scheduled=true;requestAnimationFrame(expose);}}
window.addEventListener('scroll',requestExposure,{passive:true});window.addEventListener('resize',requestExposure);reduce.addEventListener('change',requestExposure);
function setLanguage(zh) {
  language=zh?1:0;document.documentElement.lang=zh?'zh-CN':'en';
  document.title=zh?'夜班赛璐璐 · 午夜双片场':'Night Shift Cels · After Hours Double Feature';
  for(const el of localized)el.textContent=zh?el.dataset.zh:el.dataset.en;
  for(const el of altText)el.alt=zh?el.dataset.zhAlt:el.dataset.enAlt;
  for(const el of ariaText)el.setAttribute('aria-label',zh?el.dataset.zhAria:el.dataset.enAria);
  document.querySelectorAll('.back,.brand').forEach(a=>a.href='../../../?lang='+(zh?'zh':'en')+'#library');
  const credit=document.querySelector('a[href*="credits.html"]');credit.href='art/credits.html?lang='+(zh?'zh':'en');
  byId('lang').textContent=zh?'EN':'中文';byId('lang').setAttribute('aria-label',zh?'Switch to English':'切换至中文');
  renderProgram();requestExposure();
}
byId('lang').addEventListener('click',()=>{url.searchParams.set('lang',language?'en':'zh');rememberURL();setLanguage(!language);});
setLanguage(url.searchParams.has('lang')?url.searchParams.get('lang')==='zh':location.pathname.includes('/zh/'));
if(film!=='borrowed-light') setVideo();
setAudio();
