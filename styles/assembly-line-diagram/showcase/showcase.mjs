import {setStageLanguage} from './movement.mjs';
const $=id=>document.getElementById(id);
const LANGS=['en','zh','ja','hi'];
const LANG_ATTR={en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
const params=new URL(location.href).searchParams;
function readStoredLang(){try{const v=localStorage.getItem('codex-film-lang');return LANGS.includes(v)?v:'';}catch{return '';}}
let lang=LANGS.includes(params.get('lang'))?params.get('lang'):(readStoredLang()||'zh');
let active=params.get('film')==='point'?'point':'clockwork';
let soundFilm=active,track='score',films=[];
const posters={clockwork:'clockwork-screen.webp',point:'point-screen.webp'};
const titles={clockwork:{en:'The Clockwork Orchestra',zh:'发条乐团',ja:'ぜんまいオーケストラ',hi:'क्लॉकवर्क ऑर्केस्ट्रा'},point:{en:'The Point Works',zh:'铅笔工厂',ja:'鉛筆削り工場',hi:'पेंसिल फ़ैक्टरी'}};
const copy={
  clockwork:{
    synopsis:{en:'A brass pin plucks a steel tooth. Follow the tune back through the little workshops to the first turn of the key.',zh:'音筒上的销钉依次拨动钢齿。木盒里响起的曲子，能一路追回钥匙的第一转。',ja:'真鍮のピンが鋼の歯を弾きます。木箱に響く旋律を、鍵の最初の一巻きまで小さな作業場を通して辿ります。',hi:'पीतल की पिन स्टील के दाँत को छेड़ती है। छोटी कार्यशालाओं से होते हुए धुन को चाबी के पहले घुमाव तक वापस ले जाएँ।'},
    score:{en:'The Brass Key Waltz pairs felt piano and pizzicato cello. Listen for the space it leaves for the steel teeth.',zh:'《黄铜钥匙圆舞曲》里，弱音钢琴和大提琴拨弦踏着三拍子，给钢齿留出回响的空隙。',ja:'「真鍮の鍵のワルツ」はフェルトピアノとチェロのピッツィカート。鋼の歯が響く余白を聴いてください。',hi:'‘द ब्रास की वॉल्ट्ज़’ में फ़ेल्ट पियानो और चेलो की धुन है, जो स्टील के दाँतों की गूँज के लिए जगह छोड़ती है।'},
    foley:{en:'A hand winch gives the key its ratchet. Each pin releases a recorded music-box note.',zh:'上弦的咔嗒声取自手摇绞盘。销钉每松开一枚钢齿，就响起一个实录的八音盒单音。',ja:'巻き上げのラチェット音は手動ウインチから。ピンが離れるたびに実録のオルゴール単音が鳴ります。',hi:'चाबी की खट-खट हाथ के विंच से ली गई है। हर पिन के छूटने पर रिकॉर्ड किया गया म्यूज़िक-बॉक्स सुर बजता है।'}
  },
  point:{
    synopsis:{en:'A blunt pencil clocks in for its shift. Inside a hand-cranked sharpener, a spinning steel cutter takes off ribbons of wood and leaves a point for the first line.',zh:'一支钝铅笔来上早班。手摇削笔器里，滚刀一圈圈削下木屑，露出能在白纸上画出第一道线的笔尖。',ja:'丸くなった鉛筆が出勤します。手回し鉛筆削りの中で鋼の刃が木くずをリボン状に削り、最初の一線を引く芯を削り出します。',hi:'एक भोंथरी पेंसिल अपनी शिफ्ट पर आती है। हाथ से चलने वाले शार्पनर में घूमता ब्लेड लकड़ी की छीलन उतारकर पहली रेखा के लिए नोक बनाता है।'},
    score:{en:'First Line on Paper gives the pencil a quick swing on clarinet, acoustic guitar and upright bass.',zh:'《纸上第一笔》让单簧管、木吉他和低音提琴摇摆起来，陪铅笔走过早班。',ja:'「紙の上の最初の一線」はクラリネット、アコースティックギター、ウッドベースが軽快にスウィングします。',hi:'‘फ़र्स्ट लाइन ऑन पेपर’ क्लैरिनेट, एकॉस्टिक गिटार और अपराइट बास पर तेज़ स्विंग देता है।'},
    foley:{en:'A real pencil sharpener rasps under load. In the last shot the blade falls quiet and graphite drags across paper.',zh:'滚刀吃力时，听到的是实录的削笔声。最后一幕刀声停住，只留笔尖划过纸面的沙沙声。',ja:'負荷のかかる実録の鉛筆削りのきしみ音。最後のカットで刃が止み、黒鉛が紙を滑る音だけが残ります。',hi:'असली शार्पनर के घूमने की खुरदरी आवाज़। आख़िरी शॉट में ब्लेड शांत हो जाता है और कागज़ पर ग्रेफ़ाइट की सरसराहट सुनाई देती है।'}
  }
};
const ui={
  pageTitle:{en:'One Turn, a Tune · Factory Cutaway Theatre',zh:'一转，成曲。 · 剖面工厂剧场',ja:'ひと巻きで、旋律へ。 · 断面工場シアター',hi:'एक घुमाव, एक धुन · फ़ैक्टरी कटअवे थिएटर'},
  langName:{en:'English',zh:'英语',ja:'英語',hi:'अंग्रेज़ी'},
  scoreLabel:{en:'Score',zh:'原创配乐',ja:'オリジナル音楽',hi:'मूल संगीत'},
  foleyLabel:{en:'Machine sounds',zh:'机械拟音',ja:'機械フォーリー',hi:'मशीन ध्वनियाँ'},
  chooseFilm:{en:'Choose a film',zh:'选择影片',ja:'映画を選ぶ',hi:'फ़िल्म चुनें'},
  unavailable:{en:'Open the films and sound recordings in the published programme.',zh:'可从已发布的节目单打开影片和原声。',ja:'公開済みのプログラムから映画と音源を開けます。',hi:'प्रकाशित प्रोग्राम में फ़िल्में और ध्वनि रिकॉर्डिंग खोलें।'},
  openProgramme:{en:'Open programme ↗',zh:'打开节目单 ↗',ja:'プログラムを開く ↗',hi:'प्रोग्राम खोलें ↗'}
};
const pick=obj=>obj[lang]??obj.en;
const name=f=>titles[f.id]?.[lang]||(lang==='zh'?f.titleZh:f.title);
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
  $('film-no').textContent=id==='clockwork'?'A':'B';$('film-name').textContent=name(f);$('original').textContent=lang==='en'?f.titleZh:f.title;$('original').lang=lang==='en'?'zh-CN':'en';$('synopsis').textContent=pick(copy[id].synopsis);
  $('runtime').textContent=time(Math.round(f.seconds))+' · 1080p · '+pick(ui.langName);$('direct').href=f.video;video.setAttribute('aria-label',name(f));
  document.querySelectorAll('[data-film]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.film===id)));
  $('chapters').replaceChildren(...f.chapters.map(([seconds,en,zh])=>{
    const b=document.createElement('button'),stamp=document.createElement('time');b.type='button';stamp.textContent=time(seconds);b.append(stamp,lang==='zh'?zh:en);
    b.onclick=()=>{audio.pause();video.currentTime=seconds;video.play().catch(()=>{});};return b;
  }));
  $('transcript').replaceChildren(...f.transcript.map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
}
function setSound(reset){
  const f=films.find(f=>f.id===soundFilm);if(!f)return;
  $('sound-film').value=soundFilm;$('sound-note').textContent=pick(copy[soundFilm][track]);
  $('original-score').href=new URL(soundFilm+'-original.mp3',f.score).href;
  audio.setAttribute('aria-label',name(f)+' · '+pick(track==='score'?ui.scoreLabel:ui.foleyLabel));
  document.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===track)));
  if(reset){audio.pause();audio.src=f[track];audio.load();}
}
function language(){
  document.documentElement.lang=LANG_ATTR[lang]||'en';
  document.title=pick(ui.pageTitle)+' | Codex Film Studio';
  labels.forEach(([n,zh])=>n.textContent=lang==='zh'?zh:(n.dataset[lang]||n.dataset.en));
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
  document.querySelectorAll('.library').forEach(a=>a.href='../../../?lang='+lang+'#library');
  document.querySelector('.switch').setAttribute('aria-label',pick(ui.chooseFilm));
  try{localStorage.setItem('codex-film-lang',lang);}catch{}
  setStageLanguage(lang);selectFilm(active,false);setSound(false);
}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;query('lang',lang);language();});
document.querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{query('film',b.dataset.film);selectFilm(b.dataset.film,true);soundFilm=active;setSound(true);});
$('sound-film').onchange=e=>{soundFilm=e.target.value;setSound(true);};
document.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>{track=b.dataset.track;setSound(true);});
audio.addEventListener('play',()=>video.pause());video.addEventListener('play',()=>audio.pause());
language();
try{
  const r=await fetch('media/films.json?v=sound-edition-2');if(!r.ok)throw new Error('Programme unavailable');
  films=(await r.json()).films;selectFilm(active,true);setSound(true);
}catch{ $('synopsis').textContent=pick(ui.unavailable);$('direct').href='https://github.com/leoguolabs/codex-film-studio/releases/tag/factory-cutaway-sound-edition-v2';$('direct').textContent=pick(ui.openProgramme); }
