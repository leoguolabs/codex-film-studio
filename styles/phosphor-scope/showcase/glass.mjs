const LANGS = ['en', 'zh', 'ja', 'hi'];
const htmlLang = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const params = new URLSearchParams(location.search);
function initialLang() {
  const q = params.get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('film-studio-language'); if (LANGS.includes(s)) return s; } catch {}
  if (navigator.language.startsWith('zh')) return 'zh';
  if (navigator.language.startsWith('ja')) return 'ja';
  if (navigator.language.startsWith('hi')) return 'hi';
  return 'en';
}
let language = initialLang();
const local = (en, zh, ja = en, hi = en) => ({ en, zh, ja, hi }[language] ?? en);
const localizedNodes = [...document.querySelectorAll('[data-en]')];
localizedNodes.forEach(node => { node.dataset.zh ??= node.textContent; });
function applyLanguage(next, update = false) {
  language = LANGS.includes(next) ? next : 'en';
  document.documentElement.lang = htmlLang[language];
  document.title = local(
    'Phosphor Scope · Two studies on glass',
    '荧光示波器 · 玻璃上的两则习作',
    'フォスファー・スコープ · ガラスの上の2つの習作',
    'फ़ॉस्फ़र स्कोप · काँच पर दो अध्ययन'
  );
  localizedNodes.forEach(node => {
    node.textContent = node.dataset[language] ?? node.dataset.en;
  });
  document.querySelectorAll('.back').forEach(link => { link.href = '../../../?lang=' + language + '#library'; });
  document.querySelectorAll('[data-language]').forEach(link => {
    const target = new URL(location.href);
    target.searchParams.set('lang', link.dataset.language);
    link.href = target;
    if (link.dataset.language === language) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  try { localStorage.setItem('film-studio-language', language); } catch {}
  if (update) {
    const target = new URL(location.href);
    target.searchParams.set('lang', language);
    history.replaceState(null, '', target);
  }
}
document.querySelectorAll('[data-language]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    applyLanguage(link.dataset.language, true);
    lastChapter = -1;
    paint();
    describeTurn();
    choose(current);
  });
});
applyLanguage(language);

const svgNS = 'http://www.w3.org/2000/svg';
const byId = id => document.getElementById(id);
const range = (value, min, max) => Math.max(min, Math.min(max, value));
function node(type, props, parent) {
  const child = document.createElementNS(svgNS, type);
  for (const [key,value] of Object.entries(props)) child.setAttribute(key,value);
  parent.append(child);
  return child;
}
const dots = byId('division');
for (let i = 0; i < 72; i++) {
  const angle = i * Math.PI / 36;
  const major = i % 6 === 0;
  const end = major ? 232 : 226;
  node('line',{x1:332+221*Math.cos(angle),y1:280+221*Math.sin(angle),
    x2:332+end*Math.cos(angle),y2:280+end*Math.sin(angle),
    stroke:major?'#64846d':'#364c3e','stroke-width':major?1.2:.8},dots);
}
const ghosts = Array.from({length:19}, (_,i) => {
  const t = (i + 1) / 20;
  return node('circle',{r:108,opacity:.018+.23*t*t,'stroke-width':.72+t*.3},byId('persistence'));
});
const labels = [
  [
    ['A circle', '一个圆', 'ひとつの円が', 'एक वृत्त'],
    ['walks a line.', '走出一条线。', '直線を歩く。', 'सीधी रेखा चलता है।'],
    ['Follow one point on the rim of a rolling wheel.', '沿着小轮的轮缘，跟住那一点光。', '転がる車輪の縁にある一点の光を追う。', 'लुढ़कते पहिये की परिधि पर एक बिंदु का अनुसरण करें।']
  ],
  [
    ['Two heights', '两段高度', 'ふたつの高さが', 'दो ऊँचाइयाँ'],
    ['cancel.', '彼此抵消。', '打ち消し合う。', 'एक-दूसरे को काटती हैं।'],
    ['The rim turns the other way. Watch the two heights cancel.', '轮缘朝反方向转。看两段高度怎样彼此抵消。', '縁は逆向きに回る。ふたつの高さが打ち消し合うのを見てください。', 'परिधि उलटी दिशा में घूमती है। देखें दोनों ऊँचाइयाँ कैसे शून्य हो जाती हैं।']
  ],
  [
    ['One point.', '一个点，', 'ひとつの点、', 'एक बिंदु।'],
    ['One line.', '一条直径。', 'ひとつの直径。', 'एक रेखा।'],
    ['The mark has crossed the entire diameter without leaving its line.', '光点走过了整条直径，一刻也没有偏离。', '光の点は一度も外れることなく直径を渡り切りました。', 'निशान अपनी रेखा छोड़े बिना पूरा व्यास पार कर चुका है।']
  ]
];
const tube=byId('tube'), journey=byId('glass'), activeWheels=tube.querySelectorAll('[data-wheel]');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let lastProgress=-1, lastChapter=-1, frame=0, stillProgress=0;
function position(element,x,y) {
  element.setAttribute('cx',x);
  element.setAttribute('cy',y);
}
function paint() {
  frame=0;
  const rect=journey.getBoundingClientRect();
  const distance=journey.offsetHeight-journey.firstElementChild.offsetHeight;
  const progress=reduced.matches ? stillProgress : distance<=0 ? 0 : range(-rect.top/distance,0,1);
  if(progress===lastProgress) return;
  lastProgress=progress;
  const angle=.87+(Math.PI*2-.87)*progress;
  const centreX=332+108*Math.cos(angle), centreY=280-108*Math.sin(angle);
  const px=332+216*Math.cos(angle);
  activeWheels.forEach(circle=>position(circle,centreX,centreY));
  ghosts.forEach((circle,i)=>{
    const past=angle-(ghosts.length-i)*.042;
    position(circle,332+108*Math.cos(past),280-108*Math.sin(past));
  });
  position(byId('hub'),centreX,centreY);
  position(byId('spot'),px,280);
  position(byId('spot-glow'),px,280);
  byId('point-label').setAttribute('x',px+10);
  byId('arms').setAttribute('d',`M332 280L${centreX} ${centreY}L${px} 280`);
  byId('travel').setAttribute('d',`M548 280H${angle<Math.PI?px:116}`);
  byId('caliper').setAttribute('opacity',range((progress-.83)/.14,0,1));
  document.querySelector('.sweep i').style.transform=`scaleX(${.03+.97*progress})`;
  const scene=progress<.32?0:progress<.80?1:2;
  if(scene!==lastChapter){
    lastChapter=scene;
    ['headline','turn','line-one'].forEach((id,i)=>{byId(id).textContent=local(...labels[scene][i]);});
  }
}
function schedule(){ if(!frame) frame=requestAnimationFrame(paint); }
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
const advance=byId('advance');
function describeTurn(){
  const verb=reduced.matches ? local('Turn the wheel','转动小轮','車輪を回す','पहिया घुमाएँ') :
    matchMedia('(pointer: coarse)').matches ? local('Swipe to turn the wheel','轻扫，转动小轮','スワイプして車輪を回す','पहिया घुमाने के लिए स्वाइप करें') :
      local('Scroll to turn the wheel','滚动，转动小轮','スクロールして車輪を回す','पहिया घुमाने के लिए स्क्रॉल करें');
  advance.querySelector('.roll-copy').textContent=verb;
  advance.setAttribute('aria-label',local('Turn the wheel to its next position','将小轮转到下一个位置','車輪を次の位置へ回す','पहिये को अगली स्थिति पर घुमाएँ'));
}
advance.addEventListener('click',()=>{
  const next=[.48,.94].find(stop=>stop>lastProgress+.01);
  if(reduced.matches){
    stillProgress=next??0;
    paint();
  }else if(next!==undefined){
    const top=scrollY+journey.getBoundingClientRect().top;
    const distance=journey.offsetHeight-journey.firstElementChild.offsetHeight;
    scrollTo({top:top+next*distance,behavior:'smooth'});
  }else{
    byId('screening').scrollIntoView({behavior:'smooth'});
  }
});
reduced.addEventListener('change',()=>{describeTurn();schedule();});
describeTurn();
paint();

const players=[...document.querySelectorAll('audio,video')];
players.forEach(player=>player.addEventListener('play',()=>{
  players.forEach(other=>{if(other!==player)other.pause();});
}));
document.querySelectorAll('.print').forEach(study=>{
  const film=study.querySelector('video');
  study.querySelectorAll('[data-second]').forEach(button=>button.addEventListener('click',()=>{
    const target=Number(button.dataset.second);
    if(film.readyState>=1) film.currentTime=target;
    else film.addEventListener('loadedmetadata',()=>{film.currentTime=target;},{once:true});
    film.play().catch(()=>{film.controls=true;});
  }));
});

const edit=byId('sound-film'), sound=byId('sound'), needle=byId('needle');
const buttons=[...document.querySelectorAll('[data-track]')];
const release=new URL('.',sound.src);
const descriptions={
 beats:{
   original:['The original Gemini recording. Listen for the glass mallet and the low answering note.','Gemini 原曲。听玻璃槌音敲下，低音随后应答。','Gemini 原曲。ガラスマレットの打音と応える低音に耳を澄ませてください。','मूल Gemini रिकॉर्डिंग। काँच के मैलेट और धीमे जवाबी स्वर को सुनें।'],
   score:['The score as cut for the film. Listen for the space around the half-second measurement.','片中配乐剪辑。在半秒的测量结果前后，听音乐怎样让出空间。','本編用に編集された音楽。0.5秒の測定前後に広がる余白を聴いてください。','फ़िल्म के लिए संपादित संगीत। आधे सेकंड के माप के आसपास की ख़ामोशी सुनें।'],
   contacts:['The relay, the dial and the cursor catch. Short metal contacts give each action a different attack.','继电器、旋钮、游标扣合。细小的金属碰撞让每个动作有不同的起音。','リレー、ダイヤル、カーソルロック。短い金属接点音が各動作に異なる立ち上がりを与えます。','रिले, डायल और कर्सर कैच। छोटी धातु ध्वनियाँ हर क्रिया को अलग स्पर्श देती हैं।'],
   signal:['Two steady tones at 220 and 222 Hz. Listen for two swells each second.','220 和 222 赫兹同时响起，每秒可听到两次起伏。','220Hzと222Hzの二つの持続音。毎秒2回のうなりが聴こえます。','220 और 222 हर्ट्ज़ के दो स्थिर स्वर। हर सेकंड दो उतार-चढ़ाव सुनें।']},
 wheel:{
   original:['The full Gemini composition, a laboratory waltz for muted vibraphone, bowed glass and bass.','Gemini 完整原曲。一支实验室圆舞曲，由弱音颤音琴、弓擦玻璃与低音构成。','Gemini 完全版。弱音ビブラフォン、弓弾きガラス、ベースによる実験室のワルツ。','पूर्ण Gemini रचना—म्यूटेड वाइब्राफ़ोन, बोड ग्लास और बास का प्रयोगशाला वाल्ट्ज़।'],
   score:['The edit leaves a 1.35-second gap in the music as the wheel freezes.','小轮定格时，剪辑在音乐中留出 1.35 秒的空白。','車輪が静止する瞬間、編集によって音楽に1.35秒の空白が残されます。','पहिया रुकते समय संपादन संगीत में 1.35 सेकंड का विराम छोड़ता है।'],
   contacts:['The detent teeth, a relay and the longer ring of the cursor lock, synthesized for the wheel.','轮齿轻碰、继电器跳动、游标锁住后的余响，都为这一只轮子合成。','デテントの歯、リレー、カーソルロックの長い余韻をこの車輪のために合成しました。','डिटेंट के दाँत, रिले और कर्सर लॉक की गूँज इस पहिये के लिए संश्लेषित की गई है।'],
   signal:['The rim mark’s horizontal position sets the tone. The speed of the wheel opens and closes it.','轮缘光点的横向位置决定音调，小轮的速度控制声音的起落。','縁の光の水平位置が音程を決め、車輪の速度が音の開閉を制御します。','परिधि के निशान की क्षैतिज स्थिति स्वर तय करती है, और पहिये की गति उसे खोलती-बंद करती है।']}
};
let current='original', envelopes;
function drawSound(){
  const peaks=envelopes?.[edit.value]?.[current];
  if(!peaks)return;
  byId('wave').setAttribute('d',peaks.map((p,i)=>{
    const height=Math.max(.3,32*p/255);
    return `M${(i+.5)*600/peaks.length} ${36-height}v${2*height}`;
  }).join(''));
}
function moveNeedle(){
  const x=600*(sound.duration?sound.currentTime/sound.duration:0);
  needle.setAttribute('x1',x);needle.setAttribute('x2',x);
}
function choose(track){
  const wasPlaying=!sound.paused;
  current=track;
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.track===track)));
  sound.src=new URL(edit.value+'-'+track+'.mp3',release);
  sound.setAttribute('aria-label',edit.selectedOptions[0].textContent+' · '+buttons.find(b=>b.dataset.track===track).textContent);
  byId('sound-note').textContent=local(...descriptions[edit.value][track]);
  drawSound();moveNeedle();
  if(wasPlaying)sound.play().catch(()=>{});
}
buttons.forEach(button=>button.addEventListener('click',()=>choose(button.dataset.track)));
edit.addEventListener('change',()=>choose(current));
sound.addEventListener('timeupdate',moveNeedle);
fetch(new URL('envelopes.json',import.meta.url)).then(r=>r.json()).then(data=>{envelopes=data;drawSound();}).catch(()=>{});
