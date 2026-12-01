// All coordinates are in the poster's 810 × 610 print area.
const C = {paper:'#f7efda', ink:'#1c2026', blue:'#265cc3', red:'#ed4437', yellow:'#ffcd32', orange:'#ef842c'};
const clamp = x => Math.min(1,Math.max(0,x));
function ease(a,b,x) {
  const t=clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
function shape(c,d,color,stroke=0){
  const path = new Path2D(d);
  if(color){c.fillStyle=color;c.fill(path);}
  if(stroke){c.strokeStyle=C.ink;c.lineWidth=stroke;c.stroke(path);}
}
function circle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function place(c,x,y,angle,scale,draw){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore();
}
function dotPattern(c,color,spacing,radius){
  const swatch=document.createElement('canvas');
  swatch.width=swatch.height=spacing*2;
  const ink=swatch.getContext('2d');
  for(const [x,y] of [[spacing/2,spacing/2],[spacing*1.5,spacing*1.5]])circle(ink,x,y,radius,color);
  return c.createPattern(swatch,'repeat');
}
const kernel='M -72 -112 C -34 -145 42 -147 88 -116 C 132 -85 142 -27 130 24 C 120 66 81 100 45 116 C 27 124 6 137 -7 147 C -18 154 -35 148 -38 134 C -41 103 -69 92 -95 66 C -143 20 -131 -71 -72 -112 Z';
const puff='M -107 36 C -145 31 -159 3 -149 -26 C -143 -48 -128 -55 -109 -55 C -133 -93 -114 -131 -82 -133 C -65 -135 -51 -124 -46 -109 C -48 -148 -16 -167 12 -151 C 32 -142 34 -123 34 -109 C 56 -141 88 -140 108 -117 C 124 -99 120 -80 111 -69 C 150 -80 174 -47 158 -16 C 151 -1 137 6 124 9 C 152 40 133 80 103 83 C 85 86 75 78 67 70 C 62 113 31 133 -1 116 C -18 138 -67 128 -74 99 C -108 113 -137 82 -126 54 Q -120 42 -107 36 Z';
function corn(c,patterns,popped){
  if(popped){
    shape(c,puff,C.paper,8);
    shape(c,'M -144 -20 Q -130 16 -101 0 Q -111 45 -52 40 Q -39 85 1 76 Q 56 87 78 51 Q 107 56 124 22 Q 144 64 104 80 Q 82 90 67 70 Q 56 130 2 116 Q -51 141 -74 99 Q -137 110 -123 56 L -106 35 Q -149 25 -144 -20Z',patterns.red);
    shape(c,'M -108 -55 Q -85 -61 -71 -39 M -43 -110 Q -19 -90 -29 -68 M 111 -68 Q 88 -64 79 -39 M 68 70 Q 60 49 42 45',null,5);
    shape(c,'M -54 12 Q -26 -25 -3 -10 Q 9 -31 35 -31 L 24 -9 L 39 2 Q 10 0 3 29 L -13 15 L -20 32Z',C.orange,5);
  }else{
    shape(c,kernel,C.yellow,8);
    shape(c,'M -89 66 Q 52 141 122 -66 Q 157 43 75 101 Q 12 130 -8 146 Q -32 166 -38 132 Q -49 97 -89 66Z',patterns.red);
    shape(c,'M -82 -72 Q -26 -146 57 -110 Q -10 -114 -69 -61 Q -87 -53 -82 -72Z',C.paper);
    shape(c,'M -64 6 Q -31 -29 12 -5 Q 33 18 10 44 M 21 80 Q 68 50 82 25',null,5);
  }
}
function domino(c,patterns,color){
  const face='M -30 -148 Q -33 -151 -33 -143 L -33 -5 Q -33 0 -27 0 L 31 0 Q 35 0 35 -5 L 35 -145 Q 35 -150 29 -150Z';
  shape(c,'M -32 -146 L -21 -156 L 36 -156 L 46 -150 L 46 -7 L 34 1 L 28 -8Z',C.ink,3);
  shape(c,'M 34 -146 L 43 -151 L 43 -9 L 34 -3Z',patterns.light);
  shape(c,face,color,3);
  shape(c,'M -28 -75 L 30 -75',null,2.4);
  for(const [x,y] of [[-14,-127],[14,-98],[-14,-55],[14,-55],[-14,-20],[14,-20]]){
    circle(c,x+1.8,y+1.2,6.7,C.paper);circle(c,x,y,6.3,C.ink);
  }
}
function carton(c,patterns){
  const body='M -106 -34 Q -102 -22 -95 -20 L -65 116 Q -5 134 61 119 L 106 -32Z';
  shape(c,body,C.paper,6);
  c.save();c.clip(new Path2D(body));
  for(let i=-3;i<4;i++)shape(c,`M ${i*49-9} -46 L ${i*49+16} -46 L ${i*32+10} 135 L ${i*32-10} 135Z`,C.red);
  shape(c,'M 73 -38 L 114 -43 L 64 131 L 34 135Z',patterns.blue);
  c.restore();
  shape(c,'M -108 -32 Q -4 -6 106 -32 L 104 -21 Q 7 5 -105 -20Z',C.yellow,4);
}
function printedWall(){
  const sheet=document.createElement('canvas');
  sheet.width=960;sheet.height=540;
  const c=sheet.getContext('2d'),pips=[[10,6],[15,10],[20,6],[24,6],[20,10],[24,10]];
  for(let y=0;y<18;y++)for(let x=0;x<32;x++){
    const body=x>=7&&x<=26&&y>=3&&y<=13;
    const edge=body&&(x===7||x===26||y===3||y===13||x===17);
    const pip=pips.some(([px,py])=>Math.hypot(x-px,y-py)<1.38);
    const shade=body&&(edge||pip);
    const fill=body?(shade?C.blue:C.yellow):C.red;
    c.fillStyle=fill;c.fillRect(x*30,y*30,30,30);
    c.save();c.translate(x*30+15,y*30+15);c.rotate(((x+y)%3-1)*.18-.38);
    c.globalAlpha=.54;
    circle(c,0,0,10.4,body?(shade?C.ink:C.paper):'#ff9174');
    c.fillStyle=body?(shade?C.paper:C.orange):'#8f282c';c.fillRect(-3.7,-7,7.4,14);
    c.fillStyle=body&&!shade?C.blue:C.paper;
    for(const q of [-4,0,4])c.fillRect(-1,q-1,2,2);
    c.restore();
  }
  return sheet;
}
function registration(c,x,y){
  c.save();c.translate(x,y);c.lineWidth=1.3;c.strokeStyle=C.ink;
  c.beginPath();c.arc(0,0,5.5,0,Math.PI*2);c.stroke();
  c.beginPath();c.moveTo(-11,0);c.lineTo(11,0);c.moveTo(0,-11);c.lineTo(0,11);c.stroke();c.restore();
}
export function makePoster(canvas){
  const c=canvas.getContext('2d');if(!c)return ()=>{};
  const patterns={red:dotPattern(c,C.red,7,3.2),blue:dotPattern(c,C.blue,6,2.4),light:dotPattern(c,'#839fd0',4,1.2),ground:dotPattern(c,'#183e96',8,2.8)};
  const wall=printedWall();
  return function draw(t){
    const box=canvas.getBoundingClientRect(),scale=Math.min(2,window.devicePixelRatio||1)*box.width/810;
    if(!scale)return;
    const w=Math.round(810*scale),h=Math.round(610*scale);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    c.setTransform(w/810,0,0,h/610,0,0);c.clearRect(0,0,810,610);c.lineJoin='round';c.lineCap='round';
    const fall=ease(.27,.54,t), reveal=ease(.72,.96,t), kick=ease(0,.29,t), leap=Math.sin(Math.PI*kick);
    c.save();
    // The three slightly misregistered paper edges are visible throughout the pull.
    c.translate(405,310);c.rotate(-.052+.06*reveal);c.translate(-405,-310);
    const rect='M 45 76 L 751 57 L 769 520 L 61 543 Z';
    place(c,9,12,0,1,()=>shape(c,rect,C.ink));
    place(c,5,6,0,1,()=>shape(c,rect,C.red,2));
    shape(c,rect,C.blue,3);shape(c,rect,patterns.ground);
    c.save();c.clip(new Path2D(rect));
    circle(c,409+fall*30,292,201+fall*55,C.paper);
    place(c,252,361,-.15,1.05,()=>{
      c.translate(-fall*390,fall*15);
      for(const [x,y,s,a] of [[-67,-61,.26,-.28],[-23,-82,.28,.16],[34,-76,.29,-.24],[72,-52,.23,.21],[0,-42,.31,.16]]){
        place(c,x-leap*x*.31,y-leap*(48+Math.abs(x)*.3),a+leap*.3,s,()=>corn(c,patterns,true));
      }
      carton(c,patterns);
    });
    place(c,353-55*kick-fall*365,196-84*leap,-.4+kick*.95,.48+leap*.12,()=>{
      const silhouette=kick>.68?puff:kernel;
      place(c,-19*leap,9*leap,0,1,()=>shape(c,silhouette,C.red));
      place(c,12*leap,-5*leap,0,1,()=>shape(c,silhouette,C.blue));
      corn(c,patterns,kick>.68);
    });
    c.save();c.strokeStyle=C.ink;c.lineWidth=4;
    for(let i=0;i<3;i++){
      const x=282+i*21-fall*380,y=138-Math.sin(i)*12-leap*32;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-7+i*4,y-18);c.stroke();
    }
    c.restore();
    // Each foot stays on its own baseline while its neighbour tips.
    for(let i=4;i>=0;i--){
      const step=ease(.33+i*.073,.51+i*.073,t);
      const x=(548+i*111)*(1-fall)+(122+i*120)*fall;
      const y=(457-i*17)*(1-fall)+(422+i*5)*fall;
      const size=(1.70-i*.17)*(1-fall)+(1.32+i*.085)*fall;
      place(c,x,y,-.41+i*.08+step*1.48,size,()=>domino(c,patterns,[C.yellow,C.red,C.paper,C.yellow,C.red][i]));
    }
    if(reveal>0){
      c.save();c.translate(405,299);c.rotate(-.1*(1-reveal));
      const zoom=1+3.6*(1-reveal);
      c.scale(zoom,zoom);
      // Map the whole 32 × 18 sheet into the corners of the blue print.
      c.transform(704/960,-19/960,16/540,461/540,-359,-222);
      c.beginPath();c.rect(0,0,960,540*reveal);c.clip();c.drawImage(wall,0,0);c.restore();
    }
    c.restore();
    for(const [x,y] of [[39,56],[754,42],[55,559],[776,540]])registration(c,x,y);
    c.restore();
  };
}
