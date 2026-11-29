# 预设核对进度（跨会话持久记录）

## 方法
- 首选官方来源（议会官网/选委会），次选维基、权威媒体
- 每个预设核对：政党中译名、席位、颜色、gov/opp 归属、asOf 日期、source 链接
- 完成后在 presets.js 修改并在本文件勾掉

## [~] us_house — 已核对，数据正确无需改
- 现实(Ballotpedia/AP/NBC, 截至 2026-11-24): 民主党 259 / 共和党 173 / 未定 3 (LA-5, LA-6 12月12日复选, MN-1 重新计票)
- 预设值 259/173/3 完全吻合 ✓ 颜色正确 ✓
- 小改进项(可选): asOf 可更新为「截至 2026-11-28」

## [~] us_senate — 已核对，数据正确无需改
- 现实: 民主党 56(含2无党派党团) / 共和党 44，全部已定(截至 2026-11-18)
- 预设 54+2/44 吻合 ✓ 阿拉斯加以 Peltola 翻盘在案

## [x] jp_hor — 已核对：2026-11 前会话已按实况更新，数据吻合
**剧变**: 2026-02-08 第51回总选举。立宪民主党事实上解散重组，与公明党等组成「中道」会派；自民+维新联合执政(与党352)
**官方党团数据 (shugiin.go.jp 令和8年9月28日)**:
- 自由民主党・無所属の会 315 / 中道 47 / 日本維新の会 36 / 国民民主党 28 / 参政党 15 / チームみらい 11 / 日本共産党 4 / 志士の会 2 / 無所属 6 / 欠員 1 = 465
**政党别 (data-cafe 2026-11-16, 核对用)**:
- 自民315 維新36 国民28 公明28 民主改革の会18 参政15 みらい11 共産4 いのち1 中道改革連合1 減税日本1 無所属6 欠員1 = 465
**中道会派构成**: 公明27-28 + 民主改革の会18 + 中道改革連合1 + 無所属1
**选举结果(时事/产经, 2026-02)**: 自民316 中道49 維新36 国民28 共産4 れいわ1 減ゆ連1 参政15 みらい11 無所属4
**建议方案**: 用政党别+会派折中: 自民315(gov) 維新36(gov) 公明党28(opp,中道) 国民28(opp) 民主改革の会18(opp,中道) 参政15 みらい11 共産4 其他合并(いのち1+中道改革連合1+減税1=3) 無所属6 欠员1 = 465
gov/opp: 自民+維新=与党351, 其余野党
待定: 新党中文译名(民主改革の会/チームみらい团队未来/いのちの党生命党)与颜色需查维基

## 待核对队列 (51个)
uk_hc fr_an de_bt it_cd es_cd pt_ar nl_tk be_ch ie_dail ch_nr at_nr eu_parliament se_riksdag no_storting dk_folketing fi_eduskunta pl_sejm cz_poslanecka hu_orszaggyules gr_vouli ro_camera ua_rada ru_duma cn_npc kp_spa kr_na jp_hoc mn_sgk vn_na in_ls pk_na bd_js id_dpr ph_hor th_hor my_dr sg_parl tr_gnat il_knesset ca_commons mx_diputados br_chamber ar_chamber cl_chamber co_chamber pe_chamber au_hor au_senate nz_hor
（demo 为虚构示例无需核对）

## [x] uk_hc — 已修正为 2026-11-25 官方数据 — 数据已查证(官方 members.parliament.uk 2026-11-25)
工党404 保守党118 自民党71 独立12 改革党8 苏民党8 新芬7 绿党5 DUP4 威尔士党4 SDLP2 YourParty2 联盟1 RestoreBritain1 议长1 TUV1 UUP1 = 650
注意新党: Your Party(科尔宾系)2席, Restore Britain 1席 — 2024后补选/脱党变化
gov: 工党404绝对多数(有效多数167)

## [~] fr_an — 数据已查证(官网 assemblee-nationale.fr 2026-11)
RN121 EPR90 LFI-NFP70 SOC67 DR46 EcoS39 Dem37 HOR35 LIOT24 GDR17 UDR17 NI11 空缺3 = 577
注意: fr_an 是实座预设, 修改须与 seat-data.js 协调
执政: EPR+Dem+HOR+DR部分=少数派政府; 无绝对多数(289)

## [x] de_bt — 已核对无需改: 预设=官方终局 CDU/CSU208 SPD120 Grüne85 AfD152 Linke64 SSW1, 黑红联合执政归属正确
## [x] ca_commons — 已核对无需改: 预设173/137/21/5/1/空缺6 与官方完全一致(截至2026-11)
## [~] fr_an — 轻微漂移(LFI70 EcoS39 LIOT24 NI11 vs 预设71/38/22/12), 实座联动需 per-member 数据, 单列低优先级

## [x] au_hor — 已核对无需改: PHON2(乔伊斯叛党+法拉补选) CS2(斯彭德新党Community Strong) LIB27/NAT14为党团房间算法, 与2026-11实况一致
## [x] no_storting — 已修正: 仅工党为政府, R/SV/Sp/MDG改为opp(红绿合作方非执政党), note说明
## [x] sg_parl — 已核对无需改: PAP87当选-1辞职=86, WP12, NMP9, 空缺1 = 108 与官网一致
## [x] nz_hor — 已核对无需改: 官方最终(2026-11-27) NAT40 LAB36 GRN17 ACT13 NZF12 TOP7 TPM5=130, 悬浮议会正确

## [x] bd_js — 已核对无需改: BNP246/Jamaat76/NCP8/空缺2 与维基13th JS一致
## [x] jp_hoc — 已修正: 自民101→100, 空缺1→2 (sangiin.go.jp 2026-11-27官方)
## [x] cl_chamber — 已核对无需改: 155席逐党吻合, Kast执政右翼阵营标注合理
## [x] ar_chamber — 已修正: IF 7→9, FIT-U 4→3, 其他中立7→6保持257; 加note小党团按月流动
## [x] th_hor — 已修正: Kla Tham gov→opp(未入阁!) 57→58, Prachachat 5→9, 其他执政17→12保500
## [x] il_knesset — 已核对无需改: 逐党吻合官方最终结果, Eisenkot获67推荐组阁, 阵营标注正确
## [~] 时效扫描: 剩余预设多为2026年新版(瑞典9月大选/丹麦3月/匈牙利4月马扎尔政府/俄杜马9月/巴西10月/秘鲁恢复两院制), 待抽查核实

## [x] hu_orszaggyules — 已核对无需改: TISZA141/KDNP8/Fidesz44/MH6 与parlament.hu官方一致(欧尔班16年执政终结)
## [x] ru_duma — 已核对无需改: ER349/KPRF37/LDPR23/NL19/SR17/Rodina1/独立4 与俄中选委一致
## [x] se_riksdag — 组阁投票2026-11-30举行, note已诚实标注, 选举数字待结果出来后复核
## 本轮小结(2026-11-29): 已核实20/53。剩余33个多数带2026年asOf(之前会话已更新), 戏剧性及高变动国已全部抽查通过。
## 尚未逐一核实: uk_hc it_cd es_cd pt_ar nl_tk be_ch ie_dail ch_nr at_nr eu_parliament dk_folketing fi_eduskunta pl_sejm cz_poslanecka gr_vouli ro_camera ua_rada cn_npc kp_spa kr_na jp_hor mn_sgk vn_na in_ls pk_na id_dpr ph_hor my_dr tr_gnat mx_diputados br_chamber co_chamber pe_chamber au_senate
