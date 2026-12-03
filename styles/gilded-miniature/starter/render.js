// Render a deterministic image sequence. Final sound and picture share the frame-zero origin.
const fs=require('node:fs'),{createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas');
const {W,H,C,plate,paint,box,circle,poly,metal,line,clamp,smooth,border,rng,star,tau}=require('./paint');
const scene=require('./scene'),film=require('./film.json');
GlobalFonts.registerFromPath(__dirname+'/fonts/Uncial.ttf','Uncial');
GlobalFonts.registerFromPath(__dirname+'/fonts/IMFellEnglish-Regular.ttf','Fell');
const captions=fs.existsSync('captions.json')?JSON.parse(fs.readFileSync('captions.json')):[];
const frame=plate(),foil=createCanvas(W,H),fg=foil.getContext('2d'),response=createCanvas(512,512);
const D=1.5,back=plate(W*D,H*D);
for(const g of [back.g,back.m])g.scale(D,D);
scene.background(back);
const rg=response.getContext('2d'),random=rng(612);
for(let row=0;row<8;row++)for(let col=-1;col<=8;col++){
 const s=.34+random()*.63;rg.fillStyle='rgba(255,255,255,'+s+')';rg.fillRect(col*64-(row%2)*31,row*64,64,64);
}
const responsePattern=fg.createPattern(response,'repeat');
function identity(g){g.resetTransform();g.globalCompositeOperation='source-over';g.globalAlpha=1;}
function camera(g,v){g.translate(W/2,H/2);g.scale(v.z,v.z);g.translate(-v.x,-v.y);}
function shine(t,v){
 const lights=[].concat(scene.light(t)||[]);if(!lights.length)return;
 identity(fg);fg.clearRect(0,0,W,H);
 for(const l of lights){if(!l||l.power<=0)continue;
  const x=(l.x-v.x)*v.z+W/2,y=(l.y-v.y)*v.z+H/2,rad=Math.max(10,l.r*v.z);
  const grad=fg.createRadialGradient(x,y,0,x,y,rad);grad.addColorStop(0,'rgba(201,158,73,'+clamp(l.power)+')');grad.addColorStop(.35,'rgba(166,130,54,'+clamp(l.power*.82)+')');grad.addColorStop(1,'rgba(98,71,30,0)');fg.fillStyle=grad;fg.fillRect(x-rad,y-rad,rad*2,rad*2);
 }
 fg.globalCompositeOperation='destination-in';fg.save();camera(fg,v);fg.fillStyle=responsePattern;fg.fillRect(v.x-W/v.z,v.y-H/v.z,2*W/v.z,2*H/v.z);fg.restore();
 fg.drawImage(frame.mask,0,0);identity(fg);frame.g.save();frame.g.globalCompositeOperation='lighter';frame.g.drawImage(foil,0,0);frame.g.restore();
 for(const l of lights){if(!l?.flash)continue;const x=(l.x-v.x)*v.z+W/2,y=(l.y-v.y)*v.z+H/2,r=l.flash*v.z;
 const glow=frame.g.createRadialGradient(x,y,0,x,y,Math.max(.02,r*.65));
 glow.addColorStop(0,'rgba(255,243,173,.64)');glow.addColorStop(.22,'rgba(255,223,135,.31)');glow.addColorStop(1,'rgba(255,211,120,0)');
 frame.g.fillStyle=glow;frame.g.fill(circle(x,y,r*.65));frame.g.save();frame.g.translate(x,y);frame.g.rotate(.17);
 for(let i=0;i<10;i++){let len=r*(i%3===0?1:i%2?.46:.78),w=Math.min(len*.034,4.2);
  frame.g.fillStyle=i%2?'rgba(255,234,155,.81)':'rgba(255,247,196,.93)';frame.g.beginPath();frame.g.moveTo(0,-w);frame.g.quadraticCurveTo(len*.25,-w*.36,len,0);frame.g.quadraticCurveTo(len*.24,w*.35,0,w);frame.g.fill();frame.g.rotate(tau/10);}
 frame.g.restore();}
}
function ribbon(g,t){
 const idx=captions.findIndex(l=>t>=l.t0-.15&&t<=l.t1+.12);if(idx<0)return;const l=captions[idx];
 const joined=idx>0&&l.t0-captions[idx-1].t1<.9,after=idx+1<captions.length&&captions[idx+1].t0-l.t1<.9;
 const w=film.bandWidth||988,y=959,h=72,u=(joined?1:smooth(l.t0-.15,l.t0+.11,t))*(after?1:1-smooth(l.t1,l.t1+.12,t));if(u<.02)return;
 g.save();g.translate(960,y);g.scale(u,1);let half=w/2;
 function fill(d,c){let p=new Path2D(d);g.fillStyle=c;g.fill(p);g.strokeStyle=C.ink;g.lineWidth=3;g.stroke(p);}
 for(let s of [-1,1]){g.save();g.scale(s,1);fill('M'+(half-10)+' -24 l76 12 -20 20 22 29 -70 -5Z','#cbb78d');fill('M'+(half-18)+' 23 l30 14 -6 -28Z','#88714f');g.restore();}
 fill('M-'+half+' -36 Q-230 -44 0 -36 T'+half+' -36 L'+half+' 32 Q245 42 0 33 T-'+half+' 33Z','#efdfbd');
 g.save();g.beginPath();g.rect(-half,-h,w*smooth(l.t0,l.t0+.38,t),2*h);g.clip();g.fillStyle='#49301f';g.textAlign='center';g.textBaseline='middle';g.font='38px Fell';g.fillText(l.text,0,1,w-82);g.restore();g.restore();
}
function plaque(g,t){const at=film.plaqueAt??(film.duration-4.8);if(t<at||!film.title)return;let u=smooth(at,at+.55,t);g.save();g.translate(W/2,H-113);g.scale(1,u);g.font='50px Uncial';const w=clamp(g.measureText(film.title).width+122,430,1150),x=-w/2;
 g.fillStyle='#895e2c';g.fillRect(x-7,-48,w+14,98);g.fillStyle='#e4d2a6';g.fillRect(x,-41,w,84);g.strokeStyle=C.ink;g.lineWidth=3;g.strokeRect(x,-41,w,84);g.strokeStyle='#a27a3b';g.strokeRect(x+7,-34,w-14,70);
 let pigment=g.createLinearGradient(-w*.45,0,w*.45,0),sweep=clamp((t-at-.45)/1.7);pigment.addColorStop(0,'#79542b');pigment.addColorStop(Math.max(.001,sweep*.97),'#79542b');pigment.addColorStop(Math.min(.999,sweep*.97+.02),'#ad8751');pigment.addColorStop(1,'#853e2c');g.fillStyle=pigment;g.textAlign='center';g.textBaseline='middle';g.fillText(film.title,0,0);for(let dx of [x+19,-x-19]){g.beginPath();g.arc(dx,0,4,0,tau);g.fill();}g.restore();
}
let lastCrop=null,lastKey='';
function backgroundCrop(v,t){
 if(!scene.crop)return null;
 const crop=scene.crop(v,t);if(!crop)return null;
 const [x,y,z]=crop,key=crop.join(',');
 if(key!==lastKey){lastCrop=plate();for(const g of [lastCrop.g,lastCrop.m])camera(g,{x,y,z});
 scene.background(lastCrop);lastKey=key;}
 return {p:lastCrop,x:x-W/(2*z),y:y-H/(2*z),w:W/z,h:H/z};
}
function render(t){
 let v=scene.view(t);for(const g of [frame.g,frame.m]){identity(g);g.clearRect(0,0,W,H);g.save();camera(g,v);}
 frame.g.drawImage(back.c,0,0,W,H);frame.m.drawImage(back.mask,0,0,W,H);
 const crop=backgroundCrop(v,t);if(crop){frame.g.drawImage(crop.p.c,crop.x,crop.y,crop.w,crop.h);frame.m.save();frame.m.clearRect(crop.x,crop.y,crop.w,crop.h);frame.m.drawImage(crop.p.mask,crop.x,crop.y,crop.w,crop.h);frame.m.restore();}
 if(scene.detail)scene.detail(frame,t);scene.actors(frame,t);
 const reveal=smooth(film.borderAt??film.duration-7,(film.borderAt??film.duration-7)+1.35,t);
 if(reveal>0){
  for(const g of [frame.g,frame.m]){
   g.save();g.beginPath();const xSpan=W*reveal/2+1,ySpan=H*reveal/2+1;
   for(const x of [0,W-xSpan])for(const y of [0,H-47])g.rect(x,y,xSpan,47);
   for(const x of [0,W-47])for(const y of [0,H-ySpan])g.rect(x,y,47,ySpan);
   g.clip();
  }
  border(frame);for(const g of [frame.g,frame.m])g.restore();
 }
 for(const g of [frame.g,frame.m])g.restore();
 if(v.night){
  identity(fg);fg.clearRect(0,0,W,H);fg.fillStyle='rgba(10,16,56,'+clamp(v.night,0,.65)+')';fg.fillRect(0,0,W,H);
  fg.globalCompositeOperation='destination-out';fg.drawImage(frame.mask,0,0);identity(fg);frame.g.drawImage(foil,0,0);
  fg.clearRect(0,0,W,H);fg.fillStyle='rgba(40,28,16,'+(v.night*.72)+')';fg.fillRect(0,0,W,H);
  fg.globalCompositeOperation='destination-in';fg.drawImage(frame.mask,0,0);identity(fg);frame.g.drawImage(foil,0,0);
 }
 shine(t,v);if(scene.overlay)scene.overlay(frame,t,v);ribbon(frame.g,t);plaque(frame.g,t);
 return frame.c;
}
const [folder,startArg,endArg]=process.argv.slice(2);if(!folder)throw Error('node render.js FOLDER FIRST_FRAME END_EXCLUSIVE');
fs.mkdirSync(folder,{recursive:true});const end=Number(endArg??Math.round(film.duration*30));
for(let i=Number(startArg||0);i<end;i++){const file=folder+'/'+String(i).padStart(5,'0')+'.jpg';fs.writeFileSync(file,render(i/30).encodeSync('jpeg',94));}
