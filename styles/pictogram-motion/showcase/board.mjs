// The picture is drawn on demand. Native scrolling supplies the film clock.
const atlas = {
  box: [0, 0, 340, 560], letter: [350, 0, 388, 270],
  cake: [770, 0, 330, 312], fold: [1110, 0, 480, 196],
  bag: [0, 584, 1210, 464], pull: [1230, 600, 330, 188], scarf: [1230, 810, 224, 226]
};
const palettes = [
  ['#107568','#147d6f','#198374','#0c6d64','#086257','#39a38a','#e1e9b4'],
  ['#e5a82d','#eab135','#edbb48','#dc9d25','#c98b20','#f5ce5d','#8f541f'],
  ['#223e70','#2a487c','#34548a','#203966','#19325c','#476aa0','#a7bed2'],
  ['#cc5942','#d16149','#d86b50','#c25240','#ad4b3b','#ed8561','#f4ba7a']
];
const ink = '#14243d', cream = '#f8f1d9', brass = '#f4b832';
const clamp = x => Math.max(0, Math.min(1,x));
const ease = x => { const u=clamp(x); return u*u*(3-2*u); };
const mix = (a,b,t) => a + (b-a)*t;
const beat = (a,b,t) => ease((t-a)/(b-a));
const circle = (c,x,y,r,color) => {c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();};
const rect = (c,x,y,w,h,col) => {c.fillStyle=col;c.fillRect(x,y,w,h);};
function line(c,x1,y1,x2,y2,weight,color) {
  c.strokeStyle=color;c.lineWidth=weight;c.lineCap='round';
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
}
function stamp(c,sheet,name,x,y,width,height) {
  const area=atlas[name];c.drawImage(sheet,...area,x,y,width,height??width*area[3]/area[2]);
}
function tile(c,x,y,s,n,p) {
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,s+.45,s+.45);c.clip();
  rect(c,0,0,s+1,s+1,p[n%4]);c.fillStyle=p[1+(n+2)%4];
  switch(n%9) {
    case 0: circle(c,0,s,s,p[2]);break;
    case 1: circle(c,s,s/2,s*.48,p[3]);break;
    case 2: for(let i=-2;i<5;i++) line(c,i*s/3,s,(i+3)*s/3,0,s*.13,p[2]);break;
    case 3: for(let i=0;i<3;i++)for(let j=0;j<3;j++)circle(c,(i+.5)*s/3,(j+.5)*s/3,s*.066,p[3]);break;
    case 4: rect(c,0,0,s/2,s/2,p[3]);rect(c,s/2,s/2,s/2,s/2,p[3]);break;
    case 5: circle(c,s/2,s/2,s*.43,p[1]);circle(c,s/2,s/2,s*.25,p[3]);break;
    case 6: circle(c,0,0,s*.85,p[2]);break;
  }
  c.restore();
}
function field(c,w,h,pos,scene) {
  const p=palettes[scene],size=Math.max(70,Math.min(w/9,h/5.5));
  rect(c,0,0,w,h,p[0]);
  for(let row=0;row<Math.ceil(h/size);row++){
    const shift=(row%2?1:-1)*(pos*.85+.24*scene)*size;
    for(let col=-4;col<=Math.ceil(w/size)+3;col++){
      const x=col*size+shift;
      if(x>=w||x+size<0)continue;
      const n=Math.abs((row*37+col*13+scene*53)*17)%71;
      tile(c,x,row*size,size,n,p);
    }
  }
}
function aperture(c,p,phase) {
  circle(c,0,0,272,p[4]);circle(c,0,0,256,p[5]);
  c.strokeStyle=p[6];c.lineWidth=1.15;c.beginPath();
  c.arc(0,0,264,-1.68+phase*.04,.25+phase*.32);c.stroke();
  for(let i=0;i<5;i++){const a=2.03+i*.064;circle(c,263*Math.cos(a),263*Math.sin(a),i===0?3.5:1.8,p[6]);}
}
function collection(c,sheet,t) {
  const slip=beat(.10,.86,t);
  c.save();c.rotate(-.078+.078*slip);c.translate(12,4);
  stamp(c,sheet,'box',-120,-124,240);
  const slot=-124+240*95/340;
  c.save();c.beginPath();c.rect(-320,-360,640,360+slot);c.clip();
  c.translate(mix(-56,0,slip),mix(-217,slot+77,slip));c.rotate(mix(-.28,0,slip));
  const width=mix(176,146,slip);stamp(c,sheet,'letter',-width/2,-width*.34,width);c.restore();
  if(slip<.76){
    const tail=1-slip;line(c,-155,-218,-135-5*tail,-211,5,cream);
    line(c,-158,-192,-139,-190,3,cream);
  }
  c.restore();
}
function birthday(c,sheet,t){
  const opened=beat(.03,.61,t),pull=beat(.70,.99,t);
  c.save();c.scale(1-.18*pull,1-.18*pull);
  stamp(c,sheet,'fold',-235,44,470);
  const rise=mix(36,244,opened);
  stamp(c,sheet,'cake',-133,116-rise,266,rise);
  c.restore();
  const expansion=beat(.70,.98,t);
  if(expansion>0){
    for(const [side,y] of [[-1,-117],[1,127]]){
      c.save();c.translate(side*mix(350,216,expansion),y);c.rotate(side*.19);
      stamp(c,sheet,'letter',-48,-33,96);c.restore();
    }
  }
}
// Opposite teeth are a half pitch apart. The narrow neck and the wider tip
// remain legible where the two combs meet behind the slider.
const tooth=new Path2D('M-10 27H10Q14 27 14 23V15Q14 11 10 11H6V4L9 2Q12 -1 10 -5Q9 -9 4 -9H-4Q-11 -9 -11 -3Q-11 1 -6 4V11H-10Q-14 11 -14 16V22Q-14 27 -10 27Z');
function teeth(c,sheet,pos,scarf,tilt) {
  const gap=x=>5+79*beat(-36,195,x-pos)*(1-beat(528,635,x));
  c.save();
  c.beginPath();c.moveTo(-630,-4);
  for(let x=-630;x<=630;x+=10)c.lineTo(x,-gap(x)-12);
  for(let x=630;x>=-630;x-=10)c.lineTo(x,gap(x)+12);
  c.closePath();c.fillStyle=ink;c.fill();
  for(const side of [-1,1]){
    for(const [width,color] of [[42,ink],[30,'#48717c']]){
      c.beginPath();
      for(let x=-630;x<=630;x+=10){const y=side*(gap(x)+22);if(x===-630)c.moveTo(x,y);else c.lineTo(x,y);}
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    for(let i=-16;i<=16;i++){
      const x=i*37+(side>0?18.5:0),y=side*gap(x);
      c.save();c.translate(x,y);c.scale(1,side);c.fillStyle=cream;c.fill(tooth);
      c.strokeStyle=ink;c.lineWidth=1.7;c.stroke(tooth);c.restore();
    }
  }
  for(const end of [-631,631])rect(c,end-6,-33,12,66,brass);
  if(scarf>0){c.save();c.translate(246,-65*(1-scarf));c.scale(.78+.22*scarf,scarf);
    stamp(c,sheet,'scarf',-104,-112,224);c.restore();}
  c.save();c.translate(pos,0);c.rotate(tilt);stamp(c,sheet,'pull',-56,-54,191);c.restore();
  c.restore();
}
function snag(c,sheet,t) {
  const advance=beat(.02,.50,t),tug=Math.sin(beat(.52,.90,t)*Math.PI*3);
  c.save();c.rotate(-.55);c.scale(1.15,1.15);c.translate(-137,0);
  teeth(c,sheet,mix(-32,177,advance)+6*tug,1,-.16-.16*tug);c.restore();
}
function aboard(c,sheet,t) {
  const back=beat(0,.28,t),lift=beat(.25,.48,t),run=beat(.46,.89,t);
  const pos=177-94*back+486*run,scale=mix(.72,.374,beat(.30,.93,t));
  c.save();c.rotate(mix(-.46,-.085,beat(.29,.94,t)));c.scale(scale,scale);
  c.translate(mix(-168,0,run),0);stamp(c,sheet,'bag',-720,-276,1440);
  teeth(c,sheet,pos,1-lift,-.20-2.3*beat(.87,1,t));c.restore();
  if(t>.79){const u=beat(.79,1,t);line(c,-265,117,-265+88*u,117,7,cream);line(c,-237,131,-237+58*u,131,3,cream);}
}
const actions=[collection,birthday,snag,aboard];
export const starts=[0,.255,.51,.765];
export function phaseAt(p) { return p<starts[1]?0:p<starts[2]?1:p<starts[3]?2:3; }

export async function makeBoard(canvas) {
  const sheet=new Image();sheet.src=new URL('objects.webp',import.meta.url).href;await sheet.decode();
  const ctx=canvas.getContext('2d',{alpha:false});
  const next=document.createElement('canvas'), other=next.getContext('2d',{alpha:false});
  let dimensions='';
  function scene(c,w,h,dpr,index,t) {
    c.setTransform(dpr,0,0,dpr,0,0);field(c,w,h,t,index);
    const mobile=w<720;
    const radius=mobile?Math.min(w*.415,h*.228):Math.min(w*.218,h*.351);
    const x=mobile?w*.54:w*.735, y=mobile?h*.56:h*.48;
    c.save();c.translate(x,y);c.scale(radius/272,radius/272);
    aperture(c,palettes[index],t);
    c.save();c.beginPath();c.arc(0,0,256,0,Math.PI*2);c.clip();
    if(index===0){
      // The two narrow legs and the flying envelope break the printed circle.
      c.restore();actions[index](c,sheet,t);
    } else {actions[index](c,sheet,t);c.restore();}
    c.restore();
  }
  return function draw(progress,discrete=false) {
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio||1,1.7,2500/w),key=[w,h,dpr].join(',');
    if(key!==dimensions){for(const target of [canvas,next]){target.width=Math.round(w*dpr);target.height=Math.round(h*dpr);}dimensions=key;}
    const index=phaseAt(progress),end=starts[index+1]??1;
    const t=clamp((progress-starts[index])/(end-starts[index]));
    scene(ctx,w,h,dpr,index,t);
    if(!discrete && index<3 && t>.85){
      const u=(t-.85)/.15;scene(other,w,h,dpr,index+1,0);
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();
      for(let row=0;row<6;row++){
        const amount=ease((u-(row%3)*.055)/.89)*canvas.width,top=row*canvas.height/6;
        ctx.rect(row%2?canvas.width-amount:0,top,amount,canvas.height/6+1);
      }
      ctx.clip();ctx.drawImage(next,0,0);ctx.restore();
    }
  };
}
