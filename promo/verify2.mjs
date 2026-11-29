const port=9237;
const targets=await (await fetch(`http://localhost:${port}/json/list`)).json();
const page=targets.find(p=>p.url.endsWith('/index.html'));
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const messages=new Map();let counter=0;
ws.onmessage=({data})=>{const r=JSON.parse(data),cb=messages.get(r.id);if(cb){messages.delete(r.id);cb(r);}};
function command(m,p={}){return new Promise((res,rej)=>{const id=++counter;messages.set(id,x=>x.error?rej(Error(x.error.message)):res(x.result));ws.send(JSON.stringify({id,method:m,params:p}));});}
const r=await command('Runtime.evaluate',{expression:`(function(){
  const s=fromPreset('us_senate');
  s.night='detailed';
  for(const g of s.groups){g.certified=Math.floor((g.total-(g.held||0))*.6);}
  const proof=Proof.render(Atlas.normalize(s),{editing:false});
  const div=document.createElement('div');div.innerHTML=proof.svg;
  const circles=[...div.querySelectorAll('circle')];
  const stat={
    total:circles.length,
    hollowDashed:circles.filter(c=>c.getAttribute('fill')==='none'&&c.getAttribute('stroke-dasharray')).length,
    hollowPartyStroke:circles.filter(c=>c.getAttribute('fill')==='none'&&/(3333FF|E81B23)/i.test(c.getAttribute('stroke')||'')).length,
    blueSolidFill:circles.filter(c=>/3333FF/i.test(c.getAttribute('fill')||'')).length,
    redSolidFill:circles.filter(c=>/E81B23/i.test(c.getAttribute('fill')||'')).length,
    opacityLeft:circles.filter(c=>c.getAttribute('fill-opacity')||(c.getAttribute('opacity')&&c.getAttribute('opacity')!=='1')).length
  };
  return JSON.stringify(stat);
})()`,returnByValue:true});
console.log('verify:',r.result.value);
ws.close();process.exit(0);
