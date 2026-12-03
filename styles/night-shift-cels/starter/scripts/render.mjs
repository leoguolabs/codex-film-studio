import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {createReadStream,existsSync,readFileSync,mkdirSync,writeFileSync,unlinkSync,openSync,writeSync,closeSync,renameSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));process.chdir(root);mkdirSync('media',{recursive:true});
const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.ttf':'font/ttf'};
const server=createServer((req,res)=>{const file=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(resolve(root)+sep)||!existsSync(file)){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const stage='http://127.0.0.1:'+server.address().port+'/index.html';
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CEL_RENDER_BROWSER||chromium.executablePath(),headless:true,args:['--ignore-gpu-blocklist','--enable-webgl','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage();page.on('pageerror',err=>console.error(err));await page.goto(stage);await page.waitForFunction(()=>window.celReady,{},{timeout:45000});
 async function capture(i){return Buffer.from(await page.evaluate(n=>window.expose(n).toDataURL('image/jpeg',.96).split(',')[1],i),'base64');}
 if(process.argv[2]==='--still'){writeFileSync(process.argv[4]||'media/proof.jpg',await capture(+process.argv[3]||0));}
 else if(process.argv[2]==='--samples'){for(const f of process.argv.slice(3).map(Number))writeFileSync('media/frame-'+f+'.jpg',await capture(f));}
 else{
 const n=Math.round(JSON.parse(readFileSync('content/film.json')).duration*24), temp='media/.exposures-'+process.pid+'.mjpg';
 const out=process.argv[2]||'media/film.mp4';if(!existsSync('audio/mix.wav'))throw Error('Supply audio/mix.wav first');
 const fd=openSync(temp,'wx');try{for(let i=0;i<n;i++){writeSync(fd,await capture(i));if(i%120===0)console.log('Exposure',i,'/',n);}}finally{closeSync(fd);}
 await browser.close();browser=null;
 const pending=out+'.'+process.pid+'.partial.mp4';
 const p=spawnSync('python3',['scripts/ffmpeg_serial.py','--','-hide_banner','-loglevel','error','-y','-f','mjpeg','-framerate','24','-i',temp,'-i','audio/mix.wav','-map','0:v','-map','1:a','-c:v','libx264','-threads','5','-preset','fast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','224k','-metadata:s:a:0','language=eng','-movflags','+faststart',pending],{stdio:'inherit'});
 if(p.status!==0)throw Error('Encoding failed; saved '+temp);renameSync(pending,out);unlinkSync(temp);
 }
}finally{if(browser)await browser.close();server.close();}
