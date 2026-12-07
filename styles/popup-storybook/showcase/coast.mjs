import {mountBook} from './book.mjs';

const $ = id => document.getElementById(id);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'};
const TITLES = {
  en: 'The Paper Coast · Pop-Up Storybook · Codex Film Studio',
  zh: '纸上海岸 · 纸艺立体书 · Codex Film Studio',
  ja: '紙の海岸 · 飛び出す絵本 · Codex Film Studio',
  hi: 'कागज़ का तट · पॉप-अप स्टोरीबुक · Codex Film Studio',
};
function resolveLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) {
    try { localStorage.setItem('codex-film-lang', q); } catch {}
    return q;
  }
  try {
    const s = localStorage.getItem('codex-film-lang');
    if (LANGS.includes(s)) return s;
  } catch {}
  return 'en';
}
const language = resolveLang();
const say = map => (typeof map === 'string' ? map : map[language] || map.en);
document.documentElement.lang = HTML_LANG[language] || 'en';
if (language !== 'en') {
  for (const node of document.querySelectorAll(`[data-${language}]`)) node.textContent = node.dataset[language];
  const ariaAttr = `data-${language}-aria`;
  for (const node of document.querySelectorAll(`[${ariaAttr}]`)) node.setAttribute('aria-label', node.getAttribute(ariaAttr));
  document.title = TITLES[language] || TITLES.en;
}
for (const link of document.querySelectorAll('a.library')) link.href = '../../../?lang='+language+'#library';
for (const link of document.querySelectorAll('.lang a')) {
  const url = new URL(location.href);
  const target = link.hreflang;
  url.searchParams.set('lang',target);
  link.href = url;
  if (target === language) link.setAttribute('aria-current','true');
  link.addEventListener('click', () => { try { localStorage.setItem('codex-film-lang', target); } catch {} });
}

const films = {
  letter:{
    title:{en:'The Last Blue Letter',zh:'最后一封蓝信',ja:'最後の青い手紙',hi:'आख़िरी नीला ख़त'},
    slug:'the-last-blue-letter',
    score:'A Waltz for Paper Sails',
    listening:{
      en:'Follow the waltz of “A Waltz for Paper Sails” as Nell carries her letter to the lighthouse.',
      zh:'跟着《A Waltz for Paper Sails》的圆舞曲节拍，陪 Nell 把蓝信送到灯塔。',
      ja:'「A Waltz for Paper Sails」のワルツにのせて、ネルが灯台へ手紙を届ける旅をたどります。',
      hi:'“A Waltz for Paper Sails” की वॉल्ट्ज़ धुन के साथ नेल का लाइटहाउस तक का सफ़र सुनें।',
    },
    summary:{
      en:'On her ninth birthday, Nell takes a train and a ferry to deliver one last letter to her father at the lighthouse.',
      zh:'Nell 在九岁生日那天搭火车、换渡船，把最后一封信送到父亲守着的灯塔。',
      ja:'9歳の誕生日、ネルは列車とフェリーを乗り継ぎ、父が守る灯台へ最後の手紙を届ける。',
      hi:'अपने नौवें जन्मदिन पर नेल ट्रेन और नाव लेकर लाइटहाउस में अपने पिता तक आख़िरी ख़त पहुँचाती है।',
    },
    chapters:[
      [4,{en:'From town',zh:'离开小镇',ja:'町を出て',hi:'कस्बे से'}],
      [17.4,{en:'The coast train',zh:'海岸列车',ja:'海岸列車',hi:'तटीय ट्रेन'}],
      [24.1,{en:'The crossing',zh:'乘船渡海',ja:'海を渡る',hi:'समुद्र पार'}],
      [30.8,{en:'The lighthouse',zh:'抵达灯塔',ja:'灯台へ',hi:'लाइटहाउस'}],
    ],
  },
  button:{
    title:{en:'The Button Ferry',zh:'纽扣渡船',ja:'ボタンの渡し舟',hi:'बटन की नाव'},
    slug:'the-button-ferry',
    score:'Buttons and the Beetle',
    listening:{
      en:'“Buttons and the Beetle” follows Pip as he tugs the tiny ferry home, one pull of the thread at a time.',
      zh:'《Buttons and the Beetle》陪着裁缝鼠 Pip 一下一下地收线，把小渡船拉回岸边。',
      ja:'「Buttons and the Beetle」は、糸をひと引きずつ手繰り寄せて小さな渡し舟を岸へ戻すピップに寄り添います。',
      hi:'“Buttons and the Beetle” में पिप धागे के एक-एक खिंचाव से नन्ही नाव को किनारे वापस लाता है।',
    },
    summary:{
      en:'To Pip the tailor, the puddle is a sleeve wide. To a stranded beetle, it is the sea. Pip fetches his biggest button.',
      zh:'在裁缝鼠 Pip 眼里，那摊水只有袖口那么宽。对困在对岸的甲虫来说，却是整片海。Pip 找出了他最大的那颗纽扣。',
      ja:'仕立て屋のネズミ、ピップにとって水たまりは袖口ほどの幅。でも取り残された甲虫には広い海。ピップは一番大きなボタンを取り出す。',
      hi:'दर्ज़ी पिप के लिए वह पोखर आस्तीन जितना चौड़ा है। फंसे हुए भृंग के लिए वह पूरा समुद्र है। पिप अपना सबसे बड़ा बटन ले आता है।',
    },
    chapters:[
      [4.85,{en:'The tailor',zh:'裁缝铺',ja:'仕立て屋',hi:'दर्ज़ी'}],
      [15.05,{en:'The puddle',zh:'来到水边',ja:'水たまり',hi:'पोखर'}],
      [25.9,{en:'All aboard',zh:'甲虫登船',ja:'みんな乗船',hi:'सब सवार'}],
      [34,{en:'Home for supper',zh:'回家吃饭',ja:'夕飯に帰る',hi:'रात के खाने पर घर'}],
    ],
  },
};
const plates = [
  {en:'Lighthouse Point',zh:'灯塔岬',ja:'灯台岬',hi:'लाइटहाउस पॉइंट'},
  {en:'The button crossing',zh:'纽扣渡口',ja:'ボタンの渡し場',hi:'बटन की नौका पार'},
  {en:'The letter arrives',zh:'蓝信抵达',ja:'手紙が届く',hi:'ख़त पहुँचता है'},
];
const stops = [...document.querySelectorAll('[data-stop]')];
const journey = $('book'), pin = journey.querySelector('.pin');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let paint, lastProgress = -1, pageNumber = -1, pending = false, previousTime = 0, shown;
function renderScroll(now = performance.now()) {
  pending = false;
  const runway = Math.max(1,journey.offsetHeight-pin.offsetHeight);
  const p = Math.max(0,Math.min(1,-journey.getBoundingClientRect().top/runway));
  const dt = Math.max(.001, Math.min(.05,(now-previousTime)/1000));
  previousTime=now;
  const onBook=scrollY < journey.offsetHeight;
  if (shown===undefined || reduce.matches || !onBook) shown=p;
  const distance=p-shown;
  const advance=Math.min(Math.abs(distance),.64*dt,Math.abs(distance)*(1-Math.exp(-dt*14)));
  shown=Math.abs(distance)<.0003?p:shown+Math.sign(distance)*advance;
  const chapter = Math.min(2,Math.floor(shown*2+.48));
  if (chapter !== pageNumber) {
    pageNumber = chapter;
    $('plate-name').textContent = say(plates[chapter]);
    $('plate-no').textContent = ['I','II','III'][chapter];
    stops.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===chapter)));
  }
  pin.style.setProperty('--progress',.025+.975*shown);
  const position = reduce.matches ? chapter/2 : shown;
  if (paint && position !== lastProgress) {paint(position);lastProgress=position;}
  if (shown!==p) queueScroll();
}
function queueScroll(){if(!pending){pending=true;requestAnimationFrame(renderScroll);}}
for(const type of ['scroll','resize','pageshow'])window.addEventListener(type,queueScroll,{passive:true});
reduce.addEventListener('change',queueScroll);
renderScroll();
mountBook($('paper')).then(draw=>{
  paint=draw;renderScroll();journey.querySelector('.atlas').classList.add('ready');
}).catch(()=>{ /* The illustrated cover remains available if a browser cannot decode the cutouts. */ });
stops.forEach((button,i)=>button.addEventListener('click',()=>{
  const start=window.scrollY+journey.getBoundingClientRect().top;
  window.scrollTo({top:start+i*(journey.offsetHeight-pin.offsetHeight)/2,behavior:'instant'});
}));

const player=$('film'), audio=$('audio');
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/paper-coast-gemini-v2/';
let chapterStart=null;
player.addEventListener('loadedmetadata',()=>{if(chapterStart!==null){player.currentTime=chapterStart;chapterStart=null;}});
let current, currentStem='score';
function refreshAudio() {
  const key=$('sound-film').value;
  audio.pause();audio.src=release+key+'-'+currentStem+'.m4a';
  const info=films[key];
  const paper=currentStem==='paper';
  $('listening-note').textContent=paper
    ? say({en:'Listen for the soft brush of paper as each set rises from the page.',zh:'仔细听，每一层布景从书页上立起来时，都会发出轻轻的纸张摩擦声。',ja:'ページから背景が立ち上がるたびに響く、柔らかな紙の擦れ音に耳を澄ませてください。',hi:'हर दृश्य के पन्ने से उठने पर कागज़ की हल्की सरसराहट सुनें।'})
    : say(info.listening);
  audio.setAttribute('aria-label',say(info.title)+' · '+(paper?say({en:'Paper Foley',zh:'纸张拟音',ja:'紙のフォーリー',hi:'कागज़ की फ़ोली'}):info.score));
  for (const btn of document.querySelectorAll('[data-stem]'))btn.setAttribute('aria-pressed',String(currentStem===btn.dataset.stem));
}
function chooseFilm(key) {
  if (key===current) return;
  const info=films[key];current=key;
  const source=player.querySelector('source');
  const filmUrl=release+key+'-web.mp4';
  if(source.src!==filmUrl){
    player.pause();
    player.poster='media/'+key+'-poster.webp';
    chapterStart=null;source.src=filmUrl;
    player.querySelector('track').src='media/'+key+'.vtt';
    player.load();
  }
  player.setAttribute('aria-label',say(info.title));
  $('synopsis').textContent=say(info.summary);
  $('master').href=release+info.slug+'.mp4';
  for(const btn of document.querySelectorAll('[data-film]'))btn.setAttribute('aria-pressed',String(key===btn.dataset.film));
  $('chapters').replaceChildren(...info.chapters.map(([time,label])=>{
    const btn=document.createElement('button');btn.type='button';
    const stamp=document.createElement('span');stamp.textContent='0:'+String(Math.floor(time)).padStart(2,'0');
    btn.append(stamp,say(label));btn.addEventListener('click',()=>{if(player.readyState>=1)player.currentTime=time;else chapterStart=time;player.play().catch(()=>{});});
    return btn;
  }));
  $('transcript').textContent='';
  fetch('media/'+key+'-transcript.txt').then(r=>{if(!r.ok)throw new Error();return r.text();})
    .then(contents=>{if(current===key)$('transcript').textContent=contents.trim();})
    .catch(()=>{if(current!==key)return;const a=document.createElement('a');a.href='media/'+key+'.vtt';a.textContent=say({en:'English caption file',zh:'英文字幕文件',ja:'英語字幕ファイル',hi:'अंग्रेज़ी उपशीर्षक फ़ाइल'});$('transcript').append(a);});
  $('sound-film').value=key;refreshAudio();
  for(const link of document.querySelectorAll('.lang a')){
    const url=new URL(link.href);url.searchParams.set('film',key);link.href=url;
  }
}
document.querySelectorAll('[data-film]').forEach(btn=>btn.addEventListener('click',()=>chooseFilm(btn.dataset.film)));
document.querySelectorAll('[data-stem]').forEach(btn=>btn.addEventListener('click',()=>{currentStem=btn.dataset.stem;refreshAudio();}));
$('sound-film').addEventListener('change',refreshAudio);
player.addEventListener('play',()=>audio.pause());audio.addEventListener('play',()=>player.pause());
chooseFilm(new URLSearchParams(location.search).get('film')==='button'?'button':'letter');
