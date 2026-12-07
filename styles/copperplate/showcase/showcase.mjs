const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const clamp = n => Math.max(0, Math.min(1,n));
const journey = $('.journey'), pinned = $('.pinned'), mount = $('.mount');
const canvas = $('.window canvas'), context = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const LANGS = ['en','zh','ja','hi'];
const LANG_ATTR = {en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
const query = new URL(location.href);
function readStoredLang(){try{const v=localStorage.getItem('codex-film-lang');return LANGS.includes(v)?v:'';}catch{return '';}}
let language = LANGS.includes(query.searchParams.get('lang')) ? query.searchParams.get('lang') : (readStoredLang() || 'en');
const labels = all('[data-zh]').map(el => [el,el.textContent]);
const chapters = [
  {title:{en:'One shell, read two ways.',zh:'一枚贝壳，两种读法。',ja:'ひとつの貝殻、ふたつの読み方。',hi:'एक सीप, पढ़ने के दो तरीके।'},note:{en:'Follow a rib out to the rim, then read across it to find the shell’s earlier edges.',zh:'顺着一道肋读向壳缘，再横过它，寻找贝壳从前的边界。',ja:'肋に沿って縁へ辿り、今度は横切ってかつての貝の縁を探します。',hi:'किनारे तक एक उभार का पीछा करें, फिर उसे पार कर सीप के पुराने किनारों को खोजें।'},latin:'Pecten maximus'},
  {title:{en:'Steel meets copper.',zh:'刻刀落在铜上。',ja:'鋼が銅に触れる。',hi:'स्टील तांबे से मिलता है।'},note:{en:'A curl of metal lifts at the tip. The dark groove beside it will hold the ink.',zh:'刀尖卷起一小缕铜屑。旁边那道暗槽，稍后会含住油墨。',ja:'刃先から細い銅くずが巻き上がります。その脇の溝がインクを抱えます。',hi:'नोक पर धातु की पतली छीलन उठती है। पास की गहरी खाई स्याही थामेगी।'},latin:'Incisio'},
  {title:{en:'Draw the first proof.',zh:'揭开第一张印样。',ja:'最初の試し刷りを引く。',hi:'पहला प्रूफ़ खींचें।'},note:{en:'As the sheet peels away, the cut changes hands. Its mark now belongs to the paper.',zh:'纸张从铜面揭起，那道刻痕也换了地方，落到了纸上。',ja:'紙が剥がれると、刻まれた線は銅板から紙へと受け渡されます。',hi:'जैसे ही कागज़ उठता है, उकेरा गया निशान तांबे से कागज़ का हो जाता है।'},latin:'Impressio'},
  {title:{en:'Bend a line around a rib.',zh:'让线条绕过壳肋。',ja:'肋に沿って線を曲げる。',hi:'उभार के चारों ओर रेखा मोड़ें।'},note:{en:'Narrow cuts gather on the shaded slope. Between two ribs, the paper stays light.',zh:'细密排线聚到背光的坡面，两道壳肋之间仍透着纸白。',ja:'影の斜面に細い線が集まり、肋の間は紙の白が残ります。',hi:'छायादार ढलान पर बारीक रेखाएँ सिमटती हैं; दो उभारों के बीच कागज़ उजला रहता है।'},latin:'Lineamenta'},
  {title:{en:'Bring the rim closer.',zh:'把壳缘拉近。',ja:'縁を近づけて見る。',hi:'किनारे को क़रीब लाएँ।'},note:{en:'The roundel follows a fold to its edge and opens a section through the corrugated shell.',zh:'圆形放大镜沿着一道褶抵达壳缘，展开波浪般起伏的横截面。',ja:'円形ルーペがひだを縁まで追い、波打つ貝殻の断面を開きます。',hi:'गोल लेंस एक तह के साथ किनारे तक जाता है और लहरदार सीप का अनुप्रस्थ काट खोलता है।'},latin:'Sub lente'},
  {title:{en:'Lay the colour in.',zh:'给印样敷色。',ja:'彩色を載せる。',hi:'रंग भरें।'},note:{en:'A thin rose wash passes over the shell. The engraved lines remain visible underneath.',zh:'淡玫瑰色铺过贝壳，底下的线条仍一根根可见。',ja:'淡い薔薇色が貝殻を渡り、その下から刻線が一本ずつ透けて見えます。',hi:'सीप पर हल्का गुलाबी रंग फिरता है, और उसके नीचे उकेरी रेखाएँ साफ़ दिखती रहती हैं।'},latin:'Manu colorata'}
];
const sheets = ['art/study-0.webp','art/study-1.webp','art/study-2.webp','art/study-3.webp','art/study-4.webp'];
const films = {
  shell:{plate:'IV',seconds:46,title:{en:'The Shell That Writes Two Ways',zh:'一枚贝壳，两种读法',ja:'ふた通りに読める貝殻',hi:'दो तरह से लिखा सीप'},note:{en:'In the magnified shell, fine growth lines preserve a series of former edges.',zh:'在扇贝的放大图里，一圈圈生长线记录着旧日的壳缘。',ja:'拡大された貝殻には、かつての縁を刻んだ細かな成長線が並んでいます。',hi:'बड़े किए गए सीप में बारीक वृद्धि रेखाएँ पुराने किनारों को सहेजे हुए हैं।'},poster:'art/shell-poster.webp'},
  maple:{plate:'IX',seconds:40,title:{en:'The Maple Keys, Plate IX',zh:'槭树的双翅果 · 图版 IX',ja:'楓の翼果 · 図版 IX',hi:'मेपल के पंखदार बीज · प्लेट IX'},note:{en:'A pair of paper wings parts at the joint. Each carries a seed chamber of its own.',zh:'一对薄翼从连接处分开。每一枚翅果都带着自己的种室。',ja:'一対の紙のような翼が接合部で分かれ、それぞれに種子室を抱えています。',hi:'कागज़ जैसे पंखों की जोड़ी जोड़ से अलग होती है। हर एक में अपना बीज कक्ष है।'},poster:'art/maple-poster.webp'}
};
const pageTitles = {en:'Copperplate Studies · The Print Cabinet',zh:'铜版博物图谱 · 自然史版画室',ja:'銅版博物図譜 · 博物銅版画室',hi:'ताम्रपट अध्ययन · प्रिंट कैबिनेट'};
const pick = obj => obj[language] ?? obj.en;
const media = 'https://github.com/leoguolabs/codex-film-studio/releases/download/copperplate-gemini-sound-v2/';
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
  const chapter=chapters[index];
  $('#phase-title').textContent=pick(chapter.title);
  $('#phase-note').textContent=pick(chapter.note);
  $('#print-caption').textContent=chapter.latin;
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
  const film=films[selected];
  $('#timing').textContent='Pl. '+film.plate+' · 00:'+film.seconds+' · EN';
  $('#film-name').textContent=pick(film.title);
  $('#film-note').textContent=pick(film.note);
  player.setAttribute('aria-label',pick(film.title));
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
  document.documentElement.lang=LANG_ATTR[language]||'en';
  document.title=pick(pageTitles);
  labels.forEach(([el,en])=>el.textContent=el.dataset[language]||en);
  const figure=$('.specimen img');
  if(!ready) figure.dataset.enAlt=figure.alt;
  figure.alt=figure.dataset[language+'Alt']||figure.dataset.enAlt;
  all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===language)));
  all('.home').forEach(a=>a.href='../../../?lang='+language+'#library');
  try{localStorage.setItem('codex-film-lang',language);}catch{}
  filmCopy();setChapter(Math.max(0,phase));ready=true;
}
all('[data-lang]').forEach(b=>b.addEventListener('click',()=>{
  language=b.dataset.lang;
  const next=new URL(location.href);next.searchParams.set('lang',language);history.replaceState(null,'',next);
  localize();
}));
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
