// One physical sheet. Marks use page coordinates; the camera samples the finished sheet.
import { createCanvas } from '@napi-rs/canvas';
import fs from 'node:fs';
import { W, H, C, paperTexture, clamp, ease } from './material.mjs';

function random(seed, index) {
  let bits = Math.imul(seed + 839, 0x1f1f1f1f) ^ Math.imul(index + 927, 0x45d9f3b);
  bits = Math.imul(bits ^ (bits >>> 16), 0x45d9f3b);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
}

function field(x, y, seed) {
  const ix=Math.floor(x), iy=Math.floor(y), u=ease(x-ix), v=ease(y-iy);
  const a=random(ix+seed,iy), b=random(ix+1+seed,iy);
  const c=random(ix+seed,iy+1), d=random(ix+1+seed,iy+1);
  return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
}

function progress(frame, timing) {
  if (timing == null) return 1;
  if (!Array.isArray(timing) || timing.length !== 2 || !timing.every(Number.isFinite) || timing[1] <= timing[0])
    throw Error('A page timing needs [start, finish] in local frames');
  return clamp((frame - timing[0]) / (timing[1] - timing[0]));
}

function trace(ctx, points, closed = false) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  if (closed) ctx.closePath();
}

function lengths(points) {
  let size = 0;
  const distances = points.slice(1).map(([x, y], i) => {
    const d = Math.hypot(x - points[i][0], y - points[i][1]);
    size += d;
    return d;
  });
  return { distances, size };
}

// Cut by travelled distance. The partial frame ends under the moving tip.
function pencil(ctx, points, color, width, seed, fraction, pressure = .94) {
  if (fraction <= 0) return;
  const { distances, size } = lengths(points);
  let walked = 0;
  ctx.strokeStyle = color;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (let i = 0; i < distances.length && walked < size * fraction; i++) {
    const d = distances[i];
    if (!d) continue;
    const [x, y] = points[i], dx = points[i+1][0] - x, dy = points[i+1][1] - y;
    const steps = Math.max(1, Math.ceil(d / 4));
    ctx.beginPath();
    ctx.moveTo(x, y);
    const end = Math.min(1, (size * fraction - walked) / d);
    for (let j = 1; j <= Math.ceil(steps * end); j++) {
      const u = Math.min(j / steps, end);
      const ripple = Math.sin(u * Math.PI) * Math.sin((walked + u*d) / 7 + seed) * Math.min(.7, width*.17);
      ctx.lineTo(x + dx*u - dy/d*ripple, y + dy*u + dx/d*ripple);
    }
    ctx.globalAlpha = pressure;
    ctx.lineWidth = width * (.90 + .13*Math.sin(walked/14 + seed));
    ctx.stroke();
    walked += d;
  }
  ctx.globalAlpha = 1;
}

// Intersect each angled pass with the silhouette. Turnarounds overrun the edge
// by a little. Concavities create separate spans, so a gap stays uncoloured.
function hatch(ctx, mark, fraction, erase = false) {
  if (fraction <= 0) return;
  const seed = mark.seed ?? 1, angle = mark.angle ?? (.34 + random(seed, 17)*.46);
  const cs = Math.cos(angle), sn = Math.sin(angle);
  const pts = mark.points.map(([x,y]) => [x*cs + y*sn, y*cs - x*sn]);
  const ys = pts.map(p => p[1]), top = Math.min(...ys), bottom = Math.max(...ys);
  const tip = mark.tip ?? 5, pitch = tip * .69, passes = [];
  if (!Number.isFinite(tip) || tip <= 0) throw Error('Crayon tip must be positive');
  let total = 0;
  for (let i=0, y=top+Math.min((bottom-top)/2,pitch*.25); y<bottom; i++) {
    const hits = [];
    for (let j=0; j<pts.length; j++) {
      const a=pts[j], b=pts[(j+1)%pts.length];
      if ((a[1]<=y && y<b[1]) || (b[1]<=y && y<a[1]))
        hits.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
    }
    hits.sort((a,b)=>a-b);
    for (let j=0; j+1<hits.length; j+=2) {
      const over = mark.overrun ?? tip*.38;
      let start=hits[j]-over*random(seed,i+19), end=hits[j+1]+over*random(seed,i+67);
      if (i%2) [start,end]=[end,start];
      const span=Math.abs(end-start);
      passes.push({start,end,y,span,i});
      total+=span;
    }
    y+=pitch*(.80+random(seed,i)*.40);
  }
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle=mark.fill;
  ctx.lineCap='round';
  let remaining=total*fraction;
  for (const {start,end,y,span,i} of passes) {
    if (remaining<=0 || span===0) continue;
    const portion=Math.min(1,remaining/span), count=Math.max(2,Math.ceil(span/7));
    const w=tip*(.86+.28*random(seed,i+103));
    const pressure=clamp((mark.pressure??.81)*(.83+.28*random(seed,i+307)));
    const wave=x=>Math.sin(x/29+i*.29+seed)*tip*.11 + Math.sin(x/11+seed+i)*tip*.05;
    // A broad side and a narrower pressure ridge run down the same mark.
    for (const [offset,width,alpha] of [[0,w,pressure],[w*.15,w*.30,pressure*.27]]) {
      ctx.beginPath();
      ctx.moveTo(start,y+wave(start)+offset);
      for(let j=1;j<=Math.ceil(portion*count);j++){
        const x=start+(end-start)*Math.min(j/count,portion);
        ctx.lineTo(x,y+wave(x)+offset);
      }
      ctx.lineWidth=width;ctx.globalAlpha=erase?1:alpha;ctx.stroke();
    }
    remaining-=span;
  }
  ctx.restore();
}

function pigment(ctx, mark, frame) {
  const form=mark.type==='form';
  if (!form && mark.type!=='line') throw Error('Page marks accept form or line');
  if (!Array.isArray(mark.points) || mark.points.length<(form?3:2) ||
      !mark.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))
    throw Error('A page mark needs finite point pairs');
  const outline=progress(frame,mark.draw);
  const colour=progress(frame,mark.colour ?? mark.draw);
  if (form && mark.fill && colour>0) {
    if(mark.knockout){
      ctx.save();ctx.globalCompositeOperation='destination-out';
      if(colour===1){trace(ctx,mark.points,true);ctx.fill();}
      else hatch(ctx,mark,colour,true);
      ctx.restore();
    }
    hatch(ctx,mark,colour);
  }
  if (mark.stroke !== null)
    pencil(ctx,form?[...mark.points,mark.points[0]]:mark.points,
      mark.stroke??C.ink,mark.width??1.8,mark.seed??1,outline,mark.linePressure??.96);
}

function wetBrush(ctx, wash, frame, width) {
  const amount=progress(frame,wash.draw);
  if(amount<=0) return;
  const bands=wash.bands??6;
  if (!Number.isSafeInteger(bands) || bands<1 || bands>128) throw Error('Wash bands must be between 1 and 128');
  const [x,y,w,h]=wash.bounds??[0,0,width,width*H/W];
  if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0) throw Error('Wash needs positive bounds');
  ctx.save();
  if(wash.points){
    if(!Array.isArray(wash.points)||wash.points.length<3||
       !wash.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))
      throw Error('A wash boundary needs at least three finite point pairs');
    // The damp edge travels a little farther along some fibres. Sample long
    // edges too, so a four-corner wash can feather as well as a curved pool.
    const fringe=[];
    for(let i=0;i<wash.points.length;i++){
      const a=wash.points[i],b=wash.points[(i+1)%wash.points.length];
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      if(!len)continue;
      const n=Math.max(1,Math.ceil(len/1.4));
      for(let k=0;k<n;k++){
        const u=k/n,px=a[0]+dx*u,py=a[1]+dy*u;
        const fuzz=(field(px*.75,py*.75,wash.seed??1)-.5)*1.65;
        fringe.push([px-dy/len*fuzz,py+dx/len*fuzz]);
      }
    }
    if(fringe.length<3)throw Error('Wash boundary has no perimeter');
    trace(ctx,fringe,true);ctx.clip();
  }
  const seed=wash.seed??1, pitch=h/bands;
  for(let i=0;i<bands;i++) {
    const part=clamp(amount*bands-i);
    if(part===0) break;
    const reverse=i%2===1, left=reverse?x+w*(1-part):x, right=reverse?x+w:x+w*part;
    const offset=(px,row)=> pitch*(.032*Math.sin(px/11+row+seed)+.055*Math.sin(px/39+row*1.7));
    const rim=[];
    const steps=Math.max(1,Math.ceil((right-left)/4));
    for(let j=0;j<=steps;j++){const px=left+(right-left)*j/steps;rim.push([px,y+i*pitch-pitch*.12+offset(px,i)]);}
    for(let j=1;j<12;j++){const u=j/12;rim.push([right+Math.sin(u*Math.PI)*(1.5+2*Math.sin(i+u*9)),y+(i+u)*pitch]);}
    for(let j=steps;j>=0;j--){const px=left+(right-left)*j/steps;rim.push([px,y+(i+1)*pitch+pitch*.10+offset(px,i+1)]);}
    for(let j=11;j>0;j--){const u=j/12;rim.push([left-Math.sin(u*Math.PI)*(1.5+2*Math.cos(i+u*9)),y+(i+u)*pitch]);}
    trace(ctx,rim,true);ctx.fillStyle='#000';ctx.globalAlpha=.85+.07*random(seed,i);ctx.fill();
  }
  ctx.restore();
}

export function createSheet(profile={}) {
  const relief=fs.readFileSync(new URL('../materials/paper-relief.f32',import.meta.url));
  const paper=paperTexture({reliefMap:new Float32Array(relief.buffer.slice(relief.byteOffset,relief.byteOffset+relief.byteLength)),...profile.paper,...profile.page});
  const surface=createCanvas(W,H), out=surface.getContext('2d'), pixels=out.createImageData(W,H);
  const inks=createCanvas(W,H).getContext('2d'), reserve=createCanvas(W,H).getContext('2d'), wet=createCanvas(W,H).getContext('2d');
  const bloom=new Float32Array(W*H);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const i=y*W+x;
    // Broad wet blooms, dragged bristles, and small pigment deposits each
    // stay fixed in paper coordinates while the brush and camera move.
    const bristle=field(x/115,y/3.3,80), pool=field(x/124,y/87,177);
    const granule=paper.tooth[i], cloud=field(x/39,y/24,88);
    bloom[i]=.78+.23*pool+.12*cloud+.115*bristle+.08*(1-granule)
      -.24*Math.max(0,(bristle-.54)*2.2)*ease((granule-.4)/.35);
  }
  return function paint(page, frame) {
    const width=page.width??1280;
    if(!Number.isFinite(width)||width<=0) throw Error('Page width must be positive');
    for(const c of [inks,reserve,wet]){
      c.resetTransform();c.clearRect(0,0,W,H);c.setTransform(W/width,0,0,W/width,0,0);
    }
    for(const mark of page.marks??[]){
      const ctx=mark.reserve?reserve:inks;
      ctx.save();
      try {
        if(mark.carve){
          if(!mark.reserve)throw Error('Carve requires a reserve mark');
          ctx.globalCompositeOperation='destination-out';
        }
        pigment(ctx,mark,frame);
      } finally {ctx.restore();}
    }
    const wash=page.wash;
    if(wash) wetBrush(wet,wash,frame,width);
    const ink=inks.getImageData(0,0,W,H).data;
    const active=wash && progress(frame,wash.draw)>0;
    const mask=active?reserve.getImageData(0,0,W,H).data:null, water=active?wet.getImageData(0,0,W,H).data:null;
    const tint=wash?.transmission??[.18,.31,.54];
    if(tint.length!==3||!tint.every(n=>Number.isFinite(n)&&n>=0&&n<=1))throw Error('Wash transmission needs three unit values');
    const d=pixels.data;
    for(let i=0,j=0;i<W*H;i++,j+=4){
      const p=ink[j+3]/255, tooth=paper.pigmentTooth[i];
      const grit=ease((tooth-(1.02-p*.90)+.095)/.19);
      const coverage=p?(grit+(1-grit)*p*.16)*Math.min(1,p*2.7):0;
      let dye=0;
      if(active && water[j+3]){
        const protectedArea=mask[j+3]/255;
        const amount=water[j+3]/255;
        const rim=Math.max(0,amount-(water[j-4*W+3]??0)/255,amount-(water[j+4*W+3]??0)/255);
        dye=clamp((amount*bloom[i]+.11*rim)*(1-.96*Math.max(coverage,protectedArea*(.85+.15*tooth))));
      }
      for(let k=0;k<3;k++)
        d[j+k]=(paper.p[j+k]*(1-coverage)+ink[j+k]*(.92+.065*tooth+.06*(paper.p[j+1]/230))*coverage)*(1-dye*(1-tint[k]));
      d[j+3]=255;
    }
    out.putImageData(pixels,0,0);
    return surface;
  };
}

// Calibrate a turning nib, two pressures and a hidden drawing under a wet brush.
export function pageStudy() {
  return {width:640,marks:[
    {type:'form',points:[[98,173],[107,112],[238,83],[260,138],[203,181]],fill:'#e8ab3f',draw:[0,9],colour:[8,20],angle:-.36,tip:7,seed:4},
    {type:'line',points:[[110,216],[161,197],[194,203],[231,195],[269,175]],stroke:'#bd5149',width:8,draw:[6,18]},
    {type:'line',reserve:true,points:[[318,161],[335,142],[355,156],[374,174],[397,145],[420,141],[451,168],[484,134]],width:9}
  ],wash:{bounds:[231,103,291,128],bands:4,draw:[20,40],seed:7}};
}
