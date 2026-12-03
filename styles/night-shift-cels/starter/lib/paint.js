export function shape(c,d,fill,ink,width=2.4){
 const p=new Path2D(d); if(fill){c.fillStyle=fill;c.fill(p);}if(ink){c.strokeStyle=ink;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke(p);}
}
export function oval(c,x,y,rx,ry,color,ink,width=2){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fillStyle=color;c.fill();if(ink){c.strokeStyle=ink;c.lineWidth=width;c.stroke();}
}
export function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
export function stroke(c,d,ink,width=2){shape(c,d,null,ink,width);}
export function pose(c,x,y,scale,fn,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn(c);c.restore();}
export function label(c,word,x,y,size,color,align='center'){c.save();c.font='600 '+size+'px Dub';c.textAlign=align;c.fillStyle=color;c.fillText(word,x,y);c.restore();}
export function ellipseGradient(c,x,y,rx,ry,stops){
 c.save();c.translate(x,y);c.scale(rx,ry);const gr=c.createRadialGradient(0,0,0,0,0,1);
 stops.forEach(([n,col])=>gr.addColorStop(n,col));c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore();
}
// Three-quarter underdrawing. Hair, costume, accessories, colour model and performance belong to each new actor.
export function face(c,p,{open=1,look=0,mouth=0,resolve=0}={}){
 const {skin,shade,ink,iris,deep}=p;
 shape(c,'M-62 -80 Q-30 -128 31 -105 Q83 -93 83 -30 L80 -4 Q82 11 93 22 L83 28 Q80 58 64 76 Q51 92 24 108 Q12 113 -8 98 L-55 69 Q-75 52 -78 22 Q-98 1 -85 -14 Z',skin,ink,2);
 shape(c,'M-66 -62 Q-27 -102 34 -85 L65 -57 L82 -52 L80 -83 L45 -108 L-37 -112 Z',shade);
 shape(c,'M-77 -8 Q-58 -1 -51 18 L-56 42 Q-38 69 -12 79 L12 100 L25 108 Q9 111 -12 97 L-55 69 Q-80 53 -78 24 Z',shade);
 shape(c,'M-66 -8 Q-89 -38 -100 -13 Q-104 6 -78 25 L-66 25',skin,ink,2);
 stroke(c,'M-92 -12 Q-83 -20 -74 -2 Q-88 -7 -83 9',shade,5);
 for(const [cx,cy,s,far] of [[-19,-13,1,false],[60,-17,.66,true]]){
  c.save();c.translate(cx,cy);c.scale(s,1);
  stroke(c,'M-28 -25 Q-13 -36 16 -30 L27 -26',deep,3.4+resolve);
  c.save();c.scale(1,Math.max(.055,open));
  const eye='M-28 -7 Q-6 -23 14 -13 Q23 -9 24 -6 Q13 9 -5 10 Q-20 9 -28 -7Z';
  shape(c,eye,'#f8edf2',ink,1.8);c.save();c.clip(new Path2D(eye));
  oval(c,1+look,-3,12,16,deep);oval(c,1+look,1,9,12,iris);oval(c,2+look,-5,5.5,10,deep);
  oval(c,-3+look,-8,4.3,4.8,'#fffceb');oval(c,5+look,5,1.8,2.3,'#fff6df');c.restore();
  shape(c,'M-32 -13 L-27 -10 Q-2 -28 17 -16 L26 -7 Q7 -18 -10 -12 L-24 -4 Z',deep);c.restore();c.restore();
 }
 shape(c,'M46 1 Q50 16 60 23 L49 28 L40 23 Z',shade);
 stroke(c,'M56 23 Q54 27 48 27',ink,1.5);stroke(c,'M35 48 Q49 45 60 45',ink,2);
 if(mouth>.25)shape(c,'M34 48 Q48 47 60 44 Q55 '+(49+mouth*11)+' 42 '+(49+mouth*8)+' Z','#713b4c',ink,1);
 stroke(c,'M43 57 Q49 58 53 56',shade,2);
}
