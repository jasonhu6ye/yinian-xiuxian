import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from names import name as _nm
from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
P='docs/境界经验表.xlsx'
wb=load_workbook(P)
if '装备法宝' in wb.sheetnames: del wb['装备法宝']
ws=wb.create_sheet('装备法宝',3)
CDT={k:[v]*6 for k,v in {'符':15,'鼎':15,'葫芦':18,'链':20,'鼓':22,'盘':25}.items()}
realms=[('练气',1,'松纹'),('筑基',2,'寒玉'),('结丹',3,'赤霄'),('元婴',4,'玄冥'),('化神',5,'紫极'),('返虚',6,'归墟')]
Q=[('白',0.6,'F2F2F2','555555'),('绿',0.8,'DDF2DD','2E7D32'),('蓝',1.0,'DCE8F8','1F4E9A'),('紫',1.3,'EADCF8','6A1B9A'),('金',1.7,'FBEFC9','A06A00')]
hdr=['境界','穿戴要求','栏位','方向','类型','物品名','品质','气血','真元','物攻','法攻','物防','法防','会心','会心倍率','怪物伤害加成','法宝增伤','法宝减伤','法宝效果','伤害倍率','固定伤害','冷却(秒)','锻造材料']
ws.append(hdr)
pct=lambda x: f'{x:.0%}'
DIRC={'法修':'1F4E9A','体修':'9A2A1F'}
out=[]
for rn,ri,px in realms:
    A=10*4**ri
    for qn,m,bg,fg in Q:
        def row(slot,dirn,typ,name,mat,**k):
            NAME=lambda rn,n: _nm(rn,{'扇':'扇','剑':'剑','甲':'物防甲','法袍':'法防甲','法玉佩':'法玉佩','武玉佩':'武玉佩','符':'符','盘':'盘','葫芦':'葫芦','鼎':'鼎','链':'链','鼓':'鼓'}[n])
            r=[rn,f'{rn}前期',slot,dirn,typ,f'{qn}品{NAME(rn,name)}',qn]+[k.get(a) for a in ['hp','mp','pa','ma','pd','md','cr','cd','mon','fz','fj']]+[k.get('eff',''),k.get('mul'),k.get('flat'),k.get('cdn'),f'{qn}品{rn}兽材 ×{mat}']
            ws.append(r); out.append(r)
            for c in ws[ws.max_row]: c.fill=PatternFill('solid',fgColor=bg)
            ws.cell(ws.max_row,6).font=Font(bold=True,color=fg); ws.cell(ws.max_row,7).font=Font(bold=True,color=fg)
            if dirn in DIRC: ws.cell(ws.max_row,4).font=Font(bold=True,color=DIRC[dirn])
        R=lambda x: round(x*m)
        P_=lambda x: round(x*m,4)
        row('武器','法修','扇','扇',30,ma=R(A*0.5),cr=P_(0.01*ri))
        row('武器','体修','剑','剑',30,pa=R(A*0.5),cd=P_(0.05*ri))
        row('防具','通用','物防甲','甲',30,hp=R(A*2),pd=R(A*0.3))
        row('防具','通用','法防甲','法袍',30,hp=R(A*2),md=R(A*0.3))
        row('饰品','法修','玉佩','法玉佩',30,ma=R(A*0.3),cr=P_(0.01*ri))
        row('饰品','体修','玉佩','武玉佩',30,pa=R(A*0.3),cr=P_(0.01*ri))
        row('法宝','法修','符','符',30,fz=P_(0.02*ri),eff='单体伤害：倍率 × 法攻 + 固定伤害',mul=P_(1.5+0.1*ri),flat=R(A*0.5),cdn=CDT['符'][ri-1])
        row('法宝','法修','盘','盘',30,fj=P_(0.02*ri),eff=f'真元护盾，吸收相当于真元上限 {pct((0.15+0.03*ri)*m)} 的伤害，持续 6 秒',cdn=CDT['盘'][ri-1])
        row('法宝','法修','葫芦','葫芦',30,fz=P_(0.02*ri),eff='群体伤害：对每个敌人 倍率 × 法攻 + 固定伤害',mul=P_(0.7+0.05*ri),flat=R(A*0.25),cdn=CDT['葫芦'][ri-1])
        row('法宝','体修','鼎','鼎',30,fz=P_(0.02*ri),eff='单体伤害：倍率 × 物攻 + 固定伤害',mul=P_(1.5+0.1*ri),flat=R(A*0.5),cdn=CDT['鼎'][ri-1])
        row('法宝','体修','链','链',30,fz=P_(0.02*ri),eff=f'单体减益，目标物防和法防 −{pct((0.10+0.02*ri)*m)}，持续 6 秒',cdn=CDT['链'][ri-1])
        row('法宝','体修','鼓','鼓',30,fj=P_(0.02*ri),eff=f'激荡，自身造成的伤害 +{pct((0.10+0.02*ri)*m)}，持续 8 秒',cdn=CDT['鼓'][ri-1])
for c in ws[1]: c.font=Font(bold=True,color='FFFFFF'); c.fill=PatternFill('solid',fgColor='2F5D50'); c.alignment=Alignment(horizontal='center',vertical='center',wrap_text=True)
ws.row_dimensions[1].height=32
for i,w in enumerate([7,10,6,6,7,14,5,8,8,8,8,8,8,7,8,10,8,8,40,8,8,8,16]): ws.column_dimensions[chr(65+i)].width=w
for row in ws.iter_rows(min_row=2):
    for c in row[7:13]: c.number_format='#,##0'
    for c in row[13:18]: c.number_format='0.0%'
    row[19].number_format='0%'; row[20].number_format='#,##0'
ws.freeze_panes='H2'; ws.auto_filter.ref=f'A1:W{ws.max_row}'
d=wb['参数说明']
for x in [[],['装备法宝','',''],
 ['栏位','','武器、防具、饰品（玉佩）各 1 个，法宝 3 个。法修武器为扇，体修武器为剑；防具分物防甲和法防甲；法修法宝为符、盘、葫芦，体修法宝为鼎、链、鼓'],
 ['品质','白/绿/蓝/紫/金','装备和法宝都分五品。以蓝品为基准，所有数值（属性、伤害倍率、固定伤害、护盾/减防/激荡比例）乘以品质系数：白 0.6、绿 0.8、蓝 1.0、紫 1.3、金 1.7；冷却不变'],
 ['获取','','击杀怪物掉落本境界兽材（分五品），锻造：武器/防具/玉佩 用兽材 ×30，法宝也是 ×30（同品质）；出品品质按锻造炉等级概率随机，保底值规则与炼丹相同'],
 ['数值基准','','A = 本境界前期首层的基准值（10 × 4^境界序号），每个境界一套。以下为蓝品数值'],
 ['武器','','扇：法攻 0.5A、会心 +1%×境界序号；剑：物攻 0.5A、会心倍率 +5%×境界序号'],
 ['防具','','物防甲：气血 2A、物防 0.3A；法防甲：气血 2A、法防 0.3A'],
 ['饰品','','法玉佩 法攻 0.3A、会心 +1%×境界序号；武玉佩 物攻 0.3A、会心 +1%×境界序号'],
 ['法宝','','攻击类（符、葫芦、鼎、链）带法宝增伤 +2%×境界序号；盘、鼓带法宝减伤 +2%×境界序号'],
 ['法宝伤害','','基础伤害 = 伤害倍率 × 攻 × 攻/(攻+防) + 固定伤害；符、鼎 150% + 10%×境界序号，固定 0.5A；葫芦每目标 70% + 5%×境界序号，固定 0.25A'],
 ['法宝辅助','','盘护盾 15%+3%×境界序号 真元上限；链减防 10%+2%×境界序号；鼓激荡 10%+2%×境界序号']]: d.append(x)
wb.save(P)
print(len(out))
