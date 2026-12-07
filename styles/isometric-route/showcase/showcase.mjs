import {createAtlas} from './atlas.mjs';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const page = new URL(location.href);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const DOC_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const LANG_INDEX = { en: 0, zh: 1, ja: 2, hi: 3 };
let storedLang = null;
try { storedLang = localStorage.getItem('film-studio-language'); } catch {}
const requestedLang = page.searchParams.get('lang');
let currentLang = LANGS.includes(requestedLang) ? requestedLang : LANGS.includes(storedLang) ? storedLang : 'en';
const lang = tuple => tuple[LANG_INDEX[currentLang] ?? 0] ?? tuple[0];
const stops = [
  [0,['North Quay','北码头','北埠頭','नॉर्थ की'],['A postcard for the lighthouse.','一张去灯塔的明信片。','灯台へ届ける絵はがき。','लाइटहाउस के लिए एक पोस्टकार्ड।'],['A child drew the sun on the back. Carry it across this little stretch of sea.','孩子把太阳画在背面。这张明信片要搭一班船，去海峡那头。','子どもが裏面に太陽を描いた。この小さな海図を渡って海を越えよう。','एक बच्चे ने पीछे सूरज बनाया है। इसे इस छोटे समुद्र के पार ले जाएँ।']],
  [.36,['Sorting room','分拣所','仕分け室','छँटाई कक्ष'],['Twelve places for a letter.','十二个信格。','手紙のための12の棚。','चिट्ठी के बारह खाने।'],['The van stops at the sorting room. Among the cream envelopes, look for one red stamp.','邮车停在分拣所门前。一排米色信封里，只有一枚红邮票。','郵便車が仕分け室に停まる。クリーム色の封筒のなかで赤い切手を探そう。','वैन छँटाई कक्ष पर रुकती है। क्रीम लिफ़ाफ़ों के बीच एक लाल डाक टिकट खोजें।']],
  [.52,['Mail quay','邮运码头','郵便桟橋','डाक घाट'],['A bag goes aboard.','邮袋上船了。','郵袋が船に載る。','थैला नाव पर चढ़ता है।'],['At the end of the road, the post changes hands. The little ferry is waiting by the piles.','陆路在木栈桥前到了头。递过邮袋，渡船就要解缆。','道の終点で郵便が手渡される。小さなフェリーが杭のそばで待っている。','सड़क के छोर पर डाक हाथ बदलती है। छोटी फ़ेरी घाट पर इंतज़ार कर रही है।']],
  [.685,['The crossing','横渡海峡','海峡横断','समुद्र पार'],['Out on the blue water.','驶向那片蓝。','青い海へ。','नीले पानी पर।'],['The stamp is out of sight below the rail. Follow the red hull across the current.','红邮票藏在船舷后。跟着船底的红色，就能看见它怎样渡海。','切手は手すりの下に隠れている。潮流を渡る赤い船体を追おう。','टिकट रेलिंग के नीचे छिपा है। धारा के पार लाल नाव का पीछा करें।']],
  [1,['East Light','东灯塔','東灯台','ईस्ट लाइट'],['Sunshine for the keeper.','寄给守塔人的太阳。','灯台守への太陽。','रखवाले के लिए धूप।'],['The keeper turns the card over. A little sun has travelled all the way around the island.','守塔人翻过明信片。孩子画的太阳，终于到了灯塔。','灯台守がはがきを裏返す。小さな太陽が島をぐるりと巡って届いた。','रखवाला कार्ड पलटता है। एक छोटा सूरज पूरे द्वीप का चक्कर लगाकर आ पहुँचा है।']]
];
const phases=[0,.19,.44,.60,.86];
const reflect=(node,attr,on)=>node.setAttribute(attr,String(on));
let activeFilm=0,soundFilm=0,track='music',progress=0,renderMap,frameRequest=0,manual=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/isometric-postroads-screening-v1/';
const films = [
  {id:'red-stamp',title:['The Red Stamp','红邮票','赤い切手','लाल डाक टिकट'],poster:'art/post-screen.webp',note:['A child draws the sun on a postcard. A van, twelve pigeonholes and a ferry stand between the drawing and the lighthouse keeper.','孩子在明信片上画了一轮太阳。从书桌到守塔人手里，它要经过邮车、十二个信格和一班渡船。','子どもが絵はがきに太陽を描く。郵便車、12の仕分け棚、フェリーを越えて灯台守のもとへ届く。','एक बच्चा पोस्टकार्ड पर सूरज बनाता है। वैन, बारह खाने और फ़ेरी इसे लाइटहाउस के रखवाले तक पहुँचाते हैं।'],chapters:[[0,'The stamp','贴邮票','切手','डाक टिकट'],[18.5,'The sorting room','分拣所','仕分け室','छँटाई कक्ष'],[31.5,'The ferry','搭渡船','フェリー','फ़ेरी'],[47,'The keeper','守塔人','灯台守','रखवाला']]},
  {id:'round-trip',title:['The Round Trip','弹珠环游记','ビー玉の往復旅','गोल चक्कर'],poster:'art/marble-screen.webp',note:['A cream marble with one red stripe climbs in a brass cup, threads two gates, rings a bell and finds its way home.','一颗带红纹的弹珠坐上黄铜升降杯，经过两道岔门，敲响一只钟，又回到出发的地方。','赤い縞の入ったクリーム色のビー玉が真鍮のカップで昇り、二つの門を抜け、鐘を鳴らして家へ戻る。','लाल धारी वाला क्रीम कंचा पीतल के कप में चढ़ता है, दो द्वार पार करता है, घंटी बजाता है और घर लौट आता है।'],chapters:[[0,'The stripe','红纹','赤い縞','लाल धारी'],[8,'The brass wheel','黄铜轮','真鍮の車輪','पीतल का पहिया'],[30,'Under the roof','打开隧道','屋根の下','छत के नीचे'],[38.6,'The bell','敲钟','鐘','घंटी']]}
];
const readings = await fetch('art/lines.json').then(r=>r.json());
const source = (film,suffix) => release+films[film].id+suffix;
const video=$('#film'),audio=$('#audio');
function filmText() {
  const film=films[activeFilm];
  $('#film-title').textContent=lang(film.title);
  $('#synopsis').textContent=lang(film.note);
  video.setAttribute('aria-label',lang(film.title));
  all('[data-film]').forEach((button,i)=>reflect(button,'aria-pressed',i===activeFilm));
  $('#chapters').replaceChildren(...film.chapters.map(([time,...names])=>{
    const button=document.createElement('button');
    button.type='button';button.textContent='0:'+String(Math.floor(time)).padStart(2,'0')+' · '+lang(names);
    button.onclick=()=>{video.currentTime=time;void video.play().catch(()=>{});};
    return button;
  }));
  $('#lines').replaceChildren(...readings[film.id].map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
}
function selectFilm(index) {
  activeFilm=index;video.pause();video.poster=films[index].poster;
  video.src=source(index,'.mp4');$('#captions').src='art/'+films[index].id+'.vtt';
  $('#open-mp4').href=video.src;video.load();filmText();
}
function soundSource(){
  audio.pause();audio.src=source(soundFilm,'-'+track+'.m4a');
  all('[data-track]').forEach(b=>reflect(b,'aria-pressed',b.dataset.track===track));
}
video.addEventListener('play',()=>audio.pause());
audio.addEventListener('play',()=>video.pause());
all('[data-film]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.film);if(i!==activeFilm)selectFilm(i);});
$('#sound-film').onchange=e=>{soundFilm=Number(e.target.value);soundSource();};
all('[data-track]').forEach(b=>b.onclick=()=>{if(track!==b.dataset.track){track=b.dataset.track;soundSource();}});
const stageIndex=()=>phases.reduce((found,edge,i)=>progress>=edge?i:found,0);
function paint(){
  frameRequest=0;
  const route=$('#route'),pin=$('.pin');
  if(renderMap && !manual && !motion.matches){
    const distance=route.offsetHeight-pin.offsetHeight;
    progress=Math.min(1,Math.max(0,(parseFloat(getComputedStyle(pin).top)-route.getBoundingClientRect().top)/Math.max(1,distance)));
  }
  const i=stageIndex(),stage=stops[i];
  $('#stage-title').textContent=lang(stage[2]);$('#stage-line').textContent=lang(stage[3]);
  $('#way-count').textContent='0'+(i+1)+' — 05';
  all('.stop').forEach((b,j)=>reflect(b,'aria-pressed',j===i));
  renderMap?.(progress,lang(stage[1]));
}
function schedule(){if(!frameRequest)frameRequest=requestAnimationFrame(paint);}
function jump(fraction){
  if(motion.matches || !renderMap){manual=true;progress=fraction;paint();return;}
  const route=$('#route'),pin=$('.pin');
  const y=scrollY+route.getBoundingClientRect().top-parseFloat(getComputedStyle(pin).top)+(route.offsetHeight-pin.offsetHeight)*fraction;
  window.scrollTo(0,Math.round(y));schedule();
}
function localization(){
  document.documentElement.lang=DOC_LANG[currentLang]||'en';
  document.title=lang(['Island Post · Isometric Route Atlas','海岛邮路 · 等距路线图','島の郵便 · アイソメトリック路線図','द्वीप डाक · आइसोमेट्रिक मार्ग मानचित्र']);
  for(const n of all('[data-zh]')){
    if(!n.dataset.en)n.dataset.en=n.textContent;
    n.textContent=currentLang==='en'?n.dataset.en:(n.dataset[currentLang]||n.dataset.en);
  }
  for(const n of all('[data-zh-alt]')){
    if(!n.dataset.enAlt)n.dataset.enAlt=n.alt;
    const key=currentLang+'Alt';
    n.alt=currentLang==='en'?n.dataset.enAlt:(n.dataset[key]||n.dataset.enAlt);
  }
  $('.back').href='../../../?lang='+currentLang+'#library';
  all('#lang button[data-lang]').forEach(b=>reflect(b,'aria-pressed',b.dataset.lang===currentLang));
  $('#stops').replaceChildren(...stops.map(([fraction,name])=>{
    const b=document.createElement('button');b.type='button';b.className='stop';b.title=lang(name);b.setAttribute('aria-label',lang(name));b.append(document.createElement('i'));b.onclick=()=>jump(fraction);return b;
  }));
  if(motion.matches)$('.scroll-sign b').textContent=lang(['Choose a stop','选择站点','停留地を選ぶ','पड़ाव चुनें']);
  const starter=$('film-agent-start');starter.language=currentLang;starter.render?.();
  try{localStorage.setItem('film-studio-language',currentLang);}catch{}
  filmText();paint();
}
all('#lang button[data-lang]').forEach(b=>{
  b.onclick=()=>{currentLang=b.dataset.lang;const url=new URL(location.href);url.searchParams.set('lang',currentLang);history.replaceState(null,'',url);localization();};
});
localization();soundSource();
try{
  const route=await fetch('art/route.json').then(r=>r.json());
  renderMap=await createAtlas($('#atlas'),route);
  document.documentElement.classList.add('ready','motion');
  const updateMode=()=>{manual=false;$('.scroll-sign b').textContent=motion.matches?lang(['Choose a stop','选择站点','停留地を選ぶ','पड़ाव चुनें']):lang(['Scroll to deliver','滚动投递','スクロールで配達','पहुँचाने के लिए स्क्रॉल करें']);schedule();};
  motion.addEventListener('change',updateMode);updateMode();
  window.addEventListener('scroll',schedule,{passive:true});new ResizeObserver(schedule).observe($('#atlas'));
  document.fonts.ready.then(schedule);
  if(location.hash && document.getElementById(location.hash.slice(1)))document.getElementById(location.hash.slice(1)).scrollIntoView();
} catch(error){console.warn('The printed map is available while the interactive plate is offline.',error);}
