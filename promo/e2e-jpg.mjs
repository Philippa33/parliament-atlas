// 端到端:真实导出管线采样席位颜色(不同倍率)
const port=9238;
const targets=await (await fetch(`http://localhost:${port}/json/list`)).json();
const page=targets.find(p=>p.type==='page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
const messages=new Map();let counter=0;
ws.onmessage=({data})=>{const r=JSON.parse(data),cb=messages.get(r.id);if(cb){messages.delete(r.id);cb(r);}};
function command(m,p={}){return new Promise((res,rej)=>{const id=++counter;messages.set(id,x=>x.error?rej(Error(x.error.message)):res(x.result));ws.send(JSON.stringify({id,method:m,params:p}));});}
await command('Emulation.setDeviceMetricsOverride',{width:1500,height:950,deviceScaleFactor:1,mobile:false});
await command('Page.navigate',{url:'http://127.0.0.1:8766/index.html'});
for(let i=0;i<60;i++){const r=await command('Runtime.evaluate',{expression:'document.fonts.status==="loaded"',returnByValue:true});if(r.result.value)break;await new Promise(r=>setTimeout(r,200));}
await new Promise(r=>setTimeout(r,1500));
const expr=`(async()=>{
  // 用页面自身的 Proof 渲染 SVG,模拟导出:不同倍率栅格化+JPEG,采样一个蓝色席位中心
  const out=[];
  const svgEl=document.querySelector('#out svg');
  if(!svgEl)return 'no svg';
  const svgStr=new XMLSerializer().serializeToString(svgEl);
  // 找席位半径(用户单位)和一个蓝色席位的中心坐标
  const circles=[...svgEl.querySelectorAll("circle")].filter(c=>c.getAttribute("fill")&&c.getAttribute("fill")!=="none");
  if(!circles.length)return 'no seats';
  const blue=circles.find(c=>/fill="#(3333FF|4a90c2|1d3557|4A90C2)/i.test(c.outerHTML))||circles[circles.length-1];
  const fill=blue.getAttribute('fill');
  const cx=+blue.getAttribute('cx'),cy=+blue.getAttribute('cy'),r=+blue.getAttribute('r');
  const vb=svgEl.getAttribute('viewBox').split(/ +/).map(Number);
  for(const scale of [1,2,3]){
    const image=new Image();
    image.src=URL.createObjectURL(new Blob([svgStr],{type:'image/svg+xml'}));
    await image.decode();
    const W=Math.round(vb[2]*scale),H=Math.round(vb[3]*scale);
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const x2=cv.getContext('2d');
    x2.fillStyle='#fff';x2.fillRect(0,0,W,H);
    x2.drawImage(image,0,0,W,H);
    const blob=await new Promise(res=>cv.toBlob(res,'image/jpeg',.95));
    const bmp=await createImageBitmap(blob);
    const cv2=document.createElement('canvas');cv2.width=W;cv2.height=H;
    const x3=cv2.getContext('2d');x3.drawImage(bmp,0,0);
    const px=Math.round((cx-vb[0])*scale),py=Math.round((cy-vb[1])*scale);
    const p=x3.getImageData(px,py,1,1).data;
    out.push(scale+'x fill='+fill+' r='+r.toFixed(1)+' -> rgb('+p[0]+','+p[1]+','+p[2]+') seatpx='+(r*2*scale).toFixed(0));
  }
  return out.join(' | ');
})()`;
const r=await command('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
console.log(JSON.stringify(r.result.value));
ws.close();process.exit(0);
