const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const number = seconds => '00:' + String(Math.floor(seconds)).padStart(2, '0');
const clamp = x => Math.min(1, Math.max(0, x));
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };

function detectLanguage() {
  const params = new URL(location.href).searchParams;
  const q = (params.get('lang') || document.documentElement.dataset.pageLanguage || '').toLowerCase();
  for (const k of LANGS) if (q.startsWith(k)) return k;
  try {
    const s = localStorage.getItem('codex-film-language') || localStorage.getItem('film-studio-language');
    if (LANGS.includes(s)) return s;
  } catch {}
  const nav = (navigator.language || '').toLowerCase();
  for (const k of ['zh', 'ja', 'hi']) if (nav.startsWith(k)) return k;
  return 'en';
}

let lang = detectLanguage();
const tr = obj => obj[lang] ?? obj.en;
const textNodes = $$('[data-zh]').map(el => [el, el.textContent]);
const ariaNodes = $$('[data-aria-zh]').map(el => [el, el.getAttribute('aria-label')]);
const filenames = ['art/salt-print.webp', 'art/ochre.webp', 'art/sage.webp', 'art/key.webp', 'art/canal-print.webp'];
const lockFiles = ['art/lock-wall.webp', 'art/lock-water.webp', 'art/lock-sill.webp'];
const ink = ['#d1a268', '#79988b', '#253e45', '#ce733f'];
const labels = [
  { en: 'Salt road impression', zh: '盐田 · 第一张印样', ja: '塩の道 · 第1刷り見本', hi: 'नमक मार्ग · पहली छाप' },
  { en: 'Buff paper & ochre', zh: '纸色与土黄', ja: '生成り紙と黄土色', hi: 'हल्का काग़ज़ और गेरुआ' },
  { en: 'Sage water', zh: '鼠尾草绿 · 水面', ja: 'セージグリーン · 水面', hi: 'सेज हरा · पानी' },
  { en: 'Indigo outlines', zh: '深靛 · 船与岸线', ja: '藍色の輪郭線', hi: 'नील रेखाएँ · नाव और किनारा' },
  { en: 'Orange cabin', zh: '橙色 · 船舱', ja: 'オレンジ · 船室', hi: 'नारंगी · केबिन' },
  { en: 'Alder Canal impression', zh: '奥尔德运河 · 第二张印样', ja: 'オルダー運河 · 第2刷り見本', hi: 'एल्डर नहर · दूसरी छाप' }
];
const filmExtra = {
  salt: {
    ja: '塩田が白く染まる前に',
    hi: 'नमक के मैदान सफ़ेद होने से पहले',
    summaryJa: '夜明け前に塩田へ向かう職人。熊手の先で塩の殻が割れるとき、風車ポンプのランプはまだ灯っている。',
    summaryHi: 'एक कामगार भोर से पहले निकलता है। जब उसके रेक के नीचे नमक की पपड़ी टूटती है, तब पवन-पंप की लालटेन अभी भी जल रही होती है।',
    chaptersJa: ['風車ポンプ', '取水門', '塩田', '最初のひと掻き', '塩小屋', '帰り道', '夜明けの光'],
    chaptersHi: ['पवन-पंप', 'जल द्वार', 'नमक की क्यारियाँ', 'पहली खुरच', 'नमक घर', 'वापसी की राह', 'पहली किरण']
  },
  canal: {
    ja: '水のなかの階段',
    hi: 'पानी में एक सीढ़ी',
    summaryJa: '地図の上では運河は平らな一本の青い線。ナローボートに乗る旅人は、閘門に水が満ちるにつれて窓の外の煉瓦壁が沈んでいくのを見つめる。',
    summaryHi: 'नक्शे पर नहर एक सपाट नीली रेखा दिखती है। नैरोबोट पर सवार यात्री देखता है कि लॉक भरते ही खिड़की के बाहर ईंटों की दीवार नीचे सरकती जाती है।',
    chaptersJa: ['下流の水路', '樫の閘門', 'ミル・ロック', '上流の水路', '夜の運河'],
    chaptersHi: ['निचली धारा', 'ओक के फाटक', 'मिल लॉक', 'ऊपरी जलमार्ग', 'रात का सफ़र']
  }
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const journey = $('.journey'), pin = $('.pin'), canvas = $('#press');
const ctx = canvas.getContext('2d'), images = [];
let animation = 0, proof = 0, staticPrint = 0, films, selected = 0;
function inkFront(x, y, width, reverse) {
  const bias = reverse ? -.115 : .115;
  return y + (x - width / 2) * bias + Math.sin(x * .053) * 1.5 + Math.sin(x * .122) * 1.2;
}
function impression(p) {
  if (images.length !== filenames.length || !ctx) return;
  const w = canvas.width, h = canvas.height;
  const pos = clamp((p - .035) / .91) * 4;
  const pass = Math.min(3, Math.floor(pos));
  const frac = pos - pass;
  const reverse = pass % 2 === 1;
  ctx.drawImage(images[pass], 0, 0, w, h);
  if (frac <= 0) return;
  if (frac >= 1) { ctx.drawImage(images[pass + 1], 0, 0, w, h); return; }
  const y = (reverse ? 1 - frac : frac) * (h + 220) - 110;
  const outside = reverse ? h + 160 : -160;
  ctx.beginPath();
  ctx.moveTo(-10, outside); ctx.lineTo(w + 10, outside);
  for (let x = w + 10; x >= -10; x -= 4) ctx.lineTo(x, inkFront(x,y,w,reverse));
  ctx.closePath(); ctx.save(); ctx.clip(); ctx.drawImage(images[pass+1],0,0,w,h); ctx.restore();
  // The steel edge and bead share the last printed row, even when the pull reverses.
  const direction = reverse ? -1 : 1;
  function ridge(offset,color,thickness) {
    ctx.beginPath();
    for (let x=-12; x<=w+12; x+=4) {
      const yy = inkFront(x,y,w,reverse) + offset * direction;
      if (x === -12) ctx.moveTo(x,yy); else ctx.lineTo(x,yy);
    }
    ctx.strokeStyle=color; ctx.lineWidth=thickness; ctx.stroke();
  }
  ridge(10,'#322d2950',12); ridge(3,'#302f2c',7); ridge(1,'#c4a57c',2);
  ridge(-3,ink[pass],6); ridge(-5,'#f4dfb579',1.8);
  ctx.fillStyle=ink[pass];
  for(let j=0;j<38;j++) {
    const x = ((j*157+63)%w), r=1.2+1.8*(1+Math.sin(j*7.12+frac*7));
    ctx.beginPath();ctx.ellipse(x,inkFront(x,y,w,reverse)-5*direction,r*1.8,r,.1,0,Math.PI*2);ctx.fill();
  }
}
// The four ink pulls leave a registered print. The last pull opens its lock.
const inkEnd = .60, lockStart = .63, lockOpen = .73, highWater = .97;
const stops = [.15, .30, .43, inkEnd, lockOpen, .85, highWater];
const lockPlates = [];
const visitTicket = $('.screen-link');
const lede = $('.intro .lede');
const routeNotes = [
  { en: lede.textContent, zh: lede.dataset.zh, ja: lede.dataset.ja, hi: lede.dataset.hi },
  {
    en: 'On the map, the canal is one flat blue line. The narrowboat has reached a step.',
    zh: '地图上的运河只是一条蓝线。窄船驶到这里，却遇上了一级台阶。',
    ja: '地図の上では運河は平らな一本の青い線。ここへ来たナローボートは、水の段差に出会います。',
    hi: 'नक्शे पर नहर केवल एक सपाट नीली रेखा है। नैरोबोट यहाँ एक सीढ़ी तक आ पहुँची है।'
  },
  {
    en: 'From the cabin window, the bricks seem to slide down. The boat is rising with the water.',
    zh: '从舷窗看出去，一排排砖仿佛在下滑。水面正托着船，慢慢往上走。',
    ja: '船室の窓から見ると、煉瓦の列が下へ滑っていくようです。水と一緒に船がせり上がっています。',
    hi: 'केबिन की खिड़की से ईंटों की कतारें नीचे खिसकती लगती हैं। नाव पानी के साथ ऊपर उठ रही है।'
  },
  {
    en: 'Eight feet higher, the boat floats out. A passenger pencils one small stair into the blue line.',
    zh: '船升高八英尺，驶出闸室。乘客掏出铅笔，在地图的蓝线上添了一级台阶。',
    ja: '8フィート高くなり、船が閘室を滑り出ます。乗客は鉛筆を取り、青い線に小さな階段をひとつ描き足します。',
    hi: 'आठ फ़ीट ऊपर उठकर नाव बाहर तैरती है। एक यात्री पेंसिल से नीली रेखा में एक छोटी सीढ़ी बना देता है।'
  }
];
const ease = t => t * t * (3 - 2 * t);
function chamber(p, level) {
  if (!ctx || p <= lockStart || lockPlates.length !== 3) return;
  const {width, height} = canvas;
  const opening = clamp((p-lockStart)/(lockOpen-lockStart));
  ctx.save();
  if (opening < 1) {
    // The incoming print emerges below the same angled edge as the ink passes.
    const front = (1-opening)*(height+160)-80;
    ctx.beginPath();
    ctx.moveTo(0,front+70); ctx.lineTo(width,front-70);
    ctx.lineTo(width,height); ctx.lineTo(0,height); ctx.closePath(); ctx.clip();
  }
  ctx.drawImage(lockPlates[0],0,0);
  ctx.drawImage(lockPlates[1],0,-148*level);
  ctx.drawImage(lockPlates[2],0,0);
  ctx.restore();
}
function updatePrint() {
  animation = 0;
  const range = journey.offsetHeight - pin.offsetHeight;
  const manual = range <= 3 || reduced.matches;
  const p = manual ? staticPrint : clamp(-journey.getBoundingClientRect().top / range);
  proof = p;
  const press = clamp(p / inkEnd);
  const phase = press < .035 ? 0 : press >= .945 ? 5 : Math.floor((press-.035)/.91*4)+1;
  const inLock = p >= lockOpen && lockPlates.length === 3;
  const level = ease(clamp((p-lockOpen)/(highWater-lockOpen)));
  const feet = Math.floor(8*level);
  const canal = press >= .23;
  const note = inLock ? (feet===8 ? 3 : 2) : canal ? 1 : 0;
  lede.textContent = tr(routeNotes[note]);
  visitTicket.dataset.lock = String(inLock);
  visitTicket.querySelector('.ticket-copy small').textContent = inLock
    ? tr({ en: 'Mill Lock', zh: '磨坊船闸', ja: 'ミル・ロック', hi: 'मिल लॉक' })
    : tr({ en: 'Double bill', zh: '双片联映', ja: '二本立て上映', hi: 'दोहरी प्रस्तुति' });
  visitTicket.querySelector('.ticket-copy strong').textContent = inLock
    ? tr({ en: 'Board the boat', zh: '上船看这一幕', ja: '乗船してこの場面へ', hi: 'नाव पर सवार हों' })
    : tr({ en: 'Admit one', zh: '入场看电影', ja: '入場して鑑賞', hi: 'प्रवेश टिकट' });
  visitTicket.querySelector('.ticket-stub small').textContent = inLock ? '00:17' : '48s / 44s';
  pin.style.setProperty('--sun-lift',(-.22*level)+'em');
  pin.classList.toggle('lock-visit',inLock);
  $('#ink-name').textContent = inLock
    ? tr({ en: `Mill Lock · ${feet} ft`, zh: `磨坊船闸 · ${feet} 英尺`, ja: `ミル・ロック · ${feet} フィート`, hi: `मिल लॉक · ${feet} फ़ीट` })
    : tr(labels[phase]);
  $('#gesture').textContent = inLock
    ? tr({ en: 'Scroll to lift the boat', zh: '滚动升降水位', ja: 'スクロールして水位を上げる', hi: 'नाव उठाने के लिए स्क्रॉल करें' })
    : tr({ en: 'Scroll to pull the ink', zh: '滚动拉墨', ja: 'スクロールしてインクを刷る', hi: 'स्याही खींचने के लिए स्क्रॉल करें' });
  $('.ink-track i').style.transform = 'scaleX('+p+')';
  $('.plate-name').textContent = inLock ? 'MILL LOCK' : canal ? 'ALDER CANAL' : 'THE SALT ROAD';
  $('.plate-no').textContent = canal ? '02' : '01';
  $('.plate-locus').textContent = inLock ? 'CHAMBER LIFT' : canal ? 'LOWER REACH' : 'WIND PUMP';
  $('.plate-time').textContent = inLock ? feet+' FT' : canal ? '0 FT' : '04·10';
  $('.folio').style.transform = 'rotate('+(-1.6+1.8*press)+'deg) scale('+(1+.02*press)+')';
  $('.folio').dataset.ink = String(Math.min(4,phase));
  $('#scene-caption').textContent = inLock
    ? tr({
        en: `The boat floats up beside the fixed brick wall. Water level ${feet} feet.`,
        zh: `水面和船一同升起，砖墙固定。水位 ${feet} 英尺。`,
        ja: `固定された煉瓦壁の横で水面とともに船が上がります。水位 ${feet} フィート。`,
        hi: `स्थिर ईंट की दीवार के पास पानी के साथ नाव ऊपर उठती है। जलस्तर ${feet} फ़ीट।`
      })
    : tr(labels[phase]);
  const nextText = p >= highWater-.001
    ? { en: 'Print again ↺', zh: '重新套印 ↺', ja: 'もう一度刷る ↺', hi: 'फिर से छापें ↺' }
    : p >= inkEnd-.001
      ? (p < lockOpen-.001
          ? { en: 'Enter the lock →', zh: '进入船闸 →', ja: '閘門へ入る →', hi: 'लॉक में प्रवेश करें →' }
          : { en: 'Raise the water ↑', zh: '升高水位 ↑', ja: '水位を上げる ↑', hi: 'पानी ऊपर उठाएँ ↑' })
      : { en: 'Pull next ink ↓', zh: '印下一色 ↓', ja: '次の版を刷る ↓', hi: 'अगला रंग छापें ↓' };
  $('#step').textContent = tr(nextText);
  impression(press);
  chamber(p,level);
}
function schedule() { if (!animation) animation=requestAnimationFrame(updatePrint); }
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
reduced.addEventListener('change',schedule);
$('#step').addEventListener('click',()=>{
  const range = journey.offsetHeight - pin.offsetHeight;
  const dest = stops.find(value=>value>proof+.005) ?? 0;
  if (range<=3 || reduced.matches) { staticPrint=dest; schedule(); return; }
  scrollTo({top:scrollY+journey.getBoundingClientRect().top+dest*range,behavior:'smooth'});
});
async function loadPlate(name) {
  const img = new Image();
  img.crossOrigin='anonymous';
  img.src = new URL(name,import.meta.url).href;
  await img.decode(); return img;
}
Promise.all(lockFiles.map(loadPlate)).then(loaded=>{lockPlates.push(...loaded);schedule();}).catch(()=>{
  // The four-ink proof continues to work if the separate lock illustration is unavailable.
});
Promise.all(filenames.map(loadPlate)).then(loaded=>{images.push(...loaded);schedule();}).catch(()=>{
  // Keep the native image and a direct route to the films when an ink plate is unavailable.
  canvas.hidden=true;
  $('.rail').hidden=true;
  journey.style.height='auto';pin.style.position='relative';
});

const video=$('#film');
function playFrom(seconds) {
  const seek = () => { video.currentTime=seconds; };
  if(video.readyState>=1) seek();
  else video.addEventListener('loadedmetadata',seek,{once:true,signal:filmSelection.signal});
  video.play().catch(()=>{});
}
let filmSelection = new AbortController();
function localFilmTitle(f) {
  const extra = filmExtra[f.id];
  if (lang === 'zh') return f.zh;
  if (lang === 'ja') return extra?.ja ?? f.title;
  if (lang === 'hi') return extra?.hi ?? f.title;
  return f.title;
}
function localFilmSummary(f) {
  const extra = filmExtra[f.id];
  if (lang === 'zh') return f.summaryZh;
  if (lang === 'ja') return extra?.summaryJa ?? f.summary;
  if (lang === 'hi') return extra?.summaryHi ?? f.summary;
  return f.summary;
}
function localChapterLabel(f, cut, idx) {
  const extra = filmExtra[f.id];
  if (lang === 'zh') return cut.zh;
  if (lang === 'ja') return extra?.chaptersJa?.[idx] ?? cut.en;
  if (lang === 'hi') return extra?.chaptersHi?.[idx] ?? cut.en;
  return cut.en;
}
function drawFilmNotes() {
  if(!films)return;
  const f=films[selected];
  const titleText = localFilmTitle(f);
  $('#film-title').textContent = titleText;
  $('#synopsis').textContent = localFilmSummary(f);
  const specSuffix = tr({
    en: ' · English · 24 fps',
    zh: ' · 英文旁白 · 24 帧/秒',
    ja: ' · 英語ナレーション · 24 fps',
    hi: ' · अंग्रेज़ी नैरेशन · 24 fps'
  });
  $('#runtime').textContent = number(f.seconds) + specSuffix;
  video.setAttribute('aria-label', titleText);
  const chapters=$('#chapters');chapters.replaceChildren();
  f.chapters.forEach((cut, idx) => {
    const button=document.createElement('button');
    button.type='button';button.textContent=number(cut.at)+' · '+localChapterLabel(f, cut, idx);
    button.onclick=()=>playFrom(cut.at);
    chapters.append(button);
  });
  const transcript=$('#transcript');transcript.replaceChildren();
  for(const line of f.narration){const p=document.createElement('p');p.textContent=line;transcript.append(p);}
}
function showFilm(i){
  if(!films || (i===selected && video.dataset.ready)) return;
  filmSelection.abort(); filmSelection=new AbortController();
  selected=i;
  const f=films[i];video.pause();video.poster=$$('.programme button')[i].dataset.poster;video.src=f.film.url;
  video.querySelector('track').src=f.captions;video.load();video.dataset.ready='true';
  $('#direct').href=f.film.url;
  $$('.programme button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  drawFilmNotes();
}
$$('.programme button').forEach((btn,i)=>btn.onclick=()=>showFilm(i));
visitTicket.addEventListener('click',()=>{
  if(visitTicket.dataset.lock==='true' && films){showFilm(1);playFrom(17);}
});
$$('.scene-cut').forEach(link=>link.addEventListener('click',()=>{
  if (!films) return;
  showFilm(Number(link.dataset.filmIndex));
  playFrom(Number(link.dataset.seconds));
}));
const media=$$('audio, video');
media.forEach(el=>el.addEventListener('play',()=>media.forEach(other=>{if(other!==el)other.pause();})));
const pageTitles = {
  en: 'Salt & Water · Silkscreen Travel Poster',
  zh: '盐与水 · 丝印旅行海报',
  ja: '塩と水 · シルクスクリーン旅ポスター',
  hi: 'नमक और पानी · सिल्कस्क्रीन यात्रा पोस्टर'
};
function applyLanguage(next, persist = false){
  lang = LANGS.includes(next) ? next : 'en';
  document.documentElement.lang = HTML_LANG[lang];
  document.title = pageTitles[lang] ?? pageTitles.en;
  textNodes.forEach(([el,en])=>{ el.textContent = lang === 'en' ? en : (el.dataset[lang] ?? en); });
  ariaNodes.forEach(([el,en])=>{
    const key = 'aria' + lang[0].toUpperCase() + lang.slice(1);
    el.setAttribute('aria-label', lang === 'en' ? en : (el.dataset[key] ?? en));
  });
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $$('.library,.identity').forEach(a=>{const url=new URL(a.getAttribute('href'), location.href);url.searchParams.set('lang',lang);a.href=url.href;});
  if (persist) {
    try {
      localStorage.setItem('codex-film-language', lang);
      localStorage.setItem('film-studio-language', lang);
    } catch {}
    const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);
  }
  drawFilmNotes();updatePrint();
}
$$('[data-lang]').forEach(btn => btn.addEventListener('click', () => applyLanguage(btn.dataset.lang, true)));
applyLanguage(lang, false);
fetch(new URL('art/films.json',import.meta.url)).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(data=>{
  films=data;showFilm(0);
}).catch(()=>{$$('.programme button').forEach(b=>b.disabled=true);});
