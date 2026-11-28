'use strict';
const Atlas = (() => {
  const MAX = 5000;
  const Atlas_fonts = ['brush','script','cao','longcang','xiaowei','song','songtc','wenkai','serifjp','sans','kuaile','huangyou','maguntia','frakturcook','pirata','grenze','fruktur','germania','medieval','cinzel','forum','marcellus','cardo','uncial','fell','oldstandard','garamond','cormorant','playfair','spectral'];
  const colors = ['#ad493d','#356a75','#6d8053','#c08237','#755786','#5074a0','#95644e','#557f6f','#bb6586','#7f713b','#725d50','#526584'];
  const sides = {gov:'执政',opp:'反对',cross:'未归入两侧',speaker:'议长'};
  const layouts = ['hemicycle','split','westminster','horseshoe','classroom','circle','grid'];
  const defaults = {title:'',subtitle:'',lead:'',article:'',credit:'',template:'chart',titleFont:'brush',bodyFont:'sans',panelFont:'sans',bg:'#fbf8ef',
    showLegend:true,showMajority:true,showCenter:false,highlight:false,showVacant:true,showNames:false,transparent:false,layout:'hemicycle',rows:0,blocks:3,aisle:2,arc:180,inner:.35,shape:'circle',size:.83,colorBy:'party',
    scale:3,preset:'',snapshot:'',view:'diagram',modified:false,manual:false,radius:8,groups:[],seats:[],source:'',asOf:'',note:'',
    night:'off',chamber:0,recount:0,compare:'off',compareSnapshot:''};
  const clone = value => structuredClone(value);
  const number = (v,lo,hi,fallback=lo) => Number.isFinite(+v) ? Math.min(hi, Math.max(lo,+v)) : fallback;
  const count = (v, hi=MAX) => Math.floor(number(v,0,hi));
  const color = (v,fallback='#777777') => /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
  const text = (v,n=600) => String(v ?? '').slice(0,n);
  const url = v => {
    try {const address=new URL(v);return ['https:','http:'].includes(address.protocol)?address.href:'';}
    catch{return '';}
  };
  const id = () => 'u' + crypto.getRandomValues(new Uint32Array(2)).join('-');
  const groupsTotal = groups => groups.reduce((n,g) => n+g.total,0);
  const seat = (x,y,g=null, sid=id()) => ({id:sid,x,y,g,name:'',district:'',pinned:false});
  const occupied = seats => {
    const totals = new Map();
    for (const {g} of seats) if (g !== null) totals.set(g,(totals.get(g)||0)+1);
    return totals;
  };
  const nightOn = s => s.night === 'simple' || s.night === 'detailed';
  // 图上固定文案的出厂默认：报头随模板变化，清空即隐藏。
  const brandDefault = t => t==='flash'?'议会快讯  /  NEWS FLASH':t==='brief'?'议会观察  /  DATA BRIEF':'议席图志  /  PARLIAMENT ATLAS';
  const brandRightDefault = t => t==='chart'?'':'PARLIAMENT ATLAS';
  // 开票统计：chamber 为全院席数；called = total - held；undecided 含 recount。
  const nightInfo = s => {
    const chamber = Math.max(s.chamber || 0, groupsTotal(s.groups));
    const held = s.groups.reduce((n,g) => n+Math.min(g.held||0,g.total), 0);
    const called = s.groups.reduce((n,g) => n+g.total-Math.min(g.held||0,g.total), 0);
    const recount = Math.min(s.recount||0, Math.max(0, chamber-groupsTotal(s.groups)));
    const undecided = Math.max(0, chamber-groupsTotal(s.groups)-recount);
    return {chamber,held,called,recount,undecided,majority:Math.floor(chamber/2)+1,decided:called+held};
  };
  const pending = s => {
    const used = occupied(s.seats);
    return s.groups.map(g => ({...g,pending:Math.max(0,g.total-(used.get(g.id)||0))})).filter(g => g.pending);
  };

  function reconcile(s) {
    const target = new Map(s.groups.map(g => [g.id,g.total]));
    for (const item of [...s.seats].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned))) {
      if (item.g === null) continue;
      const left = target.get(item.g) || 0;
      if (left) target.set(item.g,left-1);
      else Object.assign(item,{g:null,name:'',district:''});
    }
    return s;
  }

  function automatic(s) {
    const slots = Array.from(s.groups.flatMap(g => Array.from({length:g.total}, () => g))).slice(0,MAX);
    // 开票模式：全院席数大于各党已得席数时，差额生成空位（未判定/重计）。
    if (nightOn(s)) {
      const empty = Math.max(0, nightInfo(s).chamber - slots.length);
      for (let i = 0; i < empty && slots.length < MAX; i++) slots.push(null);
    }
    const n = slots.length, seats=[];
    if (!n) return {seats,radius:9};
    const gap = s.aisle * 7, d = 20;
    const push = (x,y,g) => seats.push(seat(x,y,g?g.id:null,'s'+(seats.length+1)));
    const split = (total,weights) => {
      const sum = weights.reduce((a,b)=>a+b,0);
      const exact = weights.map(w=>total*w/sum), result = exact.map(Math.floor);
      const rest = total-result.reduce((a,b)=>a+b,0);
      exact.map((v,i)=>[v-result[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,rest).forEach(([,i])=>result[i]++);
      return result;
    };
    if (s.layout==='horseshoe') {
      const order=['gov','cross','opp'];
      const ring=order.flatMap(side=>slots.filter(g=>(g?g.side:'cross')===side));
      const speaker=slots.filter(g=>g&&g.side==='speaker');
      const rows=Math.min(ring.length,s.rows || Math.max(1,Math.ceil(Math.sqrt(n/7))));
      const r0=Math.max(1,rows*.72)*d+gap/2;
      const length=Math.max(r0*1.9,Math.sqrt(n)*9);
      const radii=Array.from({length:rows},(_,i)=>r0+i*d);
      const amounts=rows?split(ring.length,radii.map(r=>Math.PI*r+length*2)):[];
      const points=[];
      radii.forEach((r,i)=>{
        const pathLength=length*2+Math.PI*r;
        for(let j=0;j<amounts[i];j++){
          const t=(j+.5)/amounts[i], l=t*pathLength;
          const a=(l-length)/r;
          const x=l<length?-r:l>pathLength-length?r:-r*Math.cos(a);
          const y=l<length?l:l>pathLength-length?pathLength-l:length+r*Math.sin(a);
          points.push({x,y,t});
        }
      });
      points.sort((a,b)=>a.t-b.t).forEach((p,i)=>push(p.x,p.y,ring[i]));
      speaker.forEach((g,i)=>push(0,-d*(1+i),g));
    } else if (s.layout==='westminster') {
      const upper=slots.filter(g=>g&&g.side==='gov');
      const lower=slots.filter(g=>g&&g.side==='opp');
      const cross=slots.filter(g=>!g||g.side==='cross');
      const speakers=slots.filter(g=>g&&g.side==='speaker');
      const longest=Math.max(upper.length,lower.length,1);
      const rows=s.rows || Math.max(2,Math.ceil(Math.sqrt(longest/3)));
      const cols=Math.ceil(longest/rows);
      const middle=d+gap;
      for (const [side,list] of [[-1,upper],[1,lower]]) list.forEach((g,i)=>{
        const col=Math.floor(i/rows), row=i%rows;
        const cut=Math.min(s.blocks,cols);
        push(col*d+Math.floor(col*cut/cols)*gap,side*(middle/2+row*d),g);
      });
      const edge=cols*d+(Math.min(s.blocks,cols)-1)*gap+middle/2;
      const across=Math.max(1,Math.floor(middle/d));
      cross.forEach((g,i)=>{
        const band=Math.floor(i/across), step=i%across;
        const width=Math.min(across,cross.length-band*across);
        push(edge+band*d,(step-(width-1)/2)*d,g);
      });
      speakers.forEach((g,i)=>push(-d*(2+i),0,g));
    } else if (s.layout==='grid' || s.layout==='classroom') {
      const rows=Math.min(n,s.rows || Math.ceil(Math.sqrt(n/2.5)));
      const cols=Math.ceil(n/rows);
      const blocks=s.layout==='grid'?1:Math.min(s.blocks,cols);
      slots.forEach((g,i)=>{
        const col=i%cols, row=Math.floor(i/cols);
        push(col*d+Math.floor(col*blocks/cols)*gap,row*d,g);
      });
    } else {
      const circle=s.layout==='circle', arc=circle ? Math.PI*2 : s.arc*Math.PI/180;
      const rows=Math.min(n,s.rows || Math.max(1,Math.ceil(Math.sqrt(n/(circle?10:5)))));
      const radii=Array.from({length:rows},(_,i)=>(Math.max(1,rows*s.inner/(1-s.inner))+i)*d);
      const amounts=split(n,radii);
      const points=[];
      for (let row=0;row<rows;row++) {
        const r=radii[row], m=amounts[row];
        for (let i=0;i<m;i++) {
          const t=m===1 ? .5 : circle ? (i+.5)/m : i/(m-1);
          const a=(t-.5)*arc;
          const x=r*Math.sin(a);
          const extra=s.layout==='split' ? (t<.5?-1:1)*gap : 0;
          points.push({x:x+extra,y:-r*Math.cos(a),t,row});
        }
      }
      points.sort((a,b)=>a.t-b.t || a.row-b.row).forEach((p,i)=>push(p.x,p.y,slots[i]));
    }
    // Shrink markers if an unusually small row override packs seats together.
    let nearest=d;
    if(seats.length>1){
      const cell=d, grid=new Map();
      for(const p of seats){
        const gx=Math.floor(p.x/cell), gy=Math.floor(p.y/cell);
        for(let ix=gx-1;ix<=gx+1;ix++)for(let iy=gy-1;iy<=gy+1;iy++){
          const bucket=grid.get(ix+','+iy);
          if(!bucket)continue;
          for(const q of bucket){
            const dist=Math.hypot(p.x-q.x,p.y-q.y)||d;
            if(dist<nearest)nearest=dist;
          }
        }
        const key=gx+','+gy;
        if(grid.has(key))grid.get(key).push(p);
        else grid.set(key,[p]);
      }
    }
    return {seats,radius:Math.max(.3,nearest*.46)};
  }

  function rebuild(s) {
    Object.assign(s,automatic(s),{manual:false,view:'diagram'});
    return s;
  }

  function normalize(raw) {
    if (!raw || !Array.isArray(raw.groups || raw.parties)) throw Error('项目没有分组列表。');
    const out={...defaults};
    for (const k of ['title','subtitle','lead','article','credit','brand','brandRight','articleHead','sourceText','modeText','preset','snapshot','asOf','note']) out[k]=text(raw[k],k==='article'?600:360);
    for (const k of ['showLegend','showMajority','showCenter','highlight','showVacant','showNames','transparent','manual','modified']) if (typeof raw[k]==='boolean') out[k]=raw[k];
    for (const [k,choices] of Object.entries({layout:layouts,shape:['circle','rounded','square'],colorBy:['party','district','side'],template:['chart','flash','brief'],view:['diagram','real'],night:['off','simple','detailed'],compare:['off','prev','before','snapshot'],
      titleFont:Atlas_fonts,bodyFont:Atlas_fonts,panelFont:Atlas_fonts})) if(choices.includes(raw[k])) out[k]=raw[k];
    for (const [k,min,max] of [['rows',0,60],['blocks',1,12],['aisle',0,8],['arc',90,340],['inner',.1,.7],['size',.35,1],['scale',1,16],['radius',.1,100],['chamber',0,MAX],['recount',0,MAX]]) out[k]=number(raw[k] ?? defaults[k],min,max,defaults[k]);
    out.chamber=Math.floor(out.chamber);out.recount=Math.floor(out.recount);
    out.compareSnapshot=text(raw.compareSnapshot,80);
    out.rows=Math.floor(out.rows);out.blocks=Math.floor(out.blocks);
    out.source=url(raw.source);
    out.bg=color(raw.bg,defaults.bg);
    if(raw.brand===undefined)out.brand=brandDefault(out.template);
    if(raw.brandRight===undefined)out.brandRight=brandRightDefault(out.template);
    if(raw.articleHead===undefined)out.articleHead='背景与解读';
    if(raw.sourceText===undefined)out.sourceText=out.source?'数据来源：'+new URL(out.source).hostname:'';
    const ids=new Set();
    out.groups=(raw.groups||raw.parties).slice(0,500).map((g,i)=>{
      const key=text(g?.id||'p'+i,70), gId=!ids.has(key)?key:id();
      ids.add(gId);
      const base={id:gId,name:text(g?.name||'未命名',100),total:count(g?.total ?? g?.seats),color:color(g?.color,colors[i%colors.length]),side:Object.hasOwn(sides,g?.side)?g.side:'cross',coalition:!!g?.coalition};
      base.held=Math.min(count(g?.held||0),base.total);
      base.certified=Math.min(count(g?.certified||0),base.total-base.held);
      base.prev=(g?.prev!=null&&g?.prev!==''&&Number.isFinite(+g.prev))?count(g.prev):null;
      base.before=(g?.before!=null&&g?.before!==''&&Number.isFinite(+g.before))?count(g.before):null;
      return base;
    });
    if(groupsTotal(out.groups)>MAX) throw Error('席数上限为 5000。');
    if(out.night!=='off'){
      const gt=groupsTotal(out.groups);
      out.chamber=Math.max(out.chamber,gt);
      out.recount=Math.min(out.recount,Math.max(0,out.chamber-gt));
    }
    const seen=new Set();
    if(Array.isArray(raw.seats) && raw.seats.length<=MAX) out.seats=raw.seats.filter(p=>p && Number.isFinite(p.x) && Number.isFinite(p.y)).map((p,i)=>{
      const key=text(p.id||'s'+i,70), sId=seen.has(key)?id():key;seen.add(sId);
      return {...seat(number(p.x,-10000,10000),number(p.y,-10000,10000),ids.has(p.g)?p.g:null,sId), name:text(p.name,100),district:text(p.district,100),pinned:!!p.pinned};
    });
    if(out.manual || out.view==='real') return reconcile(out);
    return rebuild(out);
  }

  function fill(s, ids=null) {
    const queue=pending(s).flatMap(g=>Array(g.pending).fill(g.id));
    let head=0;
    for(const p of s.seats) if(p.g===null && (!ids || ids.has(p.id)) && head<queue.length) p.g=queue[head++];
    return s;
  }

  return {MAX,colors,sides,defaults,clone,number,count,color,text,url,id,groupsTotal,seat,pending,occupied,reconcile,automatic,rebuild,normalize,fill,nightOn,nightInfo,brandDefault,brandRightDefault};
})();
