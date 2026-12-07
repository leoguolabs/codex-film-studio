const theatreURL = new URL('./theatre.mjs', import.meta.url);
theatreURL.search = new URL(import.meta.url).search;
const {mountTheatre} = await import(theatreURL);
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/spy-titles-gemini-v2/';
const films=[
 {title:'The Lost Downbeat',file:'lost-downbeat.mp4',track:'downbeat',poster:'credit.webp',
  en:'One beat has slipped out of the metronome. A stage manager follows it past the brass and across four taut strings before the conductor lifts his baton.',
  zh:'第一拍从节拍器里溜走了。舞台监督穿过铜管席，沿着四根绷紧的弦追赶。指挥的手已经抬起来了。',
  ja:'メトロノームから1拍が逃げ出した。舞台監督は指揮者がタクトを上げる前に、金管を抜け、張りつめた4本の弦を渡って追いかける。',
  hi:'मेट्रोनोम से एक ताल फिसल गई है। कंडक्टर के छड़ी उठाने से पहले स्टेज मैनेजर पीतल के वाद्यों और चार तने तारों के पार उसका पीछा करता है।',
  cuts:[['hand.webp',151,{en:'Loose in the metronome',zh:'从节拍器里滑落',ja:'メトロノームから飛び出す',hi:'मेट्रोनोम से फिसलन'}],['credit.webp',340,{en:'Between the letters',zh:'走进署名之间',ja:'文字のあいだを駆ける',hi:'अक्षरों के बीच'}],['catch.webp',713,{en:'Under the baton',zh:'指挥棒下接住它',ja:'タクトの下でつかむ',hi:'छड़ी के नीचे पकड़ना'}]]},
 {title:'Mute Witness',file:'mute-witness.mp4',track:'witness',poster:'pass.webp',
  en:'The opera has been cancelled. Its missing singer left one instruction. Carry a chipped tuning fork across the darkened pit and listen for a reply.',
  zh:'歌剧停演，失踪的歌手只留下一句话。有人带着一把缺角的音叉穿过昏暗的乐池，等她回应。',
  ja:'オペラは中止された。姿を消した歌手が残した指示はただひとつ。欠けた音叉を暗いオーケストラピットへ運び、返事を聴くこと。',
  hi:'ओपेरा रद्द हो गया है। लापता गायिका ने एक निर्देश छोड़ा है—अँधेरे ऑर्केस्ट्रा पिट के पार टूटा ट्यूनिंग फ़ॉर्क ले जाओ और जवाब सुनो।',
  cuts:[['match.webp',347,{en:'A chip meets its match',zh:'缺口接上下一镜',ja:'欠け目が一致する',hi:'टूटे सिरे का मिलान'}],['pass.webp',547,{en:'The silent handoff',zh:'静默中的交接',ja:'無言の受け渡し',hi:'ख़ामोश आदान-प्रदान'}],['title.webp',826,{en:'The fork spells U',zh:'音叉拼成 U',ja:'音叉がUを描く',hi:'फ़ॉर्क बनता है U'}]]}
];
const $=s=>document.querySelector(s),player=$('#film'),picks=[...document.querySelectorAll('[data-film]')];
const params=new URLSearchParams(location.search);
const htmlLang={en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
function initialLang(){const q=params.get('lang');if(['en','zh','ja','hi'].includes(q))return q;try{const s=localStorage.getItem('film-studio-language');if(['en','zh','ja','hi'].includes(s))return s}catch{}return 'en'}
let lang=initialLang(),choice=0,seekId=0;
const words=[...document.querySelectorAll('[data-zh]')].map(node=>[node,node.textContent.trim()]);
function seekCut(f){
 const id=++seekId;const start=()=>{if(id!==seekId)return;player.currentTime=f/24;player.play().catch(()=>{})};
 if(player.readyState>=1)start();else{player.addEventListener('loadedmetadata',start,{once:true});player.load()}
 player.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function programme(reload){
 const info=films[choice];$('#story').textContent=info[lang];$('#download').href=release+info.file;
 picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)));
 if(reload){
  seekId++;player.pause();player.poster=info.poster;player.setAttribute('aria-label',info.title);
  const source=document.createElement('source');source.src=release+info.file;source.type='video/mp4';
  const track=document.createElement('track');track.kind='captions';track.src='media/'+info.track+'.vtt';track.label='English';track.srclang='en';
  player.replaceChildren(source,track);player.load();
 }
 const stills=$('#stills');stills.replaceChildren();
 for(const [name,f,labels] of info.cuts){
  const b=document.createElement('button'),img=new Image(),line=document.createElement('span'),label=document.createElement('b'),time=document.createElement('small');
  b.type='button';img.src=name;img.alt='';img.loading='lazy';label.textContent=labels[lang]??labels.en;
  time.textContent='0:'+String(Math.floor(f/24)).padStart(2,'0');line.append(label,time);b.append(img,line);b.onclick=()=>seekCut(f);stills.append(b);
 }
}
picks.forEach((b,i)=>b.onclick=()=>{if(choice!==i){choice=i;programme(true)}});
// Index the existing stills to keep the scene link and the programme on the same frame.
const theatreCuts = [null, [0,1], [1,1], [1,2]];
$('#scene-cut').onclick=()=>{
 const cut=theatreCuts[Number($('#theatre').dataset.act)];
 if(!cut)return;
 const [film,still]=cut;
 if(choice!==film){choice=film;programme(true)}
 player.focus({preventScroll:true});
 seekCut(films[film].cuts[still][1]);
};
const media=[player,...document.querySelectorAll('audio')];
for(const item of media){item.addEventListener('play',()=>{media.filter(m=>m!==item).forEach(m=>m.pause());$('.record').classList.toggle('playing',item!==player)});
 for(const event of ['pause','ended'])item.addEventListener(event,()=>$('.record').classList.toggle('playing',media.slice(1).some(m=>!m.paused)))}
const repaint=mountTheatre(()=>lang);
function language(updateURL=false){
 document.documentElement.lang=htmlLang[lang];
 document.title=({en:'Catch the Downbeat · Cut-Paper Spy Titles',zh:'追回第一拍 · 剪纸谍影片头',ja:'最初の拍を追え · 切り絵スパイ映画タイトル',hi:'पहली ताल पकड़ो · कट-पेपर स्पाई टाइटल्स'})[lang];
 for(const [n,en] of words)n.textContent=lang==='en'?en:(n.dataset[lang]??en);
 document.querySelector('[data-home]').href='../../../?lang='+lang;
 for(const a of document.querySelectorAll('[data-all]'))a.href='../../../?lang='+lang+'#library';
 for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang));
 for(const b of document.querySelectorAll('[data-label-zh]')){b.dataset.labelEn??=b.getAttribute('aria-label');const key='label'+lang[0].toUpperCase()+lang.slice(1);b.setAttribute('aria-label',b.dataset[key]??b.dataset.labelEn)}
 try{localStorage.setItem('film-studio-language',lang)}catch{}
 if(updateURL){const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url)}
 programme(false);repaint();
}
for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>{lang=b.dataset.lang;language(true)};
language(false);
