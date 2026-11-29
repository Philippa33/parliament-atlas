// 检查宣传图是否有溢出:返回关键元素位置
const [url,width,height]=process.argv.slice(2);
const port=9238;
const targets=await (await fetch(`http://localhost:${port}/json/list`)).json();
const page=targets.find(p=>p.type==='page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const messages=new Map();
let counter=0;
ws.onmessage=({data})=>{
  const result=JSON.parse(data),callback=messages.get(result.id);
  if(callback){messages.delete(result.id);callback(result);}
};
function command(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++counter;
    messages.set(id,r=>r.error?reject(Error(r.error.message)):resolve(r.result));
    ws.send(JSON.stringify({id,method,params}));
  });
}
await command('Emulation.setDeviceMetricsOverride',{width:+width,height:+height,deviceScaleFactor:1,mobile:false});
await command('Page.navigate',{url});
for(let i=0;i<80;i++){
  const r=await command('Runtime.evaluate',{expression:`document.title==='ready'&&document.fonts.status==='loaded'`,returnByValue:true});
  if(r.result.value)break;
  await new Promise(r=>setTimeout(r,200));
}
await new Promise(r=>setTimeout(r,500));
const r=await command('Runtime.evaluate',{expression:`(function(){
  const bad=[];
  document.querySelectorAll('body *').forEach(el=>{
    const b=el.getBoundingClientRect();
    if(b.width&&b.height&&(b.bottom>${height}+1||b.right>${width}+1||b.top<-1||b.left<-1)){
      bad.push(el.className+' bottom='+Math.round(b.bottom)+' right='+Math.round(b.right));
    }
  });
  return JSON.stringify({overflow:bad.slice(0,8),scrollH:document.body.scrollHeight});
})()`,returnByValue:true});
console.log(r.result.value);
ws.close();
process.exit(0);
