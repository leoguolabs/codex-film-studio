const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const clamp = n => Math.max(0, Math.min(1,n));
const journey = $('.journey'), pinned = $('.pinned'), mount = $('.mount');
const canvas = $('.window canvas'), context = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URL(location.href);
let language = query.searchParams.get('lang') === 'zh' ? 'zh' : 'en';
const labels = all('[data-zh]').map(el => [el,el.textContent]);
const chapters = [
  ['One shell, read two ways.','一枚贝壳，两种读法。','Follow a rib out to the rim, then read across it to find the shell’s earlier edges.','顺着一道肋读向壳缘，再横过它，寻找贝壳从前的边界。','Pecten maximus'],
  ['Steel meets copper.','刻刀落在铜上。','A curl of metal lifts at the tip. The dark groove beside it will hold the ink.','刀尖卷起一小缕铜屑。旁边那道暗槽，稍后会含住油墨。','Incisio'],
  ['Draw the first proof.','揭开第一张印样。','As the sheet peels away, the cut changes hands. Its mark now belongs to the paper.','纸张从铜面揭起，那道刻痕也换了地方，落到了纸上。','Impressio'],
  ['Bend a line around a rib.','让线条绕过壳肋。','Narrow cuts gather on the shaded slope. Between two ribs, the paper stays light.','细密排线聚到背光的坡面，两道壳肋之间仍透着纸白。','Lineamenta'],
  ['Bring the rim closer.','把壳缘拉近。','The roundel follows a fold to its edge and opens a section through the corrugated shell.','圆形放大镜沿着一道褶抵达壳缘，展开波浪般起伏的横截面。','Sub lente'],
  ['Lay the colour in.','给印样敷色。','A thin rose wash passes over the shell. The engraved lines remain visible underneath.','淡玫瑰色铺过贝壳，底下的线条仍一根根可见。','Manu colorata']
];
const sheets = ['art/study-0.webp','art/study-1.webp','art/study-2.webp','art/study-3.webp','art/study-4.webp'];
const films = {
  shell:{plate:'IV',seconds:46,title:['The Shell That Writes Two Ways','一枚贝壳，两种读法'],note:['In the magnified shell, fine growth lines preserve a series of former edges.','在扇贝的放大图里，一圈圈生长线记录着旧日的壳缘。'],poster:'art/shell-poster.webp'},
  maple:{plate:'IX',seconds:40,title:['The Maple Keys, Plate IX','槭树的双翅果 · 图版 IX'],note:['A pair of paper wings parts at the joint. Each carries a seed chamber of its own.','一对薄翼从连接处分开。每一枚翅果都带着自己的种室。'],poster:'art/maple-poster.webp'}
};
const media = 'https://github.com/leoguolabs/codex-film-studio/releases/download/copperplate-studies-screening-v1/';
const stops = all('[data-step]'), buttons = all('[data-film]');
const front = $('.frontispiece'), proof = $('.movingproof'), player=$('#film'), audio=$('#audio');
let selected='shell', phase=-1, tile=-1, queued=false, still=0, ready=false;
const images = new Map();
function getSheet(index) {
  if(index < 0 || index >= sheets.length) return;
  if(!images.has(index)){
    const image=new Image();
    images.set(index,image);
    image.onload=()=>{tile=-1; schedule()};
    image.src=sheets[index];
  }
  return images.get(index);
}
function setChapter(index) {
  phase=index;
  const chapter=chapters[index], zh=language==='zh';
  $('#phase-title').textContent=chapter[zh?1:0];
  $('#phase-note').textContent=chapter[zh?3:2];
  $('#print-caption').textContent=chapter[4];
  $('#counter').textContent=['I','II','III','IV','V','VI'][index]+' / VI';
  stops.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
}
function update(){
  queued=false;
  const track=journey.getBoundingClientRect(), distance=Math.max(1,track.height-pinned.offsetHeight);
  const progress=motion.matches?still:clamp(-track.top/distance);
  // The frontispiece stays legible on arrival. Once lifted the paper follows the
  // physical wheel position in either direction, including through the short peel.
  const start=.095, position=clamp((progress-start)/(1-start))*5;
  const sheet=Math.min(4,Math.floor(position)), frame=Math.min(24,Math.round(24*(position-sheet)));
  const arrive=clamp(progress/start);
  mount.style.setProperty('--arrive',arrive.toFixed(4));
  const picture=getSheet(sheet);
  if(position-sheet>.36 || sheet===0) getSheet(sheet+1);
  const hasFrame=picture?.complete && picture.naturalWidth>0;
  const target=hasFrame ? clamp((progress-.025)/.07) : 0;
  front.style.opacity=String(1-target);
  front.inert=target>.5;
  if(target>.5) glass.classList.remove('on');
  else if(locked) lensAt(.66,.59);
  front.style.transform='scale('+(1+arrive*.055)+')';
  proof.style.opacity=String(target);
  if(hasFrame && target>0 && tile!==sheet*25+frame){
    context.drawImage(picture,(frame%5)*560,Math.floor(frame/5)*315,560,315,0,0,560,315);
    tile=sheet*25+frame;
    canvas.dataset.impression=String(tile);
  }
  const next=progress<start*.65?0:sheet+1;
  if(next!==phase) setChapter(next);
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
const stepAt=i=>i===0?0:.095+((i-1+.45)/5)*.905;
stops.forEach((button,i)=>button.addEventListener('click',()=>{
  const p=stepAt(i);
  if(motion.matches){still=p;schedule();return}
  window.scrollTo({top:scrollY+journey.getBoundingClientRect().top+(journey.offsetHeight-pinned.offsetHeight)*p,behavior:'instant'});
}));
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
motion.addEventListener('change',schedule);
function filmCopy(){
  const film=films[selected], lang=language==='zh'?1:0;
  $('#timing').textContent='Pl. '+film.plate+' · 00:'+film.seconds+' · EN';
  $('#film-name').textContent=film.title[lang];
  $('#film-note').textContent=film.note[lang];
  player.setAttribute('aria-label',film.title[lang]);
}
function selectFilm(id){
  selected=id;
  const film=films[id], captions=player.textTracks[0]?.mode;
  player.pause();
  player.querySelector('source').src=media+id+'.mp4';
  player.poster=film.poster;
  player.querySelector('track').src='art/'+id+'.vtt';
  if(captions==='showing') player.textTracks[0].mode='showing';
  player.load();
  $('#master').href=media+id+'-1080p.mp4';
  buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.film===id)));
  filmCopy();
}
function selectSound(){
  audio.pause();audio.src=media+$('#audio-film').value+'-'+$('#audio-stem').value+'.m4a';audio.load();
}
buttons.forEach(btn=>btn.addEventListener('click',()=>{if(selected!==btn.dataset.film) selectFilm(btn.dataset.film)}));
$('#audio-film').addEventListener('change',selectSound);
$('#audio-stem').addEventListener('change',selectSound);
audio.addEventListener('play',()=>player.pause());
player.addEventListener('play',()=>audio.pause());
function localize(){
  const zh=language==='zh';
  document.documentElement.lang=zh?'zh-CN':'en';
  document.title=zh?'铜版博物图谱 · 自然史版画室':'Copperplate Studies · The Print Cabinet';
  labels.forEach(([el,en])=>el.textContent=zh?el.dataset.zh:en);
  const figure=$('.specimen img');
  if(!ready) figure.dataset.enAlt=figure.alt;
  figure.alt=zh?figure.dataset.zhAlt:figure.dataset.enAlt;
  $('#lang').textContent=zh?'English':'中文';
  $('#lang').lang=zh?'en':'zh';
  all('.home').forEach(a=>a.href='../../../?lang='+language+'#library');
  filmCopy();setChapter(Math.max(0,phase));ready=true;
}
$('#lang').addEventListener('click',()=>{
  language=language==='zh'?'en':'zh';
  const next=new URL(location.href);next.searchParams.set('lang',language);history.replaceState(null,'',next);
  localize();
});
localize();selectSound();schedule();
const glass=$('.glass'), specimen=$('.specimen img'), toggle=$('.lens-toggle');
let locked=false;
function lensAt(x,y){
  const w=specimen.offsetWidth,h=specimen.offsetHeight;
  const host=specimen.offsetParent;
  const lx=host.offsetLeft+specimen.offsetLeft+w*x,ly=host.offsetTop+specimen.offsetTop+h*y;
  glass.classList.add('on');glass.style.left=lx+'px';glass.style.top=ly+'px';
  const radius=glass.clientWidth/2,zoom=2.25;
  glass.style.backgroundImage='url("'+specimen.currentSrc+'")';
  glass.style.backgroundSize=(w*zoom)+'px '+(h*zoom)+'px';
  glass.style.backgroundPosition=(radius-w*x*zoom)+'px '+(radius-h*y*zoom)+'px';
}
specimen.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse' && !locked && phase===0) lensAt(clamp(e.offsetX/specimen.offsetWidth),clamp(e.offsetY/specimen.offsetHeight));
});
specimen.addEventListener('pointerleave',()=>{if(!locked)glass.classList.remove('on')});
function lockLens(){locked=!locked;toggle.setAttribute('aria-pressed',String(locked));if(locked)lensAt(.66,.59);else glass.classList.remove('on')}
toggle.addEventListener('click',lockLens);
specimen.addEventListener('click',lockLens);
