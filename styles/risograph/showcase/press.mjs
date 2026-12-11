const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const url = new URL(location.href);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'};
function resolveLang() {
  const q = url.searchParams.get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('codex-film-lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'en';
}
let lang = resolveLang();
let selected = url.searchParams.get('film') === 'bell' ? 'bell' : 'turn';
let stem = 'score';
// Pin the artwork to the same immutable impression in all language editions.
const art = 'https://raw.githubusercontent.com/leoguolabs/codex-film-studio/379564ecf39c6aa3fce0015af63658f6cf0459c5/styles/risograph/showcase/';
const release = 'https://github.com/leoguolabs/codex-film-studio/releases/download/risograph-gemini-scores-v1/';
const movie = $('#movie'), audio = $('#audio'), soundFilm = $('#sound-film');
const text = map => map[lang] || map.en;
const films = {
  turn: {
    title: 'One More Turn',
    story: {
      en: 'With one ride left at the fair, a girl reaches out from her carousel horse. The brass ring will buy one more turn.',
      zh: '游乐场快打烊了。女孩从旋转木马上探出身子，够到铜环的人，还能再坐一圈。',
      ja: '閉園間際の遊園地。回転木馬から身を乗り出す少女。真鍮のリングをつかめば、もう一周乗れる。',
      hi: 'मेले की आख़िरी सवारी में एक लड़की हिंडोले के घोड़े से हाथ बढ़ाती है। पीतल का छल्ला उसे एक और चक्कर दिला देगा।'
    },
    chapters: [
      [0, {en:'The ring goes up',zh:'挂上铜环',ja:'リングが上がる',hi:'छल्ला ऊपर चढ़ता है'}],
      [8, {en:'Yellow finds the horse',zh:'黄墨落在木马上',ja:'黄インクが木馬に重なる',hi:'घोड़े पर पीला रंग'}],
      [19, {en:'Within reach',zh:'伸手去够',ja:'手が届く距離',hi:'पहुँच के भीतर'}],
      [29, {en:'A change of hands',zh:'铜环换了主人',ja:'手から手へ',hi:'हाथ बदलना'}],
      [32, {en:'Off the press',zh:'纸张出机',ja:'刷り上がり',hi:'प्रेस से बाहर'}]
    ],
    effects: {
      en: 'The latch clicks, a ring chimes and the rollers feed the final sheet.',
      zh: '搭扣咔嗒合上，铜环轻响，滚筒把最后一张纸送出来。',
      ja: '留め金がカチリと鳴り、リングが響き、ローラーが最後の一枚を送り出す。',
      hi: 'कुंडी खटकती है, छल्ला खनकता है और रोलर आख़िरी शीट बाहर निकालते हैं।'
    },
    score: {
      en: '“Brass Ring Matinee” by Google Gemini. Listen for the music to ease back as the brass ring changes hands.',
      zh: '《Brass Ring Matinee》由 Google Gemini 生成。留意铜环换手时，音乐怎样轻下来。',
      ja: 'Google Gemini による「Brass Ring Matinee」。真鍮のリングが手渡される瞬間、音楽がそっと引く様子に耳を澄ませてください。',
      hi: 'Google Gemini द्वारा “Brass Ring Matinee”। पीतल का छल्ला हाथ बदलते समय संगीत के धीमे होने को सुनें।'
    }
  },
  bell: {
    title: 'Bell Hop',
    story: {
      en: 'A sparrow checks into a quiet hotel. One tap on the desk bell sends the night clerk and his cap into the air.',
      zh: '麻雀走进静悄悄的旅馆，轻按柜台上的铃。夜班猫惊得一跃而起，帽子也飞了。',
      ja: '静かなホテルにスズメがチェックイン。フロントのベルを一打ちすると、夜勤の猫と帽子が空へ飛び上がる。',
      hi: 'एक गौरैया शांत होटल में आती है। डेस्क घंटी पर एक थपकी से नाइट क्लर्क और उसकी टोपी हवा में उछल जाते हैं।'
    },
    chapters: [
      [0, {en:'At the desk',zh:'来到柜台',ja:'フロントにて',hi:'डेस्क पर'}],
      [4.5, {en:'Across the lobby',zh:'穿过大堂',ja:'ロビーを横切る',hi:'लॉबी के पार'}],
      [12, {en:'The first chime',zh:'第一声铃',ja:'最初のベル',hi:'पहली घंटी'}],
      [17.75, {en:'The tail replies',zh:'尾巴的回应',ja:'しっぽの返事',hi:'पूंछ का जवाब'}],
      [21.75, {en:'A paper hotel',zh:'一间纸旅馆',ja:'紙のホテル',hi:'कागज़ का होटल'}]
    ],
    effects: {
      en: 'Listen for the paper feed, the first chime and the second little answer from the desk.',
      zh: '先是纸张送入的窸窣声。第一声铃过后，柜台上又传来一声回应。',
      ja: '紙送りの音、最初のベル、そしてフロントから返ってくる小さな二度目の音に耳を澄ませてください。',
      hi: 'कागज़ चलने की आवाज़, पहली घंटी और डेस्क से आने वाले दूसरे छोटे जवाब को सुनें।'
    },
    score: {
      en: '“Feathers at Reception” by Google Gemini. The cue dips as the sparrow and the cat take turns at the bell.',
      zh: '《Feathers at Reception》由 Google Gemini 生成。麻雀和猫先后碰到柜台铃，两处的音乐都轻轻退开。',
      ja: 'Google Gemini による「Feathers at Reception」。スズメと猫が交互にベルを鳴らす場面で、音楽がふっと引きます。',
      hi: 'Google Gemini द्वारा “Feathers at Reception”। गौरैया और बिल्ली के बारी-बारी घंटी बजाने पर संगीत हल्का पड़ जाता है।'
    }
  }
};
function updateUrl() {
  url.searchParams.set('lang',lang);
  if(selected==='bell') url.searchParams.set('film',selected);
  else url.searchParams.delete('film');
  url.hash=location.hash;
  history.replaceState(null,'',url);
}
function program() {
  const film=films[selected];
  $('#film-title').textContent=film.title;
  $('#synopsis').textContent=text(film.story);
  movie.setAttribute('aria-label',film.title);
  $('#mp4').href=release+selected+'.mp4';
  for(const button of all('[data-film]')) button.setAttribute('aria-pressed',String(button.dataset.film===selected));
  $('.chapters').setAttribute('aria-label',text({en:'Film chapters',zh:'影片章节',ja:'チャプター',hi:'फ़िल्म अध्याय'}));
  $('.chapters').replaceChildren(...film.chapters.map(([at,label])=>{
    const li=document.createElement('li'),button=document.createElement('button'),time=document.createElement('time');
    time.textContent='0:'+String(Math.floor(at)).padStart(2,'0');
    button.type='button'; button.append(time,document.createTextNode(text(label)));
    button.addEventListener('click',()=>{
      movie.currentTime=at;
      movie.play().catch(()=>{});
    });
    li.append(button);return li;
  }));
}
function loadFilm() {
  movie.pause();
  movie.poster=art+selected+'.webp'; movie.src=release+selected+'.mp4';
  const track=document.createElement('track');
  track.kind='captions';track.label='English';track.srclang='en';track.src=selected+'.vtt';
  movie.replaceChildren(track);movie.load();program();
}
function soundCopy() {
  $('#sound-note').textContent=text(films[soundFilm.value][stem]);
  audio.setAttribute('aria-label',films[soundFilm.value].title+' · '+text(stem==='score'?{en:'Score',zh:'配乐',ja:'音楽',hi:'संगीत'}:{en:'Effects',zh:'拟音',ja:'効果音',hi:'इफ़ेक्ट्स'}));
  for(const button of all('[data-stem]')) button.setAttribute('aria-pressed',String(button.dataset.stem===stem));
}
function loadStem() {
  const playing=!audio.paused;audio.pause();audio.src=release+soundFilm.value+'-'+stem+'.m4a';soundCopy();
  if(playing) audio.play().catch(()=>{});
}
for(const b of all('[data-film]')) b.addEventListener('click',()=>{
  if(selected===b.dataset.film)return;selected=b.dataset.film;loadFilm();updateUrl();
});
for(const b of all('[data-stem]')) b.addEventListener('click',()=>{
  if(stem===b.dataset.stem)return;stem=b.dataset.stem;loadStem();
});
soundFilm.addEventListener('change',loadStem);
movie.addEventListener('play',()=>audio.pause());
audio.addEventListener('play',()=>movie.pause());

const journey=$('.journey'), pinned=$('.pinned'), press=$('.press');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const phaseNames=[
  {en:'The finished sheet',zh:'成品印张',ja:'刷り上がり',hi:'तैयार प्रिंट'},
  {en:'Blue impression',zh:'第一版 · 蓝墨',ja:'第1版 · 青インク',hi:'नीली छाप'},
  {en:'Yellow over blue',zh:'第二版 · 黄墨',ja:'第2版 · 黄インク',hi:'नीले पर पीला'},
  {en:'Fluorescent pink',zh:'第三版 · 荧光粉',ja:'第3版 · 蛍光ピンク',hi:'फ़्लोरोसेंट गुलाबी'},
  {en:'All three in register',zh:'三色套齐',ja:'3色見当合わせ完了',hi:'तीनों रंग संरेखित'}
];
const proofNames=['BLUE','BLUE','BLUE + YELLOW','BLUE + YELLOW + PINK','BLUE + YELLOW + PINK'];
const clamp=n=>Math.max(0,Math.min(1,n));
const ramp=(p,from,to)=>clamp((p-from)/(to-from));
const ease=n=>n*n*(3-2*n);
let queued=false,prevPhase=-1,start=0,travel=1;
let printPlate=null,lastImpression=-1;
async function preparePress() {
  if(reduced.matches)return;
  const canvas=$('.live-print'),density=new Image();
  density.crossOrigin='anonymous';
  density.src=art+'separations.webp';
  try {
    const [{makeRiso}]=await Promise.all([import('../starter/engine/riso.js'),density.decode()]);
    const print=makeRiso(canvas,canvas.width,canvas.height);
    // Feed the original density map to the film compositor. The two sweeps are
    // physical positions in the print, so reversing the wheel unwinds the run.
    printPlate=(yellow,pink)=>{
      const edge=n=>-70+(canvas.width+160)*n;
      const kick=n=>Math.sin(n*Math.PI*3)*Math.exp(-6*n)*7;
      print(density,{gate:[1,Number(yellow>0),Number(pink>0)],sweep:[1e5,edge(yellow),edge(pink)],
        off:[[0,0],[2.2+kick(yellow),-1.5],[-3-kick(pink),1.5]],rot:[0,.0004,-.0004],
        sheet:5,seed:16,period:5.25,grain:.70});
    };
    canvas.addEventListener('webglcontextlost',()=>{printPlate=null;canvas.hidden=true});
    drawPrint();canvas.hidden=false;
  } catch { canvas.hidden=true; }
}
function drawPrint() {
  queued=false;
  const p=reduced.matches?0:clamp((scrollY-start)/travel);
  const lift=ease(ramp(p,0,.24)),yellow=ease(ramp(p,.29,.58)),pink=ease(ramp(p,.61,.9));
  const settle=ease(ramp(p,.90,1));
  if(printPlate && p!==lastImpression) { printPlate(yellow,pink);lastImpression=p; }
  press.style.setProperty('--liftX',(-13*lift)+'%');press.style.setProperty('--liftY',(-55*lift)+'%');
  press.style.setProperty('--roll',(-3-11*lift)+'deg');press.style.setProperty('--topOpacity',1-ease(ramp(p,.065,.22)));
  press.style.setProperty('--unprintedY',(100-100*yellow)+'%');press.style.setProperty('--unprintedP',(100-100*pink)+'%');
  press.style.setProperty('--tilt',(-1.1*yellow+.7*pink-1.5*settle)+'deg');
  journey.style.setProperty('--feed',Math.max(.9,p*100)+'%');
  const phase=p<.12?0:p<.30?1:p<.61?2:p<.91?3:4;
  if(phase!==prevPhase) {
    $('.phase').textContent=text(phaseNames[phase]);
    $('.proof-label').textContent=proofNames[phase];
    prevPhase=phase;
  }
}
function requestPaint(){if(!queued){queued=true;requestAnimationFrame(drawPrint)}}
function measure(){start=journey.getBoundingClientRect().top+scrollY;travel=Math.max(1,journey.offsetHeight-pinned.offsetHeight);requestPaint()}
window.addEventListener('scroll',requestPaint,{passive:true});
window.addEventListener('resize',measure);
reduced.addEventListener('change',measure);
new ResizeObserver(measure).observe(journey);
const labels=all('[data-zh]').map(el=>[el,el.textContent]);
function localize() {
  document.documentElement.lang=HTML_LANG[lang]||lang;
  document.title=text({en:'Midway Press · Risograph Print',zh:'游艺印社 · 孔版套色印刷',ja:'ミッドウェイ・プレス · リソグラフ印刷',hi:'मिडवे प्रेस · रिसोग्राफ़ प्रिंट'})+' | Codex Film Studio';
  for(const [el,en] of labels)el.textContent=lang==='en'?en:(el.dataset[lang]||en);
  const base=$('.base');
  base.alt=text({en:'The rider, horse and Ferris wheel printed in blue ink',zh:base.dataset.altZh,ja:base.dataset.altJa,hi:base.dataset.altHi});
  for(const b of all('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang));
  for(const a of all('.library'))a.href='../../../?lang='+lang+'#library';
  $('.press').setAttribute('aria-label',text({en:'Interactive carousel print',zh:'互动木马版画',ja:'インタラクティブ回転木馬版画',hi:'इंटरैक्टिव हिंडोला प्रिंट'}));
  $('.programme').setAttribute('aria-label',text({en:'Choose a film',zh:'选择影片',ja:'作品を選ぶ',hi:'फ़िल्म चुनें'}));
  soundCopy();program();prevPhase=-1;measure();
}
for(const b of all('[data-lang]'))b.addEventListener('click',()=>{
  lang=b.dataset.lang;try{localStorage.setItem('codex-film-lang',lang);}catch{}updateUrl();localize();
});
loadFilm();loadStem();localize();preparePress();
