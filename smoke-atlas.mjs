import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const port=process.argv[2]||'9237';
const output=process.argv[3];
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
try{
  await command('Page.reload');
  for(let i=0;i<50&&!await evaluate("typeof Proof!=='undefined' && !!document.querySelector('#out svg')");i++)await new Promise(r=>setTimeout(r,150));
  let result;
  try{
  result=await evaluate(`(async()=>{
    const assert=(ok,message)=>{if(!ok)throw Error(message)};
    const set=(selector,value)=>{const el=$(selector);el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));};
    const delay=()=>new Promise(r=>setTimeout(r,120));
    let seen=0;
    for(const id of presets.keys())for(const [version,data] of versions(id)){
      seen++;
      const s=fromPreset(id,version);
      assert(s.seats.length===Atlas.groupsTotal(s.groups),id+' total');
      assert(new Set(s.seats.map(p=>p.x+','+p.y)).size===s.seats.length,id+' duplicate positions');
      if(data.seats){
        const real=fromPreset(id,version,'real');
        assert(!Atlas.pending(real).length,id+' real total');
        assert(new Set(real.seats.map(p=>p.x+','+p.y)).size===real.seats.length,id+' real positions');
      }
    }
    const cn=fromPreset('cn_npc','election');
    assert(cn.groups.length===35 && cn.seats.length===2977,'NPC election units');
    for(const layout of ['hemicycle','split','westminster','horseshoe','classroom','circle','grid']){
      const s={...fromPreset('demo'),layout};
      s.groups[0].side='speaker';
      const points=Atlas.automatic(s).seats;
      assert(points.length===450 && new Set(points.map(p=>p.x+','+p.y)).size===450,layout+' generated geometry');
    }
    window.__originalConfirm=window.confirm;window.confirm=()=>true;
    set('#preset','no_storting');
    assert(state.snapshot==='election','default election');
    set('#view','real');
    assert(state.view==='real'&&state.snapshot==='current'&&state.seats.length===169,'Norway source');
    const first=state.seats[0], party=state.groups.find(g=>g.id===first.g);
    $('[data-tab=layout]').click();
    $('#seatTools').open=true;
    set('#seatPicker',first.id);
    $('[data-move="1,0"]').click();
    assert(state.seats[0].x>first.x&&state.modified,'move marks copy as custom');
    const moved=state.seats[0].x;
    const group=[...$$('.group')].find(e=>e.dataset.group===party.id);
    group.querySelector('[data-g=total]').value=party.total+1;
    group.querySelector('[data-g=total]').dispatchEvent(new Event('change',{bubbles:true}));
    assert($('#reflowDialog').open,'count prompts');
    $('#keepSeats').click();await delay();
    assert(state.seats[0].x===moved&&proof.missing===1,'keep geometry and pending');
    $('#addSeat').click();$('#placePending').click();
    assert(!proof.missing&&state.seats.length===170,'place into empty seat');
    $('#rebuild').click();$('#autoSeats').click();await delay();
    assert($('#reflowPreview svg'),'rebuild preview');
    $('#autoSeats').click();await delay();
    assert(state.view==='diagram'&&!state.manual&&proof.total===170,'rebuild explicitly');
    $('#undo').click();
    assert(state.view==='real'&&state.seats[0].x===moved,'undo preserves coordinates');
    const two=state.seats.slice(0,2);
    choose(two.map(p=>p.id));
    $('#swapSeats').click();
    assert(state.seats[0].name===two[1].name && state.seats[0].x===two[0].x,'swap occupants without swapping numbers');
    $('#undo').click();
    const old=Atlas.normalize({title:'legacy',parties:[{name:'A',seats:11,color:'#123abc'}],layout:'westminster'});
    assert(old.seats.length===11,'classic project migration');
    const roundTrip=Atlas.normalize(JSON.parse(JSON.stringify(state)));
    assert(roundTrip.seats.length===170&&roundTrip.seats[0].x===moved,'JSON round trip');
    set('#preset','blank');
    $('#rowSize').value='8';$('#insertRow').click();
    assert(state.manual && state.seats.length===8 && proof.total===0,'blank custom row');
    set('#preset','demo'); $('[data-tab=story]').click();set('[data-setting=template]','brief');
    set('[data-setting=article]','席位数据用于新闻图示。');
    assert(!new DOMParser().parseFromString(proof.svg,'image/svg+xml').querySelector('parsererror'),'valid SVG');
    assert($('#out').textContent.includes('背景与解读'),'brief content');
    return {versions:seen,catalog:presets.size,real:Object.keys(window.ATLAS_SEAT_DATA).filter(k=>window.ATLAS_SEAT_DATA[k].seats)};
  })()`);
  }finally{
    await evaluate("window.confirm=window.__originalConfirm||window.confirm;delete window.__originalConfirm;true").catch(()=>{});
  }
  console.log(result);
  if(output){
    await command('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:output});
    await evaluate(`(async()=>{
      await document.fonts.ready;
      $('#openExport').click();
      $('#scale').value='2';$('#scale').dispatchEvent(new Event('input'));
      const dims=$('#dimensions').textContent;
      if(!dims.startsWith('2× · 1800 ×'))throw Error(dims);
      window.print=()=>{};
      return dims;
    })()`).then(console.log);
    for(const target of ['svg','jpg','png']){
      const r=await evaluate(`(async()=>{await $('[data-export=${target}]').onclick();return $('#exportStatus').textContent})()`);
      assert(!r.includes('失败'),r);
      console.log(target,r);
    }
    assert(await evaluate(`(async()=>{
      await $('[data-export=pdf]').onclick();
      $('#exportDialog').close();
      return Boolean($('#printHost svg')&&$('#printHost > style'));
    })()`),'PDF print path');
    const pdf=await command('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});
    await writeFile(join(output,'atlas-smoke.pdf'),Buffer.from(pdf.data,'base64'));
    await command('Emulation.setDeviceMetricsOverride',{width:1440,height:1050,deviceScaleFactor:1,mobile:false});
    await new Promise(r=>setTimeout(r,450));
    const desk=await command('Page.captureScreenshot',{format:'png'});
    await writeFile(join(output,'atlas-desktop.png'),Buffer.from(desk.data,'base64'));
    await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'),'mobile horizontal overflow');
    const mobile=await command('Page.captureScreenshot',{format:'png'});
    await writeFile(join(output,'atlas-mobile.png'),Buffer.from(mobile.data,'base64'));
  }
}finally{client.close();}
