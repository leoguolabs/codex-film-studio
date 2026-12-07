// Continuous light and camera. The filmmaker supplies subjects, timings and focal points.
import {ss,clamp,lerp} from './lib.js';
import {LX} from './window.js';
export function keys(t, points) {
  if (t <= points[0][0]) return points[0][1];
  for (let i=1;i<points.length;i++) {
    const [a,v]=points[i-1], [b,w]=points[i];
    if (t<=b) {
      const u=ss((t-a)/(b-a));
      return Array.isArray(v) ? v.map((x,j)=>lerp(x,w[j],u)) : lerp(v,w,u);
    }
  }
  return points.at(-1)[1];
}
export function daylight(t, lightTrack) {
  const phase=keys(t,lightTrack), sample=values=>keys(phase,values.map((x,i)=>[i,x]));
  const col=sample([[.7,.83,1],[1,.97,.9],[1,.84,.60],[1,.60,.34],[.55,.66,1]]);
  return {
    sunU:sample([...LX,0]), sunCol:col, sunI:sample([2.2,2.7,2.35,2.6,.48])*(1+.035*Math.sin(t*1.7)*Math.sin(t*.63)),
    sx:sample([.42,.06,-.36,-.55,0]),sz:sample([1.5,.62,1.48,2.15,1.2]),
    bandW: sample([310,310,310,310,3200]),skew:.06,
    roseI:sample([.45,1.3,.95,.65,0]),roseCol:col,amb:sample([.13,.22,.18,.14,.1]),
    ambCol:sample([[.7,.76,.9],[.9,.88,.82],[.9,.8,.7],[.9,.62,.5],[.5,.58,.8]]),
    skyI:sample([.12,.16,.14,.12,.06]),skyCol:sample([[.5,.6,.9],[.6,.72,.95],[.7,.57,.7],[.8,.45,.5],[.4,.5,.9]]),
    floorMode:1,floor:{camD:2600,eyeH:320},time:t
  };
}
export function ray(st,t,start=.35,length=1.1) {
  const u=ss(clamp((t-start)/length));
  st.sunI *= Math.min(1,u*6);st.bandW=lerp(18,st.bandW,u);st.sunU-=140*(1-u);st.skew=lerp(.45,.06,u);
}
export function floorView(st,x,z,zoom) {
  Object.assign(st,{floorMode:2,topCam:[x,z,zoom],pm:[-940,60,1800,2350],pmBlur:2,patchK:3,amb:.2,vign:.5,bloom:.65,thr:.45});
}
export function paneTime(t,start,end,fps=8) {return Math.floor(clamp(t,start,end)*fps+.00001)/fps;}
