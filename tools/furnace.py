from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill
P='docs/境界经验表.xlsx'
wb=load_workbook(P)
if '炼丹炉' in wb.sheetnames: del wb['炼丹炉']
ws=wb.create_sheet('炼丹炉',4)
T=[[60,30,10,0,0],[50,33,14,3,0],[40,35,18,6,1],[32,35,22,9,2],[25,33,26,13,3],[18,30,30,17,5],[12,26,33,22,7],[7,22,34,27,10],[3,17,34,32,14],[0,12,33,35,20]]
ws.append(['炼丹炉/锻造炉等级','白','绿','蓝','紫','金','合计'])
for i,r in enumerate(T): assert sum(r)==100; ws.append([f'{i+1} 级']+[x/100 for x in r]+[1])
for row in ws.iter_rows(min_row=2):
    for c in row[1:]: c.number_format='0%'
cols=['F2F2F2','DDF2DD','DCE8F8','EADCF8','FBEFC9']
for j,c in enumerate(ws[1][1:6]): c.fill=PatternFill('solid',fgColor=cols[j]); c.font=Font(bold=True)
ws['A1'].font=Font(bold=True)
ws.append([])
for r in [['规则','炼出品质随机，按炼丹炉等级的概率表抽取'],
 ['保底值','用蓝品妖丹炼一次 +1，紫品 +5，金品 +20；白品、绿品不加'],
 ['保底触发','保底值达到 100 时，下一次炼丹必出好丹：紫品 80%、金品 20%；触发后扣 100，多出的保留'],
 ['达到保底','全用蓝品要炼 100 次，全用紫品 20 次，全用金品 5 次'],
 ['范围','保底值全账号共用，不分境界和丹药种类'],
 ['失败','炼丹和锻造都有低概率失败，失败时这次投入的 30 个材料全部损耗、不出东西：白品材料 10%，绿品 7%，蓝品 5%，紫品和金品不会失败；失败也照常加保底值'],
 ['锻造','装备和法宝的锻造用同一套概率表（锻造炉等级）和同一套保底规则：蓝品兽材 +1、紫品 +5、金品 +20，满 100 必出紫 80% / 金 20%；锻造保底值与炼丹保底值分开计算']]: ws.append(r)
ws.column_dimensions['A'].width=12
wb.save(P)
