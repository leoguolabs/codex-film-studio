import {T,rectPts,ellipsePts} from './engine/pop.js';
export {T,rectPts as rect,ellipsePts as oval};
export const clamp=v=>Math.min(1,Math.max(0,v));
export const phase=(t,start,end)=>clamp((t-start)/(end-start));
export const ease=p=>p*p*(3-2*p);
export const mix=(a,b,p)=>a+(b-a)*p;
export const optical=(a,b,p)=>Math.exp(mix(Math.log(a),Math.log(b),p));
export function makeStage(pop){
  const unit=pop.W/1920;
  function begin({x=0,y=0,zoom=1,rot=0}={}){
    pop.begin({x,y,zoom:zoom*unit,rot},{desk:null});
  }
  function screen(fn){
    pop.save();
    [pop.P,pop.L,pop.S].forEach(c=>c.setTransform(unit,0,0,unit,0,0));
    const worldWeight=pop.lineK;
    pop.lineK=1;
    try { fn(); } finally { pop.lineK=worldWeight;pop.restore(); }
  }
  function label(x,y,title,detail='',options={}){
    const {size=100,ink=T.red,tilt=-.025,shadow=T.red,progress=1}=options;
    if(progress<=0)return;
    const q=ease(clamp(progress));
    screen(()=>{
      const w=Math.max(pop.measure(title,{font:'Anton',size}),pop.measure(detail,{font:'Archivo',size:32}))+65;
      const h=size*1.15+(detail?62:34);
      pop.save();pop.translate(x+(1-q)*-100,y+(1-q)*25);pop.rotate(tilt);
      pop.fill(rectPts(11,11,w,h),shadow);pop.shape(rectPts(0,0,w,h),T.paper,5,{closed:true});
      pop.text(title,30,17+size*.53,{font:'Anton',size,fill:ink,align:'left'});
      if(detail)pop.text(detail,31,h-30,{font:'Archivo',size:32,align:'left'});
      pop.restore();
    });
  }
  function caption(raw,age){
    const size=36, opt={font:'Archivo',size};
    const parts=raw.split('|');
    if(parts.length===1 && pop.measure(raw,opt)>1510){
      const words=raw.split(' ');let best=1,balance=Infinity;
      for(let i=1;i<words.length;i++){
        const d=Math.abs(pop.measure(words.slice(0,i).join(' '),opt)-pop.measure(words.slice(i).join(' '),opt));
        if(d<balance){best=i;balance=d;}
      }
      parts.splice(0,1,words.slice(0,best).join(' '),words.slice(best).join(' '));
    }
    screen(()=>{
      const w=Math.max(...parts.map(s=>pop.measure(s,opt)))+76;
      const h=parts.length===1?75:115,x=(1920-w)/2,y=1052-h;
      pop.fill(rectPts(x+9,y+9,w,h),T.red);pop.shape(rectPts(x,y,w,h),T.paper,4,{closed:true});
      parts.forEach((s,i)=>pop.text(s,960,y+h/2+(i-(parts.length-1)/2)*43+4*(1-clamp(age/.14)),opt));
    });
  }
  function tiles(camera,pitch,drawTile){
    const width=(1000+560*Math.abs(Math.sin(camera.rot||0)))/camera.zoom;
    const height=(560+1000*Math.abs(Math.sin(camera.rot||0)))/camera.zoom;
    for(let j=Math.floor((camera.y-height)/pitch-.5);j<=Math.ceil((camera.y+height)/pitch+.5);j++){
      for(let i=Math.floor((camera.x-width)/pitch-.5);i<=Math.ceil((camera.x+width)/pitch+.5);i++){
        pop.save();pop.translate(i*pitch,j*pitch);drawTile(i,j);pop.restore();
      }
    }
  }
  return {pop,begin,screen,label,caption,tiles};
}
