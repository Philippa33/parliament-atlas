'use strict';
(() => {
  const data=window.ATLAS_SEAT_DATA||{};
  const base=Object.fromEntries((window.PARLIAMENT_PRESETS||[]).map(p=>[p.id,p]));
  const record=(subtitle,asOf,source,parties,note='')=>({subtitle,asOf,source,parties,note});
  const current=(...args)=>({current:record(...args)});
  const election=(...args)=>({election:record(...args)});
  window.ATLAS_SOURCES={
    si_dz:{replace:true,preset:{id:'si_dz',group:'欧洲',title:'斯洛文尼亚国民议会',layout:'circle'},
      ...election('2026 年选举 · 90 席','2026-03-22 大选','https://data.ipu.org/parliament/SI/SI-LC01/election/SI-LC01-E20260322/',[
        ['自由运动 GS',29,'#276c91','cross'],['民主党 SDS',28,'#9c731c','cross'],['新斯洛文尼亚等三党联合名单',9,'#458397','cross'],
        ['社会民主党 SD',6,'#b64746','cross'],['洛加尔民主党',6,'#257d74','cross'],['左翼党与 Vesna 联盟',5,'#963f56','cross'],
        ['Resni.ca 公民运动',5,'#755786','cross'],['意大利裔及匈牙利裔保留席',2,'#838272','cross']
      ],'圆环以议场总体形状为参考；点位不代表议员的具体座位。')},
    uk_hc:{replace:true,...election('2024 年大选 · 650 席','2024-07-04 大选','https://commonslibrary.parliament.uk/research-briefings/cbp-10009/',base.uk_hc.parties,'对峙排布用于说明结果，不表示个人在议场中的实际座位。')},
    fr_an:{replace:!!data.fr_an,current:data.fr_an,...election('2024 年立法选举 · 577 席','2024-06-30 / 2024-07-07 大选','https://www.archives-resultats-elections.interieur.gouv.fr/resultats/legislatives2024/ensemble_geographique/index.php',[
      ['左翼联盟 UG',178,'#ae374c','cross'],['社会党 SOC',2,'#ce7c84','cross'],['其他左派 DVG',12,'#c65e61','cross'],['生态派 ECO',1,'#47834d','cross'],
      ['团结联盟 ENS',150,'#b48a28','cross'],['地平线 HOR',6,'#78a5bd','cross'],['其他中间派 DVC',6,'#8bbb91','cross'],['民主党人与独立人士联盟 UDI',3,'#7f70a5','cross'],
      ['共和党 LR',39,'#527aa9','cross'],['其他右派 DVD',27,'#7e8eaa','cross'],['国民联盟 RN',125,'#313567','cross'],
      ['极右翼联盟 UXD',17,'#4b5689','cross'],['极右翼 EXD',1,'#793d59','cross'],['地区主义 REG',9,'#a68b56','cross'],['其他 DIV',1,'#838075','cross']
    ],'按法国内政部公布的候选人政治标签汇总两轮席次。与开会后加入的议会党团不是同一口径。')},
    de_bt:{replace:true,...election('2025 年联邦议院选举 · 630 席','2025-02-23 大选','https://www.bundeswahlleiterin.de/en/bundestagswahlen/2025/ergebnisse/bund-99.html',base.de_bt.parties,'基民盟 164 席、基社盟 44 席，此处合并。'),...current('第 21 届联邦议院 · 官方手册快照','第 21 届联邦议院手册 · 非实时','https://www.btg-bestellservice.de/pdf/40410000.pdf',[
      ...base.de_bt.parties.map(p=>p[0].includes('AfD')?[p[0],150,...p.slice(2)]:p).filter(p=>!p[0].includes('SSW')),['无党团（含 SSW）',3,'#8a8279','cross']
    ])},
    no_storting:{replace:true,...election('2025 年议会选举 · 169 席','2025-09-08 大选','https://valgresultat.no/valg/2025/st',base.no_storting.parties),current:data.no_storting},
    sg_parl:{replace:true,...election('2025 年大选 · 97 个直选席','2025-05-03 大选','https://www.eld.gov.sg/finalresults2025.html',[
      ['人民行动党 PAP',87,'#aa483b','gov'],['工人党 WP',10,'#35759f','opp']
    ],'此版不含大选之后产生的非选区议员和官委议员。'),current:data.sg_parl},
    cn_npc:{replace:!!data.cn_npc,...(data.cn_npc?election('第十四届 · 35 个选举单位 · 2,977 名代表','2023-02-25 公布的当选代表名单','http://www.npc.gov.cn/npc/c2/kgfb/202302/t20230225_423685.html',
      data.cn_npc.map(([name,count],i)=>[name,count,`#${['ac4137','366b76','687a49','b06d2e','705586','537698','986a57','438371','a35877','797139','816256','4f6487'][i%12]}`,'cross']),
      '按官方名单中的选举单位分组，不按党派着色；代表团座次随会议轮换，这不是实座图。'
    ): {})},
    kp_spa:{replace:true,...election('第十五届 · 687 席','2026-03-15 选举','https://data.ipu.org/parliament/KP/KP-LC01/election/KP-LC01-E20260315/',[
      ['当选代表 · 未按党团分组',687,'#a34135','cross']
    ],'只展示可核实的总数。不套用执政／反对分区，不推定个人座次。')},
    kr_na:election('第 22 届国会 · 2024 年选举 · 300 席','2024-04-10 大选','https://data.ipu.org/parliament/KR/KR-LC01/election/KR-LC01-E20240410/',[
      ['共同民主党与共同民主联合',175,'#25439b','opp'],['国民力量与国民未来',108,'#d53143','gov'],
      ['祖国革新党',12,'#377db7','opp'],['改革新党',3,'#e27828','cross'],['新未来',1,'#559f93','cross'],['进步党',1,'#ab2635','opp']
    ],'卫星党席次与其对应政党合计；阵营按选举时口径。'),
    jp_hor:election('第 51 届众议院选举 · 465 席','2026-02-08 大选','https://data.ipu.org/parliament/JP/JP-LC01/election/JP-LC01-E20260208/',[
      ['自由民主党',315,'#3ca324','gov'],['中道改革联合',49,'#5767aa','opp'],['日本维新会',36,'#6da334','gov'],
      ['国民民主党',28,'#df9f00','opp'],['参政党',15,'#e47b24','opp'],['未来团队',11,'#278e81','opp'],['日本共产党',4,'#db001c','opp'],
      ['其他及无所属',7,'#8c877d','cross']
    ],'小党及无所属合并。众议院实座由议长指定，此图不推断座号。'),
    in_ls:election('2024 年大选 · 543 席','2024-06 公布结果','https://results.eci.gov.in/PcResultGenJune2024/index.htm',[
      ['印度人民党 BJP',240,'#dc741d','gov'],['印度国民大会党 INC',99,'#297ea2','opp'],['社会党 SP',37,'#bd453c','opp'],
      ['全印草根国大党 AITC',29,'#318e77','opp'],['德拉维达进步联盟 DMK',22,'#922e57','opp'],['泰卢固之乡党 TDP',16,'#9c7d08','gov'],
      ['人民党（联合派）JD(U)',12,'#426f5a','gov'],['其他政党与独立议员',88,'#8b857a','cross']
    ],'只展示主要政党与合并其他项；未列出完整的执政联盟，不用此图推断联盟总数。'),
    us_house:election('2024 年国会选举 · 435 个有表决权的席位','2024-11-05 选举','https://historycms.house.gov/Institution/Election-Statistics/2024election/',[
      ['民主党',215,'#3969ab','cross'],['共和党',220,'#b84943','cross']
    ],'不含无表决权代表。众议院议员没有分配固定个人座位，此图按党汇总。'),
    us_senate:election('2024 年改选后 · 第 119 届参议院初始组成','2025-01 · 119 届国会开届','https://www.senate.gov/history/partydiv.htm',[
      ['民主党',45,'#3969ab','cross'],['独立议员',2,'#8e7979','cross'],['共和党',53,'#b84943','cross']
    ],'仅部分参议院席位在 2024 年改选，这里显示完整一届的初始组成。'),
    ca_commons:{current:data.ca_commons,replace:!!data.ca_commons,...election('2025 年联邦大选 · 343 席','2025-04-28 大选','https://data.ipu.org/parliament/ca/CA-LC01/election/CA-LC01-E20250428/',[
      ['自由党 LPC',169,'#b23d37','gov'],['保守党 CPC',144,'#295a89','opp'],['魁人政团 BQ',22,'#348ca6','opp'],
      ['新民主党 NDP',7,'#bc661b','opp'],['绿党 GPC',1,'#458045','cross']
    ])},
    au_hor:election('2025 年联邦大选 · 150 席','2025-05-03 大选','https://results.aec.gov.au/31496/Website/HouseDefault-31496.htm',[
      ['工党 ALP',94,'#b43a3f','gov'],['自由党／国家党联盟',43,'#315c8f','opp'],['绿党',1,'#48853f','cross'],
      ['中间联盟',1,'#ac6335','cross'],['凯特澳大利亚党',1,'#8e494b','cross'],['独立议员',10,'#818578','cross']
    ]),
    mx_diputados:election('第 66 届众议院 · 初始组成 · 500 席','2024-08-29 组成会议','https://comunicacionsocial.diputados.gob.mx/index.php/boletines/la-secretaria-general-informa-la-composicion-inicial-de-la-lxvi-legislatura-de-la-camara-de-diputados',[
      ['国家复兴运动 MORENA',257,'#933c46','gov'],['国家行动党 PAN',71,'#315c8f','opp'],['绿党 PVEM',60,'#498451','gov'],
      ['劳动党 PT',47,'#ad4e39','gov'],['革命制度党 PRI',36,'#567b66','opp'],['公民运动 MC',27,'#bd6a25','opp'],['民主革命党 PRD',1,'#a38626','opp'],['独立议员',1,'#827c70','cross']
    ]),
    eu_parliament:election('第十届欧洲议会 · 成立会议 · 720 席','2024-07 · 成立会议','https://results.elections.europa.eu/en/european-results/2024-2029/',[
      ['左翼党团 The Left',46,'#9b3142','cross'],['社会党和民主党人进步联盟 S&D',136,'#c04349','cross'],['绿党／欧洲自由联盟',53,'#458044','cross'],
      ['复兴欧洲 Renew',77,'#ae8e25','cross'],['欧洲人民党 EPP',188,'#4279a6','cross'],['欧洲保守派 ECR',78,'#34578c','cross'],
      ['欧洲爱国者 PfE',84,'#4c426d','cross'],['主权国家欧洲 ESN',25,'#234b66','cross'],['无党团',33,'#807b70','cross']
    ],'按欧洲议会政治党团汇总，不按成员国或执政／反对划分。')
  };
})();
