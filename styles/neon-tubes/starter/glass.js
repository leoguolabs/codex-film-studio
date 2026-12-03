// Glass materials adapted from the MIT-licensed LemoLab renderer. See THIRD-PARTY-MIT.txt.
import {clamp, hsh, lerp, tubeFromStrokes, latin, latinWidth} from './lib.js';
import {makeGL} from './gl.js';
import * as film from './scene.js';
const W=Number(new URL(location.href).searchParams.get('w')) || 1280;
const H=Math.round(W*9/16), F=W*1.3, S=W/1920;
const G=await (await fetch('./letters.json')).json();
// ================================================================== layers
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TOP = 2 * H, CHT = H + TOP;         // layers reach two screen heights above the frame: a low camera mirrors signs far above it
const EW = W >> 1, EH = CHT >> 1;
const C = { prof: mkc(W, CHT), tcol: mkc(W, CHT), ovl: mkc(W, CHT), add: mkc(W, CHT), emit: mkc(EW, EH), rain: mkc(W, H) };
const X = Object.fromEntries(Object.entries(C).map(([k, c]) => [k, c.getContext('2d')]));
const rgb = (c, m = 1) => `rgb(${Math.round(clamp(c[0] * m) * 255)},${Math.round(clamp(c[1] * m) * 255)},${Math.round(clamp(c[2] * m) * 255)})`;
function tfStreet(c, z) {
  const d = c.D - z; if (d < 0.15) return null;
  const Kz = F / d;
  return { m: [Kz, 0, 0, -Kz, W / 2 - c.lx * Kz, TOP + H / 2 + c.K * (c.ly - c.E) + Kz * c.E], K: Kz };
}
function setT(ctx, tf) { const m = tf.m; ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); }
function setE(tf) { const m = tf.m; X.emit.setTransform(m[0] / 2, m[1] / 2, m[2] / 2, m[3] / 2, m[4] / 2, m[5] / 2); }

// ---------------------------------------------------------------- tube drawing
const MAT = { clear: 0, coat: 85, paint: 170, metal: 255 };
function bands(ctx, path, D, K, mat, vmax = 1) {
  const N = clamp(Math.round(D * K / 2.2), 2, 28);
  for (let i = 0; i < N; i++) {
    const f = 1 - i / N, r = 1 - (i + 0.5) / N, h = Math.sqrt(Math.max(0, 1 - r * r)) * vmax;
    ctx.strokeStyle = `rgb(${Math.round((0.1 + 0.9 * h) * 255)},${mat},0)`;
    ctx.lineWidth = Math.max(D * f, (i ? 0.6 : 1.3) / K); ctx.stroke(path);
  }
}
function dome(ctx, x, y, R, K, mat) {
  const N = clamp(Math.round(R * 2 * K / 2.2), 2, 24);
  for (let i = 0; i < N; i++) {
    const f = 1 - i / N, r = 1 - (i + 0.5) / N, h = Math.sqrt(Math.max(0, 1 - r * r));
    ctx.fillStyle = `rgb(${Math.round((0.1 + 0.9 * h) * 255)},${mat},0)`;
    ctx.beginPath(); ctx.arc(x, y, Math.max(R * f, 0.7 / K), 0, 6.2832); ctx.fill();
  }
}
// pass 0: painted ranges (behind), pass 1: lit strokes, ties, electrode caps. st.fill lights the tube from its start; st.from from its end
function drawTube(Tb, tf, st, pass, opt = {}) {
  const K = tf.K, D = Tb.D, P = X.prof, Cc = X.tcol, E = X.emit;
  const p = st.p, col = st.col || Tb.col, lit0 = st.from ? Tb.len * (1 - st.fill) : 0, lit1 = st.from ? Tb.len : Tb.len * st.fill;
  setT(P, tf); setT(Cc, tf); setE(tf);
  P.lineCap = Cc.lineCap = E.lineCap = 'round'; P.lineJoin = Cc.lineJoin = E.lineJoin = 'round';
  for (const g of Tb.paths) {
    if (g.paint !== (pass === 0)) continue;
    const mat = g.paint ? MAT.paint : Tb.coat ? MAT.coat : MAT.clear;
    bands(P, g.path, D, K, mat);
    Cc.setLineDash([]); Cc.strokeStyle = '#000'; Cc.lineWidth = D + 1 / K; Cc.stroke(g.path);
    if (g.paint) continue;
    const a = Math.max(g.a, lit0), b = Math.min(g.b, lit1);
    if (b <= a || p < 0.003) continue;
    const dash = (a > g.a || b < g.b) ? [0, a - g.a, b - a, 1e4] : [];
    Cc.setLineDash(dash); Cc.strokeStyle = rgb(col, p); Cc.lineWidth = D + 0.5 / K; Cc.stroke(g.path);
    E.setLineDash(dash); E.globalAlpha = p;
    E.strokeStyle = rgb(col, 0.55); E.lineWidth = Math.max(D * 1.9, 2.4 / K); E.stroke(g.path);
    E.strokeStyle = rgb(col); E.lineWidth = Math.max(D * 0.8, 1.2 / K); E.stroke(g.path);
    E.globalAlpha = 1;
  }
  Cc.setLineDash([]); E.setLineDash([]);
  if (pass === 1) {
    if (Tb.ties && !opt.noTies) {
      P.strokeStyle = `rgb(150,255,0)`; P.lineWidth = Math.max(D * 0.11, 0.7 / K); P.lineCap = 'butt';
      P.beginPath();
      for (const [x, y, tx, ty] of Tb.tiesAt) { P.moveTo(x - ty * D * 0.62, y + tx * D * 0.62); P.lineTo(x + ty * D * 0.62, y - tx * D * 0.62); }
      P.stroke(); P.lineCap = 'round';
    }
    if (Tb.ends) [Tb.pts[0], Tb.pts[Tb.pts.length - 1]].forEach((q, i) => {
      if (!Tb.caps[i]) return;
      const cr = D * (D < 0.013 ? 0.62 : 0.78); dome(P, q[0], q[1], cr, K, MAT.paint);
      Cc.fillStyle = '#000'; Cc.beginPath(); Cc.arc(q[0], q[1], cr * 1.02, 0, 6.2832); Cc.fill();
    });
  }
}
function clearLayers() {
  for (const k of ['prof', 'tcol', 'add']) { const x = X[k]; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, CHT); }
  X.ovl.setTransform(1, 0, 0, 1, 0, 0); X.ovl.clearRect(0, 0, W, CHT);
  X.emit.setTransform(1, 0, 0, 1, 0, 0); X.emit.globalCompositeOperation = 'source-over'; X.emit.fillStyle = '#000'; X.emit.fillRect(0, 0, EW, EH); X.emit.globalCompositeOperation = 'lighter';
}
const canvas=document.getElementById('c');
canvas.width=W; canvas.height=H;
const gpu=makeGL(canvas,W,H,TOP);
const tubes=[], panels=[], buildings=[], fronts=[];
const colour=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
function options(id,hex,d,opts={}) {
  return {circ:id,col:colour(hex),D:d,coat:opts.coat??true,fil:opts.fil??d*1.5,z:opts.z??0.05,...opts};
}
const stage={
  building(left,right,material,tint,seed=1){buildings.push([[left,right,material,seed],colour(tint)]);},
  front(x,w,kind='window',tint='#775734'){fronts.push({x,w,kind,tint});},
  panel(x,y,w,h,paint='#18202c',z=0.018){panels.push({x,y,w,h,paint,z});},
  tube(id,paths,hex,d=0.018,opts={}){tubes.push(tubeFromStrokes(paths,options(id,hex,d,opts)));},
  word(id,word,x,top,h,hex,d=0.014,opts={}){
    const opt=options(id,hex,d,opts);
    const left=x-latinWidth(G,word,h,opt.track??2.6)/2;
    tubes.push(...latin(G,word,left,top,h,opt).tubes);
  }
};
film.build(stage);
if(!buildings.length) stage.building(-100,100,0,'#665350');
if(buildings.length>8) throw Error('Up to eight facade materials');
const bld=new Float32Array(32), bldC=new Float32Array(24);
buildings.forEach(([b,c],i)=>{bld.set(b,i*4);bldC.set(c,i*3);});
function facades(cam,t) {
  const tf=tfStreet(cam,0), ctx=X.ovl;
  setT(ctx,tf);setT(X.add,tf);setE(tf);
  const rect=(c,x,y,w,h,paint)=>{c.fillStyle=paint;c.fillRect(x,y,w,h);};
  for(const {x,w,kind,tint} of fronts) {
    if(Math.abs(x-cam.lx)>W/tf.K/2+w/2+0.2) continue;
    const left=x-w/2;
    rect(ctx,left-.08,0,w+.16,2.48,'#3a3838');
    rect(ctx,left,0,w,2.37,kind==='shutter'?'#585755':'#07090d');
    if(kind==='shutter') {
      for(let y=.08;y<2.34;y+=.078) { rect(ctx,left,y,w,.012,'#303035');rect(ctx,left,y+.014,w,.009,'#797879'); }
    } else {
      const n=Math.max(2,Math.round(w/1.15)), c=colour(tint);
      for(let i=0;i<n;i++) {
        const wx=left+i*w/n+.035,ww=w/n-.07;
        const grad=X.add.createLinearGradient(0,.2,0,2.3);
        grad.addColorStop(0,rgb(c,.035));grad.addColorStop(1,rgb(c,.20));
        rect(X.add,wx,.13,ww,2.13,grad);
        rect(X.add,wx+.08,1.88,ww-.16,.018,rgb(c,.25));
        rect(X.add,wx,1.72,ww,.035,'#08080b');
        rect(X.emit,wx,.13,ww,2.13,rgb(c,.025));
      }
    }
    rect(ctx,left-.18,-.02,.08,7.5,'#383939');
    for(let j=.6;j<7;j+=1.2)rect(ctx,left-.195,j,.11,.04,'#565454');
    for(let j=0;j<2;j++){
      const wx=left+.26+j*w*.48,wy=5.45;
      rect(ctx,wx-.04,wy-.045,w*.34+.08,.91,'#4f4b49');rect(ctx,wx,wy,w*.34,.82,'#0a0c10');
      rect(ctx,wx+w*.165,wy,.035,.8,'#413e3d');rect(ctx,wx,wy+.39,w*.34,.035,'#413e3d');
    }
  }
  if(film.paint){setT(ctx,tf);ctx.save();film.paint(ctx,t,cam);ctx.restore();}
  for(const {x,y,w,h,paint,z} of panels) {
    const tf=tfStreet(cam,z); if(!tf)continue;setT(ctx,tf);
    const l=x-w/2,b=y-h/2;rect(ctx,l-.034,b-.034,w+.068,h+.068,'#484448');rect(ctx,l,b,w,h,paint);
    for(const sx of [l+.055,l+w-.055])for(const sy of [b+.055,b+h-.055]){ctx.beginPath();ctx.fillStyle='#777276';ctx.arc(sx,sy,.012,0,Math.PI*2);ctx.fill();}
    rect(ctx,l+w+.045,b+.06,.16,.27,'#474950');rect(ctx,l+w+.045,b+.28,.16,.025,'#31333a');
  }
}
const NR=2400;
const RAIN=Array.from({length:NR},(_,i)=>[lerp(-12,32,hsh(i*1.13)),lerp(.05,14,hsh(i*2.71+5)**.9),hsh(i*3.97+1)*6,6.5+hsh(i*5.3)*2]);
function drawRain(c,t,amt) {
  const R = X.rain; R.setTransform(1, 0, 0, 1, 0, 0); R.clearRect(0, 0, W, H);
  if (amt <= 0) return;
  const c0 = H / 2 + c.K * (c.ly - c.E);
  R.lineCap = 'round';
  const buckets = [[], [], []], n = Math.floor(NR * amt);
  for (let i = 0; i < n; i++) {
    const [x, z, y0, v] = RAIN[i];
    const dist = c.D - z; if (dist < 0.15) continue;
    const y = 5.8 - ((y0 + v * t) % 6);
    if (y < -0.05) continue;
    const kd = F / dist;
    const sx = W / 2 + (x - c.lx) * kd; if (sx < -20 || sx > W + 20) continue;
    const sy = c0 - (y - c.E) * kd, len = v * 0.018 * kd;
    if (sy < -len || sy - len > H) continue;
    const wpx = 0.0025 * kd, b = wpx < 1.6 ? 0 : wpx < 5 ? 1 : 2;
    buckets[b].push(sx, sy - len, sx, sy);
  }
  const al = [0.42, 0.22, 0.1];
  buckets.forEach((B, bi) => {
    if (!B.length) return;
    R.strokeStyle = `rgba(255,255,255,${al[bi]})`; R.lineWidth = bi === 0 ? Math.max(S, 0.6) : bi === 1 ? 3 * S + 1 : 7 * S + 2;
    R.beginPath(); for(let i=0;i<B.length;i+=4){R.moveTo(B[i],B[i+1]);R.lineTo(B[i+2],B[i+3]);}R.stroke();
  });
}
function camera(t){
  const a=film.camera(t),K=W/a.width;
  return {...a,K,lx:a.x,ly:a.y,E:a.eye??a.y,D:F/K};
}
window.draw=(frame)=>{
  const t=frame/30, c=camera(t), prior=camera(Math.max(0,t-1/60));
  const weather=film.weather?.(t)??{}, rain=weather.rain??.45, wet=weather.wet??.9;
  clearLayers();facades(c,t);
  const powers=new Map();
  for(const pass of [0,1])for(const tube of tubes){
    const tf=tfStreet(c,tube.z);
    if(!tf)continue;
    const b=tube.bb, l=(0-tf.m[4])/tf.K, r=(W-tf.m[4])/tf.K, bottom=(tf.m[5]-CHT)/tf.K, top=tf.m[5]/tf.K;
    if(b[2]<l||b[0]>r||b[3]<bottom||b[1]>top)continue;
    if(!powers.has(tube.circ)){const v=film.power(tube.circ,t,frame);powers.set(tube.circ,typeof v==='number'?{p:v,fill:1}:{fill:1,...v});}
    const state=powers.get(tube.circ);if(state.hidden)continue;
    drawTube(tube,tf,{...state,p:state.p*(.98+.02*hsh(frame+3*tube.circ.length))},pass);
  }
  drawRain(c,t,rain);
  const same=c.shot===prior.shot;
  gpu.frame(C,{mode:0,K:c.K,t,F,gain:2.5,envC:[.1,.11,.14],bld,bldC,exposure:1,lift:[0,0,0],vig:.55,bloomGain:1,lightGain:1.35,tubeD:.015,
    drop:[0,0,-9,0],floorAmb:[.008,.01,.016],pud1:[4,1.0,12,.8],pud2:[0,-99,1,1],wet,rain,calm:0,
    amb:[.016,.018,.031],A:[1/c.K,0,0,-1/c.K],B:[c.lx-W/2/c.K,c.ly+(TOP+H/2)/c.K],lx:c.lx,ly:c.ly,E:c.E,
    mT:same?[(c.lx-prior.lx)*prior.K,-(c.ly-prior.ly)*prior.K]:[0,0],mS:same?1-prior.K/c.K:0,mR:0,...weather});
};
window.frameCount=Math.round(film.seconds*30);
window.ready=true;
