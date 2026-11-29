# -*- coding: utf-8 -*-
"""2026-11-29 错题本考点归一：把按考点视图里落在「其他（待归类）」的 60 道错题的 kp
统一映射到 mock.html CHAPTERS 白名单的标准小考点名（用户拍板：不用细分子考点，按内容归入标准类即可）。
配套：mock.html CHAPTERS 新增 3 个标准名（间断点/全微分/矩阵的秩），SW 升 v161。幂等。"""
import json, re, shutil, sys

DATA = 'data/mock_errors.json'
MAP = {
    '数项级数': '数列极限',                          # 2012#3 实为部分和有界⟺收敛，数二口径归数列极限
    '变量变换': '偏导数',
    '全微分': '全微分',
    '伴随矩阵与初等变换': '伴随矩阵',
    '矩阵方程凑逆': '矩阵方程',
    '变限积分方程': '变限积分相关',
    '微分方程应用': '解微分方程',
    '实对称矩阵对角化': '实对称矩阵',
    '极限存在性与连续可导的关系': '函数极限概念题',
    '可微性判定与差商极限': '概念题',
    '二阶常系数+反常积分定参+极值': '解微分方程',
    '实对称+秩+基础解系': '实对称矩阵',
    '导数定义+极限反求': '导数定义',
    '反常积分敛散性': '反常积分',
    '极坐标旋转曲面侧面积': '表（侧）面积（数一二）',
    '伴随与逆+初等矩阵': '伴随矩阵',
    '变限积分+洛必达+拉格朗日中值': '变限积分相关',
    '有界区域最值+恒成立求参': '多元微分应用',
    '极坐标+两圆之间区域': '二重积分',
    '含 $x^n$ 极限函数+连续性定参': '函数极限概念题',
    '分段极值+$x^x$ 型求导+根的个数': '极值、最值与拐点',
    '含参方程组解的判定（秩）': '方程组求解',
    '等价无穷小+泰勒展开定参': '极限计算',
    '曲率与曲率圆': '曲率',
    '积分方程化微分方程+反常积分': '解微分方程',
    '定积分物理应用（路程）': '物理应用（数一二）',
    '交换次序+变限积分凑导': '交换积分次序',
    '变量替换+$1^\\infty$ 极限定 $f(u,0)$+无界域最值': '多元微分应用',
    '参数方程旋转体体积+侧面积': '旋转体体积',
    '含参齐次方程组+基础解系': '方程组求解',
    '幂极限分段函数+间断点分类': '间断点',
    '高阶导数信息+洛必达+拐点与极值判定': '已知极限推极值拐点',
    '二阶偏导代入+指数因子待定系数': '偏导数',
    '极坐标交换次序+arcsin反解角': '交换积分次序',
    '平均值定义+分部积分相消': '积分计算',
    '通解反求方程+待定特解与初值': '已知解反求微分方程（逆问题）',
    '变限积分偏导+链式上下限+混合偏导': '偏导数',
    '正定定义+齐次方程组只有零解+行列式定参': '正定',
    '闭区域最大值+驻点与边界比较': '多元微分应用',
    '轮换对称性+极坐标先θ后r+凑微分': '二重积分',
    '伴随矩阵特征值+实对称正交对角化+标准形': '标准型',
    '泰勒展开+无穷小阶数比较': '无穷小比阶',
    '反常积分敛散性+比较判别法': '反常积分',
    '分块矩阵初等变换+矩阵的秩': '矩阵的秩',
    '可对角化充要条件+秩': '相似对角化',
    '驻点与极值判别+恒成立求参': '极值、最值与拐点',
    '伴随矩阵可逆性+矩阵的秩': '伴随矩阵',
    '分段去绝对值+变限积分求导+等价无穷小': '变限积分相关',
    '变限积分方程+二阶常系数微分方程+旋转体体积': '解微分方程',
    '合同定参+配方法化规范形': '合同',
    '定积分比大小（换元+对称性）': '对称性',
    '间断点分类（第一类计数）': '间断点',
    '二阶可导的含义（定义嵌套+点态连续）': '导数定义',
    '反常积分敛散性（含瑕点拆段）': '反常积分',
    '反对称矩阵的秩+秩不等式': '矩阵的秩',
    'A(BA+C)=0 型解结构与秩': '解的关系',
    '斜渐近线（含振荡项）': '渐近线',
    '解集包含关系定秩（解全是+有不同解）': '解的关系',
    '递推数列极限存在（拉格朗日+单调有界）': '数列极限',
    'tr 型二次型+标准形+平方分解矩阵 P': '标准型',
}
CHAPTER_OVERRIDE = {'数项级数': '极限'}   # 2012#3 章从"级数"改"极限"

d = json.load(open(DATA, encoding='utf-8'))
html = open('mock.html', encoding='utf-8').read()
wl = set(re.findall(r"'([^']+)'", html.split('var CHAPTERS = [')[1].split('\n];')[0]))
print('白名单条数:', len(wl))

# 断言1：映射值都必须在白名单里
bad_vals = {k: v for k, v in MAP.items() if v not in wl}
assert not bad_vals, '映射值不在白名单: ' + json.dumps(bad_vals, ensure_ascii=False)
# 断言2：映射键必须真实存在于数据
data_kps = {}
for e in d['exams']:
    for r in e['errors']:
        data_kps[r['kp']] = data_kps.get(r['kp'], 0) + 1
missing = {k for k in MAP if k not in data_kps}
assert not missing, '映射键在数据中不存在: ' + json.dumps(sorted(missing), ensure_ascii=False)
# 断言3：数据里所有非白名单 kp 都必须被映射覆盖
uncovered = {k for k in data_kps if k not in wl and k not in MAP}
assert not uncovered, '存在未映射的非白名单 kp: ' + json.dumps(sorted(uncovered), ensure_ascii=False)

changed = 0
seen_change = False
for e in d['exams']:
    for r in e['errors']:
        old = r['kp']
        if old in MAP and MAP[old] != old:
            r['kp'] = MAP[old]
            changed += 1
            seen_change = True
        if old in CHAPTER_OVERRIDE:
            r['chapter'] = CHAPTER_OVERRIDE[old]

if not seen_change:
    # 幂等检查：如果全都没改，确认数据里已无非白名单 kp
    left = [k for k in data_kps if k not in wl]
    if not left:
        print('已归一，幂等退出')
        sys.exit(0)
    assert False, '未发生任何修改但仍有非白名单 kp: ' + json.dumps(left, ensure_ascii=False)

shutil.copy(DATA, 'tools/_bak_mock_errors_20261129b.json')
add = ' | 2026-11-29 考点归一：60 道错题 kp 从细分子考点映射到 CHAPTERS 白名单标准名（用户拍板：按内容归入标准小考点即可，例「数列极限」跨卷聚合），其他（待归类）清零；白名单新增 间断点/全微分/矩阵的秩；2012#3 数项级数实为部分和有界充要题→数列极限(章 级数→极限)。'
if '2026-11-29 考点归一' not in d.get('note', ''):
    d['note'] = d.get('note', '') + add

json.dump(d, open(DATA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

d2 = json.load(open(DATA, encoding='utf-8'))
left = {}
for e in d2['exams']:
    for r in e['errors']:
        if r['kp'] not in wl:
            left[r['kp']] = left.get(r['kp'], 0) + 1
assert not left, '落盘后仍有非白名单 kp: ' + json.dumps(left, ensure_ascii=False)
total = sum(len(e['errors']) for e in d2['exams'])
print('OK: 归一 %d 道，总错题 %d 不变，其他（待归类）清零' % (changed, total))
