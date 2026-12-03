const fs=require('node:fs'), path=require('node:path');
const {loadImage}=require('@napi-rs/canvas');
const {sheet}=require('./engine/stage.cjs');
const film=require('./film.cjs');
async function main(){
 if(!film.zones?.length || !film.duration)throw Error('Author the film, zones and brush drawings first.');
 const cues=JSON.parse(fs.readFileSync('content/cues.json','utf8'));
 const render=sheet(film,await loadImage('paper.jpg'),cues);
 const total=Math.round(film.duration*60);
 const args=process.argv.slice(2),start=Number(args[0]??0),end=Number(args[1]??total),step=Number(args[2]??1);
 if(![start,end,step].every(Number.isInteger)||start<0||end>total||start>=end||step<1)throw Error('Use startFrame endExclusive [step].');
 const directory=process.env.WATERCOLOR_FRAMES||'rendered';fs.mkdirSync(directory,{recursive:true});
 for(let f=start;f<end;f+=step){
  const dest=path.join(directory,String(f).padStart(6,'0')+'.jpg');
  const frame=render(f/60);const raw=await frame.encode('jpeg',92);fs.writeFileSync(dest+'.tmp',raw);fs.renameSync(dest+'.tmp',dest);
  if((f-start)%(240*step)===0)console.log('painted',f,'of',total);
 }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
