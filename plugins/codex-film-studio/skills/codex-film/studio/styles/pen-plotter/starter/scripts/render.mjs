import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import puppeteer from 'puppeteer-core';

const root=process.cwd();
const opt=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
const width=Number(opt.width||1920),height=width*9/16;
const dir=path.resolve(opt.dir||'frames');
await fs.mkdir(dir,{recursive:true});
const browserPaths=[
  process.env.PLOT_BROWSER,
  ...await Array.fromAsync(fs.glob(path.join(os.homedir(),'Library/Caches/ms-playwright/chromium-*/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'))),
  '/usr/bin/chromium','/usr/bin/chromium-browser'
].filter(Boolean);
let exe;
for(const p of browserPaths){try{await fs.access(p);exe=p;break;}catch{}}
if(!exe)throw Error('Set PLOT_BROWSER to an isolated local Chromium rendering binary.');
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost'), target=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
  if(!target.startsWith(root+path.sep)){res.writeHead(403).end();return}
  try{const data=await fs.readFile(target);res.setHeader('Content-Type',({'.js':'text/javascript','.json':'application/json','.html':'text/html'})[path.extname(target)]||'application/octet-stream');res.end(data)}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await puppeteer.launch({executablePath:exe,headless:true,protocolTimeout:180000,defaultViewport:{width,height,deviceScaleFactor:1},args:['--enable-gpu','--ignore-gpu-blocklist',...(process.platform==='darwin'?['--use-angle=metal']:[]),'--disable-background-timer-throttling']});
 const page=await browser.newPage();
 page.on('pageerror',err=>console.error('SCENE',err));
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});
 await page.waitForFunction('window.READY===true',{timeout:120000});
 const log=await page.evaluate(()=>window.machine);
 await fs.mkdir('audio',{recursive:true}); await fs.writeFile('audio/machine.json',JSON.stringify(log));
 const frames=opt.frames?opt.frames.split(',').map(Number):Array.from({length:log.length},(_,i)=>i);
 for(const f of frames) {
   const name=path.join(dir,String(f).padStart(5,'0')+'.jpg');
   if(opt.resume){try{await fs.access(name);continue}catch{}}
   const data=await page.evaluate(i=>window.capture(i),f);
   await fs.writeFile(name,Buffer.from(data,'base64'));
   if(f%120===0)console.log(f,'/',log.length,new Date().toISOString());
 }
}finally{if(browser)await browser.close();server.close();}
