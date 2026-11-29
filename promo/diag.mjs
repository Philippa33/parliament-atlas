const [url,width,height]=process.argv.slice(2);
const port=9238;
const targets=await (await fetch(`http://localhost:${port}/json/list`)).json();
const page=targets.find(p=>p.type==='page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const messages=new Map();let counter=0;
ws.onmessage=({data})=>{const r=JSON.parse(data),cb=messages.get(r.id);if(cb){messages.delete(r.id);cb(r);}};
function command(m,p={}){return new Promise((res,rej)=>{const id=++counter;messages.set(id,r=>r.error?rej(Error(r.error.message)):res(r.result));ws.send(JSON.stringify({id,method:m,params:p}));});}
await command('Emulation.setDeviceMetricsOverride',{width:+width,height:+height,deviceScaleFactor:1,mobile:false});
await command('Page.navigate',{url});
for(let i=0;i<80;i++){const r=await command('Runtime.evaluate',{expression:`document.title==='ready'&&document.fonts.status==='loaded'`,returnByValue:true});if(r.result.value)break;await new Promise(r=>setTimeout(r,200));}
await new Promise(r=>setTimeout(r,400));
const r=await command('Runtime.evaluate',{expression:`(function(){
  const rows=[];
  document.querySelectorAll('.left *,.left,.right,.right *').forEach(el=>{
    const b=el.getBoundingClientRect();
    if(b.height&&b.bottom>895)rows.push(el.tagName+'.'+el.className+' bottom='+Math.round(b.bottom)+' h='+Math.round(b.height));
  });
  return JSON.stringify(rows.slice(0,14));
})()`,returnByValue:true});
console.log(r.result.value);
ws.close();process.exit(0);
