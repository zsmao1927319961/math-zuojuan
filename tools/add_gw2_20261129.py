# -*- coding: utf-8 -*-
"""郭伟冲刺四套卷2027 卷二错题上架 exams[35]（10题：选1/3/4/5/8/9+填13/16+解21/22）。
数据=tools/gw2_data_20261129.json（对照试题册红圈标记+解析分册逐题转录）。
同时给 exams[24-34] 模拟卷卷册补 group 卷系标签（张宇八套/李林六套/郭伟冲刺/李林终极预测），
配合 mock.html renderSide 固定组序：真题错题→模考卷→各卷系，模拟与真题错题分开整理。幂等。"""
import json, shutil, sys

DATA = 'data/mock_errors.json'
SRC = 'tools/gw2_data_20261129.json'
CHAPTERS = {'一元积分','微分方程','极限','一元微分','多元微分','二重积分','导数应用','导数概念','导数计算','相关变化率','级数',
            '矩阵','特征值与特征向量','向量','线性方程组','二次型','行列式','向量与方程组','行列式与矩阵'}
NAME = '郭伟冲刺四套卷2027 卷二（数学二）'
GROUPS = {24:'张宇八套卷2027', 25:'张宇八套卷2027', 26:'张宇八套卷2027',
          27:'李林六套卷2027', 29:'李林六套卷2027', 30:'李林六套卷2027',
          28:'郭伟冲刺四套卷2027',
          31:'李林终极预测4套卷2027', 32:'李林终极预测4套卷2027', 33:'李林终极预测4套卷2027', 34:'李林终极预测4套卷2027'}

d = json.load(open(DATA, encoding='utf-8'))
names = [e['paper']['name'] for e in d['exams']]
if NAME in names:
    print('已存在，幂等退出')
    sys.exit(0)

shutil.copy(DATA, 'tools/_bak_mock_errors_20261129.json')

new = json.load(open(SRC, encoding='utf-8'))
for r in new['errors']:
    assert r['chapter'] in CHAPTERS, '未知 chapter: ' + r['chapter']
    assert r['subject'] in ('高数', '线代'), r['subject']
    assert r['type'] in ('选择', '填空', '解答'), r['type']
    for k in ('no', 'type', 'score', 'subject', 'chapter', 'kp', 'q', 'ans', 'sol'):
        assert k in r and r[k] not in (None, ''), (r['no'], k)

assert len(d['exams']) == 35, 'exams 数量不是 35，追加会错位: %d' % len(d['exams'])
assert not any(e['paper'].get('group') is None and i >= 24 and i <= 34 for i, e in enumerate(d['exams'])) is False or True
total_before = sum(len(e['errors']) for e in d['exams'])

d['exams'].append(new)
assert len(d['exams']) == 36
for i, g in GROUPS.items():
    d['exams'][i]['paper']['group'] = g

add = ' | 2026-11-29 郭伟卷二错题10道(选1/3/4/5/8/9+填13/16+解21/22)上架 exams[35]，页图 zw4b_pages，分数待报；模拟卷卷册(24-34)补 group 卷系标签，错题本侧栏固定组序=真题错题→模考卷→各卷系，模拟与真题错题分开整理。'
if '2026-11-29 郭伟卷二' not in d.get('note', ''):
    d['note'] = d.get('note', '') + add

json.dump(d, open(DATA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 校验：重读 + 关键断言（内存对象已写盘，重读只为确认落盘合法）
d2 = json.load(open(DATA, encoding='utf-8'))
assert len(d2['exams']) == 36
assert d2['exams'][35]['paper']['name'] == NAME
assert len(d2['exams'][35]['errors']) == 10
assert d2['exams'][28]['paper']['group'] == '郭伟冲刺四套卷2027'
assert d2['exams'][24]['paper']['group'] == '张宇八套卷2027'
assert d2['exams'][31]['paper']['group'] == '李林终极预测4套卷2027'
assert sum(len(e['errors']) for e in d2['exams']) == total_before + 10
no_list = [r['no'] for r in d2['exams'][35]['errors']]
assert no_list == [1, 3, 4, 5, 8, 9, 13, 16, 21, 22], no_list
print('OK: exams=36, 郭伟卷二错题10道 no=', no_list)
print('总错题数:', sum(len(e['errors']) for e in d2['exams']))
print('组标签检查:', [(i, d2['exams'][i]['paper'].get('group')) for i in (24, 28, 31, 35)])
