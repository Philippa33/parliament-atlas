// 宣传图共用:用应用自身的渲染引擎生成真实产品图。
'use strict';
const presets=new Map((window.PARLIAMENT_PRESETS||[]).map(p=>[p.id,p]));
const official=window.ATLAS_SOURCES||{};
for(const [id,entry] of Object.entries(official)) if(!presets.has(id) && entry.preset) presets.set(id,entry.preset);

function versions(id){
  const p=presets.get(id);
  if(!p)return [];
  const entry=official[id]||{};
  return [entry.election&&['election',entry.election],entry.current&&['current',entry.current],!entry.replace&&['reference',p]].filter(Boolean);
}
function fromPreset(id,version,view='diagram'){
  const p=presets.get(id), list=versions(id);
  const [snapshot,data]=list.find(([v])=>v===version)||list[0];
  const groups=data.parties.map(([name,total,color,side,coalition],i)=>({id:'p'+i,name,total,color,side,coalition:!!coalition}));
  const defaults={us_house:'split',us_senate:'split',au_hor:'horseshoe',au_senate:'horseshoe',nz_hor:'horseshoe',br_chamber:'classroom'};
  const real=view==='real'&&data.seats;
  const s=Atlas.normalize({...Atlas.defaults,...data,groups,layout:defaults[id]||data.layout||p.layout,title:p.title,preset:id,snapshot,modified:false,view:real?'real':'diagram'});
  if(real){
    s.view='real';
    if(data.radius)s.radius=data.radius;
    s.seats=data.seats.map(([id,x,y,i,name,district])=>({id:String(id),x,y,g:i===null?null:'p'+i,name:name||'',district:district||''}));
  }
  return s;
}
function proofInto(selector,state){
  const proof=Proof.render(state);
  document.querySelector(selector).innerHTML=proof.svg;
  return proof;
}
