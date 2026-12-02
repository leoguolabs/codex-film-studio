const art = document.querySelector('.engraving');
const canvas = document.querySelector('#stage');
const ctx = canvas.getContext('2d');
const journey = document.querySelector('#overture');
const pin = journey.querySelector('.pin');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [
  {at:0, x:2000,y:290, width:3010,height:3480, en:['One turn.','A tune.','One brass key, six tiny workshops. Turn it and a dancer rises onto her toes.','Wind-up music box'],zh:['一转，','成曲。','一把黄铜钥匙，六个小工位。齿轮在盒子里接过发条的力气，舞者踮起了脚尖。','发条八音盒']},
  {at:.25,x:1290,y:265,width:940,height:660,en:['Wind the','spring.','The key winds a ribbon of steel. Watch how much spring fits inside one brass barrel.','Spring barrel'],zh:['把力气','卷起来。','钥匙拧紧一条薄钢带。一圈贴着一圈，刚才那一转就存在这个小桶里。','发条盒']},
  {at:.49,x:2095,y:255,width:890,height:665,en:['Pass the','turn.','One wheel catches the next. Two neighbours always turn in opposite directions.','Gear train'],zh:['齿轮','接班。','大轮咬住小轮，一只顺时针，下一只就逆时针。看它们把这一转传下去。','传动齿轮组']},
  {at:.73,x:2802,y:970,width:870,height:690,en:['Pluck a','note.','A pin lifts one steel tooth. The music starts when the pin lets go.','Pin and steel comb'],zh:['拨响','钢齿。','销钉托起一枚钢齿，又从齿尖滑过。声音就从松手的那一刻冒出来。','销钉与音梳']},
  {at:1,x:2010,y:270,width:2950,height:3480,en:['Let her','dance.','The little jobs add up. Step back and listen to the whole music box.','The clockwork orchestra'],zh:['舞者','登场。','工位还在忙，盒盖前的小舞者已经转起圈来。放映室里，可以听见整只八音盒。','发条乐团']}
];
const wheels=[['brass',1884,287,250,1],['coral',2075,287,230,-24/22],['pinion',2245,304,192,24/18],['teal',2373,296,140,-2]];
const plateFiles={cabinet:'cabinet.webp',dancer:'dancer.webp',key:'key.webp',comb:'comb-cycle.webp',brass:'gear-brass.webp',coral:'gear-coral.webp',pinion:'gear-pinion.webp',teal:'gear-teal.webp'};
const images={};
function loadPlate(url) { return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url;}); }
let ready=false,scheduled=false,progress=0,index=-1,language='zh';
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>n*n*(3-2*n);
const blend=(a,b,u)=>a+(b-a)*u;
function route(){
  const i=stops.findIndex(s=>s.at>=progress);
  const b=stops[Math.max(i,0)],a=stops[Math.max(i-1,0)];
  const raw=a===b?0:clamp((progress-a.at)/(b.at-a.at));
  return {a,b,u:ease(clamp((raw-.12)/.78)),nearest:raw<.52?Math.max(i-1,0):i};
}
function describe(next){
  index=next;const copy=stops[next][language];
  for(const [i,id] of ['line1','line2','deck','part'].entries())document.getElementById(id).textContent=copy[i];
  document.querySelector('#figure').textContent='FIG. '+String(next+1).padStart(2,'0');
  buttons.forEach((b,i)=>{b.setAttribute('aria-label',stops[i][language][3]);b.title=stops[i][language][3];b.setAttribute('aria-current',String(i===next));});
}
function spring(p){
  const paths=new Path2D(), turns=3.1+1.25*Math.sin(p*Math.PI)**2;
  for(let i=0;i<=145;i++){const u=i/145,theta=-Math.PI/2+(1-u)*(turns*2*Math.PI+4.2*p),r=11+130*u,x=1290+Math.cos(theta)*r,y=275+Math.sin(theta)*r;if(i===0)paths.moveTo(x,y);else paths.lineTo(x,y);}
  ctx.lineCap='round';ctx.strokeStyle='#1d2030';ctx.lineWidth=13;ctx.stroke(paths);ctx.strokeStyle='#f8cbba';ctx.lineWidth=7;ctx.stroke(paths);
}
function paint(){
  scheduled=false;
  const rect=journey.getBoundingClientRect(), span=Math.max(1,rect.height-pin.clientHeight);
  progress=clamp(-rect.top/span);
  const {a,b,u,nearest}=route();
  if(nearest!==index)describe(nearest);
  if(!ready)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,window.devicePixelRatio||1);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  const v=reduced.matches?(nearest===stops.indexOf(a)?0:1):u;
  const scales=[a,b].map(s=>Math.min(w/s.width,h/s.height));
  const scale=Math.exp(blend(Math.log(scales[0]),Math.log(scales[1]),v));
  const p=reduced.matches?stops[nearest].at:progress;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.translate(-blend(a.x,b.x,v),-blend(a.y,b.y,v));
  ctx.drawImage(images.cabinet,580,-1390,2880,3380);
  spring(p);
  wheels.forEach(([name,x,y,size,k])=>{ctx.save();ctx.translate(x,y);ctx.rotate((p*7.5*Math.PI*k)+(k<0?.122:0));ctx.drawImage(images[name],-size/2,-size/2,size,size);ctx.restore();});
  const frame=Math.round(p*110)%20;ctx.drawImage(images.comb,(frame%4)*500,Math.floor(frame/4)*250,500,250,2618,825,500,390);
  ctx.save();ctx.translate(721,286);ctx.scale(.66,.66*(.32+.68*Math.abs(Math.cos(p*16))));ctx.drawImage(images.key,-126,-67,311,134);ctx.restore();
  ctx.save();ctx.translate(2120,-142);ctx.scale(.45+.55*Math.abs(Math.cos(p*21)),1);ctx.drawImage(images.dancer,1825-2120,-706+142,587,615);ctx.restore();
}
function requestPaint(){if(!scheduled){scheduled=true;requestAnimationFrame(paint);}}
const buttons=stops.map(s=>{const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>{const rect=journey.getBoundingClientRect();window.scrollTo({top:scrollY+rect.top+s.at*(rect.height-pin.clientHeight),behavior:'instant'});});document.querySelector('#stops').append(b);return b;});
export function setStageLanguage(lang){
  language=lang;
  canvas.setAttribute('aria-label',lang==='en'?'A cutaway music box with a spring barrel, meshing gears, a steel comb and a dancer.':'剖开的八音盒里，微型工人照看发条、齿轮和音梳。');
  document.querySelector('#stops').setAttribute('aria-label',lang==='en'?'Stations inside the box':'剖面中的工位');describe(Math.max(index,0));
}
window.addEventListener('scroll',requestPaint,{passive:true});new ResizeObserver(requestPaint).observe(art);reduced.addEventListener('change',requestPaint);
Promise.all(Object.entries(plateFiles).map(async([key,url])=>{images[key]=await loadPlate(url);})).then(()=>{ready=true;paint();art.classList.add('ready');}).catch(()=>art.classList.add('static'));
paint();
