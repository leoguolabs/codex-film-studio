import {makeBoard,phaseAt,starts} from './board.mjs';

const LANGS=['en','zh','ja','hi'];
const htmlLang={en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
const plates=[
  {lines:['LAST','POST'], slug:{en:'LAST COLLECTION',zh:'最后一班收信',ja:'最終集荷',hi:'आख़िरी डाक'}, clock:'16:59',
   en:['The last collection is at five. Nan’s birthday cake has one postbox to beat.','Scroll to post the letter'],
   zh:['五点收信。寄给奶奶的生日蛋糕，还差一个投口。','向下滚动，把信投入邮筒'],
   ja:['最終集荷は5時。おばあちゃんの誕生日ケーキが挑むポストはひとつ。','スクロールして手紙を投函'],
   hi:['आख़िरी डाक शाम पाँच बजे है। नानी के जन्मदिन के केक को एक लेटरबॉक्स पार करना है।','चिट्ठी डालने के लिए स्क्रॉल करें']},
  {lines:['FOR','NAN'], slug:{en:'BIRTHDAY MAIL',zh:'寄给奶奶',ja:'誕生日の郵便',hi:'जन्मदिन की डाक'}, clock:'6 SEA LANE',
   en:['An envelope slips through the door. Five candles rise out of a single fold.','Scroll to open the card'],
   zh:['信封滑过门上的投口。奶奶打开卡片，五支蜡烛从折痕里立起来。','向下滚动，展开贺卡'],
   ja:['封筒がドアの郵便受けをくぐる。ひと折りから5本のろうそくが立ち上がる。','スクロールしてカードを開く'],
   hi:['लिफ़ाफ़ा दरवाज़े से भीतर फिसलता है। एक ही तह से पाँच मोमबत्तियाँ उठ खड़ी होती हैं।','कार्ड खोलने के लिए स्क्रॉल करें']},
  {lines:['ZIP','TRIP'],slug:{en:'SCARF IN THE TEETH',zh:'齿缝里的围巾',ja:'歯に噛んだマフラー',hi:'दाँतों में फँसा स्कार्फ़'},clock:'PLATFORM',
   en:['The train is here. A corner of the scarf is caught in the teeth. The slider stops.','Scroll to find the snag'],
   zh:['火车进站，围巾的一角咬进齿缝。拉头停住了。','向下滚动，找到卡住的位置'],
   ja:['列車が来た。マフラーの端が歯に噛み、スライダーが止まる。','スクロールして引っかかりを探す'],
   hi:['ट्रेन आ गई है। स्कार्फ़ का एक कोना दाँतों में फँस गया है। स्लाइडर रुक जाता है।','अड़चन खोजने के लिए स्क्रॉल करें']},
  {lines:['ALL','ABOARD'],slug:{en:'TRAIN DEPARTING',zh:'列车即将离站',ja:'発車間近',hi:'ट्रेन छूट रही है'},clock:'DEPARTURE',
   en:['Back the slider up. Lift the cloth. Both rows of teeth slide home.','Scroll on to the films'],
   zh:['拉头先退半步，围巾就能抽出来。两排齿重新合拢，赶上车了。','继续向下，观看两部短片'],
   ja:['スライダーを少し戻し、布を持ち上げる。二列の歯が滑らかに噛み合う。','このままスクロールして本編へ'],
   hi:['स्लाइडर को थोड़ा पीछे करें। कपड़ा उठाएँ। दोनों पंक्तियाँ सहजता से बंद हो जाती हैं।','फ़िल्में देखने के लिए नीचे स्क्रॉल करें']}
];
const $=selector=>document.querySelector(selector);
const chapter=$('.journey'),plate=$('.plate'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const tabs=[...document.querySelectorAll('[data-stop]')];
const words=[...document.querySelectorAll('[data-zh]')].map(el=>[el,el.textContent]);
let language='en',visible=-1,manualProgress=0,frame=0,render=null;
function initialLang(){
  const q=new URL(location.href).searchParams.get('lang');
  if(LANGS.includes(q))return q;
  try{const s=localStorage.getItem('film-studio-language');if(LANGS.includes(s))return s;}catch{}
  return 'en';
}
const titles={
  en:'Last Post / Zip Trip · Pictogram Motion',
  zh:'最后一班邮车 / 拉链之旅 · 象形运动图形',
  ja:'ラストポスト / ジップトリップ · ピクトグラム・モーション',
  hi:'लास्ट पोस्ट / ज़िप ट्रिप · पिक्टोग्राम मोशन'
};
function applyLanguage(next,update=false){
  language=LANGS.includes(next)?next:'en';
  document.documentElement.lang=htmlLang[language];
  document.title=titles[language]??titles.en;
  for(const [el,en] of words)el.textContent=language==='en'?en:(el.dataset[language]??en);
  $('#library').href='../../../?lang='+language+'#library';
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===language)));
  try{localStorage.setItem('film-studio-language',language);}catch{}
  if(update){const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);}
  visible=-1;requestPaint();
}
function languageFromURL(){applyLanguage(initialLang());}
function progress(){
  if(motion.matches)return manualProgress;
  const top=parseFloat(getComputedStyle(plate).top)||0;
  const box=chapter.getBoundingClientRect(),range=box.height-plate.offsetHeight;
  return Math.min(1,Math.max(0,(top-box.top)/Math.max(1,range)));
}
function renderText(index){
  const item=plates[index];
  const pair=item[language]??item.en;
  $('#line-one').textContent=item.lines[0];$('#line-two').textContent=item.lines[1];
  $('#film-name').textContent=item.slug[language]??item.slug.en;$('#stamp-time').textContent=item.clock;
  $('#deck').textContent=pair[0];
  const chooseMoment={en:'Choose a moment',zh:'选择一个动作',ja:'場面を選ぶ',hi:'कोई पल चुनें'};
  $('#gesture').textContent=motion.matches?(chooseMoment[language]??chooseMoment.en):pair[1];
  plate.dataset.scene=String(index);
  for(const [i,b] of tabs.entries())b.setAttribute('aria-pressed',String(i===index));
}
function paint(){
  frame=0;const p=progress(),index=phaseAt(p);
  if(index!==visible){renderText(index);visible=index;}
  const end=starts[index+1]??1,t=(p-starts[index])/(end-starts[index]);
  const reveal=motion.matches?1:Math.max(0,Math.min(1,index===0?1:t/.115,index===3?1:(1-t)/.11));
  for(const [i,span] of [$('#line-one'),$('#line-two')].entries()){
    span.style.transform='translateY('+((1-reveal)*(i?92:115))+'%)';
  }
  $('#deck').style.opacity=String(.15+.85*reveal);
  if(render)render(p,motion.matches);
}
function requestPaint(){if(!frame)frame=requestAnimationFrame(paint);}
function go(index){
  const locationWithin=motion.matches?[0,.63,.60,.95][index]:[0,.65,.68,.90][index];
  const end=starts[index+1]??1;
  manualProgress=starts[index]+(end-starts[index])*locationWithin;
  if(motion.matches){requestPaint();return;}
  const top=parseFloat(getComputedStyle(plate).top)||0;
  const dest=scrollY+chapter.getBoundingClientRect().top-top+manualProgress*(chapter.offsetHeight-plate.offsetHeight);
  window.scrollTo({top:dest,behavior:'instant'});
}
for(const [index,b] of tabs.entries())b.addEventListener('click',()=>go(index));
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>applyLanguage(b.dataset.lang,true)));
window.addEventListener('popstate',languageFromURL);
motion.addEventListener('change',()=>{manualProgress=starts[Math.max(0,visible)];visible=-1;requestPaint();});
languageFromURL();
const players=[...document.querySelectorAll('video,audio')];
for(const player of players)player.addEventListener('play',()=>{for(const other of players)if(other!==player)other.pause();});
for(const button of document.querySelectorAll('[data-contact]')){
  button.addEventListener('click',async()=>{
    const video=button.closest('article').querySelector('video');
    video.currentTime=Number(button.dataset.contact);
    try{await video.play();}catch{video.focus();}
  });
}
for(const details of document.querySelectorAll('.sound'))details.addEventListener('toggle',()=>{
  if(!details.open)for(const audio of details.querySelectorAll('audio'))audio.pause();
});
try{
  render=await makeBoard($('#board'));
  document.body.classList.add('is-ready');
  window.addEventListener('scroll',requestPaint,{passive:true});window.addEventListener('resize',requestPaint);
  new ResizeObserver(requestPaint).observe(plate);
  // The enhanced story adds scroll distance. Honour a direct link to either film.
  const hash=location.hash.slice(1);
  if(['screening','last','zip'].includes(hash))document.getElementById(hash).scrollIntoView();
  requestPaint();
}catch{
  const fallbackScroll={en:'Scroll down for the films',zh:'向下观看两部短片',ja:'下にスクロールして本編を見る',hi:'फ़िल्मों के लिए नीचे स्क्रॉल करें'};
  $('#gesture').textContent=fallbackScroll[language]??fallbackScroll.en;
}
