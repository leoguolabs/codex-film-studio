import {makePoster} from './press-art.mjs';
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/pop-art-sound-v1/';
const LANGS=['en','zh','ja','hi'];
const HTML_LANG={en:'en',zh:'zh-CN',ja:'ja',hi:'hi'};
const films={
 kernel:{title:'The Kernel That Kicks',cue:'Kernel Caper',at:27.33,
  synopsis:{en:'A kernel springs off the pan on a tiny leg of starch.',zh:'一小团淀粉顶住锅底，让玉米粒翻了个跟头。',ja:'小さなデンプンの脚で鍋底を蹴り、一粒のコーンが宙返りする。',hi:'स्टार्च की एक नन्ही टाँग पर मक्के का दाना तवे से उछल पड़ता है।'},
  music:{en:'Muted brass and mallets leave room for the shell to crack. The cut preserves the opening and the played ending.',zh:'弱音铜管和槌击乐给外壳的爆裂声让出空间。剪辑保留了乐曲开头和实际演奏的收尾。',ja:'ミュート金管とマレットが殻の弾ける音に余白を残す。冒頭と生演奏のエンディングをそのまま生かした編集。',hi:'म्यूटेड ब्रास और मैलेट्स छिलके के चटकने के लिए जगह छोड़ते हैं। कट में शुरुआती और बजाया गया अंत दोनों सुरक्षित हैं।'},
  fx:{en:'A real kernel opens. The soft paper turns on either side make the single fracture stand out.',zh:'一颗真正的玉米粒爆开。前后轻柔的纸张翻动声，让这一下更清楚。',ja:'本物のコーンが弾ける音。前後の柔らかな紙めくりが、一瞬の破裂を際立たせる。',hi:'एक असली दाना फूटता है। दोनों ओर कागज़ पलटने की हल्की आवाज़ उस एक चटक को उभारती है।'},
  jump:{en:'Hear the shell open · 0:27',zh:'听外壳爆开 · 0:27',ja:'殻が弾ける音を聴く · 0:27',hi:'छिलका खुलने की आवाज़ सुनें · 0:27'}},
 domino:{title:'A Little Push',cue:'The Missing Beat',at:25.5,
  synopsis:{en:'A falling line of dominoes meets a gap it cannot cross.',zh:'一列骨牌依次倒下，在一道越不过去的缺口前停住。',ja:'次々と倒れるドミノの列が、越えられない隙間の前で止まる。',hi:'गिरते डोमिनो की कतार एक ऐसे अंतराल पर रुक जाती है जिसे वह पार नहीं कर सकती।'},
  music:{en:'A cool jazz cue steps back at the gap. Its final phrase returns as four inks replace the missing tile.',zh:'清淡的爵士乐在缺口前退去。四色油墨补齐骨牌时，结尾乐句重新进入。',ja:'クールなジャズが隙間の手前で引く。4色のインクが欠けた牌を補うと、最後のフレーズが戻ってくる。',hi:'अंतराल पर कूल जैज़ धुन पीछे हटती है। जैसे ही चार स्याहियाँ छूटे हुए डोमिनो की जगह लेती हैं, अंतिम धुन लौट आती है।'},
  fx:{en:'Individual domino takes follow the leading edge. The last piece settles against the tabletop and the line falls quiet.',zh:'每一张骨牌的前缘各有一次实录碰撞。最后一张落在桌面，整列随之安静。',ja:'倒れる先端を1枚ずつの実録音が追う。最後の1枚が天板に落ち着き、列は静まり返る。',hi:'हर गिरते डोमिनो की अलग रिकॉर्डिंग आगे बढ़ती है। आख़िरी टुकड़ा मेज़ पर टिकता है और पूरी कतार शांत हो जाती है।'},
  jump:{en:'Hear the last tile settle · 0:25',zh:'听最后一张骨牌落桌 · 0:25',ja:'最後の1枚が落ち着く音を聴く · 0:25',hi:'आख़िरी टुकड़े के टिकने की आवाज़ सुनें · 0:25'}}
};
const chapters={
  kernel:[[15.08,{en:'Under the shell',zh:'外壳之下',ja:'殻の下で',hi:'छिलके के नीचे'}],[27.625,{en:'The shell opens',zh:'外壳爆开',ja:'殻が開く',hi:'छिलका खुलता है'}],[38.58,{en:'Liftoff',zh:'腾空',ja:'離陸',hi:'उड़ान'}]],
  domino:[[13.96,{en:'The tipping point',zh:'开始倾倒',ja:'傾く瞬間',hi:'गिरने का पल'}],[20.17,{en:'Edge to edge',zh:'一张推一张',ja:'次々と連なる',hi:'किनारे से किनारा'}],[38.92,{en:'576 posters',zh:'576 张海报',ja:'576枚のポスター',hi:'576 पोस्टर'}]]
};
const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const video=$('#film'),audio=$('#audio'),cover=$('#cover'),pin=$('.pin');
const draw=makePoster($('#poster')), stops=[0,.59,1];
const query=new URLSearchParams(location.search);
function resolveLang(){
  const q=query.get('lang');
  if(LANGS.includes(q))return q;
  try{const s=localStorage.getItem('codex-film-lang');if(LANGS.includes(s))return s;}catch{}
  return 'en';
}
let lang=resolveLang();
let key=query.get('film')==='domino'?'domino':'kernel',stem='score';
let selectedStop=0,pendingFrame=0,lastProgress=-1;
const words=map=>map[lang]||map.en;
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
  $('.chapters').replaceChildren(...chapters[key].map(([at,label],i)=>{
    const b=document.createElement('button'),still=document.createElement('span'),time=document.createElement('time'),title=document.createElement('b');
    b.className='chapter';b.type='button';still.className='still';still.setAttribute('aria-hidden','true');
    still.style.backgroundImage='url('+key+'-scenes.webp)';still.style.backgroundPosition=(i*50)+'% center';
    time.textContent='0:'+Math.floor(at);title.textContent=words(label);
    b.append(still,time,title);b.onclick=()=>seek(video,at);return b;
  }));
}
function labels(){
  document.documentElement.lang=HTML_LANG[lang]||lang;
  document.title=words({en:'Pop! In Print',zh:'纸上有声 · 波普双片展',ja:'POP! イン・プリント',hi:'पॉप! प्रिंट में'})+' · Codex Film Studio';
  for(const e of all('[data-en]'))e.textContent=e.dataset[lang]||e.dataset.en;
  for(const a of all('.library,.brand'))a.href='../../../?lang='+lang+'#library';
  for(const b of all('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang));
  $('#poster').setAttribute('aria-label',words({en:'A striped popcorn carton, a row of falling dominoes and a mosaic of 576 prints',zh:'条纹爆米花纸盒、一列倾倒的骨牌，以及由 576 张印样组成的海报墙',ja:'縞模様のポップコーン箱、倒れるドミノの列、576枚の版画モザイク',hi:'धारीदार पॉपकॉर्न डिब्बा, गिरते डोमिनो की कतार और 576 प्रिंट का मोज़ेक'}));
  const f=films[key];
  $('#film-title').textContent=f.title;$('#sound-film').textContent=f.title;
  $('#synopsis').textContent=words(f.synopsis);$('#cue').textContent=stem==='score'?f.cue:words({en:'Recorded Foley',zh:'实物拟音',ja:'実録フォーリー',hi:'रिकॉर्डेड फ़ोली'});
  $('#credit').textContent=stem==='score'?'Google Gemini · Create music':words({en:'Field recordings cut to the picture',zh:'按画面剪辑的实物录音',ja:'映像に合わせて編集した実録音源',hi:'तस्वीर के अनुसार काटी गई फ़ील्ड रिकॉर्डिंग'});
  $('#note').textContent=words(stem==='score'?f.music:f.fx);$('#jump').textContent=words(f.jump);
  $('#sound-select').value=key;$('#sound-select').setAttribute('aria-label',words({en:'Choose a soundtrack',zh:'选择影片声轨',ja:'サウンドトラックを選択',hi:'साउंडट्रैक चुनें'}));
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
for(const b of all('[data-lang]'))b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('codex-film-lang',lang);}catch{}setQuery('lang',lang);labels();};
loadFilm();queuePaint();
if(query.has('film')&&!location.hash)$('#screening').scrollIntoView();
