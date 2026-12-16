import collections
from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
P='docs/境界经验表.xlsx'
wb=load_workbook(P)
exp=wb['经验表']
avg=collections.defaultdict(list)
for r in exp.iter_rows(min_row=2,values_only=True): avg[r[1]].append(r[9])
avgt={k:sum(v)/len(v) for k,v in avg.items()}
if '物品总表' in wb.sheetnames: del wb['物品总表']
ws=wb.create_sheet('物品总表',3)
H=['物品ID','分类','子类','名称','品质','境界','方向','使用条件','效果','数值','叠加/限制','获取方式']
ws.append(H)
Q=[('白','F2F2F2','555555'),('绿','DDF2DD','2E7D32'),('蓝','DCE8F8','1F4E9A'),('紫','EADCF8','6A1B9A'),('金','FBEFC9','A06A00')]
realms=['练气','筑基','结丹','元婴','化神','返虚']
xw={'练气':'聚气丹','筑基':'凝元丹','结丹':'金液丹','元婴':'养婴丹','化神':'化灵丹','返虚':'归真丹'}
pj={'筑基':('筑基丹','练气'),'结丹':('结金丹','筑基'),'元婴':('化婴丹','结丹'),'化神':('通神丹','元婴'),'返虚':('破虚丹','化神')}
tick=[30,60,120,240,480]; rate=[0.03,0.06,0.10,0.15,0.25]
rows=[]
# 装备与法宝（来自装备法宝页）
eq=wb['装备法宝']; n1=n2=0
for r in eq.iter_rows(min_row=2,values_only=True):
    rn,req,slot,dirn,typ,name,qq=r[:7]
    attrs=[]
    lab=['气血','真元','物攻','法攻','物防','法防','会心','会心倍率','怪物伤害加成','法宝增伤','法宝减伤']
    for l,v in zip(lab,r[7:18]):
        if v: attrs.append(f'{l} +{v:.1%}' if isinstance(v,float) and v<5 else f'{l} +{v:,}')
    eff=r[18] or ''
    if r[19]: eff+=f'；倍率 {r[19]:.0%}，固定伤害 {r[20]:,}'
    if r[21]: eff+=f'；冷却 {r[21]} 回合'
    if slot=='法宝': n2+=1; iid=20000+n2; cat='法宝'
    else: n1+=1; iid=10000+n1; cat='装备'
    rows.append([iid,cat,f'{slot}·{typ}' if slot!=typ else slot,name,qq,rn,dirn,f'{req}可穿戴','；'.join(attrs+([eff] if eff else [])),'','不可叠加',f'锻造（{r[22]}）'])
# 修为丹
k=0
for rn in realms:
    for qi,(qn,_,_) in enumerate(Q):
        k+=1
        import math
        b=300*2**realms.index(rn)
        v=b*(tick[qi]//tick[0])
        rows.append([30000+k,'丹药','修为丹',f'{qn}品{xw[rn]}',qn,rn,'通用',f'{rn}期间服用',f'立即获得修为，相当于本境界首层 {tick[qi]} 周天的打坐修为',f'{v:,.0f} 修为','可叠加；所有修为丹合计每日最多服用 20 颗',f'炼丹炉炼制（{qn}品{rn}妖丹 ×30，同品质）'])
# 破境丹
k=0
for rn,(nm,frm) in pj.items():
    for qi,(qn,_,_) in enumerate(Q):
        k+=1
        cond = f'{frm}圆满第20层修满，冲击{rn}时服用' + ('；开服满 30 天后才可突破' if rn=='返虚' else '')
        rows.append([31000+k,'丹药','破境丹',f'{qn}品{nm}',qn,frm,'通用',cond,f'本次冲击{rn}成功率 +{rate[qi]:.0%}',f'+{rate[qi]:.0%}','可叠加；每次突破最多服用 3 颗，失败也会消耗',f'炼丹炉炼制（{qn}品{frm}妖丹 ×30，同品质）'])
# 妖丹
k=0
for i,rn in enumerate(realms):
    for qn,_,_ in Q:
        k+=1
        rows.append([50000+k,'材料','妖丹',f'{qn}品{rn}妖丹',qn,rn,'通用','—',f'炼丹材料，炼出{qn}品{xw[rn]}'+(f'或{qn}品{pj[realms[i+1]][0]}' if i+1<len(realms) else ''),'—','可叠加',f'击杀{rn}怪物掉落'])
# 兽材
k=0
for i,rn in enumerate(realms):
    for qn,_,_ in Q:
        k+=1
        rows.append([51000+k,'材料','兽材',f'{qn}品{rn}兽材',qn,rn,'通用','—',f'锻造材料，锻造{rn}装备和法宝','—','可叠加',f'击杀{rn}怪物掉落'])
# 货币
rows.append([40001,'货币','灵石','灵石','—','—','通用','—','通用货币','—','可叠加','待定'])
for r in rows:
    ws.append(r)
    q=r[4]; qd={a:(b,c) for a,b,c in Q}
    if q in qd:
        for c in ws[ws.max_row]: c.fill=PatternFill('solid',fgColor=qd[q][0])
        ws.cell(ws.max_row,4).font=Font(bold=True,color=qd[q][1]); ws.cell(ws.max_row,5).font=Font(bold=True,color=qd[q][1])
    if r[6]=='法修': ws.cell(ws.max_row,7).font=Font(bold=True,color='1F4E9A')
    if r[6]=='体修': ws.cell(ws.max_row,7).font=Font(bold=True,color='9A2A1F')
for c in ws[1]: c.font=Font(bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='2F5D50'); c.alignment=Alignment(horizontal='center')
for i,w in enumerate([8,6,10,14,5,6,6,34,60,14,36,8]): ws.column_dimensions[chr(65+i)].width=w
ws.freeze_panes='E2'; ws.auto_filter.ref=f'A1:L{ws.max_row}'
d=wb['参数说明']
for x in [[],['物品总表','',''],
 ['编号','','1xxxx 装备，2xxxx 法宝，30xxx 修为丹，31xxx 破境丹，4xxxx 货币，50xxx 妖丹，51xxx 兽材'],
 ['品质','白/绿/蓝/紫/金','只有丹药分品质；同一种丹药五个品质效果递增'],
 ['修为丹','','每个境界一种，下一境界的丹是上一境界的 2 倍：白品 练气300、筑基600、结丹1200、元婴2400、化神4800、返虚9600；同境界每高一品翻倍（金品=白品×16）；所有修为丹合计每日最多 20 颗'],
 ['破境丹','','每个大境界一种，冲击该境界时服用；成功率加成 白+3%、绿+6%、蓝+10%、紫+15%、金+25%；每次突破最多 3 颗'],
 ['丹药获取','','击杀怪物掉落本境界妖丹，在炼丹炉炼制：修为丹和破境丹都用 30 个同品质的本境界妖丹炼 1 颗；妖丹也分白绿蓝紫金五品；出丹品质按炼丹炉等级概率随机，另有保底值机制（见「炼丹炉」页）'],
 ['标准玩家服丹量','','每天约 10 颗蓝品 + 5 颗紫品 ≈ 2,400 周天，约占全天修为 15%']]: d.append(x)
wb.save(P)
print(len(rows))
for r in rows:
    if r[1]=='丹药' and r[5] in('结丹','化神'): print(r[0],r[3],r[9],r[7])
