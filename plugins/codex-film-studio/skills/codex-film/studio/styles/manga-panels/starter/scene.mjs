import {clear,rect,panel,tone,focus,X,INK,W,H} from './lib/page.mjs';
export const fps=30;
export const frames=1;
export async function prepare(){}
export function draw(frame){
  clear();
  panel(1,rect(64,64,W-128,H-128,48),0,'L',(x,y,w,h)=>{
    X.drawImage(tone('proof',w,h,(u,v)=>.02+.48*u*v,10),x,y);
    focus(W/2,H/2,480,240,100,frame,INK,7);
  });
}
