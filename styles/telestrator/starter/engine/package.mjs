import { cameraView } from './views.mjs';
export function broadcast(X, ink) {
  const { COL, seg, eo, marker, wob, bez } = ink;
  function rect(x,y,w,h,color) { X.fillStyle=color; X.fillRect(x,y,w,h); }
  function type(value,x,y,size,color='#fff',family='ShowSans',weight=700,align='left') {
    X.save(); X.font=weight+' '+size+'px '+family; X.fillStyle=color;
    X.textAlign=align; X.textBaseline='alphabetic'; X.fillText(String(value),x,y); X.restore();
  }
  function board() {
    rect(0,0,1920,1080,COL.board);
    for(let x=30;x<1920;x+=60) rect(x,0,1,1080,'rgba(244,241,232,.035)');
    for(let y=30;y<1080;y+=60) rect(0,y,1920,1,'rgba(244,241,232,.035)');
    const g=X.createRadialGradient(750,500,120,750,500,1250);
    g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(0,0,0,.44)');rect(0,0,1920,1080,g);
  }
  function sting(t,title,brand,line,markings) {
    board(); X.save(); X.globalAlpha=.28;
    if (markings) {
      for (const path of markings) marker(path,seg(t,.03,.79),COL.chalk,4);
    } else {
    marker([[160,980],[520,300],[1400,300],[1760,980]],seg(t,.03,.79),COL.chalk,4);
    marker([[435,470],[1475,470]],seg(t,.16,.7),COL.chalk,4);
    marker([[700,300],[655,385],[1265,385],[1220,300]],seg(t,.2,.75),COL.chalk,4);
    }
    X.restore(); marker(wob(bez([165,900],[900,753],[1750,830]),3,19),eo(seg(t,.12,.48)),COL.ink,24,{arrow:true});
    if(t>.40) {
      const p=seg(t,.40,.64);X.save();X.translate(960,505);const z=1.62-.62*ink.back(p);X.scale(z,z);X.globalAlpha=seg(p,0,.24);
      type(title,0,40,176,'#fff','ShowSans',700,'center');X.restore();
    }
    X.save();X.globalAlpha=seg(t,.61,.88);type(brand,960,645,49,COL.ink,'ShowItalic',800,'center');
    type(line,960,712,32,COL.chalk,'ShowSans',500,'center');X.restore();
    ink.flash(t,.42,.11,.46);
  }
  function bug(initials,show,mode) {
    rect(1450,38,114,72,COL.ink);rect(1564,38,315,72,'#080C0E');
    type(initials,1507,90,49,'#0b100e','ShowItalic',800,'center');
    type(show,1583,69,30,'white','ShowItalic',800);
    const c=mode==='LIVE'?'#ff5348':mode==='REPLAY'?COL.def:COL.ink;
    type(mode,1584,98,21,c,'ShowMono',500);
    if(mode==='LIVE'){X.fillStyle=c;X.beginPath();X.arc(1853,62,7,0,7);X.fill();}
  }
  function score(left,value,right,minute) {
    rect(1394,933,478,67,'#080c0e');type(left,1465,978,35,'white','ShowCond',700,'center');
    rect(1526,942,122,49,COL.ink);type(value,1587,979,41,'#0b100e','ShowItalic',800,'center');
    type(right,1702,978,35,'white','ShowCond',700,'center');type(minute,1813,977,32,COL.ink,'ShowItalic',800,'center');
  }
  function sub(line, {scoreVisible=false}={}) {
    if(!line) return;
    X.save();X.font='700 38px ShowSans';
    const maxWidth=scoreVisible?1250:1360;
    const size=Math.min(38,38*(maxWidth-64)/Math.max(1,X.measureText(line).width));
    X.font='700 '+size+'px ShowSans';
    const w=X.measureText(line).width+64;
    const cx=scoreVisible?Math.min(960,1360-w/2):960;
    rect(cx-w/2,945,w,72,'rgba(7,11,12,.89)');rect(cx-w/2,945,5,72,COL.ink);
    type(line,cx,991,size,'white','ShowSans',700,'center');X.restore();
  }
  function dataCard(t, {title, kicker, rows, highlight, image, crop, caption, credit}) {
    board();
    rect(110,108,9,109,COL.ink);
    type(title,146,171,64,COL.chalk);
    type(kicker,148,215,23,COL.ink,'ShowMono',500);
    rows.forEach(({label,detail,value},i)=>{
      const a=seg(t,.12+.19*i,.46+.19*i),y=365+177*i;
      X.save();X.globalAlpha=a;
      type(label,110,y,46,COL.chalk);type(detail,111,y+45,23,'#a7b5ad','ShowMono',500);
      type(value,715,y+28,95,COL.ink,'ShowItalic',800);
      rect(110,y+82,1024,2,'#34433b');X.restore();
      if(i===highlight){
        X.save();X.font='800 95px ShowItalic';const width=X.measureText(value).width;X.restore();
        const oval=Array.from({length:65},(_,j)=>{
          const angle=j*Math.PI/32-.52;
          return [715+width/2+(width/2+34)*Math.cos(angle),y-6+62*Math.sin(angle)];
        });
        marker(wob(oval,3.5,91),seg(t,.81,1.3),COL.space,7);
      }
    });
    if(image){
      X.save();X.translate(1510,505);X.rotate(.045);
      rect(-212,-306,424,610,COL.paper);
      cameraView(crop,[-194,-286,388,478]).paint(X,image);
      type(caption,0,239,37,'#1a2822','ShowItalic',800,'center');
      type(credit,0,276,21,'#35463e','ShowMono',500,'center');
      rect(-66,-320,132,39,'rgba(255,211,38,.83)');X.restore();
    }
  }
  return {board,sting,bug,score,sub,rect,type,dataCard};
}
