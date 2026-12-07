import {chromium} from 'playwright-core';
import http from 'node:http';
import {mkdir,writeFile,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const args=process.argv.slice(2);
const target=path.resolve(args[0]||'frames');
const selection=args[1]; // comma-separated zero-based frame indices, or all
await mkdir(target,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer(async(req,res)=>{
 try{
   const p=path.resolve(root,'.'+(req.url==='/'?'/index.html':decodeURIComponent(req.url)));
   if(!p.startsWith(root.endsWith(path.sep)?root:root+path.sep)||!(await stat(p)).isFile()){res.writeHead(404).end();return}
   res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');createReadStream(p).pipe(res);
 }catch{res.writeHead(404).end()}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.RISO_CHROMIUM||chromium.executablePath(),headless:true,args:[...(process.platform==='darwin'?['--use-angle=metal']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--enable-webgl','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const page=await browser.newPage();page.on('pageerror',e=>console.error(e));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.ready);
 const total=await page.evaluate(()=>window.filmFrames);
 if(total<=0)throw Error('Author film.js and measured cues first');
 const frames=selection&&selection!=='all'?selection.split(',').map(Number):Array.from({length:total},(_,i)=>i);
 for(const i of frames){
   if(!Number.isInteger(i)||i<0||i>=total)throw Error('Invalid frame '+i);
   const png=await page.evaluate(n=>{
     window.drawFrame(n);
     return document.querySelector('canvas').toDataURL('image/png').split(',')[1];
   },i);
   await writeFile(path.join(target,String(i).padStart(5,'0')+'.png'),Buffer.from(png,'base64'));
   if(i%120===0)console.log('Frame',i,'of',total);
 }
}finally{await browser?.close();server.closeAllConnections();server.close()}
