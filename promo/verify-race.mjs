const port=9237;
const targets=await (await fetch(`http://localhost:${port}/json/list`)).json();
const page=targets.find(p=>p.url.endsWith('/index.html'));
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const messages=new Map();let counter=0;
ws.onmessage=({data})=>{const r=JSON.parse(data),cb=messages.get(r.id);if(cb){messages.delete(r.id);cb(r);}};
function command(m,p={}){return new Promise((res,rej)=>{const id=++counter;messages.set(id,x=>x.error?rej(Error(x.error.message)):res(x.result));ws.send(JSON.stringify({id,method:m,params:p}));});}
async function ev(expression){const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value;}
await command('Page.reload');
await new Promise(r=>setTimeout(r,2500));
const out=await ev(`(function(){
  // 切到美国参议院并开启票:直接操作状态
  const sel=document.querySelector('#preset');if(!sel)return 'no preset control';
  sel.value='us_senate';sel.dispatchEvent(new Event('change',{bubbles:true}));
  return 'switched';
})()`);
await new Promise(r=>setTimeout(r,800));
const res=await ev(`(function(){
  // 开启票直播(若控件存在)
  const night=document.querySelector('[data-setting="night"]');
  if(night&&night.value==='off'){night.value='simple';night.dispatchEvent(new Event('change',{bubbles:true}));}
  return 'night-on';
})()`);
await new Promise(r=>setTimeout(r,800));
const check=await ev(`(function(){
  const svg=document.querySelector('#out svg');
  if(!svg)return 'no svg';
  const circles=[...svg.querySelectorAll('circle')];
  const hollowDashed=circles.filter(c=>c.getAttribute('fill')==='none'&&c.getAttribute('stroke-dasharray')).length;
  const hollowSolid=circles.filter(c=>c.getAttribute('fill')==='none'&&c.getAttribute('stroke')&&!c.getAttribute('stroke-dasharray')).length;
  const opacityLeak=circles.filter(c=>c.getAttribute('fill-opacity')||c.getAttribute('opacity')).length;
  const blueHollow=circles.filter(c=>c.getAttribute('fill')==='none'&&/3333FF/i.test(c.getAttribute('stroke')||'')).length;
  const blueSolid=circles.filter(c=>/3333FF/i.test(c.getAttribute('fill')||'')).length;
  return JSON.stringify({total:circles.length,hollowDashed,hollowSolid,opacityLeak,blueHollow,blueSolid});
})()`);
console.log('race-check:',check);
ws.close();process.exit(0);
