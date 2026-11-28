"""Rebuild dated data from captured official parliamentary HTML pages."""
import argparse
import html
import json
import re
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("html", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--date", required=True)
parser.add_argument("--singapore", type=Path)
parser.add_argument("--singapore-members", type=Path)
parser.add_argument("--npc", type=Path)
parser.add_argument("--france", type=Path)
parser.add_argument("--france-groups", type=Path)
parser.add_argument("--france-members", type=Path)
parser.add_argument("--canada", type=Path)
args = parser.parse_args()

raw = args.html.read_text(encoding="utf-8")
svg = ET.fromstring(re.search(r"<svg\b.*?</svg>", raw, re.S)[0])
people = {}
for match in re.findall(r'\{[^{}]*"nameWithSeatNumber"[^{}]*\}', raw):
    item = json.loads(match)
    number = int(item["seatNumber"])
    assert number not in people
    people[number] = item

places = {}
for element in svg.iter():
    if "data-seatnumber" not in element.attrib:
        continue
    number = int(element.attrib["data-seatnumber"])
    if not 1 <= number <= 169:
        continue  # The inner cabinet row is not part of the 169 elected places.
    assert element.tag == "rect"
    assert number not in places
    x, y, w, h = (float(element.attrib[k]) for k in ("x", "y", "width", "height"))
    x, y = x + w / 2, y + h / 2
    if transform := element.get("transform"):
        a, b, c, d, e, f = map(float, re.fullmatch(r"matrix\(([^)]+)\)", transform)[1].replace(",", " ").split())
        x, y = a*x + c*y + e, b*x + d*y + f
    places[number] = round(x, 3), round(y, 3)
assert set(places) == set(range(1, 170))
assert len(set(places.values())) == 169

parties = [
    ("R", "红党 R", "#e90302", "opp"),
    ("SV", "社会主义左翼党 SV", "#bd365d", "opp"),
    ("A", "工党 Ap", "#d22034", "gov"),
    ("SP", "中间党 Sp", "#14773c", "opp"),
    ("MDG", "绿党 MDG", "#6a9325", "opp"),
    ("KRF", "基督教民主党 KrF", "#cf9406", "opp"),
    ("V", "自由党 V", "#00807b", "opp"),
    ("H", "保守党 H", "#689ed2", "opp"),
    ("FRP", "进步党 FrP", "#16447c", "opp"),
]
indices = {abbr: i for i, (abbr, *_) in enumerate(parties)}
counts = Counter()
seats = []
for number, (x, y) in sorted(places.items()):
    item = people.get(number)
    name = district = ""
    index = None
    if item:
        name = re.sub(r" - nr\. \d+$", "", item["nameWithSeatNumber"])
        district = item.get("county", "")
        index = indices.get(item["partyId"].upper())
        if index is None:
            raise ValueError(f"Unknown party {item['partyId']!r}")
        counts[index] += 1
    seats.append([number, x, y, index, name, district])
assert sum(counts.values()) == 169, counts

result = dict(
    subtitle="官方议场 · 按选区分配固定座位",
    asOf=f"{args.date} 抓取 · 此日期为页面快照日期",
    source="https://www.stortinget.no/no/representanter-og-komiteer/representantene/salplassering/",
    note="位置、座号、姓名、党团和选区取自议会网页；只保留 1–169 号议员位，不含内圈部长席。",
    layout="hemicycle",
    radius=8.8,
    parties=[[name, counts[i], color, side] for i, (_, name, color, side) in enumerate(parties)],
    seats=seats,
)
sources = {"no_storting": result}
if args.singapore and args.singapore_members:
    plan = args.singapore.read_text(encoding="utf-8")
    listing = args.singapore_members.read_text(encoding="utf-8")
    payload = next(json.loads(m)[1] for m in re.findall(r'self\.__next_f\.push\((\[.*?\])\)</script>', listing)
                   if "initialMPs" in m and "party_affliation" in m)
    roster = json.JSONDecoder().raw_decode(payload.split('"initialMPs":',1)[1])[0]["data"]
    indexed = {p["url"]:p for p in roster}
    parties_sg = [["人民行动党 PAP",0,"#aa483b","gov"],["工人党 WP",0,"#35759f","opp"],["官委议员 NMP",0,"#71825d","cross"]]
    result_sg=[]
    member = re.compile(r'<a href="/mps/list-of-current-mps/mp/details/([^"]+)">([^<]+)</a>')
    cols = re.findall(r'<div class="column-(\w+)"><ul class="seats-list">(.*?)</ul>', plan, re.S)
    assert len(cols) == 8
    seen = set()
    def add_sg(node, x, y, label):
        match = member.search(node)
        name = district = ""
        index = None
        if match:
            slug, name = match.groups()
            assert slug not in seen
            seen.add(slug)
            record = indexed[slug]
            affiliation = record["party_affliation"].replace("’","'")
            index = ["People's Action Party","Workers' Party","Nominated Member of Parliament"].index(affiliation)
            district = re.search(r'constituency">(.*?)</div>',listing[listing.index(f'/details/{slug}"'):])
            district = html.unescape(district[1]) if district else ""
            parties_sg[index][1] += 1
        result_sg.append([label,x,y,index,html.unescape(name),district])
    for col, (_, values) in enumerate(cols):
        nodes = re.findall(r'<li class="seat(?: unfilled)?">(.*?)</li>',values,re.S)
        for i, node in enumerate(nodes):
            add_sg(node, (col - 3.5)*34+(-37 if col<4 else 37), 35+i*23+(18-len(nodes))*11.5, f"{chr(65+col)}-{i+1}")
    speaker = re.search(r'class="speaker"[^>]*>(.*?)</div>',plan,re.S)
    if not speaker:
        speaker = re.search(r'(<a href="[^"]+seah-kian-peng">[^<]+</a>)',plan)
    add_sg(speaker[1],0,0,"Speaker")
    assert seen == set(indexed), (len(seen), set(indexed)-seen)
    sources["sg_parl"] = dict(
        subtitle="官方议场 · 对峙长凳与中央过道", asOf=f"{args.date} 抓取 · 此日期为页面快照日期",
        source="https://www.parliament.gov.sg/seating-plan",
        note="按官方网页的左右区块、列序和列内顺序绘制，等距重绘，A–H 为本图索引并非官方座号；议长计入所属政党。",
        layout="westminster",radius=10,parties=parties_sg,seats=result_sg,
    )
if args.npc:
    npc = args.npc.read_text(encoding="utf-8")
    paragraphs = (html.unescape(re.sub(r"<[^>]+>", "", p)).strip() for p in re.findall(r"<p\b[^>]*>(.*?)</p>",npc,re.S))
    rows = [m.groups() for p in paragraphs if (m := re.fullmatch(r"(.+?)（(\d+)名）",p))]
    assert len(rows)==35 and sum(int(n) for _,n in rows)==2977, rows
    sources["cn_npc"] = [[name, int(total)] for name,total in rows]

if args.france and args.france_groups and args.france_members:
    plan = args.france.read_text(encoding="utf-8")
    groups_page = args.france_groups.read_text(encoding="utf-8")
    roster = args.france_members.read_text(encoding="utf-8")
    official_places = json.loads(html.unescape(re.search(r'data-siegeData="([^"]+)',plan)[1]))
    names = {k:html.unescape(v) for k,v in re.findall(r'<option value="/deputes/fiche/OMC_(PA\d+)">([^<]+)',roster)}
    palette = {k.upper():html.unescape(v) for k,v in re.findall(r'background-color:\s*(#[\da-fA-F]{6});.*?block-list--item-wrapper--title[^>]*>\s*<span>([^<]+)',groups_page,re.S)}
    translations = {
        "#830E21":"民主与共和左翼 GDR", "#C00D0D":"不屈法国 LFI–NFP", "#77AA79":"生态与社会 Écologiste",
        "#F5B4CE":"社会党与相关议员 SOC", "#FFD96F":"自由、独立、海外与领地 LIOT", "#7B4591":"共和同行 EPR",
        "#F07E26":"民主人士 DEM", "#B5E2F9":"地平线与独立派 HOR", "#8CB0DC":"共和右派 DR",
        "#3367A7":"共和右翼联盟 UDR", "#313567":"国民联盟 RN", "#8D949A":"无党团 NI",
    }
    fr_parties = [[translations.get(color,name),0,color,"cross"] for color,name in sorted(palette.items(),key=lambda x:list(translations).index(x[0]) if x[0] in translations else 999)]
    group_ids = {row[2]:i for i,row in enumerate(fr_parties)}
    fr_seats = []
    fr_tree = ET.fromstring(re.search(r"<svg\b.*?</svg>",plan,re.S)[0])
    for e in fr_tree.iter():
        sid = e.get("id","")
        if not re.fullmatch(r"p(?:\d+|president)",sid):
            continue
        if sid == "ppresident":
            x,y = float(e.get("cx")),float(e.get("cy"))
        else:
            assert e.get("transform") == "matrix(0.28,0,0,0.28,0,0)"
            # Each seat is a closed polygon. Use the mean of the polygon's vertices.
            vertices = []
            px = py = 0
            for command,coords in re.findall(r"([MLml])([^MLmlzZ]+)",e.get("d")):
                values = [float(n) for n in re.findall(r"-?(?:\d+(?:\.\d*)?|\.\d+)",coords)]
                assert len(values) % 2 == 0
                for a,b in zip(values[::2],values[1::2]):
                    px,py = (px+a,py+b) if command.islower() else (a,b)
                    vertices.append((px,py))
            x,y = [sum(axis)*.28/len(vertices) for axis in zip(*vertices)]
        match = official_places.get(sid[1:])
        name = ""
        i = None
        if match:
            i = group_ids[match["couleur"].upper()]
            name = names[match["tooltipUrl"].split("/")[-1]]
            fr_parties[i][1] += 1
        fr_seats.append(["Présidence" if sid=="ppresident" else sid[1:],round(x,3),round(y,3),i,name,""])
    assert sum(p[1] for p in fr_parties) == len(official_places) == len(names)
    assert len({p[0] for p in fr_seats}) == len(fr_seats)
    sources["fr_an"] = dict(
        subtitle="官方半圆议场 · 按议会党团着色",asOf=f"{args.date} 抓取 · 此日期为页面快照日期",
        source="https://www.assemblee-nationale.fr/dyn/vos-deputes/hemicycle",
        note="座位位置取自议会官方平面图，姓名和党团由议会名录核对；空心标记表示官方平面图上未关联议员的位置，不等于议会的法定空缺席数。",
        layout="hemicycle",radius=1.28,parties=fr_parties,seats=fr_seats,
    )

if args.canada:
    plan = args.canada.read_text(encoding="utf-8")
    grid = plan.split('class="floorplan-table"',1)[1].split('floorplan-listview',1)[0]
    rows = re.split(r'<div class="floorplan-row">',grid)[1:]
    assert len(rows) == 12
    ca_parties = [
        ["Liberal","自由党 LPC",0,"#c34148","gov"],["Conservative","保守党 CPC",0,"#315294","opp"],
        ["Bloc Québécois","魁人政团 BQ",0,"#3e8bab","opp"],["NDP","新民主党 NDP",0,"#bc681d","opp"],
        ["Green Party","绿党 GPC",0,"#4b8748","cross"],
    ]
    by_party = {p[0]:i for i,p in enumerate(ca_parties)}
    ca_seats = []
    seen = set()
    def add_ca(node,x,y,label):
        match = re.search(r'<button class="floorplan-cell occupied[^>]+data-person-id="(\d+)"',node)
        name = district = ""
        index = None
        if match:
            assert match[1] not in seen
            seen.add(match[1])
            def field(k):
                return html.unescape(re.search(rf'class="floorplan-mip-mp-{k}"[^>]*>([^<]+)',node)[1]).strip()
            name,district = field("name"),field("constituency")
            index = by_party[field("party")]
            ca_parties[index][2]+=1
        elif 'class="floorplan-cell unoccupied"' not in node:
            return
        ca_seats.append([label,x,y,index,name,district])
    for r,row in enumerate(rows):
        cols = re.split(r'<div class="floorplan-col"[^>]*>',row.split('class="floorplan-center"',1)[0])[1:]
        assert len(cols) == 32
        for c,node in enumerate(cols):
            label=f"{'L'+str(6-r) if r<6 else 'R'+str(r-5)}-{c+1}"
            add_ca(node,c*21,(r-5.5)*23+(-28 if r<6 else 28),label)
    add_ca(grid.split('id="floorplan-speaker-chair"',1)[1],-18,0,"Speaker")
    assert sum(p[2] for p in ca_parties) == len(seen) == 337
    sources["ca_commons"] = dict(
        subtitle="官方议场 · 两侧各六排",asOf=f"{args.date} 抓取 · 此日期为页面快照日期",
        source="https://www.ourcommons.ca/MEMBERS/en/seating-plan",
        note="依据议会官方图重绘议长席、左右排、顺序和标为空的位置；L/R 为本图索引，不是官方座号。按官方党籍统计，议长计入自由党。",
        layout="westminster",radius=8.7,parties=[p[1:] for p in ca_parties],seats=ca_seats,
    )

lines = ["// Dated official data; generated by build-seat-sources.py.", "window.ATLAS_SEAT_DATA = {"]
for key,payload in sources.items():
    if isinstance(payload, dict):
        values=payload["seats"]
        block=json.dumps({k:v for k,v in payload.items() if k!="seats"},ensure_ascii=False,indent=2).rstrip()[:-2]
        block+=',\n  "seats": [\n'+",\n".join("    "+json.dumps(row,ensure_ascii=False) for row in values)+"\n  ]\n}"
    else:
        block=json.dumps(payload,ensure_ascii=False)
    lines.append(f"{key}: {block},")
args.output.write_text("\n".join([*lines,"};",""]), encoding="utf-8")
