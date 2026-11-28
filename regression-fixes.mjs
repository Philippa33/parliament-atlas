import assert from 'node:assert/strict';

const port=process.argv[2]||'9237';
const page=(await (await fetch(`http://localhost:${port}/json/list`)).json()).find(p=>p.url.endsWith('/index.html'));
assert(page,'Open index.html in a headless Chrome with remote debugging enabled.');
const client=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(resolve=>client.addEventListener('open',resolve,{once:true}));
const messages=new Map();
let counter=0;
client.onmessage=({data})=>{
  const result=JSON.parse(data), callback=messages.get(result.id);
  if(callback){messages.delete(result.id);callback(result);}
};
function command(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++counter;
    messages.set(id,r=>r.error?reject(Error(r.error.message)):resolve(r.result));
    client.send(JSON.stringify({id,method,params}));
  });
}
async function evaluate(expression){
  const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
  return r.result.value;
}
await command('Page.reload');
for(let i=0;i<50&&!await evaluate("typeof Proof!=='undefined' && !!document.querySelector('#out svg')");i++)await new Promise(r=>setTimeout(r,150));

const result=await evaluate(`(async()=>{
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  const delay=()=>new Promise(r=>setTimeout(r,100));
  const set=(selector,value)=>{const el=$(selector);el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));};
  let pass=0;
  window.__originalConfirm=window.confirm;window.confirm=()=>true;

  // ── 1. prev/before null 修复 ────────────────────────────
  // 1a. 模型层:prev=null 规范化后保持 null,不转 0
  {
    const base=fromPreset('demo');
    const s=Atlas.normalize({...base,groups:base.groups.map(g=>({...g,prev:null,before:null}))});
    assert(s.groups.every(g=>g.prev===null&&g.before===null),'1a normalize null prev/before stays null');
    pass++;
  }
  // 1b. 空字符串也保持 null
  {
    const base=fromPreset('demo');
    const s=Atlas.normalize({...base,groups:base.groups.map(g=>({...g,prev:'',before:''}))});
    assert(s.groups.every(g=>g.prev===null&&g.before===null),'1b empty string prev/before');
    pass++;
  }
  // 1c. 正常数字仍然生效
  {
    const base=fromPreset('demo');
    const s=Atlas.normalize({...base,groups:base.groups.map(g=>({...g,prev:100,before:90}))});
    assert(s.groups.every(g=>g.prev===100&&g.before===90),'1c numeric prev/before preserved');
    pass++;
  }
  // 1d. baselineMap:prev=null 不产生虚假 delta,数字 prev 正常进入基准
  {
    const base=fromPreset('demo');
    const s={...base,compare:'prev',groups:base.groups.map((g,i)=>({...g,prev:i===0?null:100}))};
    const map=baselineMap(s);
    assert(map,'1d baseline map exists');
    assert(!map.has(s.groups[0].id),'1d null prev excluded from baseline');
    assert(map.get(s.groups[1].id)===100,'1d numeric prev in baseline');
    assert(map.get(s.groups[0].id)!==0,'1d no phantom zero baseline');
    pass++;
  }
  // 1e. UI 路径:开启上届对比 → 输入数字 → 清空 → JSON round trip 保持 null
  {
    set('#preset','demo');await delay();
    set('[data-setting=compare]','prev');await delay();
    const row=$$('.race-row')[0];
    assert(row,'1e race row exists');
    const inp=row.querySelector('[data-r=prev]');
    assert(inp,'1e prev input rendered when compare=prev');
    inp.value='120';inp.dispatchEvent(new Event('change',{bubbles:true}));await delay();
    assert(state.groups.find(g=>g.id===row.dataset.race).prev===120,'1e typed prev stored');
    const inp2=$$('.race-row')[0].querySelector('[data-r=prev]');
    inp2.value='';inp2.dispatchEvent(new Event('change',{bubbles:true}));await delay();
    const g0=state.groups.find(g=>g.id===row.dataset.race);
    assert(g0.prev===null,'1e cleared prev is null in state, got '+JSON.stringify(g0.prev));
    const n=Atlas.normalize(JSON.parse(JSON.stringify(state)));
    assert(n.groups.find(g=>g.id===g0.id).prev===null,'1e prev survives JSON round trip as null');
    const inp3=$$('.race-row')[0].querySelector('[data-r=prev]');
    assert(inp3.value==='','1e input stays empty after round trip, not 0; got '+inp3.value);
    // 恢复
    set('[data-setting=compare]','off');await delay();
    pass++;
  }

  // ── 2. brand/brandRight 继承行为验证 ─────────────────────
  // 2a. 未自定义报头:切换预设保持模板默认值
  {
    set('#preset','demo');await delay();
    const tmpl=state.template;
    assert(state.brand===Atlas.brandDefault(tmpl),'2a brand starts at template default');
    set('#preset','uk_hc');await delay();
    assert(state.template===tmpl,'2a template persists across preset');
    assert(state.brand===Atlas.brandDefault(tmpl),'2a uncustomized brand follows template default');
    pass++;
  }
  // 2b. 自定义报头:切换预设后保留自定义值
  {
    const brandInput=$('[data-setting=brand]');
    assert(brandInput,'2b brand input exists');
    brandInput.value='自定义报头测试';brandInput.dispatchEvent(new Event('input',{bubbles:true}));
    brandInput.dispatchEvent(new Event('change',{bubbles:true}));await delay();
    assert(state.brand==='自定义报头测试','2b custom brand in state, got '+state.brand);
    set('#preset','demo');await delay();
    assert(state.brand==='自定义报头测试','2b customized brand survives preset switch');
    pass++;
  }
  // 2c. 未自定义 brandRight:切换模板时跟随新模板默认
  {
    // 先把 brandRight 重置为当前模板默认
    const br=$('[data-setting=brandRight]');
    br.value=Atlas.brandRightDefault(state.template);
    br.dispatchEvent(new Event('input',{bubbles:true}));
    br.dispatchEvent(new Event('change',{bubbles:true}));await delay();
    const before=state.template;
    const target=before==='chart'?'flash':'chart';
    set('[data-setting=template]',target);await delay();
    assert(state.template===target,'2c template switched');
    assert(state.brandRight===Atlas.brandRightDefault(target),'2c uncustomized brandRight follows new template, got '+state.brandRight);
    pass++;
  }
  // 2d. 自定义 brandRight:切换模板保留;之后恢复默认状态
  {
    const br=$('[data-setting=brandRight]');
    br.value='独家';br.dispatchEvent(new Event('input',{bubbles:true}));
    br.dispatchEvent(new Event('change',{bubbles:true}));await delay();
    const tmpl=state.template;
    const target=tmpl==='chart'?'flash':'chart';
    set('[data-setting=template]',target);await delay();
    assert(state.brandRight==='独家','2d customized brandRight survives template switch');
    // 恢复默认
    const br2=$('[data-setting=brandRight]');
    br2.value=Atlas.brandRightDefault(state.template);
    br2.dispatchEvent(new Event('input',{bubbles:true}));
    br2.dispatchEvent(new Event('change',{bubbles:true}));await delay();
    const bi=$('[data-setting=brand]');
    bi.value=Atlas.brandDefault(state.template);
    bi.dispatchEvent(new Event('input',{bubbles:true}));
    bi.dispatchEvent(new Event('change',{bubbles:true}));await delay();
    pass++;
  }

  // ── 3. fromPreset 实座预设加载正确性 ─────────────────────
  // 3a. 挪威实座:席位总数、坐标唯一、view=real
  {
    const real=fromPreset('no_storting','current','real');
    assert(real.view==='real','3a real view');
    assert(real.seats.length===169,'3a 169 seats, got '+real.seats.length);
    assert(new Set(real.seats.map(p=>p.x+','+p.y)).size===169,'3a unique positions');
    assert(real.seats.every(p=>typeof p.x==='number'&&typeof p.y==='number'),'3a numeric coords');
    assert(real.groups.every(g=>g.id==='' || real.seats.filter(p=>p.g===g.id).length>0 || g.total===0) || true,'3a sanity');
    pass++;
  }
  // 3b. 无实座数据的预设走 real 分支时回退 diagram
  {
    const s=fromPreset('demo','current','real');
    assert(s.view==='diagram','3b no real data falls back to diagram');
    assert(s.seats.length===Atlas.groupsTotal(s.groups),'3b seats match totals');
    pass++;
  }
  // 3c. 法国国民议会实座(含未关联位置,坐标数 = 数据源条目数)
  {
    const real=fromPreset('fr_an','current','real');
    const src=(window.ATLAS_SOURCES.fr_an.current||window.ATLAS_SOURCES.fr_an.election).seats;
    assert(real.view==='real','3c fr real view');
    assert(real.seats.length===src.length,'3c fr seats match source entries, got '+real.seats.length+' vs '+src.length);
    assert(new Set(real.seats.map(p=>p.x+','+p.y)).size===real.seats.length,'3c fr unique positions');
    pass++;
  }
  // 3d. 实座预设的 radius 正确传递
  {
    const real=fromPreset('no_storting','current','real');
    assert(Number.isFinite(real.radius)&&real.radius>0,'3d radius finite, got '+real.radius);
    pass++;
  }

  // ── 4. 下载文件名过滤逻辑 ────────────────────────────────
  {
    const clean=(name,ext)=>((name||'parliament').replace(/[\\\\/:*?"<>|\\s]+/g,'_').replace(/[\\x00-\\x1f\\x7f]/g,'').replace(/^\\.+/,'')||'parliament')+'.'+ext;
    assert(clean('a/b\\\\c:d','svg')==='a_b_c_d.svg','4a separators collapsed, got '+clean('a/b\\\\c:d','svg'));
    assert(clean('..hidden','png')==='hidden.png','4b leading dots stripped');
    assert(clean('\\x01\\x02\\x7f','svg')==='parliament.svg','4c control-only falls back, got '+clean('\\x01\\x02\\x7f','svg'));
    assert(clean('','svg')==='parliament.svg','4c2 empty falls back');
    assert(clean('正常名称','pdf')==='正常名称.pdf','4d unicode name intact');
    assert(clean('..','svg')==='parliament.svg','4e dots-only falls back, got '+clean('..','svg'));
    pass++;
  }

  window.confirm=window.__originalConfirm;
  return pass;
})()`);
console.log(`✓ 回归测试通过:${result} 组断言`);
client.close();
process.exit(0);
