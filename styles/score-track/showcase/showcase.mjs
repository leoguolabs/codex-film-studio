const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const assetVersion = new URL(import.meta.url).search;
const htmlLang = {en:'en', zh:'zh-CN', ja:'ja', hi:'hi'};
const say = (en, zhText, jaText = en, hiText = en) => ({en, zh:zhText, ja:jaText, hi:hiText})[lang] ?? en;
function initialLang() {
  const q = params.get('lang');
  if (['en','zh','ja','hi'].includes(q)) return q;
  try { const s = localStorage.getItem('film-studio-language'); if (['en','zh','ja','hi'].includes(s)) return s; } catch {}
  return 'en';
}
let lang = initialLang();
const translations = [...document.querySelectorAll('[data-zh]')].map(node => [node, node.textContent]);
const release = 'https://github.com/leoguolabs/codex-film-studio/releases/download/score-track-clockmakers-run-v1/';
const files = {clean:'the-clockmakers-run-steep-cut.mp4', proof:'the-clockmakers-run-steep-review.mp4'};
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const film = $('film'), audio = document.querySelector('audio');
let take, studies, ride, scheduled = false;

function translate(updateURL = false) {
  document.documentElement.lang = htmlLang[lang];
  document.title = say('Score Track · The Clockmaker’s Run', '乐谱轨道 · 钟表匠的疾驰', 'スコア・トラック · 時計職人の疾走', 'स्कोर ट्रैक · घड़ीसाज़ की दौड़');
  for (const [node, en] of translations) node.textContent = lang === 'en' ? en : (node.dataset[lang] ?? en);
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  for (const link of document.querySelectorAll('.library')) link.href = '../../../?lang=' + lang + '#library';
  $('playhead').setAttribute('aria-label', say('Contact frame, use the arrow keys to step', '落轨画面，按方向键逐帧移动', '着地フレーム。矢印キーで1フレームずつ移動', 'संपर्क फ़्रेम, आगे-पीछे करने के लिए तीर कुंजियाँ दबाएँ'));
  film.setAttribute('aria-label', say('The Clockmaker’s Run, English film', '钟表匠的疾驰，英语短片', '時計職人の疾走（英語短編映画）', 'द क्लॉकमेकर्स रन, अंग्रेज़ी फ़िल्म'));
  try { localStorage.setItem('film-studio-language', lang); } catch {}
  if (updateURL) { const url = new URL(location.href); url.searchParams.set('lang', lang); history.replaceState(null, '', url); }
  drawStudy(); queuePaint();
}
for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => { lang = b.dataset.lang; translate(true); });
for (const button of document.querySelectorAll('[data-edition]')) {
  button.addEventListener('click',()=>{
    if(button.getAttribute('aria-pressed')==='true')return;
    const wasPlaying=!film.paused, at=film.currentTime;
    document.querySelectorAll('[data-edition]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const path=release+files[button.dataset.edition]; $('direct').href=path;
    film.onloadedmetadata=()=>{if(Number.isFinite(at))film.currentTime=Math.min(at,film.duration||at);};
    film.src=path; film.load(); if(wasPlaying)film.play().catch(()=>{});
  });
}
film.addEventListener('play',()=>audio.pause());audio.addEventListener('play',()=>film.pause());

function surface(canvas) {
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,window.devicePixelRatio||1);
  if(w<1||h<1)return null;
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  return {ctx,w,h};
}
function stroke(ctx,coordinates,color,width) {
  ctx.beginPath();for(const [i,[x,y]] of coordinates.entries()){if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function ring(c,x,y,r,color,width=1) {
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function dial(c,x,y,r,seconds) {
  c.save();c.translate(x,y);c.lineCap='round';
  // The crown, minute track and three hands read as a watch at both scales.
  ring(c,0,-r*1.14,r*.105,'#555344',1.4);
  c.fillStyle='#575448';c.fillRect(-r*.055,-r*1.055,r*.11,r*.085);
  ring(c,0,0,r,'#262620',2.0);ring(c,0,0,r*.955,'#565649',.85);
  ring(c,0,0,r*.79,'#aaa898',.6);
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30-Math.PI/2,major=i%5===0;
    const from=r*(major?.84:.896),to=r*.925;
    stroke(c,[[from*Math.cos(a),from*Math.sin(a)],[to*Math.cos(a),to*Math.sin(a)]],'#34352c',major?1.7:.8);
  }
  c.fillStyle='#37382e';c.textAlign='center';c.textBaseline='middle';c.font='italic '+r*.16+'px Georgia';
  for(const [s,xx,yy] of [['XII',0,-.65],['III',.65,0],['VI',0,.65],['IX',-.65,0]]) c.fillText(s,xx*r,yy*r);
  function hand(angle,len,tail,color,width){const a=angle-Math.PI/2;stroke(c,[[-tail*Math.cos(a),-tail*Math.sin(a)],[len*Math.cos(a),len*Math.sin(a)]],color,width);}
  const sec=seconds,minute=59+sec/60;
  hand((11+minute/60)*Math.PI/6,r*.43,r*.09,'#23231d',r*.045);
  hand(minute*Math.PI/30,r*.69,r*.12,'#302e26',r*.025);
  hand(sec*Math.PI/30,r*.815,r*.17,'#a14e37',1.4);
  c.beginPath();c.arc(0,0,Math.max(2.3,r*.04),0,2*Math.PI);c.fillStyle='#9c422e';c.fill();c.restore();
}
// The runner and the clockmaker use the outlines from the film. The knees,
// coat and scarf follow the recorded compression and flight of each pose.
function contours(ctx, paths, angle, compression = 0, flight = 0) {
  ctx.save();
  ctx.rotate(angle);
  for (const path of paths) {
    const vertices = path.points.slice();
    for (const [offset, amount] of [[path.compression, compression], [path.flight, flight]]) {
      if (!offset || !amount) continue;
      for (let k = 0; k < vertices.length; k++) vertices[k] += amount * offset[k % offset.length];
    }
    ctx.beginPath();
    ctx.moveTo(vertices[0], vertices[1]);
    for (let k = 2; k < vertices.length; k += 2) ctx.lineTo(vertices[k], vertices[k + 1]);
    if (path.closed) ctx.closePath();
    if (path.width) {
      ctx.lineWidth = path.width; ctx.strokeStyle = path.color; ctx.stroke();
    } else {
      ctx.fillStyle = path.color; ctx.fill();
    }
  }
  ctx.restore();
}
function drawRider(ctx, x, y, scale, pose) {
  const [, , , blade, body, compression, flight, ...scarf] = pose;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  contours(ctx, ride.runner, blade);
  contours(ctx, ride.rider, body, compression, flight);
  for (const [j, color] of ['#d75d3c', '#1e9566', '#3e8ccf'].entries()) {
    ctx.save();
    ctx.translate(scarf[j * 3], scarf[j * 3 + 1]); ctx.rotate(scarf[j * 3 + 2]);
    ctx.fillStyle = color; ctx.fillRect(-3, -3, 6, 6);
    ctx.restore();
  }
  ctx.restore();
}
function paint() {
  scheduled=false;if(!ride)return;
  const surfaceInfo=surface($('course')); if(!surfaceInfo)return;
  const {ctx:c,w,h}=surfaceInfo,run=$('overture'),stage=document.querySelector('.stage');
  const progress=reduce.matches?0:Math.min(1,Math.max(0,-run.getBoundingClientRect().top/Math.max(1,run.offsetHeight-stage.offsetHeight)));
  const i=Math.round(progress*(ride.frames.length-1)),[x,y,t]=ride.frames[i];
  stage.style.setProperty('--travel',(progress*100)+'%');
  const small=w<=720,scale=small?Math.min(w/670,h/850):Math.min(w/1490,h/860);
  const ax=w*(small?.44:.485),ay=h*(small?.77:.715);
  const project=(p,dx=0,dy=0)=>[ax+(p[0]+dx-x)*scale,ay+(p[1]+dy-y)*scale];
  // Five faint ruled lines hold the measured rails on the same printed sheet.
  const top=h*(small?.79:.74);
  for(let n=0;n<5;n++)stroke(c,[[0,top+n*6],[w,top+n*6]],'#d7d3c6',.65);
  dial(c,w*(small?.80:.81),h*(small?.62:.295),Math.min(w*(small?.10:.079),h*(small?.085:.14)),t);
  c.lineCap='round';c.lineJoin='round';
  for(const r of ride.rails){
    const offset=r.d?.[i]||[0,0],p=r.p;
    if(project(p[0])[0]>w+25||project(p.at(-1))[0]<-25)continue;
    stroke(c,p.map(v=>project(v,...offset)),'#262720',Math.max(1.8,5.2*scale));
  }
  // A few printed performance marks belong to the rail, so they travel with it.
  c.fillStyle='#4e4e41';c.textAlign='left';c.font='italic '+(small?18:26)+'px Georgia';
  for(const [px,py,label] of [[425,312,'p'],[1960,399,'♪'],[4800,1530,'mf'],[10030,1260,'f']]){
    const [lx,ly]=project([px,py]);if(lx>-25&&lx<w+25)c.fillText(label,lx,ly+22);
  }
  drawRider(c,ax,ay,scale,ride.frames[i]);
}
function queuePaint(){if(!scheduled){scheduled=true;requestAnimationFrame(paint);}}
async function loadRide(){
  const response=await fetch('art/ride.json'+assetVersion);
  if(!response.ok)throw new Error('The course could not be loaded.');
  ride=await response.json();document.documentElement.classList.add('ready');queuePaint();
}
function drawStudy(){
  if(!take)return;
  const i=+$('playhead').value, offset=i-6;
  $('detail').style.backgroundImage='url(art/'+take.id+'.webp)';
  $('detail').style.backgroundPosition=(i/12*100)+'% center';
  $('angle').textContent=Math.abs(take.angle)+'°';
  $('frame-label').value=say('Frame ','帧 ','フレーム ','फ़्रेम ')+(take.frame+offset)+' / '+(take.pts+offset*1001/60000).toFixed(3)+' s';
  $('playhead').setAttribute('aria-valuetext',$('frame-label').value);
  const s=surface($('wave'));if(!s)return;
  const {ctx:c,w,h}=s,windowTime=12*1001/60000,center=h/2;
  const visible=take.wave.slice(54,126),max=Math.max(...visible,.01);
  for(let j=0;j<visible.length;j++){
    const amp=visible[j]/max*(h*.31),x=j*w/(visible.length-1);
    stroke(c,[[x,center-amp],[x,center+amp]],'#817f72',Math.max(1,w/110));
  }
  stroke(c,[[w/2,4],[w/2,h-4]],'#25261f',1.6);
  const at=w*(.5+(take.onset-take.pts)/windowTime);
  stroke(c,[[at,4],[at,h-4]],'#9c422e',2);
}
for(const b of document.querySelectorAll('[data-take]'))b.addEventListener('click',()=>{
  if(!studies)return;take=studies.find(item=>item.id===b.dataset.take);
  document.querySelectorAll('[data-take]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  $('playhead').value=6;drawStudy();
});
$('playhead').addEventListener('input',drawStudy);
addEventListener('scroll',queuePaint,{passive:true});addEventListener('resize',()=>{queuePaint();drawStudy();});
reduce.addEventListener('change',queuePaint);
translate();loadRide().catch(()=>{});
fetch('art/contacts.json'+assetVersion).then(r=>r.json()).then(data=>{studies=data;take=data.find(d=>d.id==='crest');drawStudy();});
