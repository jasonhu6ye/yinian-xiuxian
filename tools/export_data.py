import json,sys
from openpyxl import load_workbook
wb=load_workbook('docs/境界经验表.xlsx')
L=[]
attr=list(wb['境界属性'].iter_rows(min_row=2,values_only=True))
for i,r in enumerate(wb['经验表'].iter_rows(min_row=2,values_only=True)):
    a=attr[i]
    L.append(dict(n=r[4],r=r[1],s=r[2],l=r[3],need=r[5],ab=r[7],lq=r[8],hp=a[2],mp=a[3],atk=a[4],df=a[6],cr=a[8],cd=a[9]))
M={}
for r in wb['地图怪物'].iter_rows(min_row=2,values_only=True):
    mid=r[0]
    if mid not in M: M[mid]=dict(id=mid,realm=r[1],stage=r[2],name=r[3],mons=[])
    M[mid]['mons'].append(dict(id=r[4],name=r[5],type=r[6],hp=r[7],pa=r[8],ma=r[9],pd=r[10],md=r[11],cr=r[12],cd=r[13],stone=r[14]))
G=[]
for r in wb['装备法宝'].iter_rows(min_row=2,values_only=True):
    if r[6]!='蓝': continue  # 蓝品为基准，其他品质按系数
    G.append(dict(realm=r[0],slot=r[2],path=r[3],type=r[4],name=r[5][2:],hp=r[7] or 0,mp=r[8] or 0,pa=r[9] or 0,ma=r[10] or 0,pd=r[11] or 0,md=r[12] or 0,cr=r[13] or 0,cdm=r[14] or 0,fz=r[16] or 0,fj=r[17] or 0,eff=r[18] or '',mul=r[19] or 0,flat=r[20] or 0,cool=r[21] or 0))
P=[]
for r in wb['丹方图纸'].iter_rows(min_row=2,values_only=True):
    if r[0] and (str(r[0]).startswith('丹方') or str(r[0]).startswith('图纸')) and isinstance(r[3],(int,float)):
        P.append(dict(cat=r[0],realm=r[1],name=r[2],price=r[3]))
out='// 自动生成：来自 境界经验表.xlsx，请勿手改\nconst DATA='+json.dumps(dict(layers=L,maps=list(M.values()),gear=G,recipes=P),ensure_ascii=False,separators=(',',':'))+';\n'
open('js/data.js','w').write(out)
print(len(L),len(M),len(G),len(P),len(out))
