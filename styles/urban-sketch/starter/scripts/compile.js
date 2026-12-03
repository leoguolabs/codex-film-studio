import {stage} from '../engine/stage.js';
import * as film from '../src/film.js';
const status=document.querySelector('output'),screen=document.querySelector('canvas');
const query=new URLSearchParams(location.search);
async function post(path,data){const res=await fetch(path,{method:'POST',body:data});if(!res.ok)throw Error(await res.text());}
try{
  if(!(film.duration>0))throw Error('Author a positive duration in src/film.js before rendering.');
  screen.width=Number(query.get('width')||1920);screen.height=screen.width*9/16;
  const page=await stage(film,screen);window.drawAt=t=>page.draw(t);
  await post('/marks',JSON.stringify(page.marks));
  const stills=query.get('stills');
  const times=stills?stills.split(',').map(Number):Array.from({length:Math.round(film.duration*24)},(_,i)=>i/24);
  for(const [i,t] of times.entries()){
    page.draw(t);
    const jpg=await new Promise(r=>screen.toBlob(r,'image/jpeg',.965));
    await post('/frame/'+i,jpg);
    if(i%24===0)status.value='Drawing '+(i+1)+' / '+times.length;
  }
  status.value='Finished';await post('/done',String(times.length));
}catch(e){status.value=String(e);await post('/error',String(e.stack||e));}
