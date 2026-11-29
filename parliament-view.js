'use strict';
const Proof = (() => {
  // [字族, 显示名, 字重, 通用回退, 分组] —— 西文字体回退到思源宋体以覆盖汉字。
  const fonts = {
    brush:['Ma Shan Zheng','马善政 · 毛笔楷书',400,'serif','hand'],
    script:['Zhi Mang Xing','志莽行书 · 毛笔行草',400,'serif','hand'],
    cao:['Liu Jian Mao Cao','刘兵克 · 毛草',400,'serif','hand'],
    longcang:['Long Cang','龙藏 · 手写行楷',400,'serif','hand'],
    xiaowei:['ZCOOL XiaoWei','站酷小薇 · 细宋风',400,'serif','cnserif'],
    song:['Noto Serif SC','思源宋体 · 报刊衬线',700,'serif','cnserif'],
    songtc:['Noto Serif TC','思源宋体 · 繁体衬线',700,'serif','cnserif'],
    wenkai:['LXGW WenKai TC','霞鹜文楷 · 楷体',400,'serif','cnserif'],
    serifjp:['Noto Serif JP','思源宋体 · 日文衬线',700,'serif','cnserif'],
    sans:['Noto Sans SC','思源黑体 · 清晰易读',400,'sans-serif','cnsans'],
    kuaile:['ZCOOL KuaiLe','站酷快乐体 · 美术',400,'sans-serif','cnsans'],
    huangyou:['ZCOOL QingKe HuangYou','站酷庆科黄油体 · 美术',400,'sans-serif','cnsans'],
    maguntia:['UnifrakturMaguntia','哥特 · 美因茨黑体',400,'serif','goth'],
    frakturcook:['UnifrakturCook','哥特 · 库克粗黑体',700,'serif','goth'],
    pirata:['Pirata One','哥特 · 海盗体',400,'serif','goth'],
    grenze:['Grenze Gotisch','哥特 · 格伦茨',400,'serif','goth'],
    fruktur:['Fruktur','哥特 · 弗卢克图尔',400,'serif','goth'],
    germania:['Germania One','哥特 · 日耳曼',400,'serif','goth'],
    medieval:['MedievalSharp','中世纪 · 尖角手抄体',400,'serif','goth'],
    cinzel:['Cinzel','罗马碑刻 · Cinzel',400,'serif','classic'],
    forum:['Forum','罗马铭文 · Forum',400,'serif','classic'],
    marcellus:['Marcellus','罗马衬线 · Marcellus',400,'serif','classic'],
    cardo:['Cardo','拉丁古典 · Cardo',400,'serif','classic'],
    uncial:['Uncial Antiqua','安色尔古体 · Uncial',400,'serif','classic'],
    fell:['IM Fell English','英伦古印刷 · Fell',400,'serif','classic'],
    oldstandard:['Old Standard TT','老式标准衬线',400,'serif','classic'],
    garamond:['EB Garamond','法式加拉蒙 · Garamond',400,'serif','laserif'],
    cormorant:['Cormorant Garamond','细衬线 · Cormorant',400,'serif','laserif'],
    playfair:['Playfair Display','现代衬线 · Playfair',700,'serif','laserif'],
    spectral:['Spectral','光谱衬线 · Spectral',400,'serif','laserif'],
  };
  const fontGroups={hand:'中文 · 毛笔手写',cnserif:'中文 · 宋体报刊',cnsans:'中文 · 黑体美术',goth:'西文 · 哥特黑体',classic:'西文 · 古典拉丁',laserif:'西文 · 报刊衬线'};
  const family=k=>`'${fonts[k][0]}',`+(['goth','classic','laserif'].includes(fonts[k][4])?`'Noto Serif SC',serif`:fonts[k][3]);
  const xml=v=>String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]||''));
  const f=n=>Math.round(n*1000)/1000;
  const ctx=document.createElement('canvas').getContext('2d');
  const groupOrder=['gov','opp','cross','speaker'];
  const sideColors=['#a13c2e','#356a75','#6d8053','#8c6b37'];
  const titleOf=p=>[p.id,p.name,p.district].filter(Boolean).join(' · ');

  function render(s,{selection=new Set(),editing=false,baseline=null}={}) {
    const width=900, pad=48, cw=width-2*pad;
    const news=s.template!=='chart', brief=s.template==='brief';
    const isDark=!s.transparent && [1,3,5].reduce((v,p,i)=>v+parseInt(s.bg.slice(p,p+2),16)*[.299,.587,.114][i],0)<135;
    const ink=isDark?'#fffaf0':'#232a22', muted=isDark?'#e5dfd3':'#596052', accent=isDark?'#ffb79d':'#963a26', line=isDark?'#a39c8b':'#c7baa0';
    const groups=new Map(s.groups.map(g=>[g.id,g]));
    const highlight=s.highlight&&s.groups.some(g=>g.coalition);
    const total=Atlas.groupsTotal(s.groups), majority=Math.floor(total/2)+1;
    const pending=Atlas.pending(s);
    const missing=pending.reduce((n,g)=>n+g.pending,0);
    const districts=new Map();
    const party=g=>groups.get(g);
    const seatStyle=p=>{
      const g=party(p.g);
      if(!g) return {color:isDark?'#a39c8b':'#bdb6a7',name:Atlas.nightOn(s)?'未定 / 重计':'空位',vacant:true};
      if(s.colorBy==='side') return {color:sideColors[groupOrder.indexOf(g.side)],name:Atlas.sides[g.side]};
      if(s.colorBy==='district'){
        const name=p.district || '未标选区';
        if(!districts.has(name)) districts.set(name, name==='未标选区'?'#8a857b':Atlas.colors[districts.size%Atlas.colors.length]);
        return {color:districts.get(name),name};
      }
      return {color:g.color,name:g.name};
    };
    const seats=s.seats.filter(p=>s.showVacant || p.g!==null);
    // 开票状态逐席推导：同组内按座位顺序，前 certified 席为正式确认，其后为媒体已判，末尾为未改选。
    const night=Atlas.nightOn(s), detailed=s.night==='detailed';
    const seatLevelStatus=night&&!s.manual&&s.view!=='real';
    const ni=night?Atlas.nightInfo(s):null;
    const statusById=new Map();
    if(night){
      const counters=new Map();
      let nulls=0;
      for(const p of s.seats){
        const g=party(p.g);
        if(!g){
          statusById.set(p.id,nulls<(s.recount||0)?'recount':'open');
          nulls++;continue;
        }
        if(seatLevelStatus){
          const i=counters.get(p.g)||0;counters.set(p.g,i+1);
          const called=g.total-Math.min(g.held||0,g.total);
          const certified=detailed?Math.min(g.certified||0,called):called;
          statusById.set(p.id,i<certified?'certified':i<called?'media':'held');
        }
      }
    }
    const counts=new Map();
    for(const p of seats){
      const {color,name,vacant}=seatStyle(p);
      const key=vacant?null:s.colorBy==='party'?p.g:name;
      if(!counts.has(key)) counts.set(key,{name,color,total:0});
      counts.get(key).total++;
    }
    let y=news?55:41;
    const content=[], texts=new Map();
    const add=t=>content.push(t);
    function label(value,x,baseline,opts={}) {
      if(!value) return;
      const {size=18,font=s.bodyFont,fill=ink,anchor='start',spacing=0}=opts;
      if(!texts.has(font)) texts.set(font,new Set());
      for(const c of value) texts.get(font).add(c);
      add(`<text x="${f(x)}" y="${f(baseline)}" font-size="${f(size)}" font-family="${family(font)}" font-weight="${fonts[font][2]}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}" xml:space="preserve">${xml(value)}</text>`);
    }
    function wrap(value,maxWidth,size,font) {
      ctx.font=`${fonts[font][2]} ${size}px ${family(font)}`;
      const token = p=>p.match(/[A-Za-z0-9À-ÖØ-öø-ÿ'’-]+|[^\r\n]/gu)||[];
      return value.split(/\r?\n/).flatMap(p=>{
        const rows=[]; let row='';
        for(const word of token(p)){
          if(ctx.measureText(row+word).width<=maxWidth) {row+=word;continue;}
          if(row.trim()) rows.push(row.trimEnd());
          row=word.trimStart();
          if(ctx.measureText(row).width>maxWidth){
            let piece='';
            for(const c of row) {if(piece && ctx.measureText(piece+c).width>maxWidth){rows.push(piece);piece='';}piece+=c;}
            row=piece;
          }
        }
        rows.push(row.trimEnd());
        return rows;
      });
    }
    function paragraph(value,{size=18,font=s.bodyFont,fill=ink,x=pad,max=cw,leading=1.48,anchor='start',maxRows=Infinity}={}) {
      if(!value) return;
      wrap(value,max,size,font).slice(0,maxRows).forEach(t=>{label(t,x,y+size,{size,font,fill,anchor});y+=size*leading;});
    }
    function rule(at=y,color=line,weight=1){add(`<path d="M${pad} ${f(at)}H${width-pad}" fill="none" stroke="${color}" stroke-width="${weight}"/>`);}
    if(news){
      rule(y-25,accent,5);
      if(s.brand)label(s.brand,pad,y,{size:17,fill:accent,spacing:2});
      if(s.brandRight)label(s.brandRight,width-pad,y,{size:13,fill:muted,anchor:'end',spacing:1.5});
      y+=21;
    }else{
      if(s.brand)label(s.brand,pad,y,{size:14,fill:accent,spacing:2});
      y+=19;
    }
    paragraph(s.title||'未命名议会',{size:news?67:59,font:s.titleFont,leading:1.18});
    y+=7;
    paragraph(s.subtitle,{size:18,fill:muted});
    if(news && s.lead){y+=12;paragraph(s.lead,{size:23});}
    y+=13;
    rule();
    y+=36;
    const mode=s.modeText||(s.modified?'自定义（非官方）':s.view==='real'?'官方实座快照':s.preset==='demo'?'虚构示例':s.snapshot==='reference'?'参考资料 · 席位示意图':'席位示意图');
    label(mode,pad,y,{size:16,fill:accent});
    y+=8;
    if(s.asOf) {
      paragraph(s.asOf,{size:14,fill:muted});
      y+=6;
    } else y+=6;
    if(news && s.showMajority){
      const bigTotal=night?ni.chamber:total, bigMajority=night?ni.majority:majority;
      label(String(bigTotal),pad,y+46,{size:49,font:'song'});
      label(night?'全院席位总数':'席位总数',pad,y+70,{size:15,fill:muted});
      if(bigTotal){
        label(String(bigMajority),pad+190,y+46,{size:49,font:'song'});
        label((night?'按全院':'按图示')+'总席位计算的过半数',pad+190,y+70,{size:15,fill:muted});
      }
      if(night){
        label(String(ni.decided),pad+380,y+46,{size:49,font:'song'});
        label('已判定（含未改选 '+ni.held+'）',pad+380,y+70,{size:15,fill:muted});
        y+=90;
        const left=ni.undecided+ni.recount;
        if(left)label(`未定 ${ni.undecided} 席`+(ni.recount?` · 重计/异议 ${ni.recount} 席`:'')+' · 净增减为暂计',pad,y,{size:16,fill:accent});
        else label('全部席位已判定',pad,y,{size:16,fill:accent});
        y+=24;
      }else y+=90;
    }
    const pos=new Map();
    let scale=1, ox=width/2, oy=y+100;
    const chartY=y, drawSeats=seats.length?seats:s.seats;
    if(drawSeats.length){
      const R=s.radius;
      const xs=drawSeats.map(p=>p.x), ys=drawSeats.map(p=>p.y);
      const minX=Math.min(...xs)-R,maxX=Math.max(...xs)+R,minY=Math.min(...ys)-R,maxY=Math.max(...ys)+R;
      const xSpan=maxX-minX,ySpan=maxY-minY;
      scale=Math.min((cw-16)/xSpan,(news?540:475)/ySpan,24/R);
      const plotH=Math.max(ySpan*scale,116);
      ox=(width-xSpan*scale)/2-minX*scale;
      oy=y+(plotH-ySpan*scale)/2-minY*scale;
      const rr=R*scale*s.size;
      y+=plotH;
      add(`<g aria-label="席位">`);
      for(const p of seats){
        const x=f(p.x*scale+ox),cy=f(p.y*scale+oy), style=seatStyle(p);
        pos.set(p.id,{x,y:cy,rr});
        const selected=selection.has(p.id);
        const st=statusById.get(p.id);
        let stroke=null,strokeWidth=null,strokeDash=null,hollow=false;
        if(selected){stroke=accent;strokeWidth=2.6;}
        else if(style.vacant){stroke=line;strokeWidth=1.25;}
        if(st==='media'){hollow=true;if(!selected){stroke=style.color;strokeWidth=1.8;}strokeDash='3 2';}
        else if(st==='held'){hollow=true;if(!selected){stroke=style.color;strokeWidth=1.5;}}
        else if(st==='recount'){if(!selected){stroke='#c08237';strokeWidth=1.8;}strokeDash='3 2';}
        let attrs=`${` data-seat="${xml(p.id)}"`} fill="${style.vacant||hollow?'none':style.color}"`;
        if(stroke)attrs+=` stroke="${stroke}" stroke-width="${strokeWidth}"`;
        if(strokeDash)attrs+=` stroke-dasharray="${strokeDash}"`;
        if(highlight&&!party(p.g)?.coalition&&!style.vacant)attrs+=' opacity=".35"';
        const statusNames={certified:detailed?'正式确认':'已判定',media:'媒体已判 · 未确认',held:'未改选',recount:'重计 / 异议',open:'未判定'};
        const title=`<title>${xml([...new Set([titleOf(p),party(p.g)?.name,style.name,st&&statusNames[st]].filter(Boolean))].join(' · '))}</title>`;
        if(s.shape==='circle') add(`<circle cx="${x}" cy="${cy}" r="${f(rr)}"${attrs}>${title}</circle>`);
        else add(`<rect x="${f(x-rr)}" y="${f(cy-rr)}" width="${f(rr*2)}" height="${f(rr*2)}" rx="${s.shape==='rounded'?f(rr*.45):0}"${attrs}>${title}</rect>`);
      }
      if(s.showNames) for(const p of seats) {
        const {x,y}=pos.get(p.id);
        const t=p.name && rr>=12 ? [...p.name].slice(0,10).join('') : p.id.replace(/^s(?=\d)/,'');
        if(rr>=3.5) label(t,x,y+Math.min(rr*.36,5),{size:Math.min(rr*.92,t.length>4?9:12),fill:seatStyle(p).vacant?muted:colorText(seatStyle(p).color),anchor:'middle'});
      }
      if(s.showCenter && s.view!=='real' && !s.manual && ['hemicycle','split','circle'].includes(s.layout) && total){
        const fs=Math.min(33,Math.max(12,Math.abs(scale*(s.layout==='split'?s.aisle*7+12:12))));
        label(String(night?ni.chamber:total),ox,oy+(s.layout==='circle'?fs*.33:-6),{size:fs,font:'song',anchor:'middle'});
      }
      add('</g>');
    }else{
      add(`<rect x="${pad}" y="${f(y)}" width="${cw}" height="150" rx="8" fill="none" stroke="${line}" stroke-dasharray="5 5"/>`);
      label('暂无座位 · 添加分组或手动画一排',width/2,y+80,{size:20,fill:muted,anchor:'middle'});
      y+=150;
    }
    const chartBottom=y;
    y+=32;
    if(!news && s.showMajority){label(night?`全院席位 ${ni.chamber}  ·  过半 ${ni.majority}`:`总席位 ${total}  ·  图示过半 ${total?majority:'—'}`,pad,y,{size:17});y+=19;}
    if(missing){paragraph(`待放置 ${missing} 席：${pending.map(g=>g.name+' '+g.pending).join('、')}`,{size:16,fill:accent});y+=9;}
    if(s.showLegend && counts.size){
      rule(y);
      y+=19;
      const keys=s.colorBy==='party'?[...s.groups.map(g=>g.id),null]:[...counts.keys()];
      let col=0, rowHeight=0;
      const wide=keys.length<=2 ? 2 : 3, column=cw/wide;
      for(const key of keys){
        const item=counts.get(key);
        if(!item) continue;
        const x=pad+column*col;
        add(`<rect x="${f(x)}" y="${f(y+4)}" width="11" height="11" rx="2" fill="${item.color}"/>`);
        const parts=wrap(item.name,column-67,15,s.bodyFont);
        parts.forEach((t,i)=>label(t,x+19,y+15+19*i,{size:15}));
        let countText=String(item.total);
        if(baseline&&key&&baseline.has(key)){
          const base=baseline.get(key);
          if(base!==null&&base!==undefined){
            const delta=item.total-base;
            countText+=delta>0?' +'+delta:delta<0?' −'+(-delta):' ±0';
            if(night&&(ni.undecided+ni.recount))countText+='*';
          }
        }
        ctx.font=`${fonts[s.bodyFont][2]} 15px ${family(s.bodyFont)}`;
        const leaderX1=x+19+ctx.measureText(parts[0]||'').width+7;
        const leaderX2=x+column-12-ctx.measureText(countText).width-7;
        if(leaderX2-leaderX1>14)add(`<path d="M${f(leaderX1)} ${f(y+11)}H${f(leaderX2)}" fill="none" stroke="${line}" stroke-width="1.1" stroke-dasharray="0.5 4.5" stroke-linecap="round"/>`);
        label(countText,x+column-12,y+15,{size:15,anchor:'end',fill:muted});
        rowHeight=Math.max(rowHeight,parts.length*19+7);
        col++;
        if(col===wide){y+=rowHeight;rowHeight=0;col=0;}
      }
      y+=rowHeight+13;
    }
    if(night){
      const items=[];
      items.push(['solid',detailed&&seatLevelStatus?'正式确认':'已判定']);
      if(detailed&&seatLevelStatus)items.push(['media','媒体已判']);
      if(seatLevelStatus&&ni.held)items.push(['held','未改选 '+ni.held]);
      items.push(['open','未判定 '+ni.undecided]);
      if(ni.recount)items.push(['recount','重计/异议 '+ni.recount]);
      if(!seatLevelStatus)items.push(['note','手排/实座视图不逐席区分已判状态']);
      if(baseline&&(ni.undecided+ni.recount))items.push(['note','* 开票中，净增减为暂计']);
      let x=pad;
      ctx.font=`${fonts[s.bodyFont][2]} 14px ${family(s.bodyFont)}`;
      for(const [kind,textValue] of items){
        if(kind==='solid')add(`<circle cx="${f(x+5)}" cy="${f(y+9)}" r="5.5" fill="${muted}"/>`);
        if(kind==='media')add(`<circle cx="${f(x+5)}" cy="${f(y+9)}" r="5.5" fill="none" stroke="${muted}" stroke-width="1.5" stroke-dasharray="3 2"/>`);
        if(kind==='held')add(`<circle cx="${f(x+5)}" cy="${f(y+9)}" r="5.5" fill="none" stroke="${muted}" stroke-width="1.5"/>`);
        if(kind==='open')add(`<circle cx="${f(x+5)}" cy="${f(y+9)}" r="5.5" fill="none" stroke="${line}" stroke-width="1.25"/>`);
        if(kind==='recount')add(`<circle cx="${f(x+5)}" cy="${f(y+9)}" r="5.5" fill="none" stroke="#c08237" stroke-width="1.5" stroke-dasharray="3 2"/>`);
        if(kind==='note')x-=15;
        label(textValue,x+15,y+14,{size:14,fill:muted});
        x+=15+ctx.measureText(textValue).width+26;
      }
      y+=30;
    }
    if(brief && s.article){
      rule(y);y+=17;
      if(s.articleHead){label(s.articleHead,pad,y+19,{size:19,fill:accent});y+=30;}
      else y+=8;
      paragraph(s.article,{size:19});y+=18;
    }
    if(s.sourceText || s.note || s.credit){
      rule(y);y+=13;
      if(s.sourceText){
        if(s.source)add(`<a href="${xml(s.source)}">`);
        paragraph(s.sourceText,{size:14,fill:muted});
        if(s.source)add('</a>');
      }
      if(s.note){if(s.sourceText)y+=4;paragraph(s.note,{size:13,fill:muted});}
      if(s.credit)paragraph(s.credit,{size:14,fill:muted});
    }
    const height=Math.ceil(Math.max(news?1000:460,y+40));
    const shape=s.transparent?'':`<rect width="${width}" height="${height}" fill="${s.bg}"/>`;
    const root=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${xml(s.title||'议席图')}"${editing?' class="is-editing"':''}>`;
    return {svg:root+shape+content.join('')+'</svg>',width,height,texts,pos,scale,ox,oy,chartY,chartBottom,total,majority,missing,night:ni};
  }
  function colorText(hex) {
    const v=[1,3,5].reduce((n,i,j)=>n+parseInt(hex.slice(i,i+2),16)*[.299,.587,.114][j],0);
    return v>145?'#202823':'#ffffff';
  }
  const toData=blob=>new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);
  });
  const cache=new Map();
  // 兼容不支持 AbortSignal.timeout 的浏览器。
  const timeout=ms=>{
    if(AbortSignal.timeout)return AbortSignal.timeout(ms);
    const ctrl=new AbortController();setTimeout(()=>ctrl.abort(),ms);return ctrl.signal;
  };
  async function subset(key,chars) {
    const [name,,weight]=fonts[key];
    const signature=key+':'+chars;
    if(!cache.has(signature)) cache.set(signature,(async()=>{
      const url=new URL('https://fonts.googleapis.com/css2');
      url.search=new URLSearchParams({family:`${name}:wght@${weight}`,text:chars,display:'swap'});
      const res=await fetch(url,{signal:timeout(7000)});
      if(!res.ok) throw Error('字体 CSS');
      const css=await res.text(), link=css.match(/url\((https:[^)\s]+)\)/)?.[1];
      if(!link) throw Error('字体资源');
      const file=await fetch(link,{signal:timeout(7000)});
      if(!file.ok) throw Error('字体下载');
      const data=await toData(await file.blob());
      const range=[...chars].map(c=>'U+'+c.codePointAt(0).toString(16)).join(',');
      return `@font-face{font-family:'${name}';font-weight:${weight};src:url('${data}');unicode-range:${range}}`;
    })().catch(error=>{cache.delete(signature);throw error;}));
    return cache.get(signature);
  }
  async function embedded(proof) {
    const pieces=[];
    for(const [key,chars] of proof.texts){
      const unique=[...chars].filter(c=>c.trim()||c===' ').sort();
      for(let i=0;i<unique.length;i+=350) pieces.push(subset(key,unique.slice(i,i+350).join('')));
    }
    const faces=await Promise.allSettled(pieces);
    const css=faces.filter(x=>x.status==='fulfilled').map(x=>x.value).join('');
    return {svg:proof.svg.replace(/^<svg\b[^>]*>/,m=>`${m}<defs><style>${css}</style></defs>`),fallback:faces.some(x=>x.status==='rejected')};
  }
  return {fonts,fontGroups,family,xml,render,embedded,titleOf};
})();
