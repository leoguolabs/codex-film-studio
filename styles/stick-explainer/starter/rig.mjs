// Generic rig adapted from MIT-licensed code by Lemomo (LemoLab). See LICENSE-rig.txt.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { fileURLToPath } from 'node:url';
const W=1920,H=1080;
for(const weight of [400,500,600]){
  GlobalFonts.registerFromPath(fileURLToPath(new URL('./fonts/Jost-'+weight+'.ttf',import.meta.url)),'StickJost'+weight);
}
const cv=createCanvas(W,H), g=cv.getContext('2d');
const C = { paper:'#F4EFE9', ink:'#24242C', mute:'#9C978C', tint:'#E2DDD2', sig:'#EB4A2A', soft:'#F4C3B4' };
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t;
const seg=(t,a,b)=>clamp((t-a)/(b-a)), ss=t=>{t=clamp(t);return t*t*(3-2*t)};
const bell=(t,a,b)=>{const u=seg(t,a,b);return Math.sin(Math.PI*u)**2};   // 0→1→0, smooth start and end
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hex(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function mix(a,b,t){const A=hex(a),B=hex(b);return 'rgb('+A.map((v,i)=>Math.round(lerp(v,B[i],clamp(t)))).join(',')+')'}

// ---------------- Paper: only a very fine matte grain, no vignette, no fibres ----------------
let paperC=null;
function paper(){
  if(!paperC){
    paperC=createCanvas(W,H);
    const x=paperC.getContext('2d');x.fillStyle=C.paper;x.fillRect(0,0,W,H);
    const id=x.getImageData(0,0,W,H),d=id.data,r=mulberry(11);
    for(let i=0;i<d.length;i+=4){const n=(r()+r()-1)*3.2;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}
    x.putImageData(id,0,0);
  }
  g.drawImage(paperC,0,0);
}

// ---------------- Skeleton ----------------
// Units: figure height = 1. Angle a has direction vector (sin a, cos a) (screen y points down): 0 points down, +π/2 right, ±π up.
const GEO = { thigh:.215, shin:.215, hipH:.42, spine:.285, sh:.065, upper:.18, fore:.155, gap:0, headR:.112, stance:.09 };
function rest(){ return { hx:0, hy:0, lean:0, bend:0, head:0,
  la:-.56, lb:.24, ra:.56, rb:-.24, lfx:0, lfy:0, rfx:0, rfy:0, hdx:0, hdy:0 }; }
const KEYS = Object.keys(rest());
const dirv=a=>[Math.sin(a),Math.cos(a)];

// Two-segment IK: hip H, foot F, knee toward side (-1 left / +1 right)
function ik(H,F,L1,L2,side){
  let dx=F[0]-H[0],dy=F[1]-H[1],d=Math.hypot(dx,dy);const m=(L1+L2)*.9995;
  if(d>m){F=[H[0]+dx/d*m,H[1]+dy/d*m];dx=F[0]-H[0];dy=F[1]-H[1];d=m;}
  const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a));
  const px=H[0]+a*dx/d,py=H[1]+a*dy/d;let nx=-dy/d,ny=dx/d;
  if(nx*side<0){nx=-nx;ny=-ny}
  return [[px+nx*h,py+ny*h],F];
}
// Compute all joints of one figure (pixels). The head sits right on the neck (no gap); its lag only rotates, never translates, so the head always stays attached to the body.
function joints(f,p){
  const S=f.S, bx=f.x, gy=f.gy, prof=!!f.prof, face=f.face||1;
  const Hp=[bx+p.hx*S, gy-(GEO.hipH-p.hy)*S];
  const sd=dirv(Math.PI-p.lean);                      // spine points up: lean>0 leans right
  const N=[Hp[0]+sd[0]*GEO.spine*S, Hp[1]+sd[1]*GEO.spine*S];
  const mid=[(Hp[0]+N[0])/2,(Hp[1]+N[1])/2], perp=[-sd[1],sd[0]];
  const Cc=[mid[0]+perp[0]*p.bend*S, mid[1]+perp[1]*p.bend*S];
  const u=1-GEO.sh/GEO.spine;                           // shoulder point on the spine curve
  const Sh=[(1-u)*(1-u)*Hp[0]+2*(1-u)*u*Cc[0]+u*u*N[0],(1-u)*(1-u)*Hp[1]+2*(1-u)*u*Cc[1]+u*u*N[1]];
  const lag=clamp(p.hdx/GEO.headR*.9,-.35,.35);         // head follow-through: turns a little about the neck
  const hd=dirv(Math.PI-(p.lean+p.head+lag)), hr=GEO.headR*S;
  const Hd=[N[0]+hd[0]*hr, N[1]+hd[1]*hr];
  const arm=(a,b)=>{const e=dirv(a),E=[Sh[0]+e[0]*GEO.upper*S,Sh[1]+e[1]*GEO.upper*S];const w=dirv(a+b);return [E,[E[0]+w[0]*GEO.fore*S,E[1]+w[1]*GEO.fore*S]]};
  const st=prof?0:GEO.stance;
  const footL=[bx+(-st+p.lfx)*S, gy-p.lfy*S], footR=[bx+(st+p.rfx)*S, gy-p.rfy*S];
  const kL=prof?face:-1, kR=prof?face:1;
  return { Hp,N,Cc,Sh,Hd, aL:arm(p.la,p.lb), aR:arm(p.ra,p.rb),
    lL:ik(Hp,footL,GEO.thigh*S,GEO.shin*S,kL), lR:ik(Hp,footR,GEO.thigh*S,GEO.shin*S,kR) };
}


const FIGS={A:{w:8,head:7.5,k:.8}};
function ctrl(A,B,E,k){ const m=[(A[0]+E[0])/2,(A[1]+E[1])/2]; return [B[0]+(B[0]-m[0])*k, B[1]+(B[1]-m[1])*k]; }
const qpt=(A,Q,E,t)=>{const s=1-t;return [s*s*A[0]+2*s*t*Q[0]+t*t*E[0], s*s*A[1]+2*s*t*Q[1]+t*t*E[1]]};
function headDisc(j,S,fill){ g.beginPath();g.arc(j.Hd[0],j.Hd[1],GEO.headR*S,0,Math.PI*2);g.fillStyle=fill;g.fill(); }
function figure(f,p){
  const S=f.S, j=joints(f,p), col=f.col||C.ink, fill=f.fill||C.paper;
  // line width scales with the square root of figure size (big figures a little thicker, small ones thinner, but never so thin they blur); hand and foot tips at least 3 px
  // f.lws: in the film, line width scales in proportion to figure size (in the fractal ring big and small figures look equally thick); default is the square root
  const sc=(f.lws ?? clamp(Math.sqrt(S/380),.6,1.05))*(f.lwk??1), F0=FIGS.A, W=(v,m=3)=>Math.max(m*(f.lwk??1)*(f.lws??1),v*sc);
  const fs={...F0, w:W(F0.w||0,5), head:W(F0.head,5)};
  g.save(); g.strokeStyle=col; g.fillStyle=col; g.lineCap='round'; g.lineJoin='round';
  const legs=[j.lL,j.lR], arms=[j.aL,j.aR];
    g.lineWidth=fs.w; g.beginPath();
    for(const [K,F] of legs){ const Q=ctrl(j.Hp,K,F,fs.k); g.moveTo(j.Hp[0],j.Hp[1]); g.quadraticCurveTo(Q[0],Q[1],F[0],F[1]); }
    g.moveTo(j.Hp[0],j.Hp[1]); g.quadraticCurveTo(j.Cc[0],j.Cc[1],j.N[0],j.N[1]);
    arms.forEach(([El,Hn],ai)=>{ if(ai===0&&f.noL||ai===1&&f.noR)return; const Q=ctrl(j.Sh,El,Hn,fs.k); g.moveTo(j.Sh[0],j.Sh[1]); g.quadraticCurveTo(Q[0],Q[1],Hn[0],Hn[1]); });
    g.stroke();
    headDisc(j,S,fill); g.lineWidth=fs.head; g.beginPath(); g.arc(j.Hd[0],j.Hd[1],GEO.headR*S,0,Math.PI*2); g.stroke();

  g.restore();
  return j;
}
// Step response of a damped spring: 0 → 1, overshoots once and settles (used for popping up and for raising hands)
function popS(tau,w=17,z=.45){ if(tau<=0)return 0; const wd=w*Math.sqrt(1-z*z); return 1-Math.exp(-z*w*tau)*(Math.cos(wd*tau)+z*w/wd*Math.sin(wd*tau)); }
const L2D=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
// Sample a quadratic curve (to measure length and draw the red front)
function quadPts(A,Q,E,n=16){ const o=[]; for(let i=0;i<=n;i++)o.push(qpt(A,Q,E,i/n)); return o; }
function polyLen(P){ let L=0; for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); return L; }
function strokePoly(P,upto){ // stroke along the polyline up to length upto
  g.beginPath(); g.moveTo(P[0][0],P[0][1]); let L=0;
  for(let i=1;i<P.length;i++){ const s=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
    if(L+s>=upto){ const u=(upto-L)/s; g.lineTo(lerp(P[i-1][0],P[i][0],u),lerp(P[i-1][1],P[i][1],u)); break; }
    g.lineTo(P[i][0],P[i][1]); L+=s; }
  g.stroke();
}
const TAU = Math.PI * 2;
const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, k) => [a[0] * k, a[1] * k],
  len: a => Math.hypot(a[0], a[1]), norm: a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; } };
const eo = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerpZ = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));        // zoom is interpolated in log space
function idle(seed, t) {
  const p = rest(), ph = seed * 1.93 + .4;
  p.hx += .004 * Math.sin(t * 1.25 + ph); p.lean += .012 * Math.sin(t * 1.05 + ph * 1.3);
  p.hy += .004 * (.5 + .5 * Math.sin(t * 2.1 + ph)); p.la -= .03 * Math.sin(t * 1.5 + ph); p.ra += .03 * Math.sin(t * 1.5 + ph + .7);
  p.head += .05 * Math.sin(t * .7 + ph * 2.1);
  return p;
}
// elbow of a two-bone arm, bent towards `down` (the figure's feet side)
function elbowD(Sh, Hn, L1, L2, down) {
  let dx = Hn[0] - Sh[0], dy = Hn[1] - Sh[1], d = Math.hypot(dx, dy) || 1e-6;
  if (d >= L1 + L2) return [Sh[0] + dx * L1 / (L1 + L2), Sh[1] + dy * L1 / (L1 + L2)];
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let nx = -dy / d, ny = dx / d; if (nx * down[0] + ny * down[1] < 0) { nx = -nx; ny = -ny; }
  return [Sh[0] + a * dx / d + nx * h, Sh[1] + a * dy / d + ny * h];
}

// ---------------- entities ----------------
// A person: {x, y (feet), rot (0 = upright; radial on rings), S, appear, col(T), fill(T), pose(T), lws?}
// Joints are computed in the person's own frame and mapped to the world.
function wJ(e, T) {
  const sc = popS(T - e.appear); if (sc <= .01) return null;
  const S = e.S * sc, p = e.pose(T), j = joints({ x: 0, gy: 0, S }, p);
  const c = Math.cos(e.rot || 0), s = Math.sin(e.rot || 0), M = q => [e.x + c * q[0] - s * q[1], e.y + s * q[0] + c * q[1]];
  return { S, sc, p, Sh: M(j.Sh), aL: [M(j.aL[0]), M(j.aL[1])], aR: [M(j.aR[0]), M(j.aR[1])], head: M(j.Hd), feet: [M(j.lL[1]), M(j.lR[1])], down: [-s, c] };
}
// A handshake between a (its right hand) and b (its left hand):
// {a, b, c: clasp time, rel?: release time, sag(T): how far the joined hands hang below the shoulders (× S; negative = lifted),
//  over: [{t0, t1, f0?, f1?, rev?}] red runs along the joined arms (t0→t1), fading back to ink between f0 and f1}
function linkGeoW(L, T, A, B) {
  const c = L.c;
  let r = seg(T, c - .3, c); r = r < .3 ? -.10 * Math.sin(Math.PI * r / .3) : ss((r - .3) / .7);
  if (L.rel != null) r = Math.min(r, 1 - ss(seg(T, L.rel, L.rel + .32)));
  const joined = T >= c && (L.rel == null || T < L.rel);
  const down = V.norm(V.add(A.down, B.down)), S = (A.S + B.S) / 2;
  const tc = T - c, bounce = tc > 0 && joined ? .045 * Math.exp(-tc * 6) * Math.sin(tc * 21) : 0;
  const mid = V.mul(V.add(A.Sh, B.Sh), .5), Pc = V.add(mid, V.mul(down, ((L.sag ? L.sag(T) : .17) + bounce) * S));
  const hi = L2D(A.aR[1], Pc, r), hj = L2D(B.aL[1], Pc, r);
  const Ei = elbowD(A.Sh, hi, GEO.upper * A.S, GEO.fore * A.S, down), Ej = elbowD(B.Sh, hj, GEO.upper * B.S, GEO.fore * B.S, down);
  let Qi = ctrl(A.Sh, Ei, hi, FIGS.A.k), Qj = ctrl(B.Sh, Ej, hj, FIGS.A.k);
  const jw = joined ? ss(seg(T, c, c + .14)) : 0;
  if (jw > 0) {
    const d = V.norm(V.sub(Qj, Qi)), li = V.len(V.sub(Pc, Qi)), lj = V.len(V.sub(Qj, Pc));
    Qi = L2D(Qi, V.sub(Pc, V.mul(d, li)), jw); Qj = L2D(Qj, V.add(Pc, V.mul(d, lj)), jw);
  }
  return { Si: A.Sh, Qi, hi, Sj: B.Sh, Qj, hj, Pc, joined };
}
const engaged = (L, T) => T >= L.c - .3 && (L.rel == null || T < L.rel + .32);
function lwOf(e, J) { return Math.max(1.2, FIGS.A.w * (e.lws ?? clamp(Math.sqrt(J.S / 380), .6, 1.05)) * clamp(J.sc * 1.6)); }
function pathOf(G) { return quadPts(G.Si, G.Qi, G.hi).concat(quadPts(G.hj, G.Qj, G.Sj).slice(1)); }

// Bend an evenly spaced row without letting the bodies cross as the ends meet.
function bendRow(index,count,spacing,sweep) {
  if(!Number.isInteger(count)||count<1||!Number.isFinite(spacing)||spacing<=0||!Number.isFinite(sweep))
    throw new RangeError('Supply a positive count and spacing and a finite sweep in radians.');
  const offset=(index-(count-1)/2)*spacing;
  const curvature=sweep/(count*spacing), angle=offset*curvature;
  if(curvature===0)return {x:offset,y:0,rot:0};
  return {x:Math.sin(angle)/curvature,y:2*Math.sin(angle/2)**2/curvature,rot:angle};
}
function drawSignal(points,windows,t,width) {
  const length=polyLen(points);
  for(const window of windows) {
    const progress=seg(t,window.t0,window.t1); if(progress<=0)continue;
    const opacity=1-seg(t,window.f0??1e9,window.f1??1e9+1); if(opacity<=0)continue;
    g.strokeStyle=mix(C.ink,C.sig,opacity); g.lineWidth=width+.6;
    strokePoly(window.rev?points.slice().reverse():points,progress*length);
  }
}

// Hold a point on any moving prop with the same curved arm used for a clasp.
function gripGeo(grip,joint,t) {
  const neutral = grip.side === 'left' ? joint.aL[1] : joint.aR[1];
  const target = grip.point(t,joint);
  const into = ss(seg(t,grip.c-.3,grip.c));
  const out = grip.rel == null ? 1 : 1-ss(seg(t,grip.rel,grip.rel+.32));
  const hand = L2D(neutral,target,Math.min(into,out));
  const shoulder = joint.Sh, upper = GEO.upper*joint.S, fore = GEO.fore*joint.S;
  const elbow = elbowD(shoulder,hand,upper,fore,joint.down);
  return {shoulder,hand,control:ctrl(shoulder,elbow,hand,FIGS.A.k),
    holding:t>=grip.c && (grip.rel==null || t<=grip.rel),
    reachable:V.len(V.sub(hand,shoulder))<=upper+fore+1e-6};
}

// draw a group: links first (behind), red runs on top of them, then people (minus the arms that are holding hands)
function drawGroup(P, Ls, T, o = {}) {
  const J = P.map(e => wJ(e, T)), alpha = o.alpha ?? 1;
  if (alpha <= 0) return { J, G: [], grips: [] };
  g.save(); g.globalAlpha *= alpha;
  const G = [];
  for (const L of Ls) {
    const A = J[L.a], B = J[L.b];
    if (!A || !B || !engaged(L, T)) continue;
    const geo = linkGeoW(L, T, A, B); G.push([L, geo]);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = P[L.a].col(T); g.lineWidth = lwOf(P[L.a], A);
    g.beginPath(); g.moveTo(geo.Si[0], geo.Si[1]); g.quadraticCurveTo(geo.Qi[0], geo.Qi[1], geo.hi[0], geo.hi[1]); g.stroke();
    g.strokeStyle = P[L.b].col(T); g.lineWidth = lwOf(P[L.b], B);
    g.beginPath(); g.moveTo(geo.hj[0], geo.hj[1]); g.quadraticCurveTo(geo.Qj[0], geo.Qj[1], geo.Sj[0], geo.Sj[1]); g.stroke();
  }
  for (const [L, geo] of G) {
    if (!geo.joined || !L.over) continue;
    drawSignal(pathOf(geo), L.over, T, lwOf(P[L.a], J[L.a]));
  }
  const grips = [], hidden = new Map();
  for (const grip of o.grips ?? []) {
    const joint = J[grip.person];
    if (!joint || !engaged(grip,T)) continue;
    if (grip.side!=='left' && grip.side!=='right') throw new RangeError('Choose left or right for a prop grip.');
    const geo = gripGeo(grip,joint,T);
    grips.push({grip,...geo});
    hidden.set(grip.person,(hidden.get(grip.person)??0) | (grip.side==='left'?1:2));
    g.lineCap='round'; g.lineJoin='round';
    g.strokeStyle=P[grip.person].col(T); g.lineWidth=lwOf(P[grip.person],joint);
    g.beginPath(); g.moveTo(...geo.shoulder); g.quadraticCurveTo(...geo.control,...geo.hand); g.stroke();
    if(grip.over)drawSignal(quadPts(geo.shoulder,geo.control,geo.hand),grip.over,T,lwOf(P[grip.person],joint));
  }
  P.forEach((e, i) => {
    const j = J[i]; if (!j) return;
    let noL = Boolean(hidden.get(i)&1), noR = Boolean(hidden.get(i)&2);
    for (const L of Ls) { if (!engaged(L, T) || !J[L.a] || !J[L.b]) continue; if (L.a === i) noR = true; if (L.b === i) noL = true; }
    g.save(); g.translate(e.x, e.y); g.rotate(e.rot || 0);
    figure({ x: 0, gy: 0, S: j.S, col: e.col(T), fill: e.fill(T), lwk: clamp(j.sc * 1.6), lws: e.lws, noL, noR }, j.p);
    g.restore();
  });
  g.restore();
  return { J, G, grips };
}

function label(value,x,y,{size=28,weight=500,color=C.ink,align='left',tracking=0,alpha=1}={}){
  if(alpha<=0)return;
  g.save();
  g.globalAlpha *= clamp(alpha);
  const face=weight<450?400:weight<550?500:600;
  g.font=size+'px StickJost'+face;
  g.textAlign=align; g.textBaseline='alphabetic'; g.fillStyle=color;
  g.letterSpacing=tracking+'px';
  g.fillText(value,x,y); g.restore();
}
function rule(x1,y1,x2,y2,color=C.tint,width=3){
  g.save();g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore();
}
function person(x,y,S,options={}){
  const {seed=x,appear=-5,rot=0,pose=t=>idle(seed,t),col=()=>C.ink,fill=()=>C.paper,lws}=options;
  return {x,y,S,appear,rot,pose,col,fill,lws};
}
function camera(x,y,zoom,draw,screenX=960,screenY=540){
  g.save();g.translate(screenX,screenY);g.scale(zoom,zoom);g.translate(-x,-y);draw();g.restore();
}
function caption(t,cues){
  const cue=cues.find(v=>t>=v.start && t<v.end);
  if(!cue)return;
  const alpha=ss(seg(t,cue.start,cue.start+.12))*(1-ss(seg(t,cue.end-.12,cue.end)));
  g.save();g.globalAlpha=alpha;g.fillStyle=C.sig;g.fillRect(124,965,4,70);
  label(cue.lead,147,994,{size:36,weight:500});label(cue.say,147,1032,{size:25,color:C.mute});
  g.restore();
}
export {cv,g,C,clamp,seg,ss,lerp,eio,eo,lerpZ,idle,rest,person,drawGroup,wJ,rule,paper,caption,label,camera,popS,bendRow};
