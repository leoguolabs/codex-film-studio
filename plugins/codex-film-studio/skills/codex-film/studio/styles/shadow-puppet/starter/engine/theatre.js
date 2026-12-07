import {canvas, drawPiece} from './carve.js';
import {clamp, vnoise} from './lib.js';
import {makeGL} from './gl.js';
import {drawAudience, drawFrame, drawPillar} from './stage.js';
import {silhouette, fistHand, pinchHand, lampBody, flame} from './backstage.js';
import {drawSub} from './hud.js';

export const W = 1920, H = 1080;
export {pinPoint, bendJoint} from './lib.js';
export function place(g, piece, x, y, rotation=0, scale=1, pin=[0,0]) {
  g.save();
  try {
    g.translate(x,y); g.rotate(rotation); g.scale(scale,scale);
    g.translate(-pin[0],-pin[1]); drawPiece(g,piece);
  } finally { g.restore(); }
}
let shadowLayer;
export function castAtGap(g, {lamp, distance, gap, lampRadius=25}, draw) {
  // Project the complete articulated figure and its rods from the same light.
  if (!(distance>0 && gap>=0 && gap<distance && lampRadius>=0)) {
    throw Error('Invalid lamp-to-cloth distance or puppet gap');
  }
  if (!gap) return draw(g) ?? [];
  if (!shadowLayer) shadowLayer=canvas(W,H);
  const [layer, paint]=shadowLayer;
  paint.clearRect(0,0,W,H);
  paint.save();
  let points;
  try { paint.globalCompositeOperation='multiply'; points=draw(paint) ?? []; }
  finally { paint.restore(); }
  const magnification=distance/(distance-gap);
  g.save();
  try {
    g.translate(...lamp); g.scale(magnification,magnification); g.translate(-lamp[0],-lamp[1]);
    g.filter='blur('+lampRadius*gap/distance+'px)'; g.drawImage(layer,0,0);
  } finally { g.restore(); }
  return points.map(([x,y])=>[lamp[0]+magnification*(x-lamp[0]),lamp[1]+magnification*(y-lamp[1])]);
}
export function rod(g, from, to, width=2.2) {
  g.save(); g.lineWidth=width; g.strokeStyle='rgba(67,48,42,.58)'; g.filter='blur(1.25px)';
  g.beginPath(); g.moveTo(...from); g.lineTo(...to); g.stroke(); g.restore();
}
export function flicker(t, k=0) {
  return 1+.085*(vnoise(t*7+k*13)-.5)+.023*Math.sin(t*23+k);
}

export async function start(scene) {
  const timeline=await (await fetch('./timeline.json')).json();
  await document.fonts.load('600 46px "Cormorant Garamond"');
  await document.fonts.load('700 128px "Cormorant Garamond"');
  const cv=document.getElementById('view'), gl=makeGL(cv);
  const [hide,g]=canvas(W,H), [front,fg]=canvas(W,H);
  const state=scene(timeline);
  function render(t) {
    const shot=state.shot(t), mirror=shot.back ? -1 : 1;
    const [cx,cy,z]=shot.camera;
    const matrix=[mirror*z,0,0,z,W/2-mirror*z*cx,H/2-z*cy];
    const view=([x,y])=>[matrix[0]*x+matrix[4],z*y+matrix[5]];
    g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.fillStyle='white'; g.fillRect(0,0,W,H);
    g.save(); g.setTransform(...matrix); g.beginPath(); g.rect(0,0,W,H); g.clip();
    g.globalCompositeOperation='multiply';
    const anchors=state.draw(g,t,shot)||[];
    if(!shot.back) for(const [i,p] of anchors.entries()) {
      const floor = shot.rodFloor ?? Math.max(H, p[1]+740);
      rod(g,p,[p[0]-115+i*34,floor]);
    }
    g.restore();
    fg.clearRect(0,0,W,H);
    if (!shot.back) drawFrame(fg,matrix,shot.spill??1);
    if (shot.back) {
      const upper=view([1920,0]), lower=view([0,1080]);
      fg.save(); fg.fillStyle='#0e0805'; fg.beginPath(); fg.rect(0,0,W,H);
      fg.rect(upper[0],upper[1],lower[0]-upper[0],lower[1]-upper[1]); fg.fill('evenodd');
      fg.strokeStyle='#301a0e'; fg.lineWidth=18*z;
      fg.strokeRect(upper[0],upper[1],lower[0]-upper[0],lower[1]-upper[1]);
      const lip=fg.createLinearGradient(0,lower[1],0,lower[1]+38*z);
      lip.addColorStop(0,'#805837'); lip.addColorStop(1,'#23160f');
      fg.fillStyle=lip; fg.fillRect(0,lower[1],W,38*z); fg.restore();
      const lampPositions=shot.backLamps||[[440,335],[1110,285],[1600,330]];
      silhouette(fg,m=>{for(const p of lampPositions){const [x,y]=view(p);lampBody(m,x,y,.94*z);}}, {dir:[0,-1],k:3,rimA:.64});
      for(const [i,p] of lampPositions.entries()){const [x,y]=view(p);if(i===0||shot.allFlames)flame(fg,x,y,.94*z,t,1);}
      silhouette(fg,m=>{
        const sway=3*Math.sin(t*2);
        const hand=fistHand(m,[1.1,0,0,1.1,1430+sway,926]);
        const pinch=pinchHand(m,[1.06,-.15,.15,1.06,1170,947+sway],.2);
        const tips=[hand.grip,pinch.gripA,pinch.gripB];
        for(const [i,p] of anchors.slice(0,3).entries()){
          const v=view(p), a=tips[i];m.lineWidth=i?4:6;m.beginPath();m.moveTo(...a);m.lineTo(...v);m.stroke();
        }
      },{dir:[-.48,-.88],k:5,rimA:.87});
      silhouette(fg,m=>{
        m.beginPath();m.ellipse(1960,1140,282,242,-.2,0,2*Math.PI);m.fill();
        m.beginPath();m.ellipse(1982,863,98,120,0,0,2*Math.PI);m.fill();
      },{dir:[-.7,-.7],k:6,rimA:.52,blur:9});
    } else if(shot.audience) drawAudience(fg,shot.audience,t);
    if(Number.isFinite(shot.pillar)) drawPillar(fg,shot.pillar);
    const cue=timeline.voice.find(c=>t>=c.at && t<(c.end??c.at+2));
    if(cue && !timeline.stageCaptions) {
      const a=clamp(Math.min((t-cue.at)/.14,(cue.end-t)/.16));
      drawSub(fg,cue.caption||cue.text,a,1-a);
    }
    const lamps=shot.lamps.map(([x,y,power,core],i)=>[x,y,power*flicker(t,i),core??.95]);
    const total=shot.lamps.reduce((n,l)=>n+l[2],0);
    gl.render(hide,front,{time:t,cam:shot.camera,mir:mirror,lamps,sigB:700,sigC:120,amb:.30,
      expo:shot.exposure??1.75/Math.sqrt(Math.max(1,total)),vign:.45,sat:1.1,contrast:.15,
      bloom:shot.bloom??.30,fade:shot.fade??0,fadeCol:shot.fadeCol??[0,0,0],haze:shot.haze??0});
  }
  window.renderTime=render; render(0); window.READY=true;
}
