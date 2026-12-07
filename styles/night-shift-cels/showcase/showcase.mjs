const LANGS = ['en', 'zh', 'ja', 'hi'];
const htmlLang = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const films = {
  'borrowed-light': {
    name: { en: 'Borrowed Light', zh: '借来的光', ja: '借り物の光', hi: 'उधार की रोशनी' }, seconds: 44, poster: 'art/borrowed.webp',
    synopsis: {
      en: 'The lamp is burning, but its clock has stopped. With a ferry closing on the rocks, the keeper takes the handle herself.',
      zh: '灯还亮着，带动它旋转的钟却停了。渡船离礁石越来越近，守夜人握住摇柄，亲手转动灯光。',
      ja: 'ランプは灯っているのに、回転させる時計仕掛けが止まった。岩礁に迫るフェリーのため、灯台守は自らハンドルを握る。',
      hi: 'लैंप जल रहा है, पर उसे घुमाने वाली घड़ी रुक गई है। चट्टानों की ओर बढ़ती नौका को देखकर कीपर खुद हैंडल थाम लेती है।'
    },
    cues: [
      [16.5, { en: 'Up the stairs', zh: '赶上灯塔', ja: '階段を駆け上がる', hi: 'सीढ़ियों के ऊपर' }],
      [20.96, { en: 'The handle catches', zh: '手柄落位', ja: 'ハンドルが噛み合う', hi: 'हैंडल फँसता है' }],
      [28.25, { en: 'The beam returns', zh: '灯束重新扫过海面', ja: '光条が海へ戻る', hi: 'किरण लौटती है' }]
    ],
    sound: [
      {
        en: 'Warm keys, muted guitar and flugelhorn carry the ferry into dawn.',
        zh: '温润的电钢琴、闷音吉他和柔音号，伴着渡船驶进晨光。',
        ja: '温かな鍵盤、ミュートギター、フリューゲルホルンがフェリーを夜明けへ導く。',
        hi: 'गर्म कीबोर्ड, मद्धम गिटार और फ्लुगेलहॉर्न नौका को भोर तक ले जाते हैं।'
      },
      {
        en: 'Follow the boots up the stairs. The socket wrench supplies the teeth of the hand-cranked drive.',
        zh: '跟着靴声走上楼梯。摇柄咬合的声音，取自套筒扳手里一颗颗棘齿。',
        ja: '階段を上がるブーツの足音。手動クランクの歯車の音にはソケットレンチのラチェットを使用。',
        hi: 'सीढ़ियों पर बूटों की आवाज़ सुनें। हाथ से चलने वाले ड्राइव के दाँतों की आवाज़ सॉकेट रिंच से ली गई है।'
      }
    ]
  },
  'the-dark-mile': {
    name: { en: 'The Dark Mile', zh: '暗河一程', ja: '暗河の一マイル', hi: 'अँधेरा मील' }, seconds: 40, poster: 'art/moon.webp',
    synopsis: {
      en: 'A flock circles a lit glass tower. The operator has one switch and a moonlit stretch of river to give them.',
      zh: '鹤群绕着通亮的玻璃塔打转。值守员眼前有一只开关，窗外有一程洒满月光的河。',
      ja: '光るガラス塔の周囲を鶴の群れが旋回する。操作員の手元にはスイッチがひとつ、窓の外には月明かりの川。',
      hi: 'सारसों का झुंड रोशन काँच के टावर के चारों ओर चक्कर काट रहा है। ऑपरेटर के पास एक स्विच और चाँदनी में नहाई नदी है।'
    },
    cues: [
      [19.22, { en: 'A hand on the switch', zh: '手伸向开关', ja: 'スイッチに伸びる手', hi: 'स्विच पर हाथ' }],
      [24.12, { en: 'Three lights go dark', zh: '三层灯光依次熄灭', ja: '3つの灯りが落ちる', hi: 'तीन बत्तियाँ बुझती हैं' }],
      [25.92, { en: 'Alongside the wings', zh: '与鹤并飞', ja: '翼と並んで飛ぶ', hi: 'पंखों के साथ उड़ान' }]
    ],
    sound: [
      {
        en: 'A breathy flute rides above brushed drums and fretless bass as the river opens.',
        zh: '河面渐宽，长笛浮在鼓刷和无品贝斯之上。',
        ja: '川面が広がるにつれ、ブラシドラムとフレットレスベースの上に息遣い豊かなフルートが浮かぶ。',
        hi: 'जैसे-जैसे नदी खुलती है, ब्रश ड्रम और फ्रेटलेस बास के ऊपर बाँसुरी की मधुर तान तैरती है।'
      },
      {
        en: 'The switch lands against its metal casing. Close wingbeats use the rush of a bed sheet swung through air.',
        zh: '开关撞上金属外壳。近处鹤翼推开空气的声音，来自挥动床单的实录。',
        ja: '金属ケースに響くスイッチ音。間近の羽ばたきは、空気中でシーツを振った実録音から作られている。',
        hi: 'स्विच धातु के आवरण से टकराता है। पास से आती पंखों की फड़फड़ाहट हवा में चादर लहराकर रिकॉर्ड की गई है।'
      }
    ]
  }
};
const release = 'https://github.com/leoguolabs/codex-film-studio/releases/download/night-shift-cels-screening-v1/';
const byId = id => document.getElementById(id);
const video = byId('film'), audio = byId('audio'), wave = byId('wave');
const url = new URL(location.href);
let film = Object.hasOwn(films,url.searchParams.get('film')) ? url.searchParams.get('film') : 'borrowed-light';
let stem = 'score', waveforms = {}, language = 'en';
const tr = obj => obj[language] ?? obj.en;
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
  byId('film-name').textContent = tr(entry.name);
  byId('runtime').textContent = tr({
    en: entry.seconds + ' s · English',
    zh: entry.seconds + ' 秒 · 英语对白',
    ja: entry.seconds + ' 秒 · 英語',
    hi: entry.seconds + ' से. · अंग्रेज़ी'
  });
  byId('synopsis').textContent = tr(entry.synopsis);
  byId('original').href = release+film+'.mp4';
  video.setAttribute('aria-label',tr(entry.name));
  const list = byId('chapters');list.replaceChildren();
  for(const [seconds,label] of entry.cues) {
    const btn=document.createElement('button'), time=document.createElement('time');
    btn.type='button';time.textContent='0:'+String(Math.floor(seconds)).padStart(2,'0');btn.append(time,tr(label));
    btn.addEventListener('click',()=>playAt(seconds));list.append(btn);
  }
  document.querySelectorAll('[data-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===film)));
  document.querySelectorAll('[data-stem]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stem===stem)));
  byId('track-film').value=film;
  byId('sound-note').textContent=tr(entry.sound[stem==='score'?0:1]);
  const stemLabel = stem==='score' ? tr({en:'Score',zh:'配乐',ja:'音楽',hi:'संगीत'}) : tr({en:'Foley',zh:'拟音',ja:'フォーリー',hi:'फ़ोली'});
  audio.setAttribute('aria-label',tr(entry.name)+' · '+stemLabel);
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
  const phases={en:['Night harbour','Beam sweep','Moon flight'],zh:['夜港','灯束扫过','月下飞行'],ja:['夜の港','光条の旋回','月下の飛行'],hi:['रात का बंदरगाह','किरण का घेरा','चाँदनी उड़ान']};
  byId('phase').textContent=(phases[language]??phases.en)[scene];
  const link=document.querySelector('.hero-copy');link.inert=progress>.48;
}
function requestExposure(){if(!scheduled){scheduled=true;requestAnimationFrame(expose);}}
window.addEventListener('scroll',requestExposure,{passive:true});window.addEventListener('resize',requestExposure);reduce.addEventListener('change',requestExposure);
const titles={en:'Night Shift Cels · After Hours Double Feature',zh:'夜班赛璐璐 · 午夜双片场',ja:'ナイトシフト・セル · 深夜2本立て',hi:'नाइट शिफ़्ट सेल्स · आधी रात की दोहरी प्रस्तुति'};
function setLanguage(next, update=false) {
  language=LANGS.includes(next)?next:'en';
  document.documentElement.lang=htmlLang[language];
  document.title=titles[language]??titles.en;
  for(const el of localized)el.textContent=el.dataset[language]??el.dataset.en;
  for(const el of altText)el.alt=el.dataset[language+'Alt']??el.dataset.enAlt;
  for(const el of ariaText)el.setAttribute('aria-label',el.dataset[language+'Aria']??el.dataset.enAria);
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===language)));
  document.querySelectorAll('.back,.brand').forEach(a=>a.href='../../../?lang='+language+'#library');
  const credit=document.querySelector('a[href*="credits.html"]');credit.href='art/credits.html?lang='+language;
  try{localStorage.setItem('film-studio-language',language);}catch{}
  if(update){url.searchParams.set('lang',language);rememberURL();}
  renderProgram();requestExposure();
}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.lang,true)));
function initialLang(){
  const q=url.searchParams.get('lang');if(LANGS.includes(q))return q;
  try{const s=localStorage.getItem('film-studio-language');if(LANGS.includes(s))return s;}catch{}
  return location.pathname.includes('/zh/')?'zh':'en';
}
setLanguage(initialLang());
if(film!=='borrowed-light') setVideo();
setAudio();
