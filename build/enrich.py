# -*- coding: utf-8 -*-
import json, os, sys, re, importlib.util, datetime
sys.path.insert(0, '/workspace/work/beautiful-school-news/build')
import quickjs
from build_data import build_feed, load_old
ROOT='/workspace/work/beautiful-school-news'
ctx=quickjs.Context()
ctx.eval(open(os.path.join(ROOT,'assets/engine.js'),encoding='utf-8').read())

arts=json.load(open(os.path.join(ROOT,'build/articles_raw.json'),encoding='utf-8'))
# 종합 기사 마크다운 표 정리
for a in arts:
    if '**전체 수상 명단**' in a['body']:
        a['body']=a['body'][:a['body'].index('**전체 수상 명단**')].strip()
    a['body']=a['body'].replace('**','')

def enrich(a):
    script = '''(function(){const E=BnewsEngine; const title=%s, body=%s;
      const sents=E.splitSentences(body);
      return JSON.stringify({summary:E.summarize(body), highlights:E.highlightSpans(body,4),
        kws:E.keywords(title+" "+body,8), guess:E.guessSection(title+" "+body), first: sents[0]||""});})()''' % (json.dumps(a['title'], ensure_ascii=False), json.dumps(a['body'], ensure_ascii=False))
    r=json.loads(ctx.eval(script))
    summ=r['summary'][:3]
    while len(summ)<3:
        summ.append(summ[-1] if summ else r['first'])
    a['summary']=summ
    a['highlights']=r['highlights']
    tags=[]
    for t in (a.get('tags') or []) + r['kws']:
        t=(t or '').strip()
        if t and t not in tags and len(t)>=2: tags.append(t)
    a['tags']=tags[:8]
    dek = r['first'] or a['title']
    if len(dek) > 150:
        dek = dek[:150].rsplit(' ',1)[0].rstrip(',·…')+'…'
    a['dek']=dek
    return a

arts=[enrich(a) for a in arts]
# 정렬: 발행일 오름차순(같은 날은 원래 순서), id 1..N
arts_sorted=sorted(enumerate(arts), key=lambda t:(t[1]['published_at'], t[0]))
final=[]
for i,(_,a) in enumerate(arts_sorted):
    a['id']=i+1
    a['idxno']=None
    a['created_at']=a['published_at']+'T09:00:00+09:00'
    final.append(a)
# keep newest first in JSON for readability (app sorts anyway)
final_sorted=sorted(final, key=lambda a:(a['published_at'], a['id']), reverse=True)

# feed snapshot + fit
snap=build_feed()
feed_json=json.dumps(snap, ensure_ascii=False)
ctx.eval('var FEED = '+feed_json+';')
fit_script='''(function(){const E=BnewsEngine; return JSON.stringify(FEED.map(function(f,i){const fs=E.fitScore(f.title, f.desc||""); return {i:i, score:fs.score, section:fs.section, key:f.source_key, title:f.title_ko||f.title.slice(0,60)};}));})()'''
fits=json.loads(ctx.eval(fit_script))
for x in fits: print(x['score'], x['section'], '|', x['key'], '|', x['title'][:80])

# exclude items already represented in seed articles (link or normalized title)
def norm(s): return re.sub(r'[^\w가-힣]','',str(s or '')).lower()
known_urls=set(a.get('source_url') for a in final if a.get('source_url'))
known_titles=set(norm(a['title']) for a in final)
# also title fragments for feed-derived
cand=[]
for x in fits:
    f=snap[x['i']]
    if x['score'] < 30 or not x['section']: continue
    if f['link'] in known_urls or norm(f['title_ko']) in known_titles: continue
    cand.append(x)
cand.sort(key=lambda x:-x['score'])
print('--- candidates', len(cand))
for x in cand[:15]: print(x['score'], x['section'], '|', x['key'], '|', x['title'][:80])

ctx.eval('var CANDS = '+json.dumps([{'i':x['i'],'score':x['score'],'section':x['section']} for x in cand[:5]])+';')
q_script='''(function(){const E=BnewsEngine; return JSON.stringify(CANDS.map(function(c){const f=FEED[c.i];
  const koTitle=f.title_ko||f.title; const koDesc=f.desc_ko||(f.lang==="en"?"":(f.desc||""));
  const tr=E.transformCandidate(f, c.score, c.section, koTitle, koDesc);
  tr.raw_id=E.sha1(f.link+f.title).slice(0,16); tr.status="pending"; tr.article_id=null; tr.source_key=f.source_key;
  return tr; }));})()'''
queue=json.loads(ctx.eval(q_script))
for i,it in enumerate(queue): it['id']=i+1
print('queue', [(q['id'], q['section'], q['title_ko'][:46]) for q in queue])

sources=[
 {"key":"korea_policy","name":"대한민국 정책브리핑","scope":"국내 국가기관","desc":"기획예산처·교육부·행정안전부·새만금개발청 등 부처 보도자료 목록 (2026.7.1 RSS 중단에 대응해 목록 페이지 수집)","kind":"gov"},
 {"key":"edu_ministry","name":"교육부 보도·정책 뉴스","scope":"국내 국가기관","desc":"교육부 정책·보도자료 관련 최신 보도 — Google News RSS 검색 피드로 수집","kind":"gov"},
 {"key":"sido_edu","name":"시도교육청 교육정책","scope":"국내 교육청","desc":"서울·경기·부산·대전·충남 등 시도교육청 정책 보도 — Google News RSS 검색 피드로 수집","kind":"gov"},
 {"key":"un_news_climate","name":"UN News 기후·환경","scope":"국제기구","desc":"UN News Climate and Environment RSS 피드 (영문)","kind":"global"},
 {"key":"un_news_edu","name":"UN News 교육·문화","scope":"국제기구","desc":"UN News Culture and Education RSS 피드 (영문)","kind":"global"},
 {"key":"unep","name":"UNEP 유엔환경계획","scope":"국제기구","desc":"UNEP 최근 보도 — UNEP가 직접 RSS를 막아(403) Google News RSS 검색 피드로 수집","kind":"global"},
 {"key":"unesco","name":"UNESCO 유네스코","scope":"국제기구","desc":"UNESCO 교육·기후·지속가능발전 — Google News RSS 검색 피드로 수집","kind":"global"}
]
meta={"app":"아름다운학교신문 · 아름다운학교TV AI 웹/앱","version":"web-1.0","generated_at":"2026-12-21","collected_at":"2026-12-21",
      "last_ingest":{"at":"2026-12-21T18:10:00+09:00","mode":"review","fetched":len(snap),"passed_fit":sum(1 for x in fits if x['score']>=30 and x['section']),"filtered_out":sum(1 for x in fits if not (x['score']>=30 and x['section'])),"processed":0,"published":0,"queued":0,"errors":[],"message":"교육·정책·글로벌 공개 피드 %d건 분석 → 적합도 통과 %d건 → 데스크 검수 대기열에 %d건 대기" % (len(snap), sum(1 for x in fits if x['score']>=30 and x['section']), len(queue))}}
payload={"meta":meta,"sections":["전체","아름다운학교대상","ESG·지속가능","AI·에듀테크","지역·현장학교","정책·교육청","아름다운학교TV"],
         "articles":final_sorted,"queue":queue,"feedSnapshot":snap,"sources":sources,"inquiries":[]}
js="/* 아름다운학교신문 · 아름다운학교TV AI 웹/앱 — 시드 데이터\n   생성: 2026-12-21 · 원본: 제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 보도자료 및 수상 사례, 학습이력관리·세듀넷 자료, 공개 피드 스냅샷 */\n(function(root){\nconst DATA = "+json.dumps(payload, ensure_ascii=False, indent=1)+";\nif (typeof module !== 'undefined' && module.exports) module.exports = DATA;\nelse root.BNEWS_SEED = DATA;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n"
open(os.path.join(ROOT,'data/bnews-data.js'),'w',encoding='utf-8').write(js)
print('written', len(js), 'articles', len(final_sorted), 'snap', len(snap), 'queue', len(queue))
# section counts
from collections import Counter
print(Counter(a['section'] for a in final_sorted))
print('photos', sum(1 for a in final_sorted if a.get('photo')))
