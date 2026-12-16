from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
P='docs/境界经验表.xlsx'
wb=load_workbook(P)
if '周天收益' in wb.sheetnames: del wb['周天收益']
ws=wb.create_sheet('周天收益',1)
src=wb['经验表']
pill={'练气':300,'筑基':600,'结丹':1200,'元婴':2400,'化神':4800,'返虚':9600}
MIX=8*4+5*8+1*16  # 标准每天14颗：8蓝+5紫+1金，按白品倍数
hdr=['境界','小阶','灵气吸收率','标准洞府灵气(每周天)','每周天打坐修为(加成0)','每小时打坐(450周天)','每天打坐(10,800周天)','14颗修为丹(8蓝5紫1金)','丹药占当天修为','打坐占当天修为','其他来源(待定)占比','标准玩家进入(开服第几天)']
ws.append(hdr)
seen=set(); out=[]
for r in src.iter_rows(min_row=2,values_only=True):
    rn,sn=r[1],r[2]
    if (rn,sn) in seen: continue
    seen.add((rn,sn))
    ab,lq,sit,day=r[7],r[8],r[9],r[12]
    d=sit*10800; tot=d/0.7
    p=pill.get(rn,0)*MIX
    ps=p/tot
    ws.append([rn,sn,f'{ab:.0%}',lq,sit,sit*450,d,p,f'{ps:.1%}','70%',f'{0.3-ps:.1%}' if p else '30%',day])
    out.append((rn,sn,ab,lq,sit,d,p,ps,day))
ws.append([])
notes=[
 ['公式','每周天打坐修为 = 洞府灵气 × 灵气吸收率 × (1 + 其他加成)'],
 ['周天','8 秒 1 周天；1 小时 450 周天；1 天 10,800 周天；离线也照常结算'],
 ['灵气吸收率','随境界走，境界内逐层平滑涨：凡人100% → 练气110% → 筑基125% → 结丹150% → 元婴180% → 化神220% → 返虚270%，返虚圆满约319%'],
 ['洞府灵气','随洞府（聚灵阵）等级走，表中是标准玩家在该小阶时应达到的数值，给聚灵阵等级表定目标用'],
 ['其他加成','留给功法、古宝、神通等系统，等你定了内容再填；本表按加成 0 计算'],
 ['标准玩家修为构成','打坐约 70%；修为丹约 10%~20%；剩下的留给后续系统（历练等，待定）'],
 ['每日服丹上限','每天最多服用 14 颗修为丹（各境界、各品质合计）；破境丹不占这个数，每次突破最多 3 颗'],
 ['标准服丹配比','每天 14 颗：8 蓝 + 5 紫 + 1 金 = 88 颗白品的量'],
 ['服用低境界丹药','可以吃以前境界的修为丹，按丹药本身修为获得，不另打折（上一境界的丹本来就只有一半）；不能吃比当前境界高的丹；都占每天 14 颗的名额'],
]
for n in notes: ws.append(n)
for c in ws[1]: c.font=Font(bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='2F5D50'); c.alignment=Alignment(horizontal='center',vertical='center',wrap_text=True)
ws.row_dimensions[1].height=40
for col in 'ABCDEFGHIJKL': ws.column_dimensions[col].width=14
ws.column_dimensions['B'].width=90 if False else 10
# fix stale texts
pm=wb['参数说明']
for row in pm.iter_rows():
    for c in row:
        if isinstance(c.value,str):
            c.value=c.value.replace('凡人100%、练气120%、筑基150%、结丹250%、元婴400%、化神700%、返虚1200%，境界内逐层平滑涨到下一境界','凡人100%、练气110%、筑基125%、结丹150%、元婴180%、化神220%、返虚270%（返虚圆满约319%），境界内逐层平滑涨到下一境界')
for sh in wb.worksheets:
    for row in sh.iter_rows():
        for c in row:
            if isinstance(c.value,str):
                c.value=c.value.replace('每日最多服用 20 颗','每日最多服用 14 颗').replace('合计每日最多 20 颗','合计每日最多 14 颗（可吃低境界丹，按丹本身修为获得；不能吃高境界丹）').replace('每天约 10 颗蓝品 + 5 颗紫品 ≈ 2,400 周天，约占全天修为 15%','每天 14 颗：8 蓝 + 5 紫 + 1 金，约占全天修为 10%~20%')
wb.save(P)
for o in out: print(o)
