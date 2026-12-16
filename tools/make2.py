import collections
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
H=3600; D=86400
# 目标：标准玩家（免费、每天正常上线、离线收益照拿）各境界总耗时（秒）
realm_time=collections.OrderedDict([('凡人',120),('练气',25*60),('筑基',10*H),('结丹',4*D),('元婴',8*D),('化神',15*D),('返虚',30*D)])
# 各境界开始时的标准产出（修为/秒，含挂机、吐纳、丹药等全部来源折算）
TGT={'凡人':5,'练气':10,'筑基':20,'结丹':40,'元婴':80,'化神':160,'返虚':320}  # 各境界首层每周天打坐修为，逐境翻倍
rate0={k:v/(8*0.7) for k,v in TGT.items()}
stage_share=[0.20,0.23,0.27,0.30]; stages=['前期','中期','后期','圆满']
LG=1.008  # 同一境界 80 层，单层耗时逐层 ×1.015
order=list(realm_time)
rows=[]  # (境界,小阶,层,单层耗时秒,产出/秒)
def geo_split(total,n,g):
    s=sum(g**i for i in range(n)); return [total*g**i/s for i in range(n)]
for ri,rn in enumerate(order):
    nxt = rate0[order[ri+1]] if ri+1<len(order) else rate0[rn]*2
    end_rate = nxt/1.25   # 突破下一境界时产出再跳 1.5 倍
    if rn=='凡人': layers=[('—',1,realm_time[rn])]
    elif rn=='练气': layers=[('—',i+1,t) for i,t in enumerate(geo_split(realm_time[rn],9,1.1))]
    else:
        ts=geo_split(realm_time[rn],80,LG)
        layers=[(stages[k//20],k%20+1,ts[k]) for k in range(80)]
    n=len(layers)
    for k,(sn,l,t) in enumerate(layers):
        p=k/max(1,n-1) if n>1 else 0
        r=rate0[rn]*(end_rate/rate0[rn])**p
        rows.append((rn,sn,l,t,r))
cn='一二三四五六七八九'
def nm(rn,sn,l): return rn if rn=='凡人' else (f'练气{cn[l-1]}层' if rn=='练气' else f'{rn}{sn}·第{l}层')
fill={'凡人':'F2F2F2','练气':'E8F3EE','筑基':'DDEFE6','结丹':'F6EFD9','元婴':'E6ECF5','化神':'F1E6F2','返虚':'FBE9E3'}
rates={'练气':'80%','筑基':'65%','结丹':'50%','元婴':'40%','化神':'30%'}
nxtn={'练气':'筑基','筑基':'结丹','结丹':'元婴','元婴':'化神','化神':'返虚'}
wb=Workbook(); ws=wb.active; ws.title='经验表'
TICK=8; SIT=0.7
abs0={'凡人':1.0,'练气':1.1,'筑基':1.25,'结丹':1.5,'元婴':1.8,'化神':2.2,'返虚':2.7}
abs_cnt=collections.Counter(r[0] for r in rows); abs_seen=collections.Counter()
def absorb(rn):
    k=abs_seen[rn]; abs_seen[rn]+=1; n=abs_cnt[rn]; i=order.index(rn)
    nx=abs0[order[i+1]] if i+1<len(order) else 3.2
    return abs0[rn]+(nx-abs0[rn])*k/n
ws.append(['序号','境界','小阶','层','显示名','本层所需修为','累计修为','灵气吸收率','标准洞府灵气(每周天)','标准每周天打坐修为','本层所需周天数','本层耗时(小时)','标准玩家到达(开服第几天)','头部玩家到达(天)','休闲玩家到达(天)','说明'])
T=0;cum=0;summ=collections.OrderedDict();reach={}
for i,(rn,sn,l,t,r) in enumerate(rows):
    q=round(r*t, -1 if r*t>1000 else 0); cum+=q
    ab=round(absorb(rn),3)
    day=T/D+1
    note=''
    if rn=='凡人': note='修满后「引气入体」，必定成功'
    elif rn=='练气' and l==9: note='冲击筑基，成功率 80%'
    elif sn=='圆满' and l==20:
        note = '冲击返虚：开服满 30 天、灵界开放后才可突破' if rn=='化神' else (f'冲击{nxtn[rn]}，成功率 {rates[rn]}' if rn in nxtn else '灵界后续境界，敬请期待')
    elif l==20 and sn in stages[:3]: note=f'进入{stages[stages.index(sn)+1]}'
    ws.append([i+1,rn,sn,l,nm(rn,sn,l),q,cum,ab,round(r*TICK*SIT/ab),round(r*TICK*SIT),round(t/TICK),round(t/H,2),round(day,2),round(T/1.6/D+1,2),round(T/0.6/D+1,2),note])
    for c in ws[ws.max_row]: c.fill=PatternFill('solid',fgColor=fill[rn])
    a=summ.setdefault((rn,sn),[0,0,0,day]); a[0]+=1;a[1]+=q;a[2]+=t
    T+=t
    reach.setdefault(rn,day)
for c in ws[1]: c.font=Font(bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='2F5D50'); c.alignment=Alignment(horizontal='center',vertical='center',wrap_text=True)
ws.row_dimensions[1].height=34
for col,w in zip('ABCDEFGHIJKLMNOP',[6,7,7,5,18,16,18,10,14,14,12,11,13,12,12,38]): ws.column_dimensions[col].width=w
for row in ws.iter_rows(min_row=2):
    row[5].number_format='#,##0'; row[6].number_format='#,##0'; row[7].number_format='0%'; row[8].number_format='#,##0'; row[9].number_format='#,##0'; row[10].number_format='#,##0'
ws.freeze_panes='F2'; ws.auto_filter.ref=f'A1:P{ws.max_row}'
s=wb.create_sheet('小阶汇总')
s.append(['境界','小阶','层数','本阶修为合计','本阶耗时(天)','标准玩家进入本阶(开服第几天)'])
for (rn,sn),a in summ.items(): s.append([rn,sn,a[0],a[1],round(a[2]/D,2),round(a[3],2)])
for c in s[1]: c.font=Font(bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='2F5D50')
for col,w in zip('ABCDEF',[8,8,6,20,12,26]): s.column_dimensions[col].width=w
for row in s.iter_rows(min_row=2): row[3].number_format='#,##0'
# 属性页（沿用 13 项属性）
ri_map={rn:i for i,rn in enumerate(order)}
cnt=collections.Counter(r[0] for r in rows); seen=collections.Counter()
a=wb.create_sheet('境界属性',2)
a.append(['序号','显示名','气血','真元','物攻','法攻','物防','法防','会心','会心倍率','境界战力'])
for i,(rn,sn,l,t,r) in enumerate(rows):
    ri=ri_map[rn]; k=seen[rn]; seen[rn]+=1; p=k/cnt[rn]
    A=10*4**ri*2**p; cr=0.05+ri*0.01; cd=1.5+ri*0.05
    cp=(A*10*0.1+A*2*0.2+A+A+A*0.5+A*0.5)*(1+cr*(cd-1))
    a.append([i+1,nm(rn,sn,l),round(A*10),round(A*2),round(A),round(A),round(A*.5),round(A*.5),cr,cd,round(cp)])
    for c in a[a.max_row]: c.fill=PatternFill('solid',fgColor=fill[rn])
for row in a.iter_rows(min_row=2):
    for c in row[8:10]: c.number_format='0.0%'
    for c in row[2:8]+(row[10],): c.number_format='#,##0'
for c in a[1]: c.font=Font(bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='2F5D50')
for col,w in zip('ABCDEFGHIJK',[6,18,12,10,10,10,10,10,8,9,12]): a.column_dimensions[col].width=w
a.freeze_panes='C2'
d=wb.create_sheet('参数说明')
L=[['参数','值','含义'],
 ['做法','','先定「标准玩家」在每个境界花多少时间、每秒产出多少修为，再反推每层所需修为 = 标准产出 × 单层耗时'],
 ['周天','8 秒','每 8 秒结算一次修为，1 小时 = 450 周天，1 天 = 10,800 周天'],
 ['每周天打坐修为','','= 洞府灵气 × 灵气吸收率 × (1 + 其他加成)'],
 ['灵气吸收率','境界决定','凡人100%、练气120%、筑基150%、结丹250%、元婴400%、化神700%、返虚1200%，境界内逐层平滑涨到下一境界'],
 ['标准洞府灵气','洞府决定','标准玩家在这一层时洞府每周天应产出的灵气，是给聚灵阵等级表定数值的目标'],
 ['打坐占比','70%','标准玩家的修为约 70% 来自打坐，其余 30% 来自丹药、吐纳、历练等'],
 ['标准玩家','','免费、每天正常上线、离线收益照拿。头部玩家按 1.6 倍速度、休闲玩家按 0.6 倍速度估算到达天数'],
 [],['境界','标准总耗时','开始时标准产出(修为/秒)']]
for rn in order: L.append([rn, f'{realm_time[rn]/D:.2f} 天' if realm_time[rn]>=D else f'{realm_time[rn]/H:.2f} 小时' if realm_time[rn]>=H else f'{realm_time[rn]/60:.0f} 分钟', rate0[rn]])
L+=[[],
 ['层间耗时倍率',LG,'同一境界 80 层连续计算，每层耗时 ×1.008，圆满末层约是前期首层的 1.9 倍；四个小阶耗时约占 21% / 24% / 26% / 29%'],
 ['练气层间耗时倍率',1.1,'练气九层共 25 分钟，每层耗时 ×1.1'],
 ['产出成长','','每个境界首层每周天打坐修为逐境翻倍：凡人5、练气10、筑基20、结丹40、元婴80、化神160、返虚320；境界内平滑涨到下一境界的 80%，突破时再跳 1.25 倍'],
 ['单调性','','每一层所需修为都比上一层多，跨小阶、跨境界都不会回落'],
 ['化神卡点','','标准玩家约开服第 28 天修满化神圆满；头部玩家约第 18 天修满，之后等到第 30 天灵界开放'],
 ['返虚','','灵界境界，节奏为占位，等灵界规划时再定'],
 [],['属性公式','','见「境界属性」页：基准值 A = 10 × 4^境界序号 × 2^本境进度；气血10A、真元2A、物攻法攻A、物防法防0.5A'],
]
for x in L: d.append(x)
for c in d[1]: c.font=Font(bold=True)
for col,w in zip('ABC',[16,30,80]): d.column_dimensions[col].width=w
wb.save('docs/境界经验表.xlsx')
# summary print
R=collections.OrderedDict()
for (rn,sn,l,t,r),row in zip(rows,ws.iter_rows(min_row=2,values_only=True)):
    b=R.setdefault(rn,[row[5],0,0,row[12],row[13],row[14],(row[7],row[8],row[9])]); b[1]=row[5]; b[2]+=row[5]
for rn,b in R.items(): print(rn, f'{b[0]:,.0f}', f'{b[1]:,.0f}', f'{b[2]:,.0f}', b[3],b[4],b[5], 'tick0',b[6])
print('end day', T/D+1, T/1.6/D+1, T/0.6/D+1)
ce=sum(t for (rn,sn,l,t,r) in rows if order.index(rn)<=5)
print('化神圆满修满', ce/D+1, ce/1.6/D+1, ce/0.6/D+1)
