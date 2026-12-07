const $ = s => document.querySelector(s);
const LANGS = ['en', 'zh', 'ja', 'hi'];
const HTML_LANG = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const TITLES = {
  en: 'Desktop Pixel Theatre · Codex Film Studio',
  zh: '像素桌面剧场 · Codex Film Studio',
  ja: 'デスクトップ・ピクセル劇場 · Codex Film Studio',
  hi: 'डेस्कटॉप पिक्सेल थिएटर · Codex Film Studio',
};
function resolveLang() {
  const p = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(p)) return p;
  try { const s = localStorage.getItem('codex-film-studio.lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'en';
}
const lang = resolveLang();
document.documentElement.lang = HTML_LANG[lang];
document.title = TITLES[lang] || TITLES.en;
const tr = (map) => map[lang] || map.en;
const stations = [
  { en: 'The desk wakes', zh: '桌面醒来', ja: '机が目覚める', hi: 'डेस्क जागता है', win: 'Night desk' },
  { en: 'Give the doors half a second', zh: '把半秒还给车门', ja: 'ドアに半秒を返す', hi: 'दरवाज़ों को आधा सेकंड दें', win: 'Slipnote / platform.vtt' },
  { en: 'Pair the last page with the first', zh: '第八页和第一页相邻', ja: '最後の頁と最初の頁を組む', hi: 'आख़िरी और पहले पन्ने को जोड़ें', win: 'Foldline / outer sheet' },
  { en: 'Make the fold', zh: '合上纸页', ja: '紙を折る', hi: 'कागज़ मोड़ें', win: 'Foldline / fold proof' },
];
const marks = [0,.42,.71,1];
document.querySelectorAll('[data-home]').forEach(a => { const u=new URL(a.href); u.searchParams.set('lang',lang); a.href=u.href });
document.querySelectorAll('.switch a').forEach(a => {
  const code = a.dataset.lang || a.lang;
  a.setAttribute('aria-current', String(code === lang));
  a.addEventListener('click', e => {
    e.preventDefault();
    const u = new URL(location.href);
    u.searchParams.set('lang', code);
    try { localStorage.setItem('codex-film-studio.lang', code); } catch {}
    sessionStorage.setItem('desktop-pixel-scroll',JSON.stringify({url:u.href,y:scrollY}));
    location.assign(u);
  });
});

const canvas = $('#stage');
const g = canvas.getContext('2d');
const imgs = {};
const names = ['platform.png','moth-0.png','moth-1.png','beetle-0.png','beetle-1.png','plate-1.svg','plate-4.svg','plate-5.svg','plate-8.svg','grain.png'];
let position = 0, tick = false, selected = -1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const smallLandscape = matchMedia('(max-height:500px) and (orientation:landscape)');
const clamp = x => Math.max(0,Math.min(1,x));
function ramp(x,a,b){const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
function between(a,b,u){return a+(b-a)*u}
function box(x,y,w,h,r,fill,stroke){
  g.beginPath();g.roundRect(x,y,w,h,r);
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=1.2;g.stroke()}
}
function type(value,x,y,size,color='#302d2a',family='Georgia',spec=''){
  g.font=(spec?spec+' ':'')+size+'px '+family;
  g.fillStyle=color;g.fillText(value,x,y);
}
function line(x,y,x2,y2,color,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function image(key,x,y,w,h){
  const im=imgs[key];
  if(im?.naturalWidth)g.drawImage(im,x,y,w,h);
}
function floating(x,y,angle,scale,callback){
  g.save();g.translate(x,y);g.rotate(angle*Math.PI/180);g.scale(scale,scale);
  callback();g.restore();
}
function shadowBox(x,y,w,h,r,fill){
  g.save();g.shadowColor='#3023184a';g.shadowBlur=24;g.shadowOffsetY=11;
  box(x,y,w,h,r,fill);g.restore();
}
function sprite(name,pose,x,feet,w){
  const h=w*(name==='moth'?148/210:144/196);
  g.save();g.imageSmoothingEnabled=false;
  image(name+'-'+pose+'.png',x-w/2,feet-h,w,h);g.restore();
}
function wallpaper(p){
  const night=ramp(p,.74,.97);
  const bg=g.createLinearGradient(0,0,805,555);
  bg.addColorStop(0,'#f8d4b6');bg.addColorStop(.47,'#e9dfcc');bg.addColorStop(1,'#dbb7a7');
  g.fillStyle=bg;g.fillRect(0,0,800,590);
  g.save();g.globalAlpha=.56;
  for(let i=0;i<12;i++){const x=590+i*31;
    line(x,0,x-350,590,'#faf0dc',i%4===0?2:1)}
  g.restore();
  g.fillStyle='rgba(33,34,42,'+(.94*night)+')';g.fillRect(0,0,800,590);
  if(imgs['grain.png']?.naturalWidth){g.save();g.globalAlpha=.15;g.fillStyle=g.createPattern(imgs['grain.png'],'repeat');g.fillRect(0,0,800,590);g.restore()}
}
const mono='monospace',sans='Arial, sans-serif';
function terminal(){
  shadowBox(0,0,408,294,8,'#262723');
  box(0,0,408,294,8,null,'#514d45');line(0,36,408,36,'#56564b');
  for(let i=0;i<3;i++)box(13+i*11,16,5,5,1,['#b88169','#c1aa7f','#899989'][i]);
  type('SLIPNOTE   /   PLAYBACK',119,23,10,'#dcd7c7',mono);
  type('Platform study',18,71,25,'#f0ebde','Georgia','italic');
  image('platform.png',18,86,372,168);
  box(141,226,121,18,2,'#282c26');type('The train pulls in.',149,239,11,'#fcf7e4',sans);
  type('▶',19,278,13,'#ebe4d5',sans);type('00:02.500   /   00:08.000',43,277,10,'#c4c1b3',mono);
}
function cueDesk(s){
  shadowBox(0,0,416,143,5,'#f8f5eb');box(0,0,416,143,5,null,'#938779');
  type('Caption timeline',16,27,20,'#39322e','Georgia','italic');
  type('CUE 02',335,24,10,'#805b4d',mono);line(15,37,400,37,'#c0b8ab');
  for(let k=0;k<=8;k++){const x=20+47*k;line(x,48,x,125,'#dcd5c8');type(String(k)+'s',x,53,8,'#84776a',mono)}
  box(20,65,141,23,2,'#dce1cf');type('The train pulls in.',27,80,11,'#495241',sans);
  const start=20+47*(2.5+.5*s);
  box(start,91,47*(3-.5*s),24,2,'#dcc6b7');type('The doors open.',start+7,107,11,'#603f35',sans);
  const x=20+3*47;line(x,52,x,127,'#ad6348',1.6);box(x-3,49,6,6,0,'#ad6348');
  type((2.5+.5*s).toFixed(3)+' s',318,132,11,'#7e4734',mono);
}
function plate(n,x,y,w,angle,shade=true){
  floating(x,y,angle,1,()=>{
    const h=w*169/120;
    if(shade)shadowBox(0,0,w,h,0,'#f5f1df');
    image('plate-'+n+'.svg',0,0,w,h);
    box(0,0,w,h,0,null,'#948e7a');
  });
}
function castShadow(x,y,r){g.save();g.fillStyle='#30291d22';g.beginPath();g.ellipse(x,y,r,5,0,0,Math.PI*2);g.fill();g.restore()}
function art(p){
  const zoom=ramp(p,0,.23), unfold=ramp(p,.46,.72), close=ramp(p,.74,1), fix=ramp(p,.19,.43);
  const phase=Math.floor(p*104)%2;
  wallpaper(p);
  if(p<.58){
    floating(42-110*zoom-700*unfold,90-53*zoom,-5+4*zoom,1+.2*zoom,terminal);
  }
  // The two leaves share a real hinge after the beetle brings them together.
  const bookX=between(466,400,unfold)+235*zoom*(1-unfold)-110*close, bookY=between(163,107,unfold)+12*close;
  const w=between(187,213,unfold)+18*close;
  const spread=between(50,w,unfold);
  const leftX=bookX-spread, leftY=bookY+between(39,0,unfold);
  const bookAngle=between(11,0,unfold);
  const center=bookX+2;
  if(close>.02){
    const proof=ramp(p,.74,.88);
    g.save();g.globalAlpha=proof;
    box(30,25,740,534,9,'#222526','#82837b');type('FOLDLINE   /   FOLD PROOF',55,57,13,'#d3cec0',mono);
    line(52,74,748,74,'#565850');type('Outer sheet',55,525,17,'#c1beae','Georgia','italic');
    type('08  /  01',645,526,13,'#e5dec4',mono);g.restore();
  }
  if(close<.005){
    plate(8,leftX,leftY,w,between(-16,0,unfold));
    plate(1,bookX,bookY,w,bookAngle);
  }else{
    // Project the left leaf about its right edge. Its back becomes the cover.
    plate(1,bookX,bookY,w,0);
    const vx=Math.cos(Math.PI*close);
    if(Math.abs(vx)>.008){
      g.save();g.translate(center,bookY);g.scale(Math.abs(vx),1);
      plate(vx>0?8:1,vx>0?-w:0,0,w,0,false);
      g.fillStyle='rgba(45,38,36,'+(.27*(1-Math.abs(vx)))+')';
      g.fillRect(vx>0?-w:0,0,w,w*169/120);g.restore();
    }
  }
  const cueX=between(59,72,zoom)-710*unfold, cueY=between(370,291,zoom)+24*unfold;
  floating(cueX,cueY,between(-2,0,zoom),1+.44*zoom,()=>cueDesk(fix));
  if(unfold<1){
    const step=ramp(p,.015,.21);
    const x=cueX+(1+.44*zoom)*between(113,138.5+23.5*fix,step);
    const feet=cueY-5+step*90*(1+.44*zoom)-94*Math.sin(Math.PI*step)-Math.abs(Math.sin(fix*5*Math.PI))*7;
    sprite('moth',phase,x,feet,between(81,109,zoom));
  }
  const bx=between(bookX+110,bookX-102,unfold)+close*238;
  const by=bookY-1+(1-unfold)*21-Math.sin(Math.PI*unfold)*86-Math.abs(Math.sin(close*Math.PI*3))*16;
  castShadow(bx,bookY+4,21);sprite('beetle',phase,bx,by,between(83,104,unfold));
  if(p>.22&&p<.45){
    const x=cueX+(1+.44*zoom)*(133+23.5*fix), y=cueY+124;
    g.save();g.translate(x+19,y+4);g.beginPath();g.moveTo(0,0);g.lineTo(3,24);g.lineTo(9,17);g.lineTo(15,26);g.lineTo(20,23);g.lineTo(14,15);g.lineTo(23,13);g.closePath();g.fillStyle='#302b28';g.fill();g.strokeStyle='#fff8eb';g.stroke();g.restore();
  }
  // A brief diagonal pixel wipe carries the edit into the bindery.
  if(p>.48&&p<.59){
    const sweep=(p-.48)/.11*1.48-.23;
    for(let y=0;y<590;y+=22)for(let x=0;x<800;x+=22){
      const offset=(x/800*.73+y/590*.27)-sweep;
      const alpha=Math.max(0,1-Math.abs(offset)/.13);
      if(alpha>0){g.fillStyle='rgba(111,124,155,'+alpha*.85+')';g.fillRect(x,y,22,22)}
    }
  }
}
function draw(){
  const scale=Math.min(2,window.devicePixelRatio||1)*canvas.clientWidth/800;
  const width=Math.round(800*scale),height=Math.round(590*scale);
  if(width<1)return;
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  g.setTransform(width/800,0,0,height/590,0,0);art(position);
}
const buttons=stations.map((s,i)=>{
  const b=document.createElement('button');b.type='button';b.title=tr(s);b.setAttribute('aria-label',b.title);
  b.addEventListener('click',()=>{
    if(reduced.matches||smallLandscape.matches){set(marks[i]);return}
    const section=$('.runway'), pin=$('.pin');
    const top=window.scrollY+section.getBoundingClientRect().top-parseFloat(getComputedStyle(pin).top);
    window.scrollTo({top:top+marks[i]*(section.offsetHeight-pin.offsetHeight),behavior:'instant'});
  });
  $('#dots').append(b);return b;
});
function set(p){
  position=clamp(p);canvas.dataset.position=position.toFixed(4);draw();
  const i=position<.16?0:position<.53?1:position<.84?2:3;
  if(i!==selected){selected=i;$('#reel').textContent='0'+(i+1)+' / 04';$('#beat').textContent=tr(stations[i]);$('#windowName').textContent=stations[i].win;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))}
}
function measure(){
  tick=false;
  const r=$('.runway'),pin=$('.pin'),span=r.offsetHeight-pin.offsetHeight;
  if(reduced.matches||smallLandscape.matches||span<=0){set(position);return}
  set((parseFloat(getComputedStyle(pin).top)-r.getBoundingClientRect().top)/span);
}
function schedule(){if(!tick){tick=true;requestAnimationFrame(measure)}}
for(const name of names){const im=new Image();imgs[name]=im;im.onload=schedule;im.src=name}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);schedule();
try{
  const state=JSON.parse(sessionStorage.getItem('desktop-pixel-scroll'));
  if(state?.url===location.href){sessionStorage.removeItem('desktop-pixel-scroll');requestAnimationFrame(()=>scrollTo(0,state.y))}
}catch{}
const release='https://github.com/leoguolabs/codex-film-studio/releases/download/desktop-pixel-theatre-screening-v1/';
const players=[...document.querySelectorAll('video,audio')];
players.forEach(player=>player.addEventListener('play',()=>players.forEach(other=>{if(other!==player)other.pause()})));
document.querySelectorAll('[data-seek]').forEach(button=>button.addEventListener('click',()=>{
  const v=button.closest('article').querySelector('video');
  function seek(){v.currentTime=Number(button.dataset.seek);v.play().catch(()=>{})}
  if(v.readyState>=1)seek();else{v.addEventListener('loadedmetadata',seek,{once:true});v.load()}
}));
const notes=[
  tr({
    en:'Felt piano, dry Wurlitzer and a small square-wave reply. Music generated by Google Gemini.',
    zh:'毛毡钢琴、干净的 Wurlitzer 电钢琴，还有一句方波应答。Google Gemini 配乐。',
    ja:'フェルトピアノ、乾いたウーリッツァー、小さな矩形波の応答。音楽は Google Gemini で生成。',
    hi:'फ़ेल्ट पियानो, सूखा वर्लिट्ज़र और एक छोटा स्क्वेयर-वेव उत्तर। संगीत Google Gemini द्वारा निर्मित।',
  }),
  tr({
    en:'OwlishMedia’s CC0 finger snap and tap meet synthesized wingbeats and tiny landing tones.',
    zh:'OwlishMedia 的 CC0 响指和轻敲录音，叠上合成的振翅与落地音。',
    ja:'OwlishMedia の CC0 指パッチンとタップ音に、合成した羽音と小さな着地音を重ねています。',
    hi:'OwlishMedia के CC0 फ़िंगर स्नैप और टैप संश्लेषित पंखों की फड़फड़ाहट और हल्की लैंडिंग ध्वनियों से मिलते हैं।',
  }),
  tr({
    en:'Nylon-string guitar and Rhodes chords keep time as the pages turn. Music generated by Google Gemini.',
    zh:'尼龙弦吉他与 Rhodes 电钢琴和弦，给翻页留出拍点。Google Gemini 配乐。',
    ja:'ナイロン弦ギターとローズピアノの和音がページをめくる拍子を刻みます。音楽は Google Gemini で生成。',
    hi:'नायलॉन-स्ट्रिंग गिटार और रोड्स कॉर्ड्स पन्ने पलटने की लय बनाए रखते हैं। संगीत Google Gemini द्वारा निर्मित।',
  }),
  tr({
    en:'Isolated synthetic beetle steps, key presses, slides and paper creases from the final mix.',
    zh:'从成片混音里分出的合成音效：甲虫脚步、按键、滑动和折纸声。',
    ja:'最終ミックスから分離した合成効果音：甲虫の足音、打鍵、スライド、紙の折り目。',
    hi:'अंतिम मिक्स से अलग किए गए सिंथेटिक भृंग के कदम, कुंजी दबाने, खिसकने और कागज़ मोड़ने की आवाज़ें।',
  })
];
const audio=$('audio'),tracks=[...document.querySelectorAll('[data-track]')];
let choice=0;
function choose(i,play){
  const same=choice===i&&audio.hasAttribute('src');choice=i;
  if(!same)audio.src=release+tracks[i].dataset.track;
  tracks.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));$('#track-note').textContent=notes[i];
  if(play){if(same&&!audio.paused)audio.pause();else audio.play().catch(()=>{})}
}
for(const evt of ['play','pause','ended'])audio.addEventListener(evt,()=>tracks.forEach((b,i)=>b.querySelector('.playglyph').textContent=(i===choice&&!audio.paused)?'Ⅱ':'▷'));
tracks.forEach((b,i)=>b.addEventListener('click',()=>choose(i,true)));choose(0,false);
