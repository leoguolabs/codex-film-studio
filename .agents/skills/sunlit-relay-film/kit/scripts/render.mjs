import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const [folder='frames',width='1920',samples='2',start='0',stop='end',stride='1']=process.argv.slice(2);
const out=path.resolve(root,folder); await mkdir(out,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{
  try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(file!==root&&!file.startsWith(root+path.sep)) throw Error('path');
    const filename=file===root?path.join(root,'index.html'):file;
    res.setHeader('Content-Type',mime[path.extname(filename)]||'application/octet-stream');res.end(await readFile(filename));
  }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch({headless:true,executablePath:process.env.FILM_CHROMIUM||chromium.executablePath(),args:['--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--disable-background-timer-throttling']});
  const page=await browser.newPage({viewport:{width:+width,height:Math.round(+width*9/16)}});
  page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(m.type()==='error')console.error(m.text());});
  await page.goto('http://127.0.0.1:'+server.address().port+'/?width='+width+'&samples='+samples);
  await page.waitForFunction(()=>window.ready,null,{timeout:90000});
  const {duration,events}=await page.evaluate(()=>({duration:window.duration,events:window.events}));
  await writeFile(path.join(out,'events.json'),JSON.stringify(events,null,2));
  const total=stop==='end'?Math.round(duration*30):+stop;
  for(let i=+start;i<total;i+=+stride){
    const jpeg=await page.evaluate(i=>{window.draw(i/30);return document.querySelector('canvas').toDataURL('image/jpeg',.975).split(',')[1];},i);
    await writeFile(path.join(out,String(i).padStart(5,'0')+'.jpg'),Buffer.from(jpeg,'base64'));
    if(i%120===0)console.log(i+'/'+total);
  }
}finally{if(browser)await browser.close();server.close();}
