import {makePoster} from './press-art.mjs';
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/pop-art-sound-v1/';
const films={
 kernel:{title:'The Kernel That Kicks',cue:'Kernel Caper',at:27.33,synopsis:['A kernel springs off the pan on a tiny leg of starch.','一小团淀粉顶住锅底，让玉米粒翻了个跟头。'],music:['Muted brass and mallets leave room for the shell to crack. The cut preserves the opening and the played ending.','弱音铜管和槌击乐给外壳的爆裂声让出空间。剪辑保留了乐曲开头和实际演奏的收尾。'],fx:['A real kernel opens. The soft paper turns on either side make the single fracture stand out.','一颗真正的玉米粒爆开。前后轻柔的纸张翻动声，让这一下更清楚。'],jump:['Hear the shell open · 0:27','听外壳爆开 · 0:27']},
 domino:{title:'A Little Push',cue:'The Missing Beat',at:25.5,synopsis:['A falling line of dominoes meets a gap it cannot cross.','一列骨牌依次倒下，在一道越不过去的缺口前停住。'],music:['A cool jazz cue steps back at the gap. Its final phrase returns as four inks replace the missing tile.','清淡的爵士乐在缺口前退去。四色油墨补齐骨牌时，结尾乐句重新进入。'],fx:['Individual domino takes follow the leading edge. The last piece settles against the tabletop and the line falls quiet.','每一张骨牌的前缘各有一次实录碰撞。最后一张落在桌面，整列随之安静。'],jump:['Hear the last tile settle · 0:25','听最后一张骨牌落桌 · 0:25']}
};
const chapters={
  kernel:[[15.08,'Under the shell','外壳之下'],[27.625,'The shell opens','外壳爆开'],[38.58,'Liftoff','腾空']],
  domino:[[13.96,'The tipping point','开始倾倒'],[20.17,'Edge to edge','一张推一张'],[38.92,'576 posters','576 张海报']]
};
const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const video=$('#film'),audio=$('#audio'),cover=$('#cover'),pin=$('.pin');
const draw=makePoster($('#poster')), stops=[0,.59,1];
const query=new URLSearchParams(location.search);
let lang=query.get('lang')==='zh'?'zh':'en';
let key=query.get('film')==='domino'?'domino':'kernel',stem='score';
let selectedStop=0,pendingFrame=0,lastProgress=-1;
const words=pair=>pair[lang==='zh'?1:0];
const media=(name,extension)=>release+key+name+extension;
function setQuery(name,value){
  const url=new URL(location.href);
  url.searchParams.set(name,value);history.replaceState(null,'',url);
}
function paint(){
  pendingFrame=0;
  const pinned=getComputedStyle(pin).position==='sticky';
  const offset=cover.getBoundingClientRect().top-$('.mast').offsetHeight;
  const travel=Math.max(1,cover.offsetHeight-pin.offsetHeight);
  const progress=pinned?Math.max(0,Math.min(1,-offset/travel)):stops[selectedStop];
  if(progress===lastProgress)return;
  lastProgress=progress;
  const active=progress<.37?0:progress<.83?1:2;
  all('[data-stop]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
  draw(progress);
}
function queuePaint(){if(!pendingFrame)pendingFrame=requestAnimationFrame(paint);}
window.addEventListener('scroll',queuePaint,{passive:true});
new ResizeObserver(()=>{lastProgress=-1;queuePaint();}).observe($('.cover-layout'));
for(const b of all('[data-stop]')){
  b.onclick=()=>{
    selectedStop=Number(b.dataset.stop);
    if(getComputedStyle(pin).position==='sticky'){
      const top=window.scrollY+cover.getBoundingClientRect().top-$('.mast').offsetHeight;
      window.scrollTo({top:top+stops[selectedStop]*(cover.offsetHeight-pin.offsetHeight),behavior:'smooth'});
    }else{queuePaint();}
  };
}
function fillChapters(){
  $('.chapters').replaceChildren(...chapters[key].map(([at,en,zh],i)=>{
    const b=document.createElement('button'),still=document.createElement('span'),time=document.createElement('time'),title=document.createElement('b');
    b.className='chapter';b.type='button';still.className='still';still.setAttribute('aria-hidden','true');
    still.style.backgroundImage='url('+key+'-scenes.webp)';still.style.backgroundPosition=(i*50)+'% center';
    time.textContent='0:'+Math.floor(at);title.textContent=words([en,zh]);
    b.append(still,time,title);b.onclick=()=>seek(video,at);return b;
  }));
}
function labels(){
  document.documentElement.lang=lang;
  document.title=words(['Pop! In Print','纸上有声 · 波普双片展'])+' · Codex Film Studio';
  for(const e of all('[data-en]'))e.textContent=e.dataset[lang];
  for(const a of all('.library,.brand'))a.href='../../../?lang='+lang+'#library';
  $('#lang').textContent=lang==='en'?'中文':'English';
  $('#poster').setAttribute('aria-label',words(['A striped popcorn carton, a row of falling dominoes and a mosaic of 576 prints','条纹爆米花纸盒、一列倾倒的骨牌，以及由 576 张印样组成的海报墙']));
  const f=films[key];
  $('#film-title').textContent=f.title;$('#sound-film').textContent=f.title;
  $('#synopsis').textContent=words(f.synopsis);$('#cue').textContent=stem==='score'?f.cue:words(['Recorded Foley','实物拟音']);
  $('#credit').textContent=stem==='score'?'Google Gemini · Create music':words(['Field recordings cut to the picture','按画面剪辑的实物录音']);
  $('#note').textContent=words(stem==='score'?f.music:f.fx);$('#jump').textContent=words(f.jump);
  $('#sound-select').value=key;$('#sound-select').setAttribute('aria-label',words(['Choose a soundtrack','选择影片声轨']));
  for(const b of all('[data-film]'))b.setAttribute('aria-pressed',String(b.dataset.film===key));
  for(const b of all('[data-stem]'))b.setAttribute('aria-pressed',String(b.dataset.stem===stem));
  fillChapters();
}
function seek(player,at){
  player.currentTime=at;player.play().catch(()=>{});
}
function loadStem(autoplay=false){
  audio.pause();audio.src=media('-'+stem,'.m4a');labels();
  if(autoplay)audio.play().catch(()=>{});
}
function loadFilm(){
  video.pause();video.poster=key+'.webp';video.setAttribute('aria-label',films[key].title);
  video.src=media('-web','.mp4');$('#master').href=media('','.mp4');
  loadStem();
}
function selectFilm(value){
  if(key===value)return;
  key=value;setQuery('film',key);loadFilm();
}
for(const b of all('[data-film]'))b.onclick=()=>selectFilm(b.dataset.film);
$('#sound-select').onchange=e=>selectFilm(e.target.value);
for(const b of all('[data-stem]'))b.onclick=()=>{stem=b.dataset.stem;loadStem(true);};
audio.onplay=()=>video.pause();video.onplay=()=>audio.pause();
$('#jump').onclick=()=>{if(stem!=='effects'){stem='effects';loadStem();}seek(audio,films[key].at-.38);};
$('#lang').onclick=()=>{lang=lang==='en'?'zh':'en';setQuery('lang',lang);labels();};
loadFilm();queuePaint();
if(query.has('film')&&!location.hash)$('#screening').scrollIntoView();
