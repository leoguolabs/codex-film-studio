import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const [folder='frames',width='1280',start='0',end='all',stride='1']=process.argv.slice(2);
const output=path.resolve(root,folder);await mkdir(output,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf'};
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const name=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!name.startsWith(root)){res.writeHead(403);res.end();return;}
  try{res.setHeader('Content-Type',mime[path.extname(name)]||'application/octet-stream');res.end(await readFile(name));}
  catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.FILM_CHROMIUM||chromium.executablePath(),headless:true,args:['--enable-gpu','--use-angle=metal','--disable-background-timer-throttling']});
  const p=await browser.newPage();p.on('pageerror',e=>console.error(e));
  await p.goto('http://127.0.0.1:'+server.address().port+'/?width='+width);
  await p.waitForFunction(()=>window.ready,null,{timeout:30000});
  const total=end==='all'?await p.evaluate(()=>window.framesTotal):Number(end);
  for(let i=Number(start);i<total;i+=Number(stride)){
    const data=await p.evaluate(frame=>{window.draw(frame);return document.querySelector('canvas').toDataURL('image/jpeg',.955).split(',')[1];},i);
    await writeFile(path.join(output,String(i).padStart(5,'0')+'.jpg'),Buffer.from(data,'base64'));
    if(i%150===0)console.log(i,total);
  }
}finally{if(browser)await browser.close();server.close();}
