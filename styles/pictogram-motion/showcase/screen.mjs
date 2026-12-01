import {makeBoard,phaseAt,starts} from './board.mjs';

const plates=[
  {lines:['LAST','POST'], slug:['LAST COLLECTION','最后一班收信'], clock:'16:59',
   en:['The last collection is at five. Nan’s birthday cake has one postbox to beat.','Scroll to post the letter'],
   zh:['五点收信。寄给奶奶的生日蛋糕，还差一个投口。','向下滚动，把信投入邮筒']},
  {lines:['FOR','NAN'], slug:['BIRTHDAY MAIL','寄给奶奶'], clock:'6 SEA LANE',
   en:['An envelope slips through the door. Five candles rise out of a single fold.','Scroll to open the card'],
   zh:['信封滑过门上的投口。奶奶打开卡片，五支蜡烛从折痕里立起来。','向下滚动，展开贺卡']},
  {lines:['ZIP','TRIP'],slug:['SCARF IN THE TEETH','齿缝里的围巾'],clock:'PLATFORM',
   en:['The train is here. A corner of the scarf is caught in the teeth. The slider stops.','Scroll to find the snag'],
   zh:['火车进站，围巾的一角咬进齿缝。拉头停住了。','向下滚动，找到卡住的位置']},
  {lines:['ALL','ABOARD'],slug:['TRAIN DEPARTING','列车即将离站'],clock:'DEPARTURE',
   en:['Back the slider up. Lift the cloth. Both rows of teeth slide home.','Scroll on to the films'],
   zh:['拉头先退半步，围巾就能抽出来。两排齿重新合拢，赶上车了。','继续向下，观看两部短片']}
];
const $=selector=>document.querySelector(selector);
const chapter=$('.journey'),plate=$('.plate'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const tabs=[...document.querySelectorAll('[data-stop]')];
const words=[...document.querySelectorAll('[data-zh]')].map(el=>[el,el.textContent]);
let language,visible=-1,manualProgress=0,frame=0,render=null;
function languageFromURL(){
  language=new URL(location.href).searchParams.get('lang')==='zh'?'zh':'en';
  const chinese=language==='zh';
  document.documentElement.lang=chinese?'zh-CN':'en';
  document.title=chinese?'最后一班邮车 / 拉链之旅 · 象形运动图形':'Last Post / Zip Trip · Pictogram Motion';
  for(const [el,en] of words)el.textContent=chinese?el.dataset.zh:en;
  $('#library').href='../../../?lang='+language+'#library';
  const switcher=$('#language'),url=new URL(location.href);url.searchParams.set('lang',chinese?'en':'zh');
  switcher.textContent=chinese?'English':'中文';switcher.lang=chinese?'en':'zh';switcher.href=url.href;
  visible=-1;requestPaint();
}
function progress(){
  if(motion.matches)return manualProgress;
  const top=parseFloat(getComputedStyle(plate).top)||0;
  const box=chapter.getBoundingClientRect(),range=box.height-plate.offsetHeight;
  return Math.min(1,Math.max(0,(top-box.top)/Math.max(1,range)));
}
function renderText(index){
  const item=plates[index];
  $('#line-one').textContent=item.lines[0];$('#line-two').textContent=item.lines[1];
  $('#film-name').textContent=item.slug[language==='zh'?1:0];$('#stamp-time').textContent=item.clock;
  $('#deck').textContent=item[language][0];
  $('#gesture').textContent=motion.matches?(language==='zh'?'选择一个动作':'Choose a moment'):item[language][1];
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
$('#language').addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();const url=new URL(location.href);url.searchParams.set('lang',language==='zh'?'en':'zh');history.pushState(null,'',url);languageFromURL();
});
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
  $('#gesture').textContent=language==='zh'?'向下观看两部短片':'Scroll down for the films';
}
