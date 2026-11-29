// 议会预设数据（由 parliament.html 载入）
// 政党格式：[名称, 席位, 颜色, 阵营, 1 = 计入执政联盟]
// 阵营：gov 执政方 / opp 反对方 / cross 中立或无党派 / speaker 议长（单独计席时）
// 数组顺序 = 图中从左到右。数据来自维基百科等公开资料（2026-11 读取），使用前请自行核对。
window.PARLIAMENT_PRESETS = [
{ id: 'demo', group: '示例', title: '示例议会', subtitle: '虚构数据 · 共 450 席', layout: 'hemicycle', parties: [
  ['左翼党', 42, '#b5179e', 'opp'], ['社会民主党', 118, '#e63946', 'gov', 1], ['绿党', 57, '#2a9d8f', 'gov', 1],
  ['自由党', 36, '#f4a261', 'cross'], ['保守党', 131, '#1d3557', 'opp'], ['右翼党', 66, '#457b9d', 'opp']] },

// ---------- 欧洲 ----------
{ id: 'uk_hc', group: '欧洲', title: '英国下议院', subtitle: '2024 年大选产生 · 当前组成 · 650 席', asOf: '截至 2026-11-25（英国议会官网党团数据）', layout: 'westminster',
  note: '无党派 12 席含被暂停党鞭的议员；Your Party（科尔宾系）与 Restore Britain 为 2024 年后新组政党，颜色为近似值。',
  source: 'https://members.parliament.uk/parties/Commons', parties: [
  ['新芬党 SF', 7, '#326760', 'opp'], ['绿党 GPEW', 5, '#02A95B', 'opp'], ['Your Party', 2, '#9E1B32', 'opp'],
  ['工党 Lab', 404, '#E4003B', 'gov', 1], ['苏格兰民族党 SNP', 8, '#FDF38E', 'opp'], ['威尔士党 PC', 4, '#005B54', 'opp'],
  ['社会民主工党 SDLP', 2, '#2AA82C', 'opp'], ['联盟党 APNI', 1, '#F6CB2F', 'opp'], ['自由民主党 LD', 71, '#FAA61A', 'opp'],
  ['无党派 Ind', 12, '#DCDCDC', 'cross'], ['议长 Speaker', 1, '#000000', 'speaker'], ['保守党 Con', 118, '#0087DC', 'opp'],
  ['阿尔斯特统一党 UUP', 1, '#48A5EE', 'opp'], ['民主统一党 DUP', 4, '#D46A4C', 'opp'], ['传统统一之声 TUV', 1, '#0C3A6A', 'opp'],
  ['改革英国 Reform', 8, '#12B6CF', 'opp'], ['Restore Britain', 1, '#1B2A4A', 'opp']] },
{ id: 'fr_an', group: '欧洲', title: '法国国民议会', subtitle: '2024 年选举产生 · 2026 年 9 月党团构成 · 577 席', asOf: '2026-09-22 议会党团', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/National_Assembly_(France)', parties: [
  ['民主与共和左翼 GDR', 17, '#DD0000', 'opp'], ['不屈法国 LFI-NFP', 71, '#CC2443', 'opp'], ['生态与社会党团 ECO', 38, '#00C000', 'opp'],
  ['社会党 SOC', 67, '#FF8080', 'opp'], ['自由、独立、海外与领地 LIOT', 22, '#C9A66B', 'opp'], ['无党团 NI', 12, '#BBBBBB', 'cross'],
  ['民主人士 DEM', 37, '#FF9900', 'gov', 1], ['共和同行 EPR', 90, '#FFEB00', 'gov', 1], ['地平线 HOR', 36, '#0001B8', 'gov', 1],
  ['共和右派 DR', 48, '#0066CC', 'opp'], ['共和右翼联盟 UDR', 17, '#1D2E5D', 'opp'], ['国民联盟 RN', 122, '#0D378A', 'opp']] },
{ id: 'de_bt', group: '欧洲', title: '德国联邦议院', subtitle: '2025 年选举结果 · 630 席', asOf: '2025-02-23 大选', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/2025_German_federal_election', parties: [
  ['左翼党 Die Linke', 64, '#BE3075', 'opp'], ['联盟90/绿党 Grüne', 85, '#1AA037', 'opp'], ['社会民主党 SPD', 120, '#E3000F', 'gov', 1],
  ['南石勒苏益格选民协会 SSW', 1, '#003F87', 'opp'], ['基民盟/基社盟 CDU/CSU', 208, '#000000', 'gov', 1], ['德国选择党 AfD', 152, '#009EE0', 'opp']] },
{ id: 'it_cd', group: '欧洲', title: '意大利众议院', subtitle: '2022 年选举产生 · 现议会党团构成 · 400 席', asOf: '维基百科现状（未注明日期，2026-11 检索）', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Chamber_of_Deputies_(Italy)', parties: [
  ['绿色与左翼联盟 AVS', 9, '#C72837', 'opp'], ['民主党 PD-IDP', 68, '#EF1C27', 'opp'], ['五星运动 M5S', 48, '#FFEB3B', 'opp'],
  ['混合组（反对派）Misto', 21, '#BBBBBB', 'opp'], ['意大利万岁 IV', 7, '#D6418C', 'opp'], ['行动党 Az', 10, '#0039AA', 'opp'],
  ['空缺', 1, '#dddddd', 'cross'], ['我们温和派 NM', 8, '#1F6ED4', 'gov'], ['混合组（亲政府）Misto', 7, '#999999', 'gov'],
  ['意大利力量党 FI', 50, '#0087DC', 'gov', 1], ['联盟党 Lega', 55, '#008800', 'gov', 1], ['意大利兄弟党 FdI', 116, '#03386A', 'gov', 1]] },
{ id: 'es_cd', group: '欧洲', title: '西班牙众议院', subtitle: '2023 年选举产生 · 现席位构成 · 350 席', asOf: '第 15 届议会现状（2026-11 检索）', layout: 'hemicycle',
  note: '2026-11-29 将举行大选，结果出来后需要更新。', source: 'https://en.wikipedia.org/wiki/Congress_of_Deputies', parties: [
  ['我们能 Podemos', 4, '#6C2C76', 'gov'], ['巴斯克地区团结 EH Bildu', 6, '#B5CF18', 'gov'], ['加利西亚民族主义集团 BNG', 1, '#ADCFEF', 'gov'],
  ['联合左翼平台 Sumar', 26, '#E51C55', 'gov', 1], ['加泰罗尼亚共和左翼 ERC', 7, '#FFB232', 'gov'], ['妥协联盟 Compromís', 1, '#F48120', 'gov'],
  ['工人社会党 PSOE', 121, '#E30613', 'gov', 1], ['巴斯克民族党 EAJ-PNV', 5, '#4AAE4A', 'gov'], ['加那利联盟 CC', 1, '#FFD700', 'opp'],
  ['一起为了加泰罗尼亚 Junts', 7, '#00C3B2', 'opp'], ['纳瓦拉人民联盟 UPN', 1, '#2A52BE', 'opp'], ['人民党 PP', 137, '#1D84CE', 'opp'],
  ['奥尔特加·史密斯（无党籍）Ind', 1, '#AAAAAA', 'opp'], ['呼声党 Vox', 32, '#63BE21', 'opp']] },
{ id: 'pt_ar', group: '欧洲', title: '葡萄牙共和国议会', subtitle: '2025 年选举结果 · 230 席', asOf: '2025-05-18 选举', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Assembly_of_the_Republic_(Portugal)', parties: [
  ['葡萄牙共产党 PCP', 3, '#FF0000', 'opp'], ['左翼集团 BE', 1, '#C90535', 'opp'], ['自由党 LIVRE', 6, '#8FBF2F', 'opp'],
  ['人-动物-自然党 PAN', 1, '#00788A', 'opp'], ['社会党 PS', 58, '#FF66FF', 'opp'], ['人民团结 JPP', 1, '#00A5A5', 'opp'],
  ['社会民主党 PSD', 89, '#FF8000', 'gov', 1], ['人民党 CDS–PP', 2, '#0093DD', 'gov', 1], ['自由倡议 IL', 9, '#00ADEF', 'opp'],
  ['够了 Chega', 60, '#202056', 'opp']] },
{ id: 'nl_tk', group: '欧洲', title: '荷兰众议院', subtitle: '2025 年选举产生 · 现议会党团构成 · 150 席', asOf: '2025-10-29 选举后，维基百科 2026-10-31 现状', layout: 'horseshoe',
  source: 'https://en.wikipedia.org/wiki/House_of_Representatives_(Netherlands)', parties: [
  ['社会党 SP', 3, '#E30613', 'opp'], ['动物党 PvdD', 3, '#006B39', 'opp'], ['进步荷兰 PRO', 20, '#D11124', 'opp'],
  ['DENK 党 DENK', 3, '#00B7B2', 'opp'], ['伏特 Volt', 1, '#502379', 'opp'], ['民主66 D66', 26, '#00AE41', 'gov', 1],
  ['50+党 50PLUS', 2, '#92278F', 'opp'], ['基督教联盟 CU', 3, '#00A5E8', 'opp'], ['基督教民主联盟 CDA', 18, '#007B5F', 'gov', 1],
  ['凯泽小组 Groep Keijzer', 1, '#A8C66C', 'opp'], ['农民公民运动 BBB', 3, '#95C11F', 'opp'], ['自由民主人民党 VVD', 22, '#0A2CCA', 'gov', 1],
  ['改革政治党 SGP', 3, '#EA5B0B', 'opp'], ['正确回答21 JA21', 9, '#242B57', 'opp'], ['马尔库什沃尔小组 Groep Markuszower', 7, '#3A5A8C', 'opp'],
  ['自由党 PVV', 19, '#0F2C59', 'opp'], ['民主论坛 FvD', 7, '#841818', 'opp']] },
{ id: 'be_ch', group: '欧洲', title: '比利时众议院', subtitle: '2024 年选举产生 · 现席位构成 · 150 席', asOf: '维基百科信息框（席位图注 2025-02-04）', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Chamber_of_Representatives_(Belgium)', parties: [
  ['劳动党 PVDA-PTB', 15, '#AA050E', 'opp'], ['生态党 Ecolo', 3, '#3AAA35', 'opp'], ['绿党 Groen', 6, '#84BC40', 'opp'],
  ['社会党 PS', 16, '#FF0000', 'opp'], ['前进党 Vooruit', 13, '#FF2900', 'gov', 1], ['法语民主联邦党 DéFI', 1, '#DD0081', 'opp'],
  ['承诺党 Les Engagés', 15, '#00E6D2', 'gov', 1], ['基督教民主与弗拉芒党 CD&V', 11, '#F5822A', 'gov', 1], ['安德斯 Anders', 8, '#003D6D', 'opp'],
  ['革新运动 MR', 18, '#0047AB', 'gov', 1], ['新弗拉芒联盟 N-VA', 23, '#FFED00', 'gov', 1], ['德德克尔（无党派）Ind', 1, '#AAAAAA', 'gov'],
  ['弗拉芒利益党 VB', 20, '#FFE500', 'opp']] },
{ id: 'ie_dail', group: '欧洲', title: '爱尔兰众议院（Dáil Éireann）', subtitle: '2024 年选举产生 · 第 34 届 Dáil · 174 席', asOf: '维基百科现状（未注明日期，约 2025 年）', layout: 'horseshoe',
  source: 'https://en.wikipedia.org/wiki/D%C3%A1il_%C3%89ireann', parties: [
  ['人民先于利润–团结 PBP–S', 3, '#8E2420', 'opp'], ['新芬党 SF', 39, '#326760', 'opp'], ['社会民主党 SD', 12, '#752F8B', 'opp'],
  ['工党 Lab', 11, '#CC0000', 'opp'], ['绿党 GP', 1, '#99CC33', 'opp'], ['100%补救党 100% Redress', 1, '#5C5C5C', 'opp'],
  ['无党派（反对派）Ind', 7, '#DCDCDC', 'opp'], ['议长 Ceann Comhairle', 1, '#000000', 'speaker'], ['无党派（入阁）Ind', 4, '#B0B0B0', 'gov', 1],
  ['无党派（支持政府）Ind', 3, '#C8C8C8', 'gov'], ['共和党 FF', 48, '#66BB66', 'gov', 1], ['统一党 FG', 38, '#6699FF', 'gov', 1],
  ['Aontú 党 Aontú', 2, '#44532A', 'opp'], ['独立爱尔兰 II', 4, '#007B84', 'opp']] },
{ id: 'ch_nr', group: '欧洲', title: '瑞士国民院', subtitle: '2023 年选举结果 · 200 席', asOf: '2023-10-22 选举', layout: 'hemicycle',
  note: '瑞士是委员制，没有执政与反对之分；这里把联邦委员会四党标为执政方。', source: 'https://en.wikipedia.org/wiki/National_Council_(Switzerland)', parties: [
  ['绿党 GPS/PES', 23, '#84B414', 'opp'], ['社会民主党 SP/PS', 41, '#F0554D', 'gov', 1], ['绿色自由党 GLP/PVL', 10, '#C4C43D', 'opp'],
  ['福音人民党 EVP/PEV', 2, '#DEAA28', 'opp'], ['中间党 Mitte/Centre', 29, '#D6862B', 'gov', 1], ['自由民主党 FDP/PLR', 28, '#3872B5', 'gov', 1],
  ['日内瓦公民运动 MCG', 2, '#FFDF00', 'opp'], ['提契诺联盟 Lega', 1, '#4B5DA2', 'opp'], ['联邦民主联盟 EDU/UDF', 2, '#A65E42', 'opp'],
  ['瑞士人民党 SVP/UDC', 62, '#4B8A3E', 'gov', 1]] },
{ id: 'at_nr', group: '欧洲', title: '奥地利国民议会', subtitle: '2024 年选举结果 · 183 席', asOf: '2024-09-29 选举', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/National_Council_(Austria)', parties: [
  ['绿党 Grüne', 16, '#88B626', 'opp'], ['社会民主党 SPÖ', 41, '#E31E2D', 'gov', 1], ['新奥地利 NEOS', 18, '#E3257B', 'gov', 1],
  ['人民党 ÖVP', 51, '#63C3D0', 'gov', 1], ['自由党 FPÖ', 57, '#005DA8', 'opp']] },
{ id: 'eu_parliament', group: '欧洲', title: '欧洲议会', subtitle: '第十届议会现有构成 · 720 席', asOf: '2024 年选举后的现有构成（维基百科信息框，未标日期）', layout: 'hemicycle',
  note: '欧洲议会没有执政/反对之分；这里把支持冯德莱恩委员会的三大党团标为执政方。两处维基数字略有出入，请核对。', source: 'https://en.wikipedia.org/wiki/European_Parliament', parties: [
  ['左翼党团 The Left', 44, '#990000', 'opp'], ['社会党和民主党人进步联盟 S&D', 135, '#F0001C', 'gov'], ['绿党-欧洲自由联盟 Greens/EFA', 53, '#009900', 'opp'],
  ['复兴欧洲 Renew', 78, '#FFD700', 'gov'], ['欧洲人民党 EPP', 185, '#3399FF', 'gov'], ['欧洲保守派和改革派 ECR', 84, '#0054A5', 'opp'],
  ['欧洲爱国者 PfE', 87, '#2C2E80', 'opp'], ['主权国家欧洲 ESN', 27, '#0E3C61', 'opp'], ['无党团议员 NI', 27, '#999999', 'cross']] },
{ id: 'se_riksdag', group: '欧洲', title: '瑞典议会', subtitle: '2026 年选举结果 · 349 席', asOf: '2026-09-13 大选；截至 2026-11-27 仍为看守内阁', layout: 'hemicycle',
  note: '11 月 30 日将进行组阁投票，结果出来后中间党和瑞典民主党的阵营可能要改。', source: 'https://en.wikipedia.org/wiki/2026_Swedish_general_election', parties: [
  ['左翼党 V', 30, '#DA291C', 'opp'], ['社会民主党 S', 99, '#E8112D', 'opp'], ['环境党-绿党 MP', 22, '#83CF39', 'opp'],
  ['中间党 C', 25, '#009933', 'opp'], ['自由党 L', 19, '#6AB2E7', 'gov', 1], ['基督教民主党 KD', 22, '#000077', 'gov', 1],
  ['温和联合党 M', 70, '#52BDEC', 'gov', 1], ['瑞典民主党 SD', 62, '#DDDD00', 'gov']] },
{ id: 'no_storting', group: '欧洲', title: '挪威议会', subtitle: '2025 年选举结果 · 169 席', asOf: '2025-09-08 大选；斯特勒工党少数政府', layout: 'hemicycle',
  note: '仅有工党组成少数政府；红党、社左党、中间党、绿党为议会红绿合作方而非执政党（2026 年 11 月预算谈判中绿党一度拒绝背书）。', source: 'https://en.wikipedia.org/wiki/Storting', parties: [
  ['红党 R', 9, '#E90302', 'opp'], ['社会主义左翼党 SV', 9, '#EB4040', 'opp'], ['工党 Ap', 53, '#E4202C', 'gov', 1],
  ['中间党 Sp', 9, '#14773C', 'opp'], ['绿党 MDG', 8, '#6A9325', 'opp'], ['基督教民主党 KrF', 7, '#FFBE00', 'opp'],
  ['自由党 V', 3, '#00807B', 'opp'], ['保守党 H', 24, '#87ADD7', 'opp'], ['进步党 FrP', 47, '#024C93', 'opp']] },
{ id: 'dk_folketing', group: '欧洲', title: '丹麦议会', subtitle: '2026 年选举后现有构成 · 179 席', asOf: '2026-03-24 大选，计入此后变动（截至 2026-11）', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Folketing', parties: [
  ['红绿联盟 Ø', 11, '#E6801A', 'gov'], ['因纽特共同体 IA（格陵兰）', 1, '#C4161C', 'gov'], ['绿色左翼 SF', 20, '#E07EA8', 'gov', 1],
  ['另类党 Å', 5, '#2B8738', 'gov'], ['社会民主党 A', 38, '#A82721', 'gov', 1], ['社会民主党 JF（法罗）', 1, '#E2001A', 'gov'],
  ['激进自由党 B', 10, '#733280', 'gov', 1], ['温和党 M', 14, '#B48CD2', 'gov', 1], ['纳莱拉克 N（格陵兰）', 1, '#1E90FF', 'gov'],
  ['联合党 SB（法罗）', 1, '#0067A5', 'gov'], ['自由党 V', 17, '#254264', 'opp'], ['保守人民党 C', 13, '#96B226', 'opp'],
  ['自由联盟 I', 15, '#3FB2BE', 'opp'], ['丹麦民主党 Æ', 10, '#7896D2', 'opp'], ['丹麦人民党 O', 16, '#EAC73E', 'opp'],
  ['公民党 H', 1, '#6B3FA0', 'opp'], ['无党派', 5, '#AAAAAA', 'opp']] },
{ id: 'fi_eduskunta', group: '欧洲', title: '芬兰议会', subtitle: '2023 年选举后现有构成 · 200 席', asOf: '2023-04-02 大选，计入此后变动；奥尔波政府', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Parliament_of_Finland', parties: [
  ['左翼联盟 VAS', 11, '#F00A64', 'opp'], ['社会民主党 SDP', 43, '#E11931', 'opp'], ['绿色联盟 VIHR', 13, '#61BF1A', 'opp'],
  ['中间党 KESK', 23, '#349A2B', 'opp'], ['瑞典人民党 RKP（含奥兰 1 席）', 10, '#FFDD93', 'gov', 1], ['现在运动 LIIK', 1, '#AB1A6E', 'opp'],
  ['民族联合党 KOK', 48, '#006288', 'gov', 1], ['基督教民主党 KD', 5, '#2B67C9', 'gov', 1], ['芬兰人党 PS', 45, '#FFDE55', 'gov', 1],
  ['无党派', 1, '#AAAAAA', 'opp']] },
{ id: 'pl_sejm', group: '欧洲', title: '波兰众议院（Sejm）', subtitle: '第十届现有构成 · 460 席', asOf: '2023-10-15 大选，计入此后党团变动（2026-09 之后）；图斯克政府', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Sejm', parties: [
  ['一起党 Razem', 4, '#870F57', 'opp'], ['左翼 Lewica', 21, '#D40000', 'gov', 1], ['公民联盟 KO', 156, '#F68F2D', 'gov', 1],
  ['波兰2050 PL2050', 15, '#F9C013', 'gov', 1], ['中间联盟 UC', 15, '#2E8BC0', 'gov', 1], ['波兰联盟 KP（PSL）', 32, '#1BB100', 'gov', 1],
  ['无党派（支持政府）', 4, '#BBBBBB', 'gov'], ['法律与公正党 PiS', 147, '#263778', 'opp'], ['发展+ R+', 40, '#4A6FB5', 'opp'],
  ['直接民主 DB', 3, '#000000', 'opp'], ['自由与独立联盟 KWiN', 17, '#122746', 'opp'], ['波兰王冠联盟 KKP', 3, '#E2B13C', 'opp'],
  ['无党派（反对派）', 3, '#999999', 'opp']] },
{ id: 'cz_poslanecka', group: '欧洲', title: '捷克众议院', subtitle: '2025 年选举后现有构成 · 200 席', asOf: '2025-10 大选，计入至 2026-10-27 的变动；巴比什第三届政府', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Chamber_of_Deputies_of_the_Czech_Republic', parties: [
  ['海盗党 Piráti', 18, '#000000', 'opp'], ['市长与独立人士 STAN', 22, '#5D8C00', 'opp'], ['基督教民主联盟-人民党 KDU-ČSL', 16, '#FECE00', 'opp'],
  ['传统责任繁荣09 TOP 09', 9, '#7D1D68', 'opp'], ['公民民主党 ODS', 27, '#034EA2', 'opp'], ['不满公民行动 ANO', 79, '#261060', 'gov', 1],
  ['汽车党 AUTO', 13, '#E4AB08', 'gov', 1], ['自由与直接民主 SPD', 15, '#1E2971', 'gov', 1], ['无党派', 1, '#AAAAAA', 'opp']] },
{ id: 'hu_orszaggyules', group: '欧洲', title: '匈牙利国会', subtitle: '2026 年选举结果 · 199 席', asOf: '2026-04-12 大选；马扎尔政府', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/National_Assembly_(Hungary)', parties: [
  ['尊重与自由党 TISZA', 141, '#ED4551', 'gov', 1], ['基督教民主人民党 KDNP', 8, '#3C5BA1', 'opp'], ['青年民主主义者联盟 Fidesz', 44, '#FD8100', 'opp'],
  ['我们的祖国运动 MH', 6, '#568203', 'opp']] },
{ id: 'gr_vouli', group: '欧洲', title: '希腊议会', subtitle: '2023 年选举后现有构成 · 300 席', asOf: '2023-06-25 大选，计入此后变动（2026-11）；米佐塔基斯政府', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Hellenic_Parliament', parties: [
  ['希腊共产党 KKE', 21, '#E81B23', 'opp'], ['自由之路 PE', 5, '#8B1F67', 'opp'], ['激进左翼联盟 SYRIZA', 13, '#E04C88', 'opp'],
  ['泛希腊社会主义运动-变革运动 PASOK-KINAL', 37, '#3C9E3A', 'opp'], ['新民主党 ND', 156, '#1D5A9B', 'gov', 1], ['胜利党 Niki', 8, '#F2B04E', 'opp'],
  ['希腊解决方案 EL', 11, '#3A99D8', 'opp'], ['无党派', 46, '#AAAAAA', 'opp'], ['空缺', 3, '#dddddd', 'cross']] },
{ id: 'ro_camera', group: '欧洲', title: '罗马尼亚众议院', subtitle: '2024 年选举后现有构成 · 331 席', asOf: '2024-12-01 大选，计入此后变动（2026-11）；社民党少数政府', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Chamber_of_Deputies_(Romania)', parties: [
  ['社会民主党 PSD', 92, '#ED2128', 'gov', 1], ['少数民族党团', 17, '#A0A0A0', 'gov'], ['拯救罗马尼亚联盟 USR', 40, '#00A6FF', 'opp'],
  ['国家自由党 PNL', 55, '#FFDD00', 'gov'], ['罗马尼亚匈牙利族民主联盟 UDMR', 21, '#15803C', 'gov'], ['特兰西瓦尼亚匈牙利联盟 AMT', 1, '#7FB77E', 'gov'],
  ['青年党 POT', 16, '#6A0DAD', 'gov'], ['罗马尼亚人团结联盟 AUR', 62, '#C9A227', 'opp'], ['拯救罗马尼亚 SOS RO', 13, '#0E2E5E', 'opp'],
  ['无党派', 13, '#999999', 'opp'], ['空缺', 1, '#dddddd', 'cross']] },
{ id: 'ua_rada', group: '欧洲', title: '乌克兰最高拉达', subtitle: '第九届现有构成 · 450 席', asOf: '2019-07-21 大选，截至 2026-11-25 的党团构成', layout: 'classroom',
  source: 'https://uk.wikipedia.org/wiki/Верховна_Рада_України_9-го_скликання', parties: [
  ['生活与和平平台 PZZhM', 21, '#143675', 'gov'], ['乌克兰复兴 VU', 17, '#1E5BAA', 'gov'], ['人民公仆 SN', 229, '#21A851', 'gov', 1],
  ['声音党 Holos', 19, '#F38E1B', 'opp'], ['信任 Dovira', 19, '#47A3E4', 'gov'], ['为了未来 ZM', 18, '#6A1F9F', 'gov'],
  ['祖国党 Batkivshchyna', 24, '#EF1D1D', 'opp'], ['欧洲团结 YeS', 25, '#880D1E', 'opp'], ['无党派', 20, '#AAAAAA', 'cross'],
  ['空缺', 58, '#dddddd', 'cross']] },
{ id: 'ru_duma', group: '欧洲', title: '俄罗斯国家杜马', subtitle: '2026 年选举结果 · 450 席', asOf: '2026-09 第九届杜马选举', layout: 'classroom',
  source: 'https://en.wikipedia.org/wiki/2026_Russian_legislative_election', parties: [
  ['俄罗斯联邦共产党 KPRF', 37, '#D50000', 'opp'], ['公正俄罗斯-为了真理 SRZP', 17, '#F5A31B', 'opp'], ['新人党 NL', 19, '#00CED1', 'opp'],
  ['统一俄罗斯党 ER', 349, '#2862B3', 'gov', 1], ['俄罗斯自由民主党 LDPR', 23, '#3A46CE', 'opp'], ['祖国党 Rodina', 1, '#E62E24', 'opp'],
  ['无党派', 4, '#AAAAAA', 'cross']] },

// ---------- 亚洲 ----------
{ id: 'cn_npc', group: '亚洲', title: '中国全国人民代表大会', subtitle: '第十四届 · 现有代表 2847 名', asOf: '第十四届全国人大（2023 年起），维基百科信息框现有人数', layout: 'classroom',
  note: '没有查到官方公布的逐党人数，中共党员与无党派人士合并为一项。', source: 'https://en.wikipedia.org/wiki/National_People%27s_Congress', parties: [
  ['中国共产党及无党派人士', 2478, '#DE2910', 'gov', 1], ['中国国民党革命委员会', 43, '#8B0000', 'gov', 1], ['中国民主同盟', 55, '#1F5FAD', 'gov', 1],
  ['中国民主建国会', 44, '#0E7C3A', 'gov', 1], ['中国民主促进会', 54, '#1C3F94', 'gov', 1], ['中国农工民主党', 60, '#3A8E3A', 'gov', 1],
  ['中国致公党', 39, '#D4A017', 'gov', 1], ['九三学社', 61, '#1E90FF', 'gov', 1], ['台湾民主自治同盟', 13, '#4B9CD3', 'gov', 1]] },
{ id: 'kp_spa', group: '亚洲', title: '朝鲜最高人民会议', subtitle: '第十五届 · 2026 年选举结果 · 687 席', asOf: '2026-03-15 选举', layout: 'classroom',
  source: 'https://en.wikipedia.org/wiki/Supreme_People%27s_Assembly', parties: [
  ['朝鲜劳动党', 671, '#C9252C', 'gov', 1], ['社会团体（含朝鲜总联等）', 10, '#E8A0A0', 'gov', 1],
  ['友党（朝鲜社会民主党、天道教青友党）', 6, '#3366CC', 'gov', 1]] },
{ id: 'kr_na', group: '亚洲', title: '韩国国会', subtitle: '第 22 届国会 · 300 席', asOf: '2024-04-10 选举，现有构成 2026-11', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/National_Assembly_(South_Korea)', parties: [
  ['进步党', 4, '#D6001C', 'opp'], ['社会民主党', 1, '#F58400', 'opp'], ['基本所得党', 1, '#00D2C3', 'opp'],
  ['祖国革新党', 12, '#0073CF', 'opp'], ['共同民主党', 161, '#152484', 'gov', 1], ['无党派（含议长）', 8, '#AAAAAA', 'cross'],
  ['改革新党', 3, '#FF7210', 'opp'], ['国民力量', 109, '#E61E2B', 'opp'], ['空缺', 1, '#dddddd', 'cross']] },
{ id: 'jp_hor', group: '亚洲', title: '日本众议院', subtitle: '2026 年选举结果 · 465 席', asOf: '2026-02-08 大选，现有会派构成 2026-11', layout: 'hemicycle',
  note: '部分 2025–26 年新党的中文译名和颜色是估计值。', source: 'https://en.wikipedia.org/wiki/House_of_Representatives_(Japan)', parties: [
  ['日本共产党', 4, '#DB001C', 'opp'], ['生命党', 1, '#ED008C', 'cross'], ['民主改革党', 18, '#004098', 'opp'],
  ['中道改革联合', 1, '#4F81BD', 'opp'], ['公明党', 27, '#F55881', 'opp'], ['无所属（中道会派）', 1, '#AAAAAA', 'opp'],
  ['未来团队', 11, '#00B3B3', 'opp'], ['国民民主党', 28, '#F8BC00', 'opp'], ['无所属（议长、副议长）', 2, '#CCCCCC', 'cross'],
  ['无所属', 2, '#AAAAAA', 'cross'], ['自由民主党', 315, '#3CA324', 'gov', 1], ['日本维新会', 36, '#6FBA2C', 'gov', 1],
  ['减税日本・忧国联合', 1, '#F0C000', 'cross'], ['参政党', 15, '#D85D0F', 'opp'], ['爱国者协会', 2, '#8B0000', 'opp'],
  ['空缺', 1, '#dddddd', 'cross']] },
{ id: 'jp_hoc', group: '亚洲', title: '日本参议院', subtitle: '2025 年选举后 · 248 席', asOf: '2025-07-20 选举，会派构成截至 2026-11-27', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/House_of_Councillors', parties: [
  ['日本共产党', 7, '#DB001C', 'opp'], ['社会民主党', 2, '#1CA9E9', 'opp'], ['生命党', 5, '#ED008C', 'opp'],
  ['冲绳之风', 2, '#FF7F00', 'opp'], ['立宪民主党', 39, '#004098', 'opp'], ['公明党', 21, '#F55881', 'opp'],
  ['未来团队', 2, '#00B3B3', 'opp'], ['国民民主党・新绿风会', 25, '#F8BC00', 'opp'], ['无所属（含议长、副议长）', 7, '#AAAAAA', 'cross'],
  ['自由民主党', 100, '#3CA324', 'gov', 1], ['日本维新会', 19, '#6FBA2C', 'gov', 1], ['参政党', 15, '#D85D0F', 'opp'],
  ['日本保守党', 2, '#1F3F8F', 'opp'], ['空缺', 2, '#dddddd', 'cross']] },
{ id: 'mn_sgk', group: '亚洲', title: '蒙古国家大呼拉尔', subtitle: '第九届（2024–2028）· 126 席', asOf: '2024-06-28 选举，现有构成 2026-11', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/State_Great_Khural', parties: [
  ['公民意志-绿党', 4, '#3CB043', 'opp'], ['蒙古人民党', 68, '#E11C1C', 'gov', 1], ['无党派', 1, '#AAAAAA', 'opp'],
  ['HUN 党', 7, '#F6A800', 'gov', 1], ['民主党', 42, '#0F3F99', 'opp'], ['国家联盟', 4, '#8B4513', 'gov', 1]] },
{ id: 'vn_na', group: '亚洲', title: '越南国会', subtitle: '第十六届 · 2026 年选举结果 · 500 席', asOf: '2026-03-15 选举', layout: 'classroom',
  source: 'https://en.wikipedia.org/wiki/National_Assembly_of_Vietnam', parties: [
  ['越南共产党', 482, '#DA251D', 'gov', 1], ['非党员人士', 18, '#AAAAAA', 'cross']] },
{ id: 'in_ls', group: '亚洲', title: '印度人民院（Lok Sabha）', subtitle: '2024 年大选后 · 2026 年现状 · 543 席', asOf: '2026 年 6 月后（维基百科信息框）', layout: 'horseshoe',
  source: 'https://en.wikipedia.org/wiki/Lok_Sabha', parties: [
  ['印度共产党（马克思主义）CPI(M)', 4, '#FF1D15', 'opp'], ['其他（INDIA 联盟）', 24, '#6CB4EE', 'opp'], ['国家人民党 RJD', 4, '#008000', 'opp'],
  ['社会党 SP', 37, '#FF2222', 'opp'], ['印度国民大会党 INC', 98, '#19AAED', 'opp'], ['全印草根国大党 AITC', 8, '#20C646', 'opp'],
  ['民族主义大会党（帕瓦尔派）NCP-SP', 8, '#00B2B2', 'opp'], ['德拉维达进步联盟 DMK', 22, '#DD1100', 'opp'], ['其他（非 INDIA 反对派及无党派）', 11, '#999999', 'opp'],
  ['YSR 国大党 YSRCP', 4, '#1569C7', 'cross'], ['人民党（联合派）JD(U)', 12, '#003366', 'gov', 1], ['泰卢固之乡党 TDP', 16, '#FFED00', 'gov', 1],
  ['人民力量党（拉姆·维拉斯）LJP(RV)', 5, '#0093AF', 'gov', 1], ['印度民族主义公民党 NCPI', 20, '#2E8B57', 'gov', 1], ['其他（全国民主联盟）', 13, '#FFC285', 'gov', 1],
  ['湿婆神军党（欣德派）SHS', 13, '#F26F21', 'gov', 1], ['印度人民党 BJP', 241, '#FF9933', 'gov', 1], ['空缺', 3, '#dddddd', 'cross']] },
{ id: 'pk_na', group: '亚洲', title: '巴基斯坦国民议会', subtitle: '2024 年大选后 · 2026 年现状 · 336 席', asOf: '2026 年初以后（维基百科信息框）', layout: 'horseshoe',
  source: 'https://en.wikipedia.org/wiki/National_Assembly_of_Pakistan', parties: [
  ['巴基斯坦人民党 PPP', 74, '#000000', 'gov', 1], ['其他（执政联盟）', 3, '#A9A9A9', 'gov', 1], ['统一民族运动 MQM-P', 22, '#FF4500', 'gov', 1],
  ['其他（反对派）', 3, '#BBBBBB', 'opp'], ['无党派（PTI 支持）', 75, '#C70039', 'opp'], ['巴基斯坦稳定党 IPP', 4, '#00A86B', 'gov', 1],
  ['无党派（执政方）', 4, '#8C8C8C', 'gov', 1], ['穆斯林联盟（谢里夫派）PML-N', 131, '#006600', 'gov', 1], ['穆斯林联盟（领袖派）PML(Q)', 5, '#9ACD32', 'gov', 1],
  ['伊斯兰神学者协会（法兹勒派）JUI(F)', 10, '#4E7B3E', 'opp'], ['空缺', 5, '#dddddd', 'cross']] },
{ id: 'bd_js', group: '亚洲', title: '孟加拉国国民议会', subtitle: '2026 年大选后 · 第 13 届国会 · 350 席', asOf: '2026-02-12 大选后（维基百科信息框）', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Jatiya_Sangsad', parties: [
  ['其他（执政联盟）', 3, '#8FBC8F', 'gov', 1], ['国家公民党 NCP', 8, '#E01E5A', 'opp'], ['孟加拉国民族主义党 BNP', 246, '#006A4E', 'gov', 1],
  ['无党派（信任与供给）', 7, '#A0A0A0', 'gov'], ['其他及无党派（中立）', 4, '#C0C0C0', 'cross'], ['孟加拉伊斯兰大会党 Jamaat', 76, '#00A86B', 'opp'],
  ['其他（11 党联盟）', 4, '#8A9A5B', 'opp'], ['空缺', 2, '#dddddd', 'cross']] },
{ id: 'id_dpr', group: '亚洲', title: '印度尼西亚人民代表会议（DPR）', subtitle: '2024 年大选结果 · 580 席', asOf: '2024-02-14 大选，2024–2029 届', layout: 'classroom',
  source: 'https://en.wikipedia.org/wiki/House_of_Representatives_(Indonesia)', parties: [
  ['民主斗争党 PDI-P', 110, '#C70000', 'cross'], ['民族觉醒党 PKB', 68, '#00A651', 'gov', 1], ['国民民主党 NasDem', 69, '#27408B', 'gov'],
  ['专业集团党 Golkar', 102, '#FFFF00', 'gov', 1], ['大印尼运动党 Gerindra', 86, '#A0522D', 'gov', 1], ['民主党 Demokrat', 44, '#2243B6', 'gov', 1],
  ['国家使命党 PAN', 48, '#0000A0', 'gov', 1], ['繁荣公正党 PKS', 53, '#FF6600', 'gov']] },
{ id: 'ph_hor', group: '亚洲', title: '菲律宾众议院', subtitle: '2025 年大选后 · 第 20 届国会 · 318 席', asOf: '2025-05-12 大选，2026 年 8 月后现状', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/House_of_Representatives_of_the_Philippines', parties: [
  ['政党名单代表（少数派）', 20, '#A9A9A9', 'opp'], ['其他（少数派）', 7, '#C0C0C0', 'opp'], ['独立集团', 5, '#8C8C8C', 'cross'],
  ['政党名单代表（多数派）', 43, '#808080', 'gov', 1], ['其他（多数派）', 11, '#9FA8DA', 'gov', 1], ['力量–基督教穆斯林民主党 Lakas–CMD', 73, '#1F3F9A', 'gov', 1],
  ['国家团结党 NUP', 54, '#E2B627', 'gov', 1], ['民族主义人民联盟 NPC', 36, '#2E8B57', 'gov', 1], ['国民党 NP', 17, '#7CB342', 'gov', 1],
  ['菲律宾联邦党 PFP', 51, '#B21E28', 'gov', 1], ['空缺', 1, '#dddddd', 'cross']] },
{ id: 'th_hor', group: '亚洲', title: '泰国众议院', subtitle: '2026 年大选后 · 500 席', asOf: '2026-02-08 大选，2026 年 11 月现状', layout: 'hemicycle',
  note: '克拉探党 58 席因部长职位谈判破裂未入阁，处反对阵营；一席未获认证空缺；小党归属随联盟谈判变动。', source: 'https://en.wikipedia.org/wiki/House_of_Representatives_(Thailand)', parties: [
  ['人民党 People’s', 120, '#F47933', 'opp'], ['人民国家党 Prachachat', 9, '#E6B800', 'gov', 1], ['为泰党 Pheu Thai', 74, '#E3000F', 'gov', 1],
  ['泰国团结力量党', 6, '#7B68EE', 'opp'], ['其他（反对派）', 2, '#C0C0C0', 'opp'], ['民主党 Democrat', 21, '#15A9E1', 'opp'],
  ['其他（执政联盟 12 党）', 12, '#9FB6CD', 'gov', 1], ['克拉探党 Kla Tham', 58, '#2E8B57', 'opp'], ['泰自豪党 Bhumjaithai', 192, '#0B1F8E', 'gov', 1],
  ['公民力量党 PPRP', 5, '#4169E1', 'gov', 1], ['空缺', 1, '#dddddd', 'cross']] },
{ id: 'my_dr', group: '亚洲', title: '马来西亚下议院', subtitle: '2022 年大选后 · 2026 年现状 · 222 席', asOf: '2026-10-29', layout: 'westminster',
  source: 'https://en.wikipedia.org/wiki/Dewan_Rakyat', parties: [
  ['民主行动党 DAP', 40, '#ED1C24', 'gov', 1], ['人民公正党 PKR', 27, '#00AEEF', 'gov', 1], ['国家诚信党 AMANAH', 8, '#FF8000', 'gov', 1],
  ['无党派及其他（支持政府）', 7, '#A0A0A0', 'gov'], ['其他（执政联盟）', 8, '#B0C4DE', 'gov', 1], ['沙巴人民团结阵线 GRS', 7, '#0DB14B', 'gov', 1],
  ['砂拉越政党联盟 GPS', 23, '#FF9B0F', 'gov', 1], ['国阵其他成员（MCA/MIC/PBRS）', 4, '#000080', 'gov', 1], ['巫统 UMNO', 26, '#DC143C', 'gov', 1],
  ['土团党（亲政府议员）', 6, '#E78C8C', 'gov'], ['土著团结党 BERSATU', 13, '#C8102E', 'opp'], ['WAWASAN 党', 6, '#4682B4', 'opp'],
  ['伊斯兰党 PAS', 43, '#009000', 'opp'], ['空缺', 4, '#dddddd', 'cross']] },
{ id: 'sg_parl', group: '亚洲', title: '新加坡国会', subtitle: '2025 年大选后 · 第 15 届国会 · 108 席', asOf: '2025-05-03 大选（含非选区议员、官委议员）', layout: 'westminster',
  source: 'https://en.wikipedia.org/wiki/Parliament_of_Singapore', parties: [
  ['工人党 WP', 12, '#5DADE2', 'opp'], ['官委议员 NMP', 9, '#999999', 'cross'], ['人民行动党 PAP', 86, '#FFFFFF', 'gov', 1],
  ['空缺', 1, '#dddddd', 'cross']] },
{ id: 'tr_gnat', group: '亚洲', title: '土耳其大国民议会', subtitle: '2023 年大选后 · 2026 年现状 · 600 席', asOf: '2026-08-14', layout: 'hemicycle',
  note: '“新党 YENİ”等新党团信息只有单一来源，请核对。', source: 'https://en.wikipedia.org/wiki/Grand_National_Assembly_of_Turkey', parties: [
  ['其他左翼反对派', 7, '#B22222', 'opp'], ['人民平等与民主党 DEM', 56, '#8B4789', 'opp'], ['共和人民党 CHP', 44, '#ED1C24', 'opp'],
  ['新党 YENİ', 90, '#D7263D', 'opp'], ['民主左翼党 DSP', 1, '#3D85C6', 'gov', 1], ['无党派', 12, '#A0A0A0', 'cross'],
  ['新道路党团', 20, '#2E8B57', 'opp'], ['好党 İYİ', 26, '#3DB1E4', 'opp'], ['正义与发展党 AKP', 281, '#FFA500', 'gov', 1],
  ['其他右翼反对派', 5, '#8B7355', 'opp'], ['自由事业党 HÜDA PAR', 4, '#6B8E23', 'gov', 1], ['民族行动党 MHP', 46, '#870000', 'gov', 1],
  ['空缺', 8, '#dddddd', 'cross']] },
{ id: 'il_knesset', group: '亚洲', title: '以色列议会（Knesset）', subtitle: '2026 年大选结果 · 第 26 届议会 · 120 席', asOf: '2026-10-27 大选（组阁中）', layout: 'horseshoe',
  note: '新政府尚未组成，阵营按预期标注。', source: 'https://en.wikipedia.org/wiki/2026_Israeli_legislative_election', parties: [
  ['联合名单 Joint List', 11, '#6ACEA3', 'cross'], ['拉姆 Ra’am', 8, '#007A3D', 'cross'], ['民主党 The Democrats', 8, '#E2001A', 'gov'],
  ['携手 Together', 12, '#4CB6E8', 'gov'], ['亚沙尔 Yashar', 21, '#F28C28', 'gov'], ['以色列我们的家园', 7, '#3A6EA5', 'gov'],
  ['利库德集团 Likud', 27, '#1F4E9A', 'opp'], ['沙斯党 Shas', 6, '#000000', 'opp'], ['圣经犹太教联盟 UTJ', 7, '#3D3D3D', 'opp'],
  ['宗教锡安主义–泽胡特', 6, '#6C4BA0', 'opp'], ['犹太力量 Otzma Yehudit', 7, '#F4D03F', 'opp']] },

// ---------- 美洲 ----------
{ id: 'us_house', group: '美洲', title: '美国众议院', subtitle: '2026 年中期选举结果（3 席待定）· 435 席', asOf: '2026-11-03 选举，截至 2026-11-27 计票（第 120 届国会，2027-01-03 就职）', layout: 'hemicycle',
  note: '美国是总统制，这里的执政/反对按议院多数党划分，不代表总统所属政党。', source: 'https://en.wikipedia.org/wiki/2026_United_States_House_of_Representatives_elections', parties: [
  ['民主党', 259, '#3333FF', 'gov', 1], ['待定', 3, '#808080', 'cross'], ['共和党', 173, '#E81B23', 'opp']] },
{ id: 'us_senate', group: '美洲', title: '美国参议院', subtitle: '2026 年中期选举结果 · 100 席', asOf: '2026-11-03 选举后（第 120 届国会，2027-01-03 就职）', layout: 'hemicycle',
  note: '执政/反对按议院多数党划分。', source: 'https://en.wikipedia.org/wiki/2026_United_States_Senate_elections', parties: [
  ['民主党', 54, '#3333FF', 'gov', 1], ['无党派（与民主党合组党团）', 2, '#9A9AD8', 'gov', 1], ['共和党', 44, '#E81B23', 'opp']] },
{ id: 'ca_commons', group: '美洲', title: '加拿大众议院', subtitle: '第 45 届国会当前组成 · 343 席', asOf: '2025-04-28 大选后，截至 2026-11', layout: 'westminster',
  source: 'https://en.wikipedia.org/wiki/House_of_Commons_of_Canada', parties: [
  ['自由党 LPC', 173, '#D71920', 'gov', 1], ['保守党 CPC', 137, '#1A4782', 'opp'], ['魁人政团 BQ', 21, '#33B2CC', 'opp'],
  ['新民主党 NDP', 5, '#F37021', 'opp'], ['绿党 GPC', 1, '#3D9B35', 'opp'], ['空缺', 6, '#dddddd', 'cross']] },
{ id: 'mx_diputados', group: '美洲', title: '墨西哥众议院', subtitle: '第 66 届立法会当前组成 · 500 席', asOf: '2024-06-02 选举后，截至 2026-11', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Chamber_of_Deputies_(Mexico)', parties: [
  ['劳动党 PT', 49, '#D52B1E', 'gov', 1], ['国家复兴运动 Morena', 254, '#B5261E', 'gov', 1], ['绿色生态党 PVEM', 62, '#50B747', 'gov', 1],
  ['无党派 IND', 1, '#DCDCDC', 'gov', 1], ['公民运动 MC', 29, '#FF8300', 'opp'], ['革命制度党 PRI', 36, '#E51C13', 'opp'],
  ['国家行动党 PAN', 69, '#0049A3', 'opp']] },
{ id: 'br_chamber', group: '美洲', title: '巴西众议院', subtitle: '2026 年大选结果 · 513 席', asOf: '2026-10-04 大选（2027-02-01 就职）', layout: 'hemicycle',
  note: '执政/反对划分按现内阁格局推断，中间派立场可能变化。', source: 'https://en.wikipedia.org/wiki/2026_Brazilian_general_election', parties: [
  ['社会主义与自由党–持续网络 PSOL-REDE', 15, '#FFC90E', 'gov', 1], ['巴西希望联盟 FE Brasil', 88, '#CC0000', 'gov', 1], ['民主工党 PDT', 6, '#FF4A4A', 'gov', 1],
  ['巴西社会党 PSB', 15, '#FFA500', 'gov', 1], ['前进党 Avante', 5, '#2E8B57', 'cross'], ['团结复兴联盟 PRD–SD', 7, '#FF8C00', 'cross'],
  ['永远向前联盟 PSDB–Cidadania', 11, '#0080FF', 'opp'], ['巴西民主运动党 MDB', 36, '#30914D', 'gov', 1], ['社会民主党 PSD', 43, '#F2A900', 'gov', 1],
  ['我们能党 PODE', 27, '#2DA933', 'cross'], ['共和党 Republicanos', 41, '#005BAA', 'cross'], ['进步联盟 UNIÃO–PP', 87, '#0B6CB0', 'opp'],
  ['新党 NOVO', 10, '#F17021', 'opp'], ['使命党 Missão', 1, '#6A0DAD', 'opp'], ['自由党 PL', 121, '#0B2C6B', 'opp']] },
{ id: 'ar_chamber', group: '美洲', title: '阿根廷众议院', subtitle: '2025 年中期选举后 · 257 席', asOf: '2025-10-26 中期选举后', layout: 'hemicycle',
  note: '小党团按月流动（议员换组频繁），其他类为近似归并；大块数据截至 2026-11-29。', source: 'https://en.wikipedia.org/wiki/Argentine_Chamber_of_Deputies', parties: [
  ['左翼工人阵线–团结 FIT-U', 3, '#B22222', 'opp'], ['祖国力量 FP', 93, '#19A2DE', 'opp'], ['独立集团 Independencia', 3, '#6CA0DC', 'cross'],
  ['选择卡塔马卡 Elijo Catamarca', 3, '#3A9AD9', 'cross'], ['联邦创新 Innovación Federal', 9, '#2C6E49', 'cross'], ['联邦国家/地方小党 País Federal', 3, '#8B4513', 'cross'],
  ['联合省份 Provincias Unidas', 18, '#FF6600', 'cross'], ['其他（中立）', 6, '#999999', 'cross'], ['激进公民联盟 UCR', 6, '#E10019', 'gov'],
  ['共和国方案 PRO', 12, '#FCD116', 'gov'], ['其他（亲政府）', 6, '#B0A0C8', 'gov'], ['自由前进 LLA', 95, '#753BBD', 'gov', 1]] },
{ id: 'cl_chamber', group: '美洲', title: '智利众议院', subtitle: '2025 年大选结果 · 155 席', asOf: '2025-11-16 大选（2026-03-11 就职）', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/2025_Chilean_general_election', parties: [
  ['共产党 PC', 11, '#CC0000', 'opp'], ['人文行动 AH', 1, '#FF8C00', 'opp'], ['广泛阵线 FA', 17, '#5B2C83', 'opp'],
  ['社会绿色地区联合会 FRVS', 2, '#2E8B57', 'opp'], ['社会党 PS', 11, '#ED1624', 'opp'], ['争取民主党 PPD', 9, '#FFCC00', 'opp'],
  ['激进党 PR', 2, '#8B0000', 'opp'], ['自由党 PL', 3, '#0070C0', 'opp'], ['基督教民主党 PDC', 8, '#1E90FF', 'opp'],
  ['无党派 Ind', 1, '#BBBBBB', 'cross'], ['人民党 PDG', 14, '#00A6A6', 'cross'], ['民主人士党 Demócratas', 1, '#6495ED', 'gov'],
  ['政治进化党 Evópoli', 2, '#00AEEF', 'gov', 1], ['国家革新党 RN', 13, '#1C4E9D', 'gov', 1], ['独立民主联盟 UDI', 18, '#29439C', 'gov', 1],
  ['基督教社会党 PSC', 3, '#8B5A2B', 'gov', 1], ['共和党 PRep', 31, '#003F7F', 'gov', 1], ['国家自由意志党 PNL', 8, '#F4C400', 'gov']] },
{ id: 'co_chamber', group: '美洲', title: '哥伦比亚众议院', subtitle: '2026 年选举后 · 183 席', asOf: '2026-03-08 国会选举，维基百科 2026-11 版本', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/Chamber_of_Representatives_of_Colombia', parties: [
  ['历史公约 PH', 43, '#6F2DA8', 'opp'], ['其他（反对派）', 3, '#A98BC4', 'opp'], ['绿色联盟 AV', 7, '#00A651', 'cross'],
  ['和平席位（独立）CITREP', 5, '#8FBC8F', 'cross'], ['其他（独立）', 5, '#BBBBBB', 'cross'], ['和平席位（执政）CITREP', 11, '#6B8E23', 'gov', 1],
  ['自由党 PLC', 24, '#E30613', 'gov', 1], ['统一党 La U', 13, '#F7941D', 'gov', 1], ['激进变革党 CR', 12, '#B22234', 'gov', 1],
  ['保守党 PCC', 20, '#2C5FAA', 'gov', 1], ['其他（执政）', 9, '#7F9CC8', 'gov', 1], ['民主中心 CD', 30, '#00539F', 'gov', 1],
  ['民族救赎运动 MSN', 1, '#0A2240', 'gov', 1]] },
{ id: 'pe_chamber', group: '美洲', title: '秘鲁众议院', subtitle: '2026 年大选结果 · 130 席', asOf: '2026-04-12 大选（恢复两院制）', layout: 'hemicycle',
  source: 'https://en.wikipedia.org/wiki/2026_Peruvian_general_election', parties: [
  ['秘鲁团结党 JP', 32, '#2E8B57', 'opp'], ['现在国家党 AN', 10, '#E4002B', 'opp'], ['善治党 PBG', 18, '#1E90FF', 'cross'],
  ['公民建设党 OBRAS', 14, '#FFD700', 'cross'], ['人民力量党 FP', 41, '#FF7F00', 'gov', 1], ['人民革新党 RP', 15, '#00B5E2', 'cross']] }

// ---------- 大洋洲 ----------
,
{ id: 'au_hor', group: '大洋洲', title: '澳大利亚众议院', subtitle: '第 48 届议会现况 · 150 席', asOf: '2025-05-03 大选后，截至 2026-11', layout: 'westminster',
  note: '议长计入工党席数。', source: 'https://en.wikipedia.org/wiki/Australian_House_of_Representatives', parties: [
  ['工党 ALP', 94, '#DE3533', 'gov', 1], ['自由党 LIB', 27, '#0047AB', 'opp'], ['国家党 NAT', 14, '#006644', 'opp'],
  ['单一民族党 PHON', 2, '#F36C21', 'cross'], ['强大社区 CS', 2, '#8E44AD', 'cross'], ['绿党 GRN', 1, '#10C25B', 'cross'],
  ['凯特澳大利亚党 KAP', 1, '#B50204', 'cross'], ['中间联盟 CA', 1, '#FF6300', 'cross'], ['无党派 IND', 8, '#AAAAAA', 'cross']] },
{ id: 'au_senate', group: '大洋洲', title: '澳大利亚参议院', subtitle: '第 48 届议会现况 · 76 席', asOf: '2025-05-03 半数改选后，截至 2026-11-25', layout: 'westminster',
  source: 'https://en.wikipedia.org/wiki/Australian_Senate', parties: [
  ['工党 ALP', 30, '#DE3533', 'gov', 1], ['自由党 LIB', 22, '#0047AB', 'opp'], ['国家党 NAT', 4, '#006644', 'opp'],
  ['绿党 GRN', 10, '#10C25B', 'cross'], ['单一民族党 PHON', 5, '#F36C21', 'cross'], ['兰比网络 JLN', 1, '#7A7A7A', 'cross'],
  ['统一澳大利亚党 UAP', 1, '#FFED00', 'cross'], ['澳大利亚之声 AV', 1, '#00A99D', 'cross'], ['无党派 IND', 2, '#AAAAAA', 'cross']] },
{ id: 'nz_hor', group: '大洋洲', title: '新西兰众议院', subtitle: '2026 年大选最终结果 · 130 席', asOf: '2026-11-07 大选，官方最终结果 2026-11-27 公布', layout: 'westminster',
  note: '悬浮议会：国家党、ACT、新西兰优先党合计 65 席，差 1 席过半；执政方按看守政府标注。', source: 'https://en.wikipedia.org/wiki/2026_New_Zealand_general_election', parties: [
  ['绿党 GRN', 17, '#098137', 'cross'], ['毛利党 TPM', 5, '#B2001A', 'cross'], ['工党 LAB', 36, '#D82A20', 'opp'],
  ['机会党 TOP', 7, '#32DAC3', 'cross'], ['新西兰优先党 NZF', 12, '#000000', 'gov', 1], ['国家党 NAT', 40, '#00529F', 'gov', 1],
  ['ACT 党 ACT', 13, '#FDE401', 'gov', 1]] }
];
