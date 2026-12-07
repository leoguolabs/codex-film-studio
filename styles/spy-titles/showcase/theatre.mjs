// The camera follows the page. Only the paper actor's drawing is quantized.
const palette={paper:'#eee2c6',ink:'#201b17',red:'#c33b25',gold:'#dea32f',shadow:'#ad7925'};
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const phase=(p,a,b)=>smooth((p-a)/(b-a));
const angle=Math.PI*2;
const images={};
const marks=[0,.36,.65,1];
const words={en:['Overture','Letter street','The handoff','The last letter'],zh:['序曲','字母街','暗中交接','最后一个字母'],ja:['序曲','文字通り','受け渡し','最後の文字'],hi:['प्रस्तावना','अक्षरों की गली','आदान-प्रदान','आख़िरी अक्षर']};
const cutLabels = {
 en: ['', 'Walk the letters on film', 'Watch the handoff', 'See the fork become the U'],
 zh: ['', '看正片里的字母街', '看两只手交接音叉', '看音叉嵌进片名'],
 ja: ['', '本編で文字通りを見る', '音叉の受け渡しを見る', '音叉がUになる瞬間を見る'],
 hi: ['', 'फ़िल्म में अक्षरों की गली देखें', 'आदान-प्रदान देखें', 'फ़ॉर्क को U बनते देखें']
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export function mountTheatre(getLanguage){
 const roll=document.querySelector('#roll'),stage=document.querySelector('#theatre'),canvas=document.querySelector('#rostrum'),ctx=canvas.getContext('2d');
 const lead=stage.querySelector('.lead'),stops=[...stage.querySelectorAll('[data-stop]')],cue=document.querySelector('#cue-label'),where=document.querySelector('#where');
 let manual=0,frame=0;
 const assets={stride:'stride.webp',note:'note.webp',street:'street.webp',handoff:'handoff.webp',fork:'fork.webp','witness-letters':'witness-letters.webp'};
 for(const [name,file] of Object.entries(assets)){
  const im=new Image();im.onload=schedule;im.src=new URL(file,import.meta.url).href;images[name]=im;
 }
 function graphic(name,x,y,w,h){const img=images[name];if(img?.naturalWidth)ctx.drawImage(img,x,y,w,h)}
 function polygon(points,color){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill()}
 function stroke(points,width,color){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
 function fill(w,h,color){ctx.fillStyle=color;ctx.fillRect(0,0,w,h)}
 function disc(x,y,r,color){ctx.beginPath();for(let i=0;i<160;i++){const a=i/160*angle,k=r*(1+.0032*Math.sin(a*9+.6)+.0018*Math.cos(a*17));const xx=x+Math.cos(a)*k,yy=y+Math.sin(a)*k;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.closePath();ctx.fillStyle=color;ctx.fill()}
 function runner(x,floor,h,t){const im=images.stride;if(!im?.naturalWidth)return;const cell=im.naturalWidth/8,i=(Math.floor(t)%8+8)%8,w=h*cell/im.naturalHeight;ctx.drawImage(im,i*cell,0,cell,im.naturalHeight,x-w*.50,floor-h*.945,w,h)}
 function opening(w,h,p){
  fill(w,h,palette.paper);const slim=w<760;
  const rad=Math.min(w*(slim?.36:.223),h*(slim?.235:.37)),x=w*(slim?.64:.748)+p*rad*.35,y=h*(slim?.638:.47);
  // A slit in a vermilion paper sun exposes the backing sheet.
  disc(x+3,y+5,rad,'#baa98c');disc(x,y,rad,palette.red);
  ctx.save();ctx.beginPath();ctx.arc(x,y,rad,0,angle);ctx.clip();
  for(let i=0;i<4;i++)stroke([[x-rad,y+rad*(.86+i*.14)],[x+rad*1.35,y-rad*(.28-i*.15)]],Math.max(1,rad*.007),'#a82f20');
  ctx.restore();
  const floor=y+rad*.76,rx=x-rad*.14+p*rad*.8;
  const x1=slim?-w*.05:w*.432,baseY=xv=>floor-(xv-rx)*.19;
  for(let i=0;i<5;i++){const xa=x1+i*w*.046,xb=w+40,dy=i*rad*.105;
   polygon([[xa,baseY(xa)+dy],[xb,baseY(xb)+dy-1],[xb,baseY(xb)+dy+3],[xa+3,baseY(xa)+dy+(i?1:5)]],i===0?palette.ink:'#70604a')}
  runner(rx,floor+1,rad*1.66,3+p*100);
  ctx.save();ctx.translate(x+rad*.68+p*rad,y-rad*.48-Math.sin(p*10)*rad*.16);ctx.rotate(.19-p*.8);graphic('note',-rad*.17,-rad*.26,rad*.34,rad*.51);ctx.restore();
  const bx=x+rad*.69,by=y+rad*.7;polygon([[bx,by],[bx+rad*.24,by-rad*.09],[bx+rad*.31,by-rad*.026],[bx+rad*.10,by+rad*.025]],palette.gold);
 }
 function street(w,h,p){
  fill(w,h,palette.gold);const k=phase(p,.22,.49),slim=w<760;
  const sw=Math.max(w*(1.12+k*.68),h*(slim?1.5:1.72)),sh=sw*440/1600;
  const left=w*.48-sw*(.47+k*.08),bottom=h*(slim?.72:.74),sy=bottom-sh*.947;
  for(let i=-1;i<8;i++){const xx=w*(i*.19-.08)-k*w*.09;stroke([[xx,0],[xx-2,bottom]],1.4,palette.shadow)}
  graphic('street',left,sy,sw,sh);
  polygon([[-3,bottom],[w+3,bottom-2],[w+3,h],[-3,h]],palette.ink);
  for(let i=-1;i<13;i++){const x=w*(i*.14-k*.18);polygon([[x,bottom+h*.065],[x+w*.078,bottom+h*.064],[x+w*.076,bottom+h*.07],[x+1,bottom+h*.072]],palette.paper)}
  const x=left+sw*(.485+k*.033),rh=Math.min(h*.36,sw*.135);runner(x,bottom,rh,3+p*145);
  graphic('note',x+rh*.21,bottom-rh*(.39+.16*Math.sin(k*angle)),rh*.15,rh*.225);
 }
 function handoffLayout(w,h,p){
  const k=phase(p,.48,.73), rad=Math.min(w*.34,h*.34)*(1+.10*k);
  const x=w*.52, y=h*.45, pw=Math.min(w*1.17,rad*3.14), ph=pw*.39;
  const top=y+rad*.65-ph, meet=phase(p,.535,.64), part=phase(p,.665,.738);
  const left=(meet-1)*pw*.15-part*pw*.07, right=(1-meet)*pw*.16+part*pw*.12;
  return {k,rad,x,y,pw,ph,top,left,right,gripX:x+(p<.655?left:right),gripY:top+ph*.40};
 }
 function handoff(w,h,layout){
  const {k,rad,x,y,pw,ph,top,left,right}=layout, cast=images.handoff;
  fill(w,h,palette.ink);
  disc(x+3,y+5,rad*1.02,'#524436');disc(x,y,rad,palette.paper);
  if(cast?.naturalWidth){
   ctx.drawImage(cast,0,0,500,390,x-pw*.5+left,top,pw*.5,ph);
   ctx.drawImage(cast,500,0,500,390,x+right,top,pw*.5,ph);
  }
  stroke([[w*.11,y+rad*.65],[w*.9,y+rad*.645]],3,palette.paper);
  for(let i=0;i<17;i++){const dx=(i-2)*w*.083-k*w*.035,up=y+rad*.83+h*(.025*Math.sin(i*4));
   polygon([[dx,up],[dx+w*.078,up-2],[dx+w*.073,h],[dx+1,h]],i%3?palette.red:'#9d3221');
   for(let j=1;j<=3;j++)polygon([[dx+w*.017*j,up+8],[dx+w*(.017*j+.007),up+7],[dx+w*(.017*j+.006),up+17],[dx+w*.017*j,up+18]],palette.gold);
  }
 }
 function titleLayout(w,h){
  const cw=Math.min(w*(w<760?1.25:1.04),h*1.8), ch=cw*9/16;
  return {cw,ch,x:(w-cw)/2,y:h*.47-ch*.50};
 }
 function title(w,h,p,layout){
  const {cw,ch,x,y}=layout;
  fill(w,h,palette.paper);
  for(let i=-4;i<18;i++){const x0=i*w*.12;stroke([[x0,h],[x0+w*.36,0]],.65,'#dbcfb3')}
  const plate=images['witness-letters'];
  if(plate?.naturalWidth){
   // Transparent gaps between the recut letters are natural crop lines.
   const rows=[[0,271,[106,333,488,654,850]],[271,410,[118,256,324,422,522,613,714,828]]];
   let i=0;
   for(const [top,bottom,edges] of rows)for(let j=0;j<edges.length-1;j++){
    const l=edges[j],r=edges[j+1],a=cw/960,rx=phase(p,.735+i*.0035,.822+i*.0035);
    const offset=(i%2?1:-1)*(1-rx)*cw*.27,dy=(1-rx)*(i%3===1?-.27:.22)*ch;
    ctx.drawImage(plate,l*1.5,top*1.5,(r-l)*1.5,(bottom-top)*1.5,x+l*a+offset,y+top*a+dy,(r-l)*a,(bottom-top)*a);i++;
   }
  }
  runner(x+cw*.912,y+ch*.805,ch*.11,3);stroke([[x+cw*.11,y+ch*.83],[x+cw*.94,y+ch*.82]],2,palette.ink)
 }
 // The same cutout changes hands, lifts over the passing paper edge, and seats
 // in the hole in the original 960-unit title. Every pose also works in reverse.
 function drawFork(p,h,hand,plate){
  const travel=phase(p,.696,.952), arc=Math.sin(Math.PI*travel);
  const lerp=(from,to)=>from+(to-from)*travel;
  const unit=plate.cw/960, heldHeight=hand.ph*.30;
  const x=lerp(hand.gripX,plate.x+412*unit);
  const y=lerp(hand.gripY,plate.y+282*unit)-h*.23*arc;
  const width=lerp(heldHeight*.655,180*unit), height=lerp(heldHeight,241*unit);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.40*arc-.023*travel);
  graphic('fork',-width*.5,-height*.90,width,height);
  ctx.restore();
 }
 function reveal(w,h,x,draw){if(x<=0)return;if(x>=1){draw();return}
  const edge=(w+h*.37)*x;ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(edge,0);ctx.lineTo(edge-h*.37,h);ctx.lineTo(0,h);ctx.closePath();ctx.clip();draw();ctx.restore()}
 function render(){
  frame=0;const w=stage.clientWidth,h=stage.clientHeight,scale=Math.min(devicePixelRatio||1,2);if(!w||!h)return;
  const cw=Math.round(w*scale),ch=Math.round(h*scale);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  ctx.setTransform(cw/w,0,0,ch/h,0,0);
  const mast=document.querySelector('.mast').offsetHeight;
  const p=reduced.matches?manual:clamp((mast-roll.getBoundingClientRect().top)/(roll.offsetHeight-h));
  const a=p<.215?0:p<.497?1:p<.765?2:3;
  if(p<.263){
   opening(w,h,Math.min(.25,p));reveal(w,h,phase(p,.145,.263),()=>street(w,h,p));
  }else if(p<.453){
   street(w,h,p);
  }else{
   const hand=handoffLayout(w,h,p), plate=titleLayout(w,h);
   if(p<.55){
    street(w,h,p);
    reveal(w,h,phase(p,.453,.55),()=>{handoff(w,h,hand);drawFork(p,h,hand,plate)});
   }else{
    if(p<.805){
     handoff(w,h,hand);
     reveal(w,h,phase(p,.717,.805),()=>title(w,h,p,plate));
    }else title(w,h,p,plate);
    drawFork(p,h,hand,plate);
   }
  }
  const v=1-phase(p,.085,.174);lead.style.opacity=v;lead.style.transform='translateX('+(-32*(1-v))+'px)';lead.style.visibility=v===0?'hidden':'visible';
  stage.dataset.act=a;const l=getLanguage();
  stage.querySelector('.wheel span').textContent=reduced.matches?(l==='zh'?'选择纸景':'Choose a scene'):(l==='zh'?'滚动翻动纸景':'Scroll to work the paper');
  cue.textContent=cutLabels[l][a];where.textContent=words[l][a];stage.dataset.position=p.toFixed(4);
  stops.forEach((b,i)=>b.setAttribute('aria-current',String(i===a)));
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render)}
 function go(p){
  manual=p;if(reduced.matches){schedule();return}
  const top=window.scrollY+roll.getBoundingClientRect().top-document.querySelector('.mast').offsetHeight;
  window.scrollTo({top:top+p*(roll.offsetHeight-stage.offsetHeight),behavior:'auto'});schedule();
 }
 stops.forEach((b,i)=>b.onclick=()=>go(marks[i]));reduced.addEventListener('change',schedule);
 addEventListener('scroll',schedule,{passive:true});new ResizeObserver(schedule).observe(stage);schedule();
 return schedule;
}
