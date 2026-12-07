// Authored wardrobe contours use pelvis-relative coordinates. Head origin is the neck.
const {Path2D}=require('@napi-rs/canvas');
const {C,shape,poly,tau}=require('./paper');
function limb(a,b,r1,r2){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 return [[a[0]+nx*r1,a[1]+ny*r1],[b[0]+nx*r2,b[1]+ny*r2],[b[0]-nx*r2,b[1]-ny*r2],[a[0]-nx*r1,a[1]-ny*r1]];
}
function add(p,a,k){p.addPath(shape(a,k,.28))}
function pose(g,x,ground,h,f,spec,act={}){
 const t=Math.floor(f/2)*2,phase=t/(act.period||20)*tau+(act.phase||0),run=act.speed??.85;
 const bob=Math.abs(Math.cos(phase))*run*2.0, hip=[0,-48-bob],neck=[4+run*4,-82-bob], shoulder=[neck[0]-1,neck[1]+6];
 const p=new Path2D(),slits=[],hands=[],feet=[];
 for(let side=0;side<2;side++){
  const u=phase+side*Math.PI,s=Math.sin(u),lift=Math.max(0,-Math.cos(u))*run;
  const toe=act.feet?.[side]??[(18*s+(side?1:-1)*3)*run, -lift*15+(act.jump? -5:0)];
  const knee=[hip[0]*.45+toe[0]*.55+lift*13+2,hip[1]*.49+toe[1]*.51];
  add(p,limb(hip,knee,4,2.65),5+side);add(p,limb(knee,toe,2.75,1.7),7+side);
  add(p,[[toe[0]-2,toe[1]-2],[toe[0]+2,toe[1]-1],[toe[0]+8,toe[1]],[toe[0]+9,toe[1]+2],[toe[0]-2,toe[1]+2]],9);
  slits.push(knee);feet.push([toe[0],toe[1]+2]);
 }
 add(p,spec.body.map(([a,b])=>[a,b-bob]),10);
 const head=spec.head.map(([a,b])=>[a+neck[0],b+neck[1]]);add(p,head,13);
 for(let side=0;side<2;side++){
  const u=phase+side*Math.PI,s=Math.sin(u);
  const elbow=[shoulder[0]+s*11*run-4,shoulder[1]+16-Math.abs(s)*3*run];
  let hand=[elbow[0]+5+s*15*run,elbow[1]+(1-run)*12+2-s*7*run];
  if(side===0&&act.reach){hand=act.reach;elbow[0]=(hand[0]+shoulder[0])/2-3;elbow[1]=(hand[1]+shoulder[1])/2+4}
  add(p,limb(shoulder,elbow,3.2,2.1),21);add(p,limb(elbow,hand,2.2,1.6),23);
  add(p,[[hand[0]-2,hand[1]],[hand[0]+1,hand[1]-2],[hand[0]+5,hand[1]-3],[hand[0]+4,hand[1]],[hand[0],hand[1]+2]],25);
  slits.push(elbow);hands.push(hand);
 }
 g.save();g.translate(x,ground);g.scale((act.flip?-1:1)*h/100,h/100);
 g.lineJoin='round';g.strokeStyle=act.rim||C.buff;g.lineWidth=.85;g.stroke(p);
 g.fillStyle=spec.ink||C.ink;g.fill(p);
 for(const [a,b] of slits){g.fillStyle=act.rim||C.buff;g.fillRect(a-.8,b,.9,.48)}
 const joints={phase,run,bob,neck,shoulder,hands,feet};
 if(spec.trim)spec.trim(g,joints);
 g.restore();
 const at=([u,v])=>[x+(act.flip?-1:1)*u*h/100,ground+v*h/100];
 return {hands:hands.map(at),feet:feet.map(at)};
}
module.exports={pose,limb};
