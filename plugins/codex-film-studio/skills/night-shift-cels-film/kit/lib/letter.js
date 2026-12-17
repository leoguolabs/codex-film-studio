import {airbrush} from './cel.js';
export function chrome(g,e,text,x,y,size,maxWidth,t){
 for(const c of [g,e]){c.save();c.font='italic 900 '+size+'px ChromeTitle';c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';}
 e.fillStyle='#b62d82';e.strokeStyle='#ad226f';e.lineWidth=10;e.strokeText(text,x,y,maxWidth);e.fillText(text,x,y,maxWidth);
 const grad=g.createLinearGradient(0,y-size*.72,0,y);
 for(const [p,v] of [[0,'#695986'],[.22,'#e5f7ff'],[.43,'#fff9ed'],[.46,'#5e295e'],[.67,'#fd83bb'],[1,'#ffd8a8']])grad.addColorStop(p,v);
 g.lineWidth=12;g.strokeStyle='#301634';g.strokeText(text,x+3,y+5,maxWidth);g.lineWidth=5;g.strokeStyle='#ff84cb';g.strokeText(text,x,y,maxWidth);
 g.fillStyle=grad;g.fillText(text,x,y,maxWidth);g.restore();e.restore();
 const k=(t%3)/3;airbrush(e,x+(k-.5)*maxWidth,y-size*.38,100,4,'#ffd8f2',.55);
}
