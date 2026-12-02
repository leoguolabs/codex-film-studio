const theatreURL = new URL('./theatre.mjs', import.meta.url);
theatreURL.search = new URL(import.meta.url).search;
const {mountTheatre} = await import(theatreURL);
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/spy-titles-gemini-v2/';
const films=[
 {title:'The Lost Downbeat',file:'lost-downbeat.mp4',track:'downbeat',poster:'credit.webp',
  en:'One beat has slipped out of the metronome. A stage manager follows it past the brass and across four taut strings before the conductor lifts his baton.',
  zh:'第一拍从节拍器里溜走了。舞台监督穿过铜管席，沿着四根绷紧的弦追赶。指挥的手已经抬起来了。',
  cuts:[['hand.webp',151,'Loose in the metronome','从节拍器里滑落'],['credit.webp',340,'Between the letters','走进署名之间'],['catch.webp',713,'Under the baton','指挥棒下接住它']]},
 {title:'Mute Witness',file:'mute-witness.mp4',track:'witness',poster:'pass.webp',
  en:'The opera has been cancelled. Its missing singer left one instruction. Carry a chipped tuning fork across the darkened pit and listen for a reply.',
  zh:'歌剧停演，失踪的歌手只留下一句话。有人带着一把缺角的音叉穿过昏暗的乐池，等她回应。',
  cuts:[['match.webp',347,'A chip meets its match','缺口接上下一镜'],['pass.webp',547,'The silent handoff','静默中的交接'],['title.webp',826,'The fork spells U','音叉拼成 U']]}
];
const $=s=>document.querySelector(s),player=$('#film'),picks=[...document.querySelectorAll('[data-film]')];
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='zh'?'zh':'en',choice=0,seekId=0;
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
 for(const [name,f,en,cn] of info.cuts){
  const b=document.createElement('button'),img=new Image(),line=document.createElement('span'),label=document.createElement('b'),time=document.createElement('small');
  b.type='button';img.src=name;img.alt='';img.loading='lazy';label.textContent=lang==='zh'?cn:en;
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
function language(){
 document.documentElement.lang=lang;document.title=lang==='zh'?'追回第一拍 · 剪纸谍影片头':'Catch the Downbeat · Cut-Paper Spy Titles';
 for(const [n,en] of words)n.textContent=lang==='zh'?n.dataset.zh:en;
 const home=lang==='zh'?'../../../zh/':'../../../';document.querySelector('[data-home]').href=home;
 for(const a of document.querySelectorAll('[data-all]'))a.href=home+'#library';
 const toggle=$('#language');toggle.textContent=lang==='zh'?'EN':'中文';toggle.lang=lang==='zh'?'en':'zh';toggle.setAttribute('aria-label',lang==='zh'?'Read in English':'切换到中文');
 for(const b of document.querySelectorAll('[data-label-zh]')){b.dataset.labelEn??=b.getAttribute('aria-label');b.setAttribute('aria-label',lang==='zh'?b.dataset.labelZh:b.dataset.labelEn)}
 programme(false);repaint();
}
$('#language').onclick=()=>{lang=lang==='en'?'zh':'en';const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);language()};
language();
