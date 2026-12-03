// The outside water, the print in the wing, and the three anatomical mattes
// are separate plates from The Shortest Sea. Scroll is the exposure clock.
const section = document.querySelector('#exposure');
const room = section.querySelector('.room');
const canvas = section.querySelector('canvas');
const ctx = canvas.getContext('2d');
const matte = document.createElement('canvas');
const ink = matte.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [0, .49, 1];
const tabs = [...section.querySelectorAll('[data-stop]')];
const captions = [...section.querySelectorAll('.exposure-copy')];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
function develop(a, b, value) {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const assets = [
  'battery-water.webp', 'brooklyn-silver.webp', 'brooklyn-after-dark.webp',
  'far-wing.webp', 'gull-body.webp', 'near-wing.webp'
];
let plates;
let queued = false;
let lastStop = -1;
function cover(image, w, h, focus) {
  const k = Math.max(w / image.width, h / image.height);
  return [(w - image.width*k)*focus, (h - image.height*k)*.52, image.width*k, image.height*k];
}
function expose(context, image, box, opacity = 1) {
  context.globalAlpha = opacity;
  context.drawImage(image, ...box);
  context.globalAlpha = 1;
}
function pose(context, image, x, y, scale, angle, stretch) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.rotate(angle);
  context.translate(53, 37);
  context.scale(1, stretch);
  context.drawImage(image, -578, -342, 1000, 520);
  context.restore();
}
function print(progress, w, h, density) {
  const [water, silver, night, farWing, body, nearWing] = plates;
  const compact = w/h < 1.1;
  const push = develop(.15, .87, progress);
  const join = develop(.38, .89, progress);
  const centerX = w*lerp(compact ? .53 : .70, .49, push);
  const centerY = h*lerp(compact ? .57 : .46, .52, push);
  const span = (compact ? w*1.06 : Math.min(w*.70,h*1.45))*lerp(1,3.95,push);
  const scale = span/1000;
  const full = cover(night,w,h,.56);
  const innerWidth = span*2.1;
  const inner = [centerX - innerWidth*(.51+.06*progress),centerY-innerWidth*.193,innerWidth,innerWidth*night.height/night.width];
  const registered = inner.map((n,i)=>lerp(n,full[i],join));
  ctx.setTransform(density,0,0,density,0,0);
  expose(ctx,water,cover(water,w,h,.54-progress*.09));
  expose(ctx,night,full,develop(.60,.96,progress));
  ink.setTransform(1,0,0,1,0,0);
  ink.clearRect(0,0,matte.width,matte.height);
  ink.setTransform(density,0,0,density,0,0);
  const beat = Math.sin(progress*11.4)*(1-develop(.46,.70,progress));
  pose(ink,farWing,centerX,centerY,scale,-beat*.05,1-beat*.26);
  pose(ink,body,centerX,centerY,scale,0,1);
  pose(ink,nearWing,centerX,centerY,scale,beat*.05,1+beat*.32);
  ink.globalCompositeOperation='source-in';
  ink.fillStyle='#282c2c';
  ink.fillRect(0,0,w,h);
  ink.globalCompositeOperation='source-atop';
  expose(ink,silver,registered);
  expose(ink,night,registered,.40+.60*develop(.12,.77,progress));
  ink.globalCompositeOperation='source-over';
  ctx.globalAlpha=1-develop(.87,1,progress);
  ctx.drawImage(matte,0,0,w,h);
  ctx.globalAlpha=1;
}
function update() {
  queued=false;
  const w=room.clientWidth,h=room.clientHeight;
  const distance=Math.max(1,section.offsetHeight-h);
  const progress=clamp(-section.getBoundingClientRect().top/distance);
  const stop=progress<.28 ? 0 : progress<.73 ? 1 : 2;
  const visual=motion.matches ? stops[stop] : progress;
  if (plates && ctx && ink) {
    const density=Math.min(window.devicePixelRatio || 1,1.5,2200/w);
    const width=Math.round(w*density), height=Math.round(h*density);
    if(canvas.width!==width||canvas.height!==height) {
      canvas.width=matte.width=width;
      canvas.height=matte.height=height;
    }
    print(visual,w,h,density);
    canvas.classList.add('ready');
  }
  room.style.setProperty('--exposure',progress.toFixed(4));
  if(stop!==lastStop){
    room.dataset.exposure=String(stop);
    for (const [i,tab] of tabs.entries()) tab.setAttribute('aria-pressed',String(i===stop));
    for (const [i,part] of captions.entries()) part.inert=i!==stop;
    lastStop=stop;
  }
}
function requestPrint(){if(!queued){queued=true;requestAnimationFrame(update)}}
for (const [i,tab] of tabs.entries()) tab.addEventListener('click',()=>{
  const distance=section.offsetHeight-room.clientHeight;
  window.scrollTo({top:scrollY+section.getBoundingClientRect().top+Math.round(distance*stops[i]),behavior:motion.matches?'instant':'smooth'});
});
addEventListener('scroll',requestPrint,{passive:true});
addEventListener('resize',requestPrint);
motion.addEventListener('change',requestPrint);
requestPrint();
if(ctx&&ink){
  Promise.all(assets.map(src=>new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=new URL(src,import.meta.url);
  }))).then(images=>{plates=images;requestPrint()}).catch(()=>room.classList.add('still-exposure'));
}
