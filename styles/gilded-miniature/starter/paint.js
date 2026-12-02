// The two canvases carry the visible paint and the exposed metal, in identical coordinates.
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const W=1920, H=1080, tau=Math.PI*2;
const C={ink:'#302017',blue:'#233879',deep:'#172754',sky:'#30478a',red:'#b74634',redDark:'#783324',green:'#487e68',moss:'#334f41',rose:'#b77880',lilac:'#8f89a6',cream:'#efdfb7',white:'#f2ead4'};
const path=d=>typeof d==='string'?new Path2D(d):d;
function circle(x,y,r){let p=new Path2D();p.arc(x,y,r,0,tau);return p;}
function box(x,y,w,h){let p=new Path2D();p.rect(x,y,w,h);return p;}
function poly(points){let p=new Path2D();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function smooth(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
function star(x,y,r,n=8){return poly(Array.from({length:n*2},(_,i)=>{let a=i*Math.PI/n-Math.PI/2,s=i%2?r*.33:r;return[x+s*Math.cos(a),y+s*Math.sin(a)];}));}
function tex(kind){
 const s=512,c=createCanvas(s,s),g=c.getContext('2d'),im=g.createImageData(s,s),r=rng(713),grid=Array.from({length:4096},r);
 function field(x,y,z){const u=x/z,v=y/z,i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j,n=(a,b)=>grid[((b%64)*64+(a%64))%4096];return (n(i,j)*(1-f)+n(i+1,j)*f)*(1-h)+(n(i,j+1)*(1-f)+n(i+1,j+1)*f)*h;}
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  let row=Math.floor(y/64),sx=(x+(row%2)*31)%64,sy=y%64,cell=(Math.floor((x+(row%2)*31)/64)%8+row*8),tilt=grid[cell*5],n=r()-.5;
  let v=(field(x,y,8)-.5)*15+n*12+(field(x,y,32)-.5)*22,base;
  if(kind==='sky'){base=[34,49,127];v=(field(x,y,4)-.5)*9+n*14+(field(x,y,8)-.5)*6;}
  else {base=[161,122,56];v+=(tilt-.5)*29+Math.sin((sx/64+sy/64*tilt)*4)*8;
   if(sx===0||sy===0)v-=34;else if(sx===1||sy===1)v+=19;
   if(Math.abs(Math.sin(field(x,y,8)*20+field(x,y,32)*10))<.09)v-=15;
   if((sx<4&&sy<5&&tilt>.55)||n<-.497)base=[128,65,35];}
  let i=(y*s+x)*4; im.data[i]=base[0]+v;im.data[i+1]=base[1]+v*.85;im.data[i+2]=base[2]+v*.52;im.data[i+3]=255;
 }
 g.putImageData(im,0,0);return c;
}
const leaf=tex('leaf'),lapis=tex('sky');
function plate(width=W,height=H){let c=createCanvas(width,height),mask=createCanvas(width,height);return {c,mask,g:c.getContext('2d'),m:mask.getContext('2d')};}
function stroke(g,p,color,w){g.strokeStyle=color;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(p);}
function erase(p,d){p.m.save();p.m.globalCompositeOperation='destination-out';p.m.fill(d);p.m.restore();}
function paint(p,d,color,rim=null,w=3){
 d=path(d);p.g.fillStyle=color;p.g.fill(d);erase(p,d);
 if(rim){p.g.save();p.g.clip(d);stroke(p.g,d,rim,w*3.4);p.g.restore();}
 if(w)line(p,d,C.ink,w);
}
function line(p,d,color=C.white,w=2){d=path(d);stroke(p.g,d,color,w);p.m.save();p.m.globalCompositeOperation='destination-out';stroke(p.m,d,'black',w);p.m.restore();}
const cellResponse=createCanvas(512,512),cellG=cellResponse.getContext('2d'),cellRandom=rng(1731);
for(let j=0;j<8;j++)for(let i=-1;i<=8;i++){
 cellG.fillStyle='rgba(255,255,255,'+(.38+.62*cellRandom())+')';
 cellG.fillRect(i*64-(j%2)*31,j*64,64,64);
}
function materialPattern(g,texture,scale){
 const pattern=g.createPattern(texture,'repeat');
 if(scale!==1)pattern.setTransform({a:scale,b:0,c:0,d:scale,e:0,f:0});
 return pattern;
}
function metal(p,d,w=2,scale=1){
 d=path(d);p.g.fillStyle=materialPattern(p.g,leaf,scale);p.g.fill(d);
 p.m.fillStyle=scale===1?'white':materialPattern(p.m,cellResponse,scale);p.m.fill(d);
 if(w)line(p,d,C.ink,w);
}
// Move an ornament along a predictable screen path while magnification changes.
function anchoredPull(anchor,from,to,progress){
 const [x,y]=anchor;
 if(!(from.z>0&&to.z>0))throw new RangeError('Camera scales must be positive.');
 const u=clamp(progress),z=from.z*(to.z/from.z)**u;
 const screenOffset=(point,a,b)=>(1-u)*(point-a)*from.z+u*(point-b)*to.z;
 return {x:x-screenOffset(x,from.x,to.x)/z,y:y-screenOffset(y,from.y,to.y)/z,z};
}
// Cast a raised painted detail onto its backing plane from a finite point light.
function shadowOnPlane(point, light, planeZ=0){
 const [x,y,z]=point,[lx,ly,lz]=light;
 if(![x,y,z,lx,ly,lz,planeZ].every(Number.isFinite)||z<planeZ||lz<=z)
  throw new RangeError('The light must be above the detail and its receiving plane.');
 const depth=(z-planeZ)/(lz-z);
 return [x+(x-lx)*depth,y+(y-ly)*depth];
}
function group(p,x,y,k,a,draw){for(let g of [p.g,p.m]){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);}draw();p.g.restore();p.m.restore();}
function pearls(p,x,y,r,n,size=2){for(let i=0;i<n;i++){let a=i*tau/n;paint(p,circle(x+r*Math.cos(a),y+r*Math.sin(a),size),C.white,null,0);}}
function triad(p,x,y,r=2){for(let i=0;i<3;i++){let a=i*tau/3;paint(p,circle(x+Math.cos(a)*r*2,y+Math.sin(a)*r*2,r),C.white,null,0);}}
function sky(p,seed=19,count=103){p.g.fillStyle=p.g.createPattern(lapis,'repeat');p.g.fillRect(0,0,W,H);const r=rng(seed);for(let i=0;i<count;i++){let x=r()*W,y=r()*H*.8,rad=1.6+r()**3*11;metal(p,star(x,y,rad),rad>.4?1:0);}}
function cloud(p,x,y,s=1){group(p,x,y,s,0,()=>{paint(p,'M-103 11 Q-95 -2 -79 0 Q-74 -14 -59 -9 Q-48 -33 -30 -21 Q-12 -58 8 -32 Q32 -47 45 -19 Q66 -28 78 -6 Q99 -8 112 11 Q45 13 -103 11Z','#9babc9','#697a9d',2.6);line(p,'M-44 -19 Q-35 -26 -29 -17 M-13 -31 Q-1 -44 8 -29 M23 -31 Q32 -34 39 -21','#d3d7e4',2);});}
function crag(p,x,y,w,h,body,rim,seed=5){const r=rng(seed),pts=[[x-w*.55,y]],top=[x+w*(r()*.28-.14),y-h];for(let i=1;i<=4;i++){let u=i/5,xx=x-w*(1-u)*.52+w*(r()*.1-.05);pts.push([xx,y-u*h],[xx+w*.08,y-u*h]);}pts.push(top,[top[0]+w*.12,top[1]+h*.14]);for(let i=4;i>=1;i--){let u=i/5,xx=x+w*(1-u)*.57;pts.push([xx-w*.06,y-u*h],[xx,y-u*h]);}pts.push([x+w*.55,y]);paint(p,poly(pts),body,rim,3);line(p,poly([top,[x+w*.09,y-h*.51],[x+w*.25,y-h*.12]]),rim,2.2);line(p,'M'+(top[0]-w*.025)+' '+(top[1]+h*.11)+' l'+(-w*.05)+' '+h*.18,C.white,1.8);triad(p,x-w*.19,y-h*.24,1.8);}
function border(p){const widths=[22,8,7];for(let i=0;i<3;i++){let o=[0,20,28][i],b=widths[i];for(let d of [box(o,o,W-o*2,b),box(o,H-o-b,W-o*2,b),box(o,o,b,H-o*2),box(W-o-b,o,b,H-o*2)])i===1?metal(p,d,1):paint(p,d,i===0?C.red:C.deep,null,1);}
 for(let i=0;i<48;i++){let x=20+i*40;for(let y of [10,H-10]){if(i%2)paint(p,box(x-16,y-8,33,16),C.blue,null,1);metal(p,poly([[x-7,y],[x,y-4],[x+7,y],[x,y+4]]),.8);}}
 for(let y=57;y<H-40;y+=39)for(let x of [11,W-11]){
  paint(p,box(x-8,y-14,16,28),C.blue,null,1);metal(p,poly([[x,y-7],[x+3.5,y],[x,y+7],[x-3.5,y]]),.7);}
 for(let y of [10,H-10])for(let x=38;x<W-24;x+=40){line(p,'M'+(x-10)+' '+y+'q5 -7 10 0t9 0','#d3b785',1);paint(p,circle(x,y-3,1.4),C.cream,null,0);}
 for(let x of [30,W-30])for(let y of [30,H-30]){for(let i=0;i<4;i++)metal(p,circle(x+9*Math.cos(i*tau/4),y+9*Math.sin(i*tau/4),9),1.8);paint(p,circle(x,y,5),C.red,null,1.2);}}
module.exports={W,H,C,tau,path,circle,box,poly,rng,clamp,smooth,star,plate,paint,line,metal,group,pearls,triad,sky,cloud,crag,border,leaf,lapis};
// A four-lobed aperture. Draw in screen coordinates after the light pass.
function aperture(p,r,cx=960,cy=514,phase=0){
 if(r<=0||r>1500)return;
 const lobes=a=>{const c=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));return .5*c+Math.sqrt(.59*.59-.25*(1-c*c));};
 const contour=(radius)=>{const pts=[];for(let i=0;i<200;i++){let a=i*tau/200,rr=radius*lobes(a);pts.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)]);}return poly(pts);};
 const hole=contour(r),outer=box(-2,-2,W+4,H+4);outer.addPath(hole);
 p.g.save();p.g.fillStyle=p.g.createPattern(leaf,'repeat');p.g.fill(outer,'evenodd');
 const g=p.g.createRadialGradient(cx,cy,r*.6,cx,cy,r+650);g.addColorStop(0,'rgba(76,40,5,0)');g.addColorStop(1,'rgba(48,31,17,.62)');p.g.fillStyle=g;p.g.fill(outer,'evenodd');
 const shineX=cx-r*.9+phase*r*1.8,shineY=cy-r*.3;
 const glim=p.g.createRadialGradient(shineX,shineY,0,shineX,shineY,Math.max(12,r*.85));
 glim.addColorStop(0,'rgba(255,211,122,.56)');glim.addColorStop(.45,'rgba(255,207,110,.18)');glim.addColorStop(1,'rgba(255,207,110,0)');p.g.fillStyle=glim;p.g.fill(outer,'evenodd');
 stroke(p.g,hole,C.ink,20);stroke(p.g,hole,'#c9a054',16);stroke(p.g,hole,'#8f3528',10);
 for(let i=0;i<100;i++){const a=i*tau/100,rr=r*lobes(a);p.g.fillStyle=C.cream;p.g.fill(circle(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,1.8));}p.g.restore();
}
function punch(p,x,y,r,count=24){for(let i=0;i<count;i++){let a=tau*i/count,s=Math.max(.38,r*.035),xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;paint(p,circle(xx,yy,s),'#866331',null,0);paint(p,circle(xx+s*.3,yy+s*.42,s*.42),'#dcc48b',null,0);}}
module.exports.aperture=aperture;module.exports.punch=punch;

module.exports.shadowOnPlane=shadowOnPlane;
module.exports.anchoredPull=anchoredPull;
