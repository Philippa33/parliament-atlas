'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=Proof.xml, key='parliament-atlas-v1';
const presets=new Map((window.PARLIAMENT_PRESETS||[]).map(p=>[p.id,p]));
const official=window.ATLAS_SOURCES||{};
for(const [id,entry] of Object.entries(official)) if(!presets.has(id) && entry.preset) presets.set(id,entry.preset);
presets.set('blank',{id:'blank',group:'示例',title:'自定义议会',layout:'grid',parties:[]});
const options=(items)=>items.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');
const sourceTypes={election:'正式选举 / 组成结果',reference:'现有预设 · 参考资料',current:'官方在任组成'};
const traits=['template','titleFont','bodyFont','panelFont','bg','transparent','scale','showLegend','showMajority','showCenter','highlight','shape','size','brand','brandRight'];
let state, selection=new Set(), undo=[], proof, activeTab='race', tool='', drag, groupDrag, fontRequest=0, arrange=false;
let cardAnchor=null;

function versions(id){
  const p=presets.get(id);
  if(!p) return [];
  const entry=official[id]||{};
  return [entry.election&&['election',entry.election],entry.current&&['current',entry.current],!entry.replace&&['reference',p]].filter(Boolean);
}
function fromPreset(id,version,view='diagram'){
  const p=presets.get(id), list=versions(id);
  const [snapshot,data]=list.find(([v])=>v===version)||list[0];
  const groups=data.parties.map(([name,total,color,side,coalition],i)=>({id:'p'+i,name,total,color,side,coalition:!!coalition}));
  const defaults={us_house:'split',us_senate:'split',au_hor:'horseshoe',au_senate:'horseshoe',nz_hor:'horseshoe',br_chamber:'classroom'};
  const real=view==='real'&&data.seats;
  const s=Atlas.normalize({...Atlas.defaults,...data,groups,layout:defaults[id]||data.layout||p.layout,title:p.title,preset:id,snapshot,modified:id==='blank',view:real?'real':'diagram'});
  if(real){
    s.view='real';
    if(data.radius)s.radius=data.radius;
    s.seats=data.seats.map(([id,x,y,i,name,district])=>({id:String(id),x,y,g:i===null?null:'p'+i,name:name||'',district:district||''}));
  }
  return s;
}
try{
  const saved=localStorage.getItem(key)||localStorage.getItem('parliament-chart-v1');
  state=saved?Atlas.normalize(JSON.parse(saved)):fromPreset('demo');
}catch{state=fromPreset('demo');}

function save(){
  try{localStorage.setItem(key,JSON.stringify(state));}
  catch{$('#status').textContent='本地存储不可用；请用项目文件保存 JSON。';}
}
function note(message){$('#status').textContent=message;}
function commit(next,{dirty=true,full=true}={}){
  if(Atlas.groupsTotal(next.groups)>Atlas.MAX||next.seats.length>Atlas.MAX){note('最多支持 5000 席。');return;}
  undo.push(state); if(undo.length>25) undo.shift();
  state=next;
  if(dirty) state.modified=true;
  selection=new Set([...selection].filter(id=>state.seats.some(p=>p.id===id)));
  save();
  if(full) sync();
  render();
}
function loadPreset(id,snapshot,view){
  const source=versions(state.preset).find(([version])=>version===state.snapshot)?.[1]||versions(state.preset)[0]?.[1];
  const baseline={
    title:presets.get(state.preset)?.title||'',
    subtitle:source?.subtitle||'',
    lead:source?.lead||'',
    article:source?.article||'',
    credit:source?.credit||'',
    asOf:source?.asOf||'',
    note:source?.note||'',
    brand:Atlas.brandDefault(state.template),
    brandRight:Atlas.brandRightDefault(state.template),
    articleHead:'背景与解读',
    sourceText:state.source?'数据来源：'+new URL(state.source).hostname:'',
    modeText:''
  };
  const written=['title','subtitle','lead','article','credit','asOf','note','brand','brandRight','articleHead','sourceText','modeText'].some(k=>state[k]!==baseline[k]);
  if((state.modified||state.manual||written)&&!(state.preset==='blank'&&!state.groups.length&&!state.seats.length&&!written)){
    if(!confirm('切换资料会替换当前工作稿。继续？（本次会话内可以撤销。）')){syncSource();return;}
  }
  const next=fromPreset(id,snapshot,view);
  for(const k of traits) next[k]=state[k];
  selection.clear(); tool='';
  commit(next,{dirty:false});
}
$('#undo').onclick=()=>{
  if(!undo.length)return;
  state=undo.pop(); selection.clear(); tool=''; save();sync();render();note('已撤销。');
};

function syncSource(){
  const items=versions(state.preset);
  $('#preset').value=presets.has(state.preset)?state.preset:'';
  $('#snapshot').innerHTML=items.length?options(items.map(([v])=>[v,state.preset==='demo'||state.preset==='blank'?'工作底稿':sourceTypes[v]])):options([['','导入 / 自定义']]);
  $('#snapshot').value=items.some(([v])=>v===state.snapshot)?state.snapshot:(items[0]?.[0]||'');
  $('#snapshot').disabled=items.length<2;
  const hasReal=items.some(([,v])=>v.seats);
  $('#view').innerHTML=options([['diagram','席位示意图'],...(hasReal||state.view==='real'?[['real','真实座位图']]:[])]);
  $('#view').value=state.view;
  $('#view').disabled=!hasReal;
  $('#sourceMeta').textContent=state.asOf||'本地工作底稿';
  $('#sourceLink').hidden=!state.source;
  if(state.source) $('#sourceLink').href=state.source;
  $('#dataNote').hidden=!state.note;
  $('#dataNote').textContent=state.note;
}
function renderGroups(){
  const host=$('#groups'), scroll=host.scrollTop;
  const open=new Set([...host.querySelectorAll('details[open]')].map(d=>d.closest('.group').dataset.group));
  host.innerHTML=state.groups.map((g,i)=>`<div class="group" data-group="${esc(g.id)}"><div class="group-main">
    <div><input data-g="color" type="color" aria-label="第 ${i+1} 组颜色" value="${g.color}"><input data-g="name" type="text" maxlength="100" aria-label="第 ${i+1} 组名称" value="${esc(g.name)}"></div>
    <input data-g="total" type="number" min="0" max="5000" aria-label="第 ${i+1} 组席数" value="${g.total}">
    <div><button data-order="-1" draggable="true" aria-label="第 ${i+1} 组上移，可拖动排序">↑</button><button data-order="1" aria-label="第 ${i+1} 组下移">↓</button><button data-delete aria-label="删除第 ${i+1} 组">×</button></div></div>
    <details ${open.has(g.id)?'open':''}><summary>阵营与联盟</summary><div class="actions"><select data-g="side" aria-label="阵营">${options(Object.entries(Atlas.sides))}</select><label class="check"><input type="checkbox" data-g="coalition" ${g.coalition?'checked':''}> 联盟</label></div></details></div>`).join('');
  for(const el of host.querySelectorAll('[data-g=side]')) el.value=state.groups.find(g=>g.id===el.closest('.group').dataset.group).side;
  host.scrollTop=scroll;
}
function layoutChangeQuiet(mutator){
  const next=Atlas.clone(state);mutator(next);
  if(Atlas.groupsTotal(next.groups)>Atlas.MAX){note('最多支持 5000 席。');return;}
  if(state.manual||state.view==='real'){
    next.manual=true;
    const open=new Set(next.seats.filter(p=>p.g===null).map(p=>p.id));
    Atlas.reconcile(next);Atlas.fill(next,open);
    commit(next);
  }else commit(Atlas.rebuild(next));
}

const shotsKey='parliament-atlas-shots';
let shotsCache=null;
function loadShots(){
  if(shotsCache)return shotsCache;
  try{shotsCache=JSON.parse(localStorage.getItem(shotsKey))||{};}catch{shotsCache={};}
  return shotsCache;
}
function storeShots(shots){
  try{localStorage.setItem(shotsKey,JSON.stringify(shots));shotsCache=shots;return true;}
  catch{note('存档空间不足，无法保存。');return false;}
}
function baselineMap(s=state){
  if(s.compare==='off')return null;
  const map=new Map();
  if(s.compare==='prev'||s.compare==='before'){
    const key=s.compare;
    for(const g of s.groups)if(Number.isFinite(g[key]))map.set(g.id,g[key]);
  }else if(s.compare==='snapshot'){
    const shot=loadShots()[s.compareSnapshot];
    if(shot?.state?.groups){
      const byId=new Map(shot.state.groups.map(g=>[g.id,g.total]));
      const byName=new Map(shot.state.groups.map(g=>[g.name,g.total]));
      for(const g of s.groups){
        if(byId.has(g.id))map.set(g.id,byId.get(g.id));
        else if(byName.has(g.name))map.set(g.id,byName.get(g.name));
      }
    }
  }
  return map.size?map:null;
}
function baselineChamber(){
  if(state.compare==='snapshot'){
    const shot=loadShots()[state.compareSnapshot];
    return shot?.state?.groups?Atlas.groupsTotal(shot.state.groups):null;
  }
  if(state.compare!=='prev'&&state.compare!=='before')return null;
  let sum=0,any=false;
  for(const g of state.groups)if(Number.isFinite(g[state.compare])){sum+=g[state.compare];any=true;}
  return any?sum:null;
}
function renderRace(){
  const host=$('#raceRows');
  const night=Atlas.nightOn(state), detailed=state.night==='detailed';
  const ni=Atlas.nightInfo(state);
  const base=baselineMap();
  const tentative=night&&(ni.undecided+ni.recount)>0;
  host.innerHTML=state.groups.map(g=>{
    const delta=base?.get(g.id), diff=delta===undefined?null:g.total-delta;
    const dtext=diff===null?'':(diff>0?'+'+diff:diff<0?'\u2212'+(-diff):'\u00b10');
    return `<div class="race-row" data-race="${esc(g.id)}"><span class="dot" style="background:${g.color}"></span><span class="race-name" title="${esc(g.name)}">${esc(g.name)}</span><button data-step="-1" aria-label="退回一席到未定池" ${g.total<1?'disabled':''}>\u2212</button><input data-r="total" type="number" min="0" max="5000" value="${g.total}" aria-label="${esc(g.name)} 席数"><button data-step="1" aria-label="从未定池拨入一席" ${night&&ni.undecided<1?'disabled':''}>\uff0b</button>${night?`<label title="本届未改选、继续留任的席位">未改选<input data-r="held" type="number" min="0" max="${g.total}" value="${g.held||0}"></label>`:''}${detailed?`<label title="其中已正式确认的席位">确认<input data-r="certified" type="number" min="0" max="${g.total}" value="${g.certified||0}"></label>`:''}${state.compare==='prev'?`<label title="上次大选席数">上届<input data-r="prev" type="number" min="0" max="5000" value="${g.prev??''}"></label>`:''}${state.compare==='before'?`<label title="解散前席数">解散前<input data-r="before" type="number" min="0" max="5000" value="${g.before??''}"></label>`:''}${dtext?`<span class="delta" title="对比基准的净增减">${dtext}${tentative?'*':''}</span>`:''}</div>`;
  }).join('');
  const parts=[];
  if(night){
    parts.push(`全院 ${ni.chamber} 席`,`过半 ${ni.majority}`,`已判 ${ni.decided}${ni.held?`（含未改选 ${ni.held}）`:''}`,`未定 ${ni.undecided}`);
    if(ni.recount)parts.push(`重计/异议 ${ni.recount}`);
    parts.push(ni.undecided+ni.recount?'净增减为暂计 *':'全部席位已判定');
  }else parts.push(`各党合计 ${Atlas.groupsTotal(state.groups)} 席 · 开票显示已关闭，+1/−1 直接增减`);
  const bc=baselineChamber();
  if(bc!==null){
    const now=night?ni.chamber:Atlas.groupsTotal(state.groups);
    parts.push(`全院对比 ${bc} → ${now}${bc!==now?`（${now>bc?'+':''}${now-bc}）`:'（不变）'}`);
  }
  $('#raceSummary').textContent=parts.join(' · ');
  $('#compareSnapWrap').hidden=state.compare!=='snapshot';
}
function renderShots(){
  const list=Object.values(loadShots()).sort((a,b)=>b.savedAt-a.savedAt);
  $('#shots').innerHTML=list.map(s=>`<div class="shot" data-shot="${esc(s.id)}"><span title="${esc(s.name)}">${esc(s.name)}</span><small>${new Date(s.savedAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small><button data-shotuse title="以此存档为对比基准">基准</button><button data-shotload title="载入此存档，替换当前工作稿">载入</button><button data-shotdel aria-label="删除存档">×</button></div>`).join('')||'<p class="help">还没有存档。存档只在你点「存档当前」时创建。</p>';
  $('#compareSnap').innerHTML=list.length?options(list.map(s=>[s.id,s.name])):'<option value="">— 暂无存档 —</option>';
}
function raceTotal(id,value){
  const g=state.groups.find(x=>x.id===id);
  value=Atlas.count(value);
  if(!g||g.total===value)return;
  if(Atlas.nightOn(state)){
    const ni=Atlas.nightInfo(state);
    value=Math.max(0,Math.min(value,g.total+ni.undecided));
    if(g.total===value)return;
  }
  layoutChangeQuiet(next=>{next.groups.find(x=>x.id===id).total=Atlas.count(value);});
}

function sync(){
  syncSource();renderGroups();renderRace();renderShots();
  for(const el of $$('[data-setting]')) {
    const v=state[el.dataset.setting];if(el.type==='checkbox') el.checked=v; else el.value=v;
  }
  updateSeatMenus();
}
function updateSeatMenus(){
  const one=state.seats.find(p=>selection.size===1&&selection.has(p.id));
  $('#seatPicker').innerHTML=options([['','— 从图上点选 —'],...state.seats.map(p=>[p.id,Proof.titleOf(p)])]);
  $('#seatPicker').value=one?.id||'';
  $('#seatGroup').innerHTML=options([['','空位'],...state.groups.map(g=>[g.id,g.name])]);
  $('#seatGroup').value=one?.g||'';
  $('#seatName').value=one?.name||'';
  $('#seatDistrict').value=one?.district||'';
  updateSeatCard();
}
function updateSeatCard(){
  const card=$('#seatCard');
  if(!card)return;
  const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const sel=state.seats.filter(p=>selection.has(p.id));
  if(!sel.length){card.hidden=true;card.innerHTML='';return;}
  const grp=id=>state.groups.find(g=>g.id===id);
  const chip=g=>g?`<span class="sc-chip" style="background:${esc(g.color)}"></span>`:'';
  const sideName={gov:'执政',opp:'反对',cross:'中立',speaker:'议长'};
  let body='';
  if(sel.length===1){
    const p=sel[0],g=grp(p.g);
    const head=p.name?esc(p.name):(p.g?'未录入议员':'空位');
    const cls=p.name?'sc-name':'sc-name sc-vacant';
    const meta=[p.district?esc(p.district):'','座号 '+esc(p.id)].filter(Boolean).join(' · ');
    body=`<div class="${cls}">${head}</div><div class="sc-meta">${meta}</div>`+(g?`<div class="sc-party">${chip(g)}<span>${esc(g.name)} · ${sideName[g.side]||''}</span></div>`:'');
  }else{
    const tally=new Map();
    for(const p of sel){
      const g=grp(p.g),k=g?g.name:'空位';
      const cur=tally.get(k)||{n:0,g};cur.n++;tally.set(k,cur);
    }
    const rows=[...tally.entries()].sort((a,b)=>b[1].n-a[1].n).slice(0,5).map(([n,v])=>`<div class="sc-party">${chip(v.g)}<span>${esc(n)} × ${v.n}</span></div>`).join('');
    body=`<div class="sc-multi">已选 ${sel.length} 席</div>`+rows+(tally.size>5?`<div class="sc-hint">……共 ${tally.size} 个分组</div>`:'');
  }
  card.innerHTML=body+'<button class="sc-close" aria-label="关闭">×</button>';
  card.hidden=false;
  if(cardAnchor){
    const pw=box.clientWidth,ph=box.clientHeight;
    const x=Math.max(8,Math.min(cardAnchor.x,pw-320));
    const y=Math.max(8,Math.min(cardAnchor.y,ph-120));
    card.style.left=x+'px';card.style.top=y+'px';card.style.bottom='auto';
  }else{
    card.style.left='14px';card.style.top='auto';card.style.bottom='14px';
  }
  card.querySelector('.sc-close').onclick=()=>choose([]);
}
function dimensions(){
  if(!proof)return;
  $('#dimensions').textContent=`${state.scale}× · ${Math.round(proof.width*state.scale)} × ${Math.round(proof.height*state.scale)} px`;
}
function render(fitFonts=true){
  const workspace=$('#proof');
  document.body.style.setProperty('--font-ui',Proof.family(state.panelFont));
  const editing=activeTab==='layout';
  proof=Proof.render(state,{selection,editing,baseline:baselineMap()});
  $('#out').innerHTML=proof.svg;
  workspace.style.maxWidth=state.template==='chart'?'1030px':'760px';
  $('#mode').textContent=state.modified?'自定义 · 非官方':state.view==='real'?'官方实座快照':state.preset==='demo'?'虚构示例':state.snapshot==='reference'?'资料参考 · 席位示意':'席位示意';
  $('#arcControls').hidden=!['hemicycle','split'].includes(state.layout);
  const counted=Atlas.occupied(state.seats);
  const placed=[...counted.values()].reduce((a,b)=>a+b,0);
  const coalition=state.groups.filter(g=>g.coalition).reduce((n,g)=>n+g.total,0);
  const night=Atlas.nightOn(state), ni=proof.night;
  $('#stats').innerHTML=`<span>${night?'全院席位':'席位总数'} <b>${night?ni.chamber:proof.total}</b></span><span>已放置 <b>${placed}</b></span><span>空位 <b>${state.seats.length-placed}</b></span>${night?`<span>未定 <b>${ni.undecided}</b></span>${ni.recount?`<span>重计 <b>${ni.recount}</b></span>`:''}`:''}<span>${night?'全院过半':'图示过半'} <b>${night?ni.majority:(proof.total?proof.majority:'—')}</b></span>${coalition?`<span>联盟 <b>${coalition}</b> 席</span>`:''}${proof.missing?`<span>待放置 <b>${proof.missing}</b></span>`:''}`;
  $('#seatStatus').textContent=`已选 ${selection.size} 席${proof.missing?' · 待放置 '+proof.missing+' 席':''}${tool==='row'?' · 在图上拖出一排':tool==='box'?' · 在图上拖出选择框':''}`;
  $('#toggleBox').setAttribute('aria-pressed',String(tool==='box'));
  $('#drawRow').setAttribute('aria-pressed',String(tool==='row'));
  $('#undo').disabled=!undo.length;
  $('#storyFields').hidden=state.template==='chart';
  $('#bodyField').hidden=state.template!=='brief';
  dimensions();
  if(fitFonts&&document.fonts){
    const request=++fontRequest;
    Promise.allSettled([...proof.texts].map(([k,chars])=>document.fonts.load(`${Proof.fonts[k][2]} 20px ${Proof.family(k)}`,[...chars].join(''))))
      .then(()=>{if(request===fontRequest&&!drag)render(false);});
  }
}

function askReflow(next,reason,required=false){
  const dlg=$('#reflowDialog'), auto=$('#autoSeats'), keep=$('#keepSeats');
  dlg.returnValue='cancel';
  keep.hidden=required; auto.value='auto'; auto.textContent='下一步 · 预览重排';
  $('#reflowPreview').replaceChildren();
  $('#reflowNote').textContent=reason;
  dlg.showModal();
  dlg.onclose=()=>{
    if(dlg.returnValue==='keep'){
      next.manual=true;
      const open=new Set(next.seats.filter(p=>p.g===null).map(p=>p.id));
      Atlas.reconcile(next);Atlas.fill(next,open);
      commit(next);note('保留现有位置；未能放入原有空位的新增席位列为待放置。');
    }else if(dlg.returnValue==='auto'){
      const arranged=Atlas.rebuild(Atlas.clone(next));arranged.modified=true;
      keep.hidden=true; auto.value='apply';auto.textContent='确认应用';
      $('#reflowNote').textContent='以下是重新排座预览。应用后将替换手排位置与实名座位，可撤销。';
      $('#reflowPreview').innerHTML=Proof.render({...arranged,template:'chart',showLegend:false}).svg;
      dlg.returnValue='cancel';dlg.showModal();
      dlg.onclose=()=>{if(dlg.returnValue==='apply'){selection.clear();commit(arranged);note('已重新排座。');}else sync();};
    }else sync();
  };
}
function layoutChange(mutator,reason='这项修改会影响现有排座，要保留手排位置，还是重新排座？'){
  const next=Atlas.clone(state);mutator(next);
  if(Atlas.groupsTotal(next.groups)>Atlas.MAX){sync();note('最多支持 5000 席。');return;}
  if(state.manual||state.view==='real') askReflow(next,reason);
  else commit(Atlas.rebuild(next));
}

const catalog=new Map();
for(const p of presets.values()){
  if(!catalog.has(p.group))catalog.set(p.group,[]);
  catalog.get(p.group).push([p.id,p.title]);
}
$('#preset').innerHTML=options([['','— 选择底稿 —']])+[...catalog].map(([g,p])=>`<optgroup label="${esc(g)}">${options(p)}</optgroup>`).join('');
const fontOptions=Object.entries(Proof.fontGroups).map(([g,t])=>`<optgroup label="${esc(t)}">${Object.entries(Proof.fonts).filter(([,v])=>v[4]===g).map(([k,v])=>`<option value="${k}" style="font-family:${esc(Proof.family(k))}">${esc(v[1])} · 议席 Abc</option>`).join('')}</optgroup>`).join('');
for(const el of $$('.font-select')) el.innerHTML=fontOptions;
$('#preset').onchange=e=>{if(presets.has(e.target.value))loadPreset(e.target.value);else syncSource();};
$('#snapshot').onchange=e=>loadPreset(state.preset,e.target.value);
$('#view').onchange=e=>{
  const view=e.target.value;
  const items=versions(state.preset);
  const realVersion=items.find(([,data])=>data.seats)?.[0];
  loadPreset(state.preset,view==='real'?realVersion:state.snapshot,view);
};
for(const b of $$('[data-tab]')) b.onclick=()=>{
  activeTab=b.dataset.tab;
  for(const a of $$('[data-tab]')) a.setAttribute('aria-pressed',String(a===b));
  for(const pane of $$('[data-pane]')) pane.hidden=pane.dataset.pane!==activeTab;
  tool='';render();
};
const textSettings=['title','subtitle','article','lead','credit','brand','brandRight','modeText','asOf','note','sourceText','articleHead'];
for(const el of $$('[data-setting]')){
  const k=el.dataset.setting;
  if(textSettings.includes(k)){
    let before=null;
    const updateText=()=>{
      if(before===null)before=Atlas.clone(state);
      if(state[k]===el.value)return false;
      state={...state,[k]:el.value};
      save();
      return true;
    };
    el.addEventListener('focus',()=>{before=Atlas.clone(state);});
    el.addEventListener('input',()=>{if(updateText())render(false);});
    el.addEventListener('change',()=>{
      const changed=updateText();
      const edited=before&&before[k]!==state[k];
      if(edited){
        undo.push(before);if(undo.length>25)undo.shift();
      }
      before=null;
      if(changed||edited)render();
    });
    continue;
  }
  const apply=()=>{
    let value=el.type==='checkbox'?el.checked:el.type==='range'||el.type==='number'?+el.value:el.value;
    if(k==='rows')value=Atlas.count(value,60);
    if(k==='blocks')value=Math.max(1,Atlas.count(value,12));
    if(state[k]===value)return;
    if(['layout','rows','blocks','aisle','arc','inner'].includes(k)) layoutChange(next=>next[k]=value);
    else if(k==='recount'){
      const ni=Atlas.nightInfo(state);
      const max=Math.max(0,ni.chamber-Atlas.groupsTotal(state.groups));
      const recount=Math.floor(Atlas.number(value,0,max));
      if(state.recount===recount){el.value=recount;return;}
      commit({...Atlas.clone(state),recount});
    }
    else if(k==='night'||k==='chamber') layoutChangeQuiet(next=>{
      const gt=Atlas.groupsTotal(next.groups);
      if(k==='night'){next.night=value;if(value!=='off'&&!next.chamber)next.chamber=gt;}
      else{
        next.chamber=Math.max(Math.floor(Atlas.number(value,0,Atlas.MAX)),gt);
        next.recount=Math.min(next.recount||0,Math.max(0,next.chamber-gt));
      }
    });
    else if(k==='compare'||k==='compareSnapshot') commit({...Atlas.clone(state),[k]:value},{dirty:false});
    else if(k==='scale'){state={...state,scale:value};dimensions();save();}
    else if(k==='template'){
      const next=Atlas.clone(state);
      if(next.brand===Atlas.brandDefault(next.template))next.brand=Atlas.brandDefault(value);
      if(next.brandRight===Atlas.brandRightDefault(next.template))next.brandRight=Atlas.brandRightDefault(value);
      next.template=value;
      commit(next,{dirty:false});
    }
    else commit({...Atlas.clone(state),[k]:value},{dirty:false,full:false});
  };
  el.addEventListener(k==='scale'?'input':'change',apply);
}

const groupEvent=e=>e.target.closest('.group')?.dataset.group;
$('#groups').onchange=e=>{
  const id=groupEvent(e), k=e.target.dataset.g;
  if(!id||!k)return;
  const old=state.groups.find(g=>g.id===id);
  let value=k==='total'?Atlas.count(e.target.value):k==='coalition'?e.target.checked:e.target.value;
  if(k==='total'&&Atlas.nightOn(state)){
    const ni=Atlas.nightInfo(state);
    value=Math.max(0,Math.min(value,old.total+ni.undecided));
  }
  if(old[k]===value)return;
  const set=next=>next.groups.find(g=>g.id===id)[k]=value;
  if(k==='total'||(k==='side'&&!state.manual&&state.view!=='real')) layoutChange(set);
  else {const next=Atlas.clone(state);set(next);commit(next,{dirty:k!=='color'&&k!=='coalition'});}
};
function orderGroup(from,to){
  if(from===to||from<0||to<0||to>=state.groups.length)return;
  layoutChange(next=>{const [g]=next.groups.splice(from,1);next.groups.splice(to,0,g);});
}
$('#groups').onclick=e=>{
  const id=groupEvent(e);if(!id)return;
  const i=state.groups.findIndex(g=>g.id===id);
  if(e.target.hasAttribute('data-order')) orderGroup(i,i+Number(e.target.dataset.order));
  if(e.target.hasAttribute('data-delete')) layoutChange(next=>next.groups.splice(i,1));
};
$('#groups').ondragstart=e=>{groupDrag=groupEvent(e);if(groupDrag)e.dataTransfer.setData('text/plain','group');};
$('#groups').ondragover=e=>{if(groupDrag&&groupEvent(e))e.preventDefault();};
$('#groups').ondrop=e=>{
  e.preventDefault();
  orderGroup(state.groups.findIndex(g=>g.id===groupDrag),state.groups.findIndex(g=>g.id===groupEvent(e)));
  groupDrag=null;
};
$('#groups').ondragend=()=>groupDrag=null;
$('#addGroup').onclick=()=>{
  if(state.groups.length>=500){note('最多支持 500 个分组。');return;}
  const available=Atlas.nightOn(state)?Atlas.nightInfo(state).undecided:Atlas.MAX-Atlas.groupsTotal(state.groups);
  const group={id:Atlas.id(),name:'新分组',total:state.manual||state.view==='real'?0:Math.min(10,Math.max(0,available)),color:Atlas.colors[state.groups.length%Atlas.colors.length],side:'cross',coalition:false};
  if(group.total) layoutChange(next=>next.groups.push(group));
  else commit({...Atlas.clone(state),groups:[...Atlas.clone(state.groups),group]});
};
$('#sortGroups').onclick=()=>layoutChange(next=>next.groups.sort((a,b)=>b.total-a.total));
$('#resetOrder').onclick=()=>{
  if(!versions(state.preset).length){note('当前工作稿没有预设顺序。');return;}
  const original=fromPreset(state.preset,state.snapshot,state.view);
  const ranking=new Map(original.groups.map((g,i)=>[g.id,i]));
  layoutChange(next=>next.groups.sort((a,b)=>(ranking.get(a.id)??999)-(ranking.get(b.id)??999)));
};
$('#bulk').closest('details').ontoggle=e=>{
  if(e.target.open) $('#bulk').value=state.groups.map(g=>[g.name,g.total,g.color,g.side,g.held||0,g.certified||0,g.prev??'',g.before??''].join(', ')).join('\n');
};
$('#applyBulk').onclick=()=>{
  const byName=new Map(state.groups.map(g=>[g.name,g])), reused=new Set();
  const rows=$('#bulk').value.split(/\r?\n/).filter(l=>l.trim()).map((line,i)=>{
    const [name,total,color,side,held,certified,prev,before]=line.split(/\s*[,，]\s*/);
    const g=byName.get(name), keep=g&&!reused.has(g.id);
    if(keep)reused.add(g.id);
    return {id:keep?g.id:Atlas.id(),name:Atlas.text(name||'新分组',100),total:Atlas.count(total),color:Atlas.color(color,Atlas.colors[i%Atlas.colors.length]),side:Object.hasOwn(Atlas.sides,side)?side:'cross',coalition:!!g?.coalition,
      held:held===undefined?(g?.held||0):Atlas.count(held),certified:certified===undefined?(g?.certified||0):Atlas.count(certified),
      prev:prev===undefined?(g?.prev??null):(prev===''?null:Atlas.count(prev)),before:before===undefined?(g?.before??null):(before===''?null:Atlas.count(before))};
  });
  if(rows.length>500){note('最多支持 500 个分组。');return;}
  for(const g of rows){
    g.held=Math.min(Atlas.count(g.held||0),g.total);
    g.certified=Math.min(Atlas.count(g.certified||0),g.total-g.held);
  }
  if(Atlas.nightOn(state)){
    const ni=Atlas.nightInfo(state);
    const cap=Math.max(0,ni.chamber-ni.recount), sum=rows.reduce((n,g)=>n+g.total,0);
    if(sum>cap){note(`开票模式下各党合计不能超过 ${cap} 席（全院减去重计/异议）；当前为 ${sum} 席。`);return;}
  }
  layoutChange(next=>next.groups=rows);
};

$('#raceRows').onclick=e=>{
  const b=e.target.closest('[data-step]');if(!b)return;
  const row=e.target.closest('[data-race]');if(!row)return;
  const g=state.groups.find(x=>x.id===row.dataset.race);if(!g)return;
  raceTotal(row.dataset.race,g.total+Number(b.dataset.step));
};
$('#raceRows').onchange=e=>{
  const row=e.target.closest('[data-race]');if(!row)return;
  const k=e.target.dataset.r;if(!k)return;
  const g=state.groups.find(x=>x.id===row.dataset.race);if(!g)return;
  if(k==='total'){raceTotal(row.dataset.race,Atlas.count(e.target.value));return;}
  const next=Atlas.clone(state), t=next.groups.find(x=>x.id===row.dataset.race);
  const empty=e.target.value==='';
  if(k==='held'){
    t.held=Math.min(Atlas.count(e.target.value),t.total);
    t.certified=Math.min(t.certified||0,t.total-t.held);
  }
  if(k==='certified')t.certified=Math.min(Atlas.count(e.target.value),t.total-Math.min(t.held||0,t.total));
  if(k==='prev')t.prev=empty?null:Atlas.count(e.target.value);
  if(k==='before')t.before=empty?null:Atlas.count(e.target.value);
  commit(next,{dirty:false});
};
$('#saveShot').onclick=()=>{
  const shots=loadShots(), id=Atlas.id();
  const name=(state.title||'未命名')+' · '+new Date().toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
  shots[id]={id,name,savedAt:Date.now(),state:Atlas.clone(state)};
  if(storeShots(shots)){renderShots();note('已存档：'+name);}
};
$('#shots').onclick=e=>{
  const box=e.target.closest('[data-shot]');if(!box)return;
  const shots=loadShots(), shot=shots[box.dataset.shot];if(!shot)return;
  if(e.target.hasAttribute('data-shotdel')){
    delete shots[box.dataset.shot];
    if(storeShots(shots)){renderShots();note('已删除存档。');}
  }else if(e.target.hasAttribute('data-shotuse')){
    commit({...Atlas.clone(state),compare:'snapshot',compareSnapshot:shot.id},{dirty:false});
    note('对比基准设为存档：'+shot.name);
  }else if(e.target.hasAttribute('data-shotload')){
    if(!confirm('载入存档会替换当前工作稿。继续？（本次会话内可以撤销。）'))return;
    commit(Atlas.normalize(shot.state),{dirty:false});
    note('已载入存档：'+shot.name);
  }
};

function choose(ids){selection=new Set(ids);updateSeatMenus();render();}
function editSeats(fn){
  const next=Atlas.clone(state); next.manual=true;fn(next);commit(next);
}
function move(dx,dy){
  if(!selection.size)return;
  editSeats(next=>{
    for(const p of next.seats) if(selection.has(p.id)){
      p.x=Atlas.number(p.x+dx,-10000,10000);p.y=Atlas.number(p.y+dy,-10000,10000);p.pinned=true;
    }
  });
}
for(const b of $$('[data-move]')) b.onclick=()=>move(...b.dataset.move.split(',').map(n=>+n*Math.max(state.radius/2,1)));
$('#seatPicker').onchange=e=>choose(e.target.value?[e.target.value]:[]);
$('#selectGroup').onclick=()=>{
  const first=state.seats.find(p=>selection.has(p.id));
  const g=first?first.g:($('#seatGroup').value||null);
  choose(state.seats.filter(p=>p.g===g).map(p=>p.id));
};
$('#clearSelection').onclick=()=>choose([]);
function syncArrange(){
  for(const el of [$('#arrangeMode'),$('#arrangeFloat')]){
    el.setAttribute('aria-pressed',String(arrange));
    el.title=arrange?'手排模式已开：按住席位即可拖动，再点一次关闭':'手排模式已关：点选、框选可用，席位不会被拖动';
  }
  $('#arrangeFloat').textContent=arrange?'✋ 手排 · 开':'✋ 手排';
}
function toggleArrange(){
  arrange=!arrange;syncArrange();
  note(arrange?'手排模式已开：按住席位拖动，点空白处仍可框选。':'手排模式已关：席位不会被拖动。');
  if(arrange&&activeTab!=='layout')note('手排只在「排座」标签页生效。');
}
$('#arrangeMode').onclick=toggleArrange;
$('#arrangeFloat').onclick=toggleArrange;
$('#toggleBox').onclick=()=>{tool=tool==='box'?'':'box';render();};
$('#drawRow').onclick=()=>{tool=tool==='row'?'':'row';render();};
$('#rebuild').onclick=()=>askReflow(Atlas.clone(state),'重新排座会按照分组顺序和自动布局重新生成座位。',true);
$('#swapSeats').onclick=()=>{
  if(selection.size!==2){note('按住 Shift 或框选，选中正好两个座位。');return;}
  editSeats(next=>{
    const [a,b]=next.seats.filter(p=>selection.has(p.id));
    for(const k of ['g','name','district']) [a[k],b[k]]=[b[k],a[k]];
    a.pinned=b.pinned=true;
  });
};
$('#addSeat').onclick=()=>editSeats(next=>{
  const p=Atlas.seat(0,next.seats.length?Math.max(...next.seats.map(p=>p.y))+next.radius*3:0);
  next.seats.push(p);selection=new Set([p.id]);next.showVacant=true;
});
$('#insertRow').onclick=()=>{
  const n=Math.max(1,Atlas.count($('#rowSize').value,100));
  if(state.seats.length+n>Atlas.MAX){note('最多支持 5000 席。');return;}
  const d=state.radius*2.7;
  const y=state.seats.length?Math.max(...state.seats.map(p=>p.y))+d:0;
  editSeats(next=>{
    const seats=Array.from({length:n},(_,i)=>Atlas.seat((i-(n-1)/2)*d,y));
    next.seats.push(...seats);next.showVacant=true;selection=new Set(seats.map(p=>p.id));
  });
};
$('#removeSeat').onclick=()=>{
  if(!selection.size)return;
  editSeats(next=>{
    const removed=new Map();
    next.seats=next.seats.filter(p=>{
      if(selection.has(p.id)&&p.g!==null)removed.set(p.g,(removed.get(p.g)||0)+1);
      return !selection.has(p.id);
    });
    for(const g of next.groups){
      const n=removed.get(g.id)||0;
      if(n)g.total=Math.max(0,g.total-n);
    }
  });
};
$('#renameSeat').onclick=()=>{
  if(selection.size!==1){note('请选择一个座位。');return;}
  if(state.seats.find(p=>selection.has(p.id)).g===null){note('请先为该座位分配分组。');return;}
  const name=$('#seatName').value;
  const district=$('#seatDistrict').value;
  editSeats(next=>Object.assign(next.seats.find(p=>selection.has(p.id)),{name,district,pinned:true}));
};
$('#assignSeats').onclick=()=>{
  const id=$('#seatGroup').value||null;
  if(!selection.size){note('请先选择座位。');return;}
  let blocked=0;
  editSeats(next=>{
    const used=Atlas.occupied(next.seats);
    const groups=new Map(next.groups.map(g=>[g.id,g]));
    const night=Atlas.nightOn(next), ni=night?Atlas.nightInfo(next):null;
    const cap=night?Math.max(0,ni.chamber-ni.recount):Infinity;
    let totalSum=Atlas.groupsTotal(next.groups);
    for(const p of next.seats) if(selection.has(p.id)&&p.g!==id){
      const old=groups.get(p.g), target=groups.get(id);
      const grow=target&&target.total<=(used.get(id)||0);
      const delta=(grow?1:0)-(old?1:0);
      if(night&&totalSum+delta>cap){blocked++;continue;}
      if(old){old.total=Math.max(0,old.total-1);totalSum--;}
      if(grow){target.total++;totalSum++;}
      used.set(id,(used.get(id)||0)+1);
      p.g=id;p.pinned=true;
      if(!id){p.name='';p.district='';}
    }
  });
  if(blocked)note(`开票模式下已达到全院上限，${blocked} 个座位未改派。`);
};
$('#placePending').onclick=()=>{
  if(!proof.missing){note('没有待放置席位。');return;}
  if(!state.seats.some(p=>p.g===null&&(!selection.size||selection.has(p.id)))){note('没有可用空位，请取消选择或先添加空位。');return;}
  editSeats(next=>Atlas.fill(next,selection.size?selection:null));
};

const box=$('#proof');
function svgPoint(e){
  const svg=$('#out svg');
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
}
box.onpointerdown=e=>{
  if(e.button!==0||!e.target.closest('svg'))return;
  const id=e.target.closest('[data-seat]')?.dataset.seat,p=svgPoint(e);
  if(p.y<proof.chartY-9||p.y>proof.chartBottom+5)return;
  const pr=box.getBoundingClientRect();
  cardAnchor={x:e.clientX-pr.left+14,y:e.clientY-pr.top+16};
  if(activeTab!=='layout'){
    if(id)choose(e.shiftKey?(selection.has(id)?[...selection].filter(v=>v!==id):[...selection,id]):[id]);
    else if(selection.size)choose([]);
    return;
  }
  if(!tool&&id&&e.shiftKey){choose(selection.has(id)?[...selection].filter(v=>v!==id):[...selection,id]);return;}
  e.preventDefault();box.focus({preventScroll:true});
  if(id&&!tool){
    if(!selection.has(id))choose([id]);
    if(!arrange)return;
  }
  const mode=tool||(id?'move':'select');
  const svg=$('#out svg'), mark=document.createElementNS(svg.namespaceURI,tool==='row'?'line':'rect');
  mark.setAttribute('stroke','#963a26');mark.setAttribute('stroke-width','2');mark.setAttribute('pointer-events','none');
  mark.setAttribute('fill','#963a2622');
  if(tool||mode==='select')svg.append(mark);
  drag={id:e.pointerId,p,mark,mode,scale:proof.scale,ox:proof.ox,oy:proof.oy};
  box.setPointerCapture(e.pointerId);
};
box.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const p=svgPoint(e), a=drag.p, dx=p.x-a.x,dy=p.y-a.y;
  if(drag.mode==='row')for(const [k,v] of Object.entries({x1:a.x,y1:a.y,x2:p.x,y2:p.y}))drag.mark.setAttribute(k,v);
  else if(drag.mode==='box'||drag.mode==='select')for(const [k,v] of Object.entries({x:Math.min(a.x,p.x),y:Math.min(a.y,p.y),width:Math.abs(dx),height:Math.abs(dy)}))drag.mark.setAttribute(k,v);
  else for(const el of $$('[data-seat]'))if(selection.has(el.dataset.seat))el.setAttribute('transform',`translate(${dx} ${dy})`);
};
box.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  const p=svgPoint(e), {p:a,mode,scale,ox,oy}=drag;drag=null;
  const dx=p.x-a.x,dy=p.y-a.y;
  if(mode==='select'){
    if(Math.hypot(dx,dy)<4){choose([]);render();return;}
    const hits=[...proof.pos].filter(([,v])=>v.x>=Math.min(a.x,p.x)&&v.x<=Math.max(a.x,p.x)&&v.y>=Math.min(a.y,p.y)&&v.y<=Math.max(a.y,p.y));
    choose(hits.map(([id])=>id));return;
  }
  if(mode==='row'){
    const n=Math.max(1,Atlas.count($('#rowSize').value,100));
    if(state.seats.length+n>Atlas.MAX){render();note('最多支持 5000 席。');return;}
    if(n>1&&Math.hypot(dx,dy)<Math.max(8,(n-1)*state.radius*1.8*scale)){render();note('线太短，座位会重叠。请拉长，或减少每排座位数。');return;}
    tool='';
    editSeats(next=>{
      const ids=[];
      for(let i=0;i<n;i++){const t=n===1?0:i/(n-1), p=Atlas.seat((a.x+t*dx-ox)/scale,(a.y+t*dy-oy)/scale);next.seats.push(p);ids.push(p.id);}
      next.showVacant=true;selection=new Set(ids);
    });
  }else if(mode==='box'){
    const hits=[...proof.pos].filter(([,v])=>v.x>=Math.min(a.x,p.x)&&v.x<=Math.max(a.x,p.x)&&v.y>=Math.min(a.y,p.y)&&v.y<=Math.max(a.y,p.y));
    tool='';choose(hits.map(([id])=>id));
  }else if(Math.hypot(dx,dy)>2) move(dx/scale,dy/scale);
  else render();
};
box.onpointercancel=()=>{drag=null;render();};
box.onkeydown=e=>{
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(activeTab==='layout'&&directions[e.key]&&selection.size){e.preventDefault();move(...directions[e.key].map(n=>n*Math.max(state.radius*(e.shiftKey?2:.5),1)));}
};

const blob=(text,type)=>new Blob([text],{type});
function download(file,extension,name=state.title){
  const href=URL.createObjectURL(file), a=document.createElement('a');
  a.href=href;a.download=((name||'parliament').replace(/[\\/:*?"<>|\s]+/g,'_').replace(/[\x00-\x1f\x7f]/g,'').replace(/^\.+/,'')||'parliament')+'.'+extension;
  a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
}
$('#saveJson').onclick=()=>download(blob(JSON.stringify(state,null,2),'application/json'),'json');
$('#loadJson').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>5_000_000)throw Error('项目文件大于 5 MB。');
    const next=Atlas.normalize(JSON.parse(await file.text()));
    if(next.view==='real')next.modified=true;
    commit(next,{dirty:false});note('已载入项目文件。');
  }catch(error){note('无法载入项目：'+error.message);}
};
$('#openExport').onclick=()=>{$('#exportStatus').textContent='';dimensions();$('#exportDialog').showModal();};
window.addEventListener('afterprint',()=>$('#printHost').replaceChildren());
for(const button of $$('[data-export]')) button.onclick=async()=>{
  const target=button.dataset.export, buttons=$$('[data-export]'), status=$('#exportStatus'), s=Atlas.clone(state);
  buttons.forEach(b=>b.disabled=true);
  status.textContent='正在准备作品和网页字体…';
  let objectUrl;
  try{
    await document.fonts.ready;
    const exported=Proof.render(s,{baseline:baselineMap(s)});
    const {svg,fallback}=await Proof.embedded(exported);
    if(target==='svg')download(blob(svg,'image/svg+xml'),'svg',s.title);
    else if(target==='pdf'){
      $('#printHost').innerHTML=svg;
      const paper=document.createElement('style');
      paper.textContent=`@page{size:${exported.width+48}px ${exported.height+48}px;margin:24px}`;
      $('#printHost').append(paper);
      // The print-only SVG is hidden on screen, so explicitly prime its fonts.
      await Promise.allSettled([...exported.texts].map(([k,chars])=>document.fonts.load(`${Proof.fonts[k][2]} 20px ${Proof.family(k)}`,[...chars].join(''))));
      window.print();
    }else{
      const image=new Image();
      objectUrl=URL.createObjectURL(blob(svg,'image/svg+xml'));image.src=objectUrl;await image.decode();
      const canvas=document.createElement('canvas');
      canvas.width=Math.round(exported.width*s.scale);canvas.height=Math.round(exported.height*s.scale);
      const ctx=canvas.getContext('2d');
      if(!ctx)throw Error('浏览器无法分配该尺寸的画布，请降低倍率。');
      ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1,1);
      if(!ctx.getImageData(0,0,1,1).data[3])throw Error('位图超出浏览器上限（约 2.5 亿像素或单边 32767px）。请降低倍率，或改用 SVG / PDF 矢量导出。');
      ctx.clearRect(0,0,1,1);
      if(target==='jpg'){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);}
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const type='image/'+(target==='jpg'?'jpeg':'png');
      const file=await new Promise(resolve=>canvas.toBlob(resolve,type,.95));
      if(!file||file.type!==type)throw Error('浏览器无法生成此格式。');
      download(file,target,s.title);
    }
    status.textContent=fallback?'已生成；部分网页字体未能嵌入，导出可能使用替代字形。':target==='pdf'?'在打印窗口选择「另存为 PDF」。':'已生成文件。';
  }catch(error){status.textContent='导出失败：'+error.message;}
  finally{if(objectUrl)URL.revokeObjectURL(objectUrl);buttons.forEach(b=>b.disabled=false);}
};
sync();render();
