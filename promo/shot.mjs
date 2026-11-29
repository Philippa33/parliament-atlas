// 宣传图截图:headless Chrome CDP,按精确尺寸输出 PNG。
// 用法: node shot.mjs <url> <width> <height> <out.png> [deviceScaleFactor]
import {writeFile} from 'node:fs/promises';

const [url,width,height,out,dsf='2']=process.argv.slice(2);
const port=9238;

// 连接已启动的调试 Chrome,或自己启动
let targets;
try{
  targets=await (await fetch(`http://localhost:${port}/json/list`)).json();
}catch{
  console.error('headless chrome not running on '+port);
  process.exit(1);
}
let page=targets.find(p=>p.type==='page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const messages=new Map();
let counter=0;
ws.onmessage=({data})=>{
  const result=JSON.parse(data), callback=messages.get(result.id);
  if(callback){messages.delete(result.id);callback(result);}
};
function command(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++counter;
    messages.set(id,r=>r.error?reject(Error(r.error.message)):resolve(r.result));
    ws.send(JSON.stringify({id,method,params}));
  });
}
await command('Emulation.setDeviceMetricsOverride',{width:+width,height:+height,deviceScaleFactor:+dsf,mobile:false});
await command('Page.navigate',{url});
// 等待渲染与字体
for(let i=0;i<80;i++){
  const r=await command('Runtime.evaluate',{expression:`document.title==='ready'&&document.fonts.status==='loaded'`,returnByValue:true});
  if(r.result.value)break;
  await new Promise(r=>setTimeout(r,200));
}
await new Promise(r=>setTimeout(r,600));
const shot=await command('Page.captureScreenshot',{format:'png'});
await writeFile(out,Buffer.from(shot.data,'base64'));
console.log('saved',out);
ws.close();
process.exit(0);
