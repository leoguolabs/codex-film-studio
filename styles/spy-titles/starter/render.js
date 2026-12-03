const fs=require('node:fs'),{createCanvas}=require('@napi-rs/canvas');
const scene=require('./scene'),{stock,caption}=require('./paper');
const film=require('./content/narration.json');
const cues=fs.existsSync('content/cues.json')?require('./content/cues.json'):[];
const [dir='frames',first='0',end=String(Math.round(film.duration*24)),size='1920',step='1']=process.argv.slice(2);
const width=Number(size),height=width*9/16,canvas=createCanvas(width,height),g=canvas.getContext('2d');
fs.mkdirSync(dir,{recursive:true});
for(let f=Number(first);f<Number(end);f+=Number(step)){
 g.save();g.scale(width/960,height/540);const {dark}=scene.draw(g,f);
 caption(g,cues,f,dark,scene.bullet);stock(g);g.restore();
 fs.writeFileSync(dir+'/'+String(f).padStart(5,'0')+'.jpg',canvas.encodeSync('jpeg',93));
}
