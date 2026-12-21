# -*- coding: utf-8 -*-
"""아름다운학교신문 데이터 v2.0 빌드 — 시드 41 → 73건, 취재원 30종·스냅샷 164건, 운동본부 철학 반영"""
import json, os, re, sys, quickjs, hashlib
sys.path.insert(0, '/workspace/work/beautiful-school-news/build')
from new_articles import ARTICLES
import translations

ROOT = '/workspace/work/beautiful-school-news'
RAW = '/workspace/work/tmp/bnews2/sources_raw.json'

ctx = quickjs.Context()
ctx.eval(open(os.path.join(ROOT, 'assets/engine.js'), encoding='utf-8').read())

def js(expr):
    return json.loads(ctx.eval('JSON.stringify(' + expr + ')'))

def js_s(v):
    return json.dumps(v, ensure_ascii=False)

# ── 기존 데이터 로드 ──
OLD = json.load(open(os.path.join(ROOT, 'build/base_v1.json'), encoding='utf-8'))
old_articles = OLD['articles']
assert len(old_articles) == 41, len(old_articles)
print('old articles', len(old_articles))

raw = json.load(open(RAW, encoding='utf-8'))

# ── 새 기사: 원문 링크 확인 ──
new_articles = []
for art in ARTICLES:
    url = art.get('url')
    publisher = ''
    if not url:
        key, sub = art['match']
        cands = [x for x in raw[key] if sub in x['title']]
        if not cands:
            raise SystemExit('NOT FOUND: ' + key + ' / ' + sub)
        # 제목이 짧은(정확한) 것을 우선
        cands.sort(key=lambda x: len(x['title']))
        item = cands[0]
        url = item['link']; publisher = item.get('publisher', '')
        # 원본 제목·날짜 확인
        if item['date'] != art['date']:
            print('  date diff:', art['slug'], 'article', art['date'], 'source', item['date'])
    sn = art['source_name']; kind = art.get('source_type', 'gov')
    src_line = "원문 출처: " + sn + ((" · " + publisher) if publisher and publisher not in sn else "") + " (" + art['date'] + ") · " + url + \
               " — 이 기사는 " + sn + " 공개 보도를 바탕으로 아름다운학교신문 AI 편집 데스크가 " + ("한국어로 번역·" if kind == 'global' else "") + "재구성한 것입니다."
    body = art['lead'].strip() + "\n\n아름다운학교신문 시각 — " + art['view'].strip() + "\n\n" + src_line
    new_articles.append(dict(slug=art['slug'], section=art['section'], title=art['title'], body=body,
        author='아름다운학교신문 편집 데스크', published_at=art['date'],
        source_url=url, source_name=sn, source_type=kind, youtube_url='', youtube_title='',
        badge='기사 기반 활동 인증 · ' + ('글로벌 보도 인용' if kind == 'global' else '국가기관·공공 보도 인용') + ' · 운동본부 철학 ' + '·'.join(art['phil']),
        tags=art['tags'], photo='', photo_alt=art['title'], photo_caption='', featured=False,
        phil=art['phil']))
print('new articles', len(new_articles))

# ── 새 기사 보강(enrich): 요약·형광펜·태그·dek ──
def enrich(art):
    body_main = art['body'].split('\n\n원문 출처:')[0]
    script = '''(function(){const E=BnewsEngine; const title=%s, body=%s;
      return JSON.stringify({summary:E.summarize(body), highlights:E.highlightSpans(body,4), kws:E.keywords(title+" "+body,8), guess:E.guessSection(title+" "+body), sents:E.splitSentences(body), first:(E.splitSentences(body)[0]||"")});})()''' % (js_s(art['title']), js_s(body_main))
    r = json.loads(ctx.eval(script))
    summ = r['summary'][:3]
    for sn in r.get('sents', []):
        if len(summ) >= 3: break
        sn = sn.strip()
        if sn and not sn.startswith('아름다운학교신문 시각') and sn not in summ: summ.append(sn)
    while len(summ) < 3:
        summ.append(summ[-1] if summ else r['first'])
    art['summary'] = summ[:3]
    art['highlights'] = r['highlights']
    tags = []
    for t in (art.get('tags') or []) + r['kws']:
        t = (t or '').strip()
        if t and t not in tags and len(t) >= 2: tags.append(t)
    art['tags'] = tags[:8]
    dek = r['first'] or art['title']
    if len(dek) > 150:
        dek = dek[:150].rsplit(' ', 1)[0].rstrip(',·…') + '…'
    art['dek'] = dek
    # 철학 적합도
    ph = js('BnewsEngine.fitScore(%s,%s)' % (js_s(art['title']), js_s(art['body'][:1500])))
    art['phil_values'] = art.get('phil') or ph.get('matches', [])
    art['phil_score'] = ph.get('score', 0)
    return art

new_articles = [enrich(x) for x in new_articles]
for x in new_articles: x.pop('phil', None)

# ── 합치기 + id 재부여 ──
all_arts = [dict(x) for x in old_articles] + new_articles
# 유니크 slug 확인
slugs = [x['slug'] for x in all_arts]
assert len(slugs) == len(set(slugs)), [s for s in slugs if slugs.count(s) > 1]
# 정렬: 발행일 오름차순, 같은 날은 기존 순서 유지
idx = list(enumerate(all_arts))
idx.sort(key=lambda t: (t[1].get('published_at', ''), t[0]))
final = []
for i, (_, art) in enumerate(idx):
    art['id'] = i + 1
    art['idxno'] = None
    art['created_at'] = art.get('published_at', '') + 'T09:00:00+09:00'
    final.append(art)
final_sorted = sorted(final, key=lambda x: (x.get('published_at', ''), x['id']), reverse=True)
from collections import Counter
print('TOTAL articles', len(final_sorted), Counter(x['section'] for x in final_sorted))

# ── 스냅샷: 한국어 제목·요약 보완 ──
snap_sel = json.load(open(os.path.join(ROOT, 'build/snapshot_selected.json'), encoding='utf-8'))
EN_SOURCES = {'unesco', 'unicef', 'oecd_edu', 'un_news_climate', 'un_news_edu', '1edtech', 'unep'}
snap = []
untranslated = []
for x in snap_sel:
    lang = 'en' if x['source_key'] in EN_SOURCES and x['source_key'] != 'unep' else x.get('lang', 'ko')
    if x['source_key'] == 'unep':
        lang = 'ko'
    title = x['title']
    title_ko = x.get('title_ko') or ''
    desc = x.get('desc') or ''
    desc_ko = x.get('desc_ko') or ''
    if lang == 'en':
        tr = translations.lookup(title)
        if tr:
            title_ko = tr.get('title_ko') or title_ko
            desc_ko = tr.get('desc_ko') or desc_ko
        else:
            untranslated.append(title)
        if not title_ko: title_ko = ''
    else:
        if not title_ko: title_ko = title
        if not desc_ko: desc_ko = desc
    y = dict(source_key=x['source_key'], source_name=x['source_name'], source_kind=x.get('source_kind', 'gov'),
             category=x.get('category', ''), title=title, title_ko=title_ko, link=x['link'], date=x['date'],
             desc=desc[:600], desc_ko=desc_ko[:600], lang=lang)
    snap.append(y)
print('snapshot', len(snap), 'untranslated en:', len(untranslated))
for t in untranslated: print('   !!', t[:90])

# ── 취재원(소스) 메타 30종 ──
CAT_NAMES = {'교육·정책·연구': 'edu', '환경·생태·ESG': 'env', 'AI·디지털배지·에듀테크': 'ai', '국제기구·글로벌': 'int'}
SOURCES = [
 ('korea_policy', '대한민국 정책브리핑', '국내 국가기관', '교육·정책·연구', 'gov', '기획예산처·교육부·기후에너지환경부·국가교육위원회·산림청 등 부처 보도자료(브리핑룸) 목록 직접 수집 — 리드 포함'),
 ('moe', '교육부', '국내 국가기관', '교육·정책·연구', 'gov', '교육부 보도·정책 — 기관명 검색 공개 피드(Google News RSS)'),
 ('sen_edu', '서울특별시교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '서울특별시교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('goe_edu', '경기도교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '경기도교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('ice_edu', '인천광역시교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '인천광역시교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('pen_edu', '부산광역시교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '부산광역시교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('gne_edu', '경상남도교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '경상남도교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('gbe_edu', '경상북도교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '경상북도교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('cne_edu', '충청남도교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '충청남도교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('jbe_edu', '전북특별자치도교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '전북특별자치도교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('jje_edu', '제주특별자치도교육청', '국내 시·도교육청', '교육·정책·연구', 'gov', '제주특별자치도교육청 보도·정책 — 기관명 검색 공개 피드'),
 ('kedi', '한국교육개발원(KEDI)', '국내 교육 연구기관', '교육·정책·연구', 'gov', '한국교육개발원 보도자료·연구·세미나 — 기관명 검색 공개 피드'),
 ('keris', '한국교육학술정보원(KERIS)', '국내 교육 연구기관', '교육·정책·연구', 'gov', '한국교육학술정보원 디지털교육·AI·디지털 배지 — 기관명 검색 공개 피드'),
 ('necd', '국가교육위원회', '국내 국가기관', '교육·정책·연구', 'gov', '국가교육위원회·국교위 정책 보도 — 공개 피드'),
 ('keri', '한국교육연구소(KERI)', '국내 교육 연구기관', '교육·정책·연구', 'gov', '한국교육연구소 공개 콘텐츠·사업 소식 — 기관 공개 페이지·검색 피드'),
 ('mcee', '기후에너지환경부(환경부)', '국내 국가기관', '환경·생태·ESG', 'gov', '기후에너지환경부(환경부) 기후·탄소중립·환경 보도 — 공개 피드'),
 ('forest', '산림청', '국내 국가기관', '환경·생태·ESG', 'gov', '산림청 산림·산불·생물다양성 보도 — 공개 피드'),
 ('knps', '국립공원공단', '국내 공공기관', '환경·생태·ESG', 'gov', '국립공원공단 생태·탐방·자원활동 보도 — 공개 피드'),
 ('kma', '기상청', '국내 국가기관', '환경·생태·ESG', 'gov', '기상청 기후·엘니뇨·재난 대응 보도 — 공개 피드'),
 ('unesco_kr', '유네스코한국위원회', '국내 국제기구 위원회', '환경·생태·ESG', 'gov', '유네스코한국위원회 유네스코학교·지속가능발전교육 — 공개 페이지·검색 피드'),
 ('msit', '과학기술정보통신부', '국내 국가기관', 'AI·디지털배지·에듀테크', 'gov', '과학기술정보통신부 AI·디지털 정책 보도 — 공개 피드'),
 ('nipa', '정보통신산업진흥원(NIPA)', '국내 공공기관', 'AI·디지털배지·에듀테크', 'gov', '정보통신산업진흥원(NIPA) AI·가상융합·데이터 보도 — 공개 피드'),
 ('1edtech', '1EdTech', '국제 표준기구', 'AI·디지털배지·에듀테크', 'global', '1EdTech 공식 News & Articles 페이지 직접 수집 — Open Badges 표준 기구(영문)'),
 ('sedunet', '세듀넷(SeDuNet)', '자사 연계 플랫폼', 'AI·디지털배지·에듀테크', 'platform', '아름다운학교운동본부·한국교육연구소 연계 학습기록·디지털 배지 플랫폼 — 공개 뉴스·공지(/education/news · /news.json)의 날짜 있는 게시물 자동 수집'),
 ('un_news_climate', 'UN News 기후·환경', '국제기구', '국제기구·글로벌', 'global', 'UN News Climate and Environment 공식 RSS(영문)'),
 ('un_news_edu', 'UN News 교육·문화', '국제기구', '국제기구·글로벌', 'global', 'UN News Culture and Education 공식 RSS(영문)'),
 ('unesco', 'UNESCO 유네스코', '국제기구', '국제기구·글로벌', 'global', 'UNESCO 교육·기후교육 공개 보도(영문, Google News RSS)'),
 ('unep', 'UNEP 유엔환경계획', '국제기구', '국제기구·글로벌', 'global', 'UNEP 관련 공개 보도(국문, Google News RSS)'),
 ('unicef', 'UNICEF 유니세프', '국제기구', '국제기구·글로벌', 'global', 'UNICEF 교육·아동 공개 보도(영문, Google News RSS)'),
 ('oecd_edu', 'OECD Education', '국제기구', '국제기구·글로벌', 'global', 'OECD 교육 분야 공개 보도(영문, Google News RSS)'),
]
cnt = Counter(x['source_key'] for x in snap)
sources = []
for key, name, scope, cat, kind, desc in SOURCES:
    sources.append(dict(key=key, name=name, scope=scope, category=cat, cat_code=CAT_NAMES[cat], kind=kind, desc=desc, count=cnt.get(key, 0)))
print('sources', len(sources), 'with items', sum(1 for x in sources if x['count'] > 0))

# ── 검수 대기열 5건 (스냅샷 중 시드 기사에 없는 상위 항목) ──
seed_urls = set(x.get('source_url') for x in final_sorted if x.get('source_url'))
def norm(s): return re.sub(r'[^\w가-힣]', '', str(s or '')).lower()
seed_titles = set(norm(x['title']) for x in final_sorted)
cand = []
for x in snap:
    if x['link'] in seed_urls or norm(x['title_ko'] or x['title']) in seed_titles: continue
    r = js('BnewsEngine.fitScore(%s,%s)' % (js_s(x['title_ko'] or x['title']), js_s((x['desc_ko'] or x['desc'] or '')[:400])))
    if r['score'] < 30 or not r['section']: continue
    cand.append((r['score'], x, r))
cand.sort(key=lambda z: -z[0])
queue = []
seen_raw = set()
for sc, x, r in cand:
    raw_id = hashlib.sha1((x['link'] + x['title']).encode('utf-8')).hexdigest()[:16]
    if raw_id in seen_raw: continue
    seen_raw.add(raw_id)
    tr = js('BnewsEngine.transformCandidate(%s,%s,%s,%s,%s,%s)' % (
        js_s(x), sc, js_s(r['section']), js_s(x['title_ko'] or x['title']), js_s(x['desc_ko'] or x['desc'] or ''), js_s(r)))
    tr['raw_id'] = raw_id; tr['status'] = 'pending'; tr['article_id'] = None; tr['id'] = len(queue) + 1
    queue.append(tr)
    if len(queue) >= 5: break
print('queue', [(q['id'], q['section'], q['score'], q['title_ko'][:44]) for q in queue])

# ── 철학 메타 ──
phil = js('BnewsEngine.PHILOSOPHY')
phil_meta = dict(name=phil['name'], slogan=phil['slogan'], mission=phil['mission'], origin=phil['origin'],
                 steps=phil['steps'], charter=phil['charter'], areas=phil['areas'],
                 values=[dict(key=v['key'], en=v['en'], line=v['line']) for v in phil['values']])
phil_meta['source'] = 'school1004.net (운동본부 소개·미션과 비전·시상 기준·AI 교육혁신), 제27회 아름다운학교대상 보도자료 참고자료'

fit_pass = sum(1 for x in snap if js('BnewsEngine.fitScore(%s,%s).score' % (js_s(x['title_ko'] or x['title']), js_s((x['desc_ko'] or x['desc'] or '')[:400]))) >= 30)
meta = dict(app='아름다운학교신문 · 아름다운학교TV AI 웹/앱', version='web-2.0', generated_at='2026-12-22', collected_at='2026-12-22',
            source_count=len(sources), snapshot_count=len(snap), philosophy=phil_meta,
            last_ingest=dict(at='2026-12-22T05:55:00+09:00', mode='review', fetched=len(snap), passed_fit=fit_pass,
                             filtered_out=len(snap) - fit_pass, processed=0, published=0, queued=0, errors=[],
                             message='%d개 취재원 공개 피드·보도자료 %d건 분석 → 운동본부 철학 적합도 통과 %d건 → 데스크 검수 대기열에 %d건 대기' % (len(sources), len(snap), fit_pass, len(queue))))

payload = dict(meta=meta, sections=OLD.get('sections', ["전체", "아름다운학교대상", "ESG·지속가능", "AI·에듀테크", "지역·현장학교", "정책·교육청", "아름다운학교TV"]),
               articles=final_sorted, queue=queue, feedSnapshot=snap, sources=sources, inquiries=[])

jsout = "/* 아름다운학교신문 · 아름다운학교TV AI 웹/앱 — 시드 데이터 v2.0\n   생성: 2026-12-22 · 원본: 제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 보도자료 및 수상 사례, 학습이력관리·세듀넷 자료,\n   %d개 국내외 취재원 실제 배포 뉴스 스냅샷 %d건, 아름다운학교운동본부 철학·보도헌장 */\n(function(root){\nconst DATA = " % (len(sources), len(snap)) + json.dumps(payload, ensure_ascii=False, indent=1) + ";\nif (typeof module !== 'undefined' && module.exports) module.exports = DATA;\nelse root.BNEWS_SEED = DATA;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n"
open(os.path.join(ROOT, 'data/bnews-data.js'), 'w', encoding='utf-8').write(jsout)
print('written', len(jsout), 'bytes; articles', len(final_sorted), 'snap', len(snap), 'queue', len(queue), 'sources', len(sources))
print('photos', sum(1 for x in final_sorted if x.get('photo')))
