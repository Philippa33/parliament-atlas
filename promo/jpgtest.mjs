const port=9238;
const targets=await (await fetch(`http://localhost:${port}/json/list`)).json();
const page=targets.find(p=>p.type==='page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const messages=new Map();let counter=0;
ws.onmessage=({data})=>{const r=JSON.parse(data),cb=messages.get(r.id);if(cb){messages.delete(r.id);cb(r);}};
function command(m,p={}){return new Promise((res,rej)=>{const id=++counter;messages.set(id,x=>x.error?rej(Error(x.error.message)):res(x.result));ws.send(JSON.stringify({id,method:m,params:p}));});}
await command('Page.navigate',{url:'http://127.0.0.1:8766/promo/jpgtest.html'});
await new Promise(r=>setTimeout(r,2500));
const r=await command('Runtime.evaluate',{expression:'document.body.textContent',returnByValue:true});
console.log(r.result.value);
ws.close();process.exit(0);
