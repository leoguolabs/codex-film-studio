// Offline frame recorder. Serve only the local artwork to a temporary graphics process.
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {mkdtemp,readFile,open,rm,access,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const [out='picture.mjpg',width='1280',start='0',end]=process.argv.slice(2);
if(!Number.isInteger(+width)|| +width<32 || +width%16)throw Error('Choose a width divisible by sixteen');
const exe=process.env.GLASS_BROWSER||'/Applications/ego lite.app/Contents/MacOS/ego lite';
await access(exe);
const temp=await mkdtemp(tmpdir()+'/glass-recorder-');
const mime={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const http=createServer(async(req,res)=>{
  try{const route=new URL(req.url,'http://localhost').pathname;
    const path=resolve(root,'.'+(route==='/'?'/index.html':route));
    if(!path.startsWith(root+sep)) throw Error();
    const data=await readFile(path);res.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});res.end(data);
  }catch{res.writeHead(404);res.end();}
});
http.listen(0,'127.0.0.1');await once(http,'listening');
const browser=spawn(exe,['--headless=new','--enable-gpu','--use-angle=metal','--disable-background-networking','--disable-component-update','--no-first-run','--no-default-browser-check','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+temp,'about:blank'],{stdio:'ignore'});
let ws,file;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
try{
  let port;
  for(let i=0;i<160;i++){try{port=Number((await readFile(temp+'/DevToolsActivePort','utf8')).split('\n')[0]);break;}catch{await delay(100);}}
  if(!port)throw Error('Offline WebGL process did not open its recording endpoint. Set GLASS_BROWSER to a Chromium executable.');
  const target=await (await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})).json();
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let serial=0;const waiting=new Map();let jsError;
  ws.onmessage=e=>{const msg=JSON.parse(e.data);if(msg.id){waiting.get(msg.id)?.(msg);waiting.delete(msg.id);}else if(msg.method==='Runtime.exceptionThrown'){jsError=JSON.stringify(msg.params.exceptionDetails.exception?.description??msg.params.exceptionDetails.text);}};
  function rpc(method,params={}){return new Promise((res,rej)=>{const id=++serial;waiting.set(id,m=>m.error?rej(Error(m.error.message)):res(m.result));ws.send(JSON.stringify({id,method,params}));});}
  async function evaluate(expression){const r=await rpc('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;}
  await rpc('Runtime.enable');await rpc('Page.navigate',{url:'http://127.0.0.1:'+http.address().port+'/?w='+width});
  for(let i=0;i<300&&!await evaluate('Boolean(window.ready)');i++){if(jsError)throw Error(jsError);await delay(100);}
  if(!await evaluate('Boolean(window.ready)'))throw Error('Material engine failed to initialize');
  const limit=Math.min(+(end??Infinity),await evaluate('window.frameCount'));
  if(+start>=limit)throw Error('Empty interval');
  await mkdir(dirname(resolve(out)),{recursive:true});file=await open(out,'w');
  for(let n=+start;n<limit;n++){
    const data=await evaluate('window.draw('+n+');document.getElementById("c").toDataURL("image/jpeg",0.96).split(",")[1]');
    await file.write(Buffer.from(data,'base64'));if(n%120===0)console.log('Frame',n,'of',limit);
  }
}finally{
  await file?.close();ws?.close();browser.kill('SIGTERM');http.close();
  for(let i=0;i<40&&browser.exitCode===null&&browser.signalCode===null;i++)await delay(50);
  await rm(temp,{recursive:true,force:true,maxRetries:3}).catch(()=>{});
}
