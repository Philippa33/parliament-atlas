// 手排模式开关端到端验证:模拟鼠标拖拽
const port=9237;
const targets=await (await fetch(`http://localhost:${port}/json/list`)).json();
const page=targets.find(p=>p.url.endsWith('/index.html'));
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const messages=new Map();let counter=0;
ws.onmessage=({data})=>{const r=JSON.parse(data),cb=messages.get(r.id);if(cb){messages.delete(r.id);cb(r);}};
function command(m,p={}){return new Promise((res,rej)=>{const id=++counter;messages.set(id,x=>x.error?rej(Error(x.error.message)):res(x.result));ws.send(JSON.stringify({id,method:m,params:p}));});}
async function ev(expression){const r=await command('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)return 'ERR:'+r.exceptionDetails.exception?.description;return r.result.value;}
await command('Page.reload');await new Promise(r=>setTimeout(r,3000));
async function mouse(type,x,y){await command('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});}
// 切到排座标签
console.log('tab:',await ev(`(function(){const t=[...document.querySelectorAll('[data-tab]')].find(b=>b.dataset.tab==='layout');if(!t)return 'no-tab';t.click();return 'ok'})()`));
await new Promise(r=>setTimeout(r,600));
// 找一个有填充色的席位圆点,量初始位置
const info=await ev(`(function(){
  const c=[...document.querySelectorAll('#out svg circle')].find(c=>c.getAttribute('fill')&&c.getAttribute('fill')!=='none'&&c.dataset.seat);
  if(!c)return 'no-seat';
  const r=c.getBoundingClientRect();
  return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2,cx:+c.getAttribute('cx')});
})()`);
if(typeof info!=='string'||info[0]!=='{'){console.log('seat-err',info);process.exit(1);}
const seat=JSON.parse(info);
console.log('seat-at',Math.round(seat.x),Math.round(seat.y));
async function dragTest(){
  await mouse('mousePressed',seat.x,seat.y);
  for(let i=1;i<=5;i++)await mouse('mouseMoved',seat.x+i*12,seat.y+i*8);
  await mouse('mouseReleased',seat.x+60,seat.y+40);
  await new Promise(r=>setTimeout(r,400));
  return ev(`(function(){
    const c=[...document.querySelectorAll('#out svg circle')].find(c=>c.dataset.seat);
    return +c.getAttribute('cx');
  })()`);
}
// 状态1:默认(手排关)拖拽不应移动
const cx1=await dragTest();
// 打开手排(点悬浮钮)
console.log('float-click:',await ev(`(function(){const b=document.querySelector('#arrangeFloat');if(!b)return 'no-float';b.click();return b.getAttribute('aria-pressed')})()`));
await new Promise(r=>setTimeout(r,300));
const cx2=await dragTest();
console.log('RESULT off_cx='+cx1+' on_cx='+cx2+' orig_cx='+seat.cx);
console.log('off-blocked:',cx1===seat.cx?'PASS':'FAIL','on-moved:',cx2!==seat.cx?'PASS':'FAIL');
ws.close();process.exit(0);
