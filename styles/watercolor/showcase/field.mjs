const section = document.querySelector('#field');
const canvas = document.querySelector('#drawing');
const ctx = canvas.getContext('2d');
const sheets = new Map();
// Keep native scroll frames available from this exact edition of the public repository.
const remoteArt = 'https://raw.githubusercontent.com/leoguolabs/codex-film-studio/8df6161990ab13ecadeda041a1103d4ba4c712f2/styles/watercolor/showcase/';
const onPages = location.hostname.endsWith('.github.io');
const stops = [0, .34, .59, .98];
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const TITLES = {
  en: 'Watercolor Field Journal · Codex Film Studio',
  zh: '水彩田野手记 · Codex Film Studio',
  ja: '水彩フィールドノート · Codex Film Studio',
  hi: 'जलरंग फ़ील्ड जर्नल · Codex Film Studio',
};
const notes = [
  {
    en: ['Assateague Island · Atlantic shore', 'The strandline', 'Sea rocket takes root above the wash.'],
    zh: ['阿萨蒂格岛 · 大西洋岸', '潮线', '潮水退去，海芥在潮线上方扎根。'],
    ja: ['アサティーグ島 · 大西洋岸', '汀線', '潮が引いたあと、ハマダイコンが根を下ろします。'],
    hi: ['एसाटीग द्वीप · अटलांटिक तट', 'ज्वार रेखा', 'लहरों की रेखा से ऊपर समुद्री पौधे जड़ पकड़ते हैं।'],
  },
  {
    en: ['Assateague Island · sheltered interior', 'Into the pines', 'Behind the dunes, the salt wind eases.'],
    zh: ['阿萨蒂格岛 · 背风处', '走进松林', '沙丘挡住海风，松林在背风处生长。'],
    ja: ['アサティーグ島 · 内陸の風下', '松林へ', '砂丘の陰で潮風が和らぎます。'],
    hi: ['एसाटीग द्वीप · सुरक्षित भीतर', 'चीड़ के जंगल में', 'टीलों के पीछे खारी हवा धीमी पड़ जाती है।'],
  },
  {
    en: ['Cyathus · on fallen wood', 'Inside the cup', 'Each little “egg” is a packet of spores.'],
    zh: ['鸟巢菌属 · 朽木上', '看进菌杯', '每一枚小小的“蛋”，都是一个孢子包。'],
    ja: ['チャダイゴケ属 · 倒木の上', '杯の中', '小さな「卵」の一つひとつが胞子塊です。'],
    hi: ['साइथस · गिरी लकड़ी पर', 'प्याले के भीतर', 'हर छोटा “अंडा” बीजाणुओं का पैकेट है।'],
  },
  {
    en: ['Cyathus · splash dispersal', 'Splash & catch', 'A drop lifts the packet. Its cord catches a twig.'],
    zh: ['鸟巢菌属 · 雨滴传播', '弹射与悬挂', '雨滴弹起孢子包，细索随即缠上树枝。'],
    ja: ['チャダイゴケ属 · 雨滴散布', '飛沫と捕捉', '雨粒が胞子塊を弾き上げ、細い糸が小枝に絡みます。'],
    hi: ['साइथस · बूँद प्रकीर्णन', 'छींटा और पकड़', 'एक बूँद पैकेट को उछालती है और उसकी डोर टहनी पकड़ लेती है।'],
  },
];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let progress = 0;
let queued = false;
let visible = false;
const clamp = x => Math.max(0, Math.min(1, x));
const between = (x,a,b) => clamp((x-a)/(b-a));
const ease = x => x*x*(3-2*x);
const buttons = [...document.querySelectorAll('[data-chapter]')];

function sheet(number) {
  if (!sheets.has(number)) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = redraw;
    img.crossOrigin = 'anonymous';
    const name = 'leaf-' + String(number).padStart(2, '0') + '.webp';
    img.src = onPages && number !== 0 ? remoteArt + name : name;
    sheets.set(number, img);
  }
  return sheets.get(number);
}
function tile(index) {
  const image = sheet(Math.floor(index/8));
  if (!image.complete || !image.naturalWidth) return false;
  const slot = index%8;
  ctx.drawImage(image, slot%2*880, Math.floor(slot/2)*370, 880,370,0,0,880,370);
  return true;
}
function paint() {
  queued = false;
  const p = progress;
  const coast = Math.round(between(p,0,.48)*79);
  const forest = p < .76 ? 80+Math.round(between(p,.51,.76)*12) : 93+Math.round(between(p,.76,1)*69);
  const changing = p > .46 && p < .54;
  const index = p < .5 ? coast : forest;
  if (visible) {
    const current = Math.floor(index/8);
    for(let n=Math.max(0,current-1);n<=Math.min(20,current+2);n++) sheet(n);
  }
  if (p >= .54) tile(forest);
  else {
    if (!tile(coast)) return;
    if (changing) {
      const part = ease(between(p,.46,.54));
      const edge = 395-(425*part);
      ctx.save(); ctx.beginPath();ctx.moveTo(0,370);
      for(let x=0;x<=880;x+=8) ctx.lineTo(x,edge+8*Math.sin(x/64+part)+3*Math.sin(x/17));
      ctx.lineTo(880,370);ctx.closePath();ctx.clip();
      tile(forest);ctx.restore();
    }
  }
  canvas.dataset.frame = String(index);
}
function redraw() {
  if (!queued) {queued=true; requestAnimationFrame(paint);}
}
function update(p) {
  progress = clamp(p);
  const chapter = progress<.25?0:progress<.5?1:progress<.76?2:3;
  const raw = document.documentElement.lang;
  const code = raw.startsWith('zh') ? 'zh' : LANGS.includes(raw) ? raw : 'en';
  const note = notes[chapter][code] || notes[chapter].en;
  document.querySelector('#study').textContent = note[0];
  document.querySelector('#caption').textContent = note[1];
  document.querySelector('#observation').textContent = note[2];
  canvas.setAttribute('aria-label',note[1]+'. '+note[2]);
  document.querySelector('#progress').style.transform = 'scaleX('+progress+')';
  buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===chapter)));
  redraw();
}
function scrollPosition() {
  if (reduce.matches) { update(progress); return; }
  const rect = section.getBoundingClientRect();
  update(-rect.top/Math.max(1,section.offsetHeight-section.firstElementChild.offsetHeight));
}
function go(i) {
  if (reduce.matches) { update(stops[i]); return; }
  const top = window.scrollY+section.getBoundingClientRect().top;
  window.scrollTo({top:top+stops[i]*(section.offsetHeight-section.firstElementChild.offsetHeight),behavior:'instant'});
  scrollPosition();
}
buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>go(i));
  button.addEventListener('keydown',event=>{
    if (!['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const j = event.key==='Home'?0:event.key==='End'?3:Math.max(0,Math.min(3,i+(event.key==='ArrowRight'?1:-1)));
    buttons[j].focus({preventScroll:true});go(j);
  });
});
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if (visible) {
    scrollPosition();
  }
},{rootMargin:'160px'}).observe(section);
window.addEventListener('scroll',()=>{if(visible) scrollPosition();},{passive:true});
window.addEventListener('resize',scrollPosition);
reduce.addEventListener('change',scrollPosition);

function language(code) {
  const safe = LANGS.includes(code) ? code : 'en';
  document.documentElement.lang = HTML_LANG[safe];
  document.title = TITLES[safe];
  document.querySelectorAll('[data-home]').forEach(a=>a.href='../../../?lang='+safe+'#library');
  document.querySelectorAll('.lang-switch [data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===safe)));
  try { localStorage.setItem('film-studio-language', safe); } catch {}
  update(progress);
}
document.querySelectorAll('.lang-switch [data-lang]').forEach(b=>b.addEventListener('click',()=>{
  const code = b.dataset.lang;
  const url = new URL(location.href);
  url.searchParams.set('lang',code);
  history.replaceState(null,'',url);
  language(code);
  // The shared prompt widget reads the requested language when connected.
  const widget=document.querySelector('film-agent-start');
  if(widget) widget.replaceWith(widget.cloneNode());
}));
document.querySelectorAll('.record').forEach(record=>{
  const player=record.querySelector('audio');
  const choices=[...record.querySelectorAll('[data-audio]')];
  choices.forEach(button=>button.addEventListener('click',()=>{
    if(player.src!==button.dataset.audio) {
      const playing=!player.paused;
      player.src=button.dataset.audio;
      if(playing) player.play().catch(()=>{});
    }
    choices.forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
  }));
});
document.addEventListener('play',event=>{
  if (!event.target.matches('video,audio')) return;
  document.querySelectorAll('video,audio').forEach(el=>{if(el!==event.target) el.pause()});
},true);
const req = new URL(location.href).searchParams.get('lang');
let savedLang; try { savedLang = localStorage.getItem('film-studio-language'); } catch {}
language(LANGS.includes(req) ? req : LANGS.includes(savedLang) ? savedLang : 'en');
scrollPosition();
