# -*- coding: utf-8 -*-
"""수집 원본(sources_raw.json)에서 취재원별 스냅샷 선별 — 5대 핵심 가치 적합도 상위·최신순"""
import json, quickjs, re, collections
ROOT='/workspace/work/beautiful-school-news'
ctx=quickjs.Context(); ctx.eval(open(ROOT+'/assets/engine.js',encoding='utf-8').read())
raw=json.load(open('/workspace/work/tmp/bnews2/sources_raw.json',encoding='utf-8'))
seed=json.load(open(ROOT+'/build/seed_urls.json',encoding='utf-8')) if False else None

def fs(title, desc):
    return json.loads(ctx.eval('JSON.stringify(BnewsEngine.fitScore(%s,%s))'%(json.dumps(title),json.dumps(desc))))

CATS={'교육·정책·연구':'edu','환경·생태·ESG':'env','AI·디지털배지·에듀테크':'ai','국제기구·글로벌':'int'}
QUOTA={'korea_policy':18}
SINCE={'1edtech':'2026-09-20'}
selected=[]
for key, items in raw.items():
    if key=='sedunet': continue
    since=SINCE.get(key,'2026-11-20')
    cand=[]
    seen=set()
    for x in items:
        if x['date']<since: continue
        t=(x.get('title_ko') or x['title']).strip()
        norm=re.sub(r'\s+','',t)
        if norm in seen: continue
        seen.add(norm)
        d=(x.get('desc') or x.get('desc_ko') or '')
        r=fs(t, d[:400])
        if r['score']<=0: continue
        cand.append((r['score'], x['date'], x, r))
    cand.sort(key=lambda z:(-z[0], z[1]))
    n=QUOTA.get(key, 5 if key!='kedi' else 5)
    take=cand[:n]
    for sc,dt,x,r in take:
        y=dict(x); y['fit']=sc; y['section']=r['section']; y['matches']=r['matches']; y['topValue']=r['topValue']; y['values']=r['values']
        selected.append(y)
    print(f'{key:16s} cand={len(cand):3d} took={len(take):2d} scores={[c[0] for c in take]}')
# 세듀넷: 라이브 뉴스·공지 피드(/news.json)의 날짜 있는 게시물
try:
    from update_sedunet_snapshot import fetch_sedunet_items
    sed_items = fetch_sedunet_items(ctx)
    selected.extend(sed_items)
    print(f'{"sedunet":16s} live feed took={len(sed_items):2d} scores={[x["fit"] for x in sed_items]}')
except Exception as e:
    print('sedunet live feed skipped:', e)
print('TOTAL snapshot', len(selected))
EN_SRC={'unesco','unicef','oecd_edu','1edtech','un_news_climate','un_news_edu'}
for x in selected:
    if x['source_key'] in EN_SRC:
        x['lang']='en'; x['title_ko']=''
    else:
        x['lang']=x.get('lang','ko')
json.dump(selected, open(ROOT+'/build/snapshot_selected.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)
gl=[x for x in selected if x.get('lang')=='en']
print('\nGLOBAL to translate:', len(gl))
for x in gl: print(' ', x['source_key'], x['date'], '|', x['title'][:95], '|', (x.get('desc') or '')[:100])
from collections import Counter
print(Counter(x['source_key'] for x in selected))
