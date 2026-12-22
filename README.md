## 2026-12-22 정기 업데이트와 시민기자 참여

외부 소식은 3시간마다 공개 피드에서 제목·매체·날짜·원문 링크를 수집해 별도로 표시합니다. 브라우저를 열지 않아도 Actions가 수집·저장·Pages 갱신을 실행합니다. [운영 기준](NEWS_AUTOMATION.md). 시민기자 안내는 /news/reporters.html이며 기존 회원 원고 작성·보완·승인 발행·작성 실적 배지와 연결됩니다. [참여 안내 설계](REPORTER_PARTICIPATION.md). 검증은 tests/test_news_update.py와 tests/auto-news-browser.cjs입니다. 과거 기사 전체가 이전되었다고 주장하지 않으며, 외부 원문을 복제하거나 자동 수집으로 작성자 배지를 발급하지 않습니다.

## 2026-12-22 신문 편집 디자인 고도화

중앙 제호·주요 기사와 보조 기사의2.2:1 지면·최신 기사 두 단·단체사진 원본 비율로 신문 비례를 다듬었습니다. 모바일 상단을 줄이고 기사 지면은 한 열로 읽습니다. 기사 내용과 기존 AI·작성·배지·후원 기능은 보존합니다. [설계 및 검증](EDITORIAL_REVIEW.md). 디자인 기준은 DESIGN.md, 최종 스타일은 assets/editorial.css입니다. 검사: tests/editorial-layout-smoke.cjs. EDITORIAL_LIVE=1은 운영 읽기 전용입니다.

## 누적 수상 근거와 모바일 기업 화면

신문 메인과 수익·협력에 누적 수상636건만 간결하게 표시하고 숫자를 누르면 공개 근거로 연결합니다. 소개영상 기준·인용자료·집계 기준이라는 별도 화면 문구와 펼침 메뉴는 사용자 요청으로 제거했습니다. 모바일 기업 화면은 혜택 요약·금액·문의가 먼저 보이고, 운동 설명과 자료는 뒤에서 이어집니다. [출처·구현·검증](AWARD_EVIDENCE.md). 기존 신문132·수익협력92조건을 확인했으며 새 배치154조건도 통과했습니다. tests/award-priority-smoke.cjs에서 재현합니다. AWARD_PRIORITY_LIVE=1은 운영 읽기 전용 검사입니다.

## 2026-12-22 수익·협력 화면과 지면 색상

공식 수익·협력 주소: https://www.school1004.net/news/?view=support&audience=personal · 기업은 audience=organization. 먹색 제호·아이보리·버건디로 신문 전체 지면을 통일하며 오버는 글자색만 바뀝니다. 개인 회비/후원 혜택과 기업 협찬/광고/교육 제안·공식 문의를 상단에 구분하고 기존 기자·수익 도구는 펼쳐서 이용합니다. 로고는 원본에서 배경을 제거한 투명 PNG입니다.

회귀: 기존 신문132조건, 새 수익·협력92조건(1440/390/320), 운영 쓰기0. `node tests/revenue-smoke.cjs`로 동일 조건을 재검증합니다. Playwright 설치 위치는 PLAYWRIGHT_MODULE로 지정할 수 있고 REVENUE_LIVE=1이면 운영 화면을 읽기 전용으로 검사합니다. 배포 후 정확한 코드·로고 해시와 실제 화면을 추가 확인합니다.

# 아름다운학교신문 — 공식 기사와 작성자 배지

공식 주소는 https://www.school1004.net/news/ 입니다. 회원 기사 작성은 /news/write.html, 본인 기사·배지함은 /news/my.html, 관리자 심사는 /admin/news.html에서 처리합니다. 기존 홈페이지 회원 계정과 신문 전용 서버 발급대장에 연결합니다.

기사를 작성해 편집자에게 제출하고 승인·공식 발행되면 작성자에게 ES256으로 서명된 작성 실적 배지가 발급됩니다. 공개 진위 확인은 발급기관 서명과 현재 발급·취소 상태를 함께 확인합니다. 원고·배지 정보는 홈페이지 비공개 DB에 보관하며 이 정적 저장소에 개인정보나 비밀키를 저장하지 않습니다. 실제 발급 형식은 SchoolNewsArticleBadge v1.0이며 Open Badges 3.0 표준 호환·인증 또는 블록체인 발급을 주장하지 않습니다.

기존 기사 씨앗 데이터는 유지합니다. 이전 브라우저 전용 발행·배지 JSON 시연을 공식 발급으로 사용하지 않습니다. 기존 로컬 초안은 브라우저 저장소에 보존하되 공식 기사 목록에 섞지 않습니다. 정식 기사 작성은 위 공식 화면에서 시작하세요.

## 2026-12-22 지면·기능·수익화 개선

Guardian·FT·중앙일보·한국경제의 기사 위계와 탐색 원칙을 비교해 한글 제호·녹색 브랜드의 읽기 지면으로 개편했습니다. AI 데스크·4단계 작성·자료 수집·제작 도우미·수익 기획 기능은 유지합니다. 개인/기관별 회원·후원·콘텐츠·교육 협력 경로를 나누며 기존 공식 문의에 연결합니다. 이전 GitHub 첫 화면은 쿼리·기사 해시를 보존해 공식 /news/ 주소로 이동합니다.

[디자인](DESIGN.md) · [레퍼런스와 기능 보존](REFERENCE_REVIEW.md) · [수익 운영·심리 설계·검증](REVENUE_PLAN.md)

검사: Playwright 설치 환경에서 `node tests/reader-smoke.cjs` 실행. 다른 위치에 설치된 모듈은 PLAYWRIGHT_MODULE에 지정합니다. Edge 실행 경로는 검사 스크립트에서 환경에 맞게 설정합니다. PC1440·768·모바일390·320, 132조건 통과/실패0/운영쓰기0. 본 저장소 파일을 공식 출처 위에 겹치는 사전 검증이며 회원 승인·서명 배지의 실제 운영 시험 발급을 수행하지 않습니다. 홈페이지의 격리 원고·심사·서명 UI 검사는63조건 통과했습니다.

아래는 이전 시제품의 설계 기록이며, 실제 운영 기능·발급 상태·정산을 보증하지 않습니다. 특히 정적 JSON·브라우저 저장·상담/후원 시연을 실제 발급·접수·결제로 안내하지 않습니다.

---

# 아름다운학교신문 · 아름다운학교TV — AI 신문방송 웹/앱 (v2.0)

사단법인 **아름다운학교운동본부**(상임대표 이인규)가 발행하는 공식 AI 신문방송 **「아름다운학교신문 · 아름다운학교TV」**를 실제 접속 가능한 반응형 웹/앱으로 구축한 저장소입니다.
서버·외부 LLM 키 없이 **브라우저에 내장된 AI 엔진**으로 검색·작성·수집·제작 도우미가 100% 동작하며, GitHub Pages 정적 호스팅과 Vercel 서버리스(`api/`) 어느 쪽에도 그대로 올라갑니다.

- **공개 사이트(GitHub Pages):** https://armin1108-hue.github.io/beautiful-school-news/
- **모바일 미리보기(390×844 폰 프레임):** https://armin1108-hue.github.io/beautiful-school-news/preview-mobile.html
- **저장소:** https://github.com/armin1108-hue/beautiful-school-news
- **연계:** 아름다운학교운동본부(https://www.school1004.net) · 세듀넷(Open Badges 3.0) · (사)한국교육연구소

## v2.0의 핵심 — 아름다운학교운동본부 철학·보도헌장

운동본부 공개 누리집(school1004.net — 운동본부 소개·미션과 비전·시상 기준·AI 교육혁신)과 제27회 아름다운학교대상 보도자료를 근거로 **「운동본부 철학·보도헌장」**을 사이트에 명시했습니다.

- **표어**: “학교를 아름답게, 미래를 지속가능하게”
- **출발**: 1990년대 말 ‘교실붕괴·학교붕괴’의 대안을 찾는 교육운동 → 2000년 5월 27개 교육단체 연합 창립 → 2002년 비영리민간단체 등록 → 2022년 대한민국 ESG경영대상 신설
- **3단계 운영**: 01 발견(잘하고 있는 학교와 교사를 찾습니다) → 02 격려(현장의 의미 있는 변화를 응원합니다) → 03 확산(한 학교의 경험을 다른 학교와 나눕니다)
- **5대 핵심 가치** (AI 뉴스룸·자동 수집 적합도 판별 기준):
  1. **발견** — 비판보다 발견을. 어려운 여건 속에서도 좋은 교육을 만들어가는 학교와 교사의 변화를 찾아 기록
  2. **격려** — 경쟁보다 확산을. 교사의 열정·학생의 참여·공동체의 협력을 응원하고 우수사례를 나눔
  3. **지속가능** — 배운 오늘이 지속가능한 내일로. 기후위기·탄소중립·ESG·SDGs·생태전환교육
  4. **미래역량** — 현장의 경험을 AI 시대의 역량으로. AI·디지털·에듀테크, 학습이력·디지털 배지의 실제와 윤리
  5. **공동체** — 함께 만드는 학교. 학생·교사·학부모·지역사회의 참여와 존중
- **보도헌장 8조**: 비판보다 발견 / 경쟁보다 확산 / 배운 오늘이 지속가능한 내일로 / 현장의 경험을 AI 시대의 역량으로 / 함께 만드는 학교 / 사실만, 출처와 함께 / AI 활용의 투명성 / 투명한 운영과 독립성
- **반영 위치**: 01 독자 포털 상단(펼침형), 04 자동 수집·05 수익공유 허브 상단(전문 열림), 기사 상세의 「운동본부 철학 연결」 배지, AI 뉴스룸의 「운동본부 철학 적합도」, `assets/engine.js`의 `PHILOSOPHY`·`valueScore()`·`fitScore()`·`perspectiveFor()`·`transformCandidate()`·`buildAiStudioPrompt()`

## 화면 구성 (5개 모듈)

| 번호 | 모듈 | 핵심 기능 |
|---|---|---|
| 01 | **독자 포털** | 7개 면(**전체 · 아름다운학교대상 · ESG·지속가능 · AI·에듀테크 · 지역·현장학교 · 정책·교육청 · 아름다운학교TV**), **시드 기사 73건**(제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 보도자료 41건 + 2026-12-22 수집 실제 배포 뉴스 32건, 대표 사진 15장), 기사별 **운동본부 철학 연계 태그(5대 가치)**, AI 3줄 요약, 노란 형광펜, **아름다운학교TV 유튜브 임베드**, 「이 기자 응원하기」(기자 85% 정산), **Open Badges 3.0 JSON** |
| 02 | **AI 지식검색** | 아름다운학교신문 자사 기사 73건 원문만 검색·종합 — 한국어 토크나이징 + BM25 + 핵심 문장 추출(RAG), 인용번호 `[1]`·출처 카드·일치도, 근거가 없으면 답하지 않음(환각 0%) |
| 03 | **AI 뉴스룸 CMS + Google AI Studio** | 4단계 직무(수습→전임→전문→편집데스크), 메모 → 제목 3종·본문·형광펜·3줄 요약·60초 대본·설명란·영문 요약·OB 3.0 배지 2종·교차검증·ESG 지표·팩트체크 7항목 + **운동본부 철학 적합도(5대 가치)** → 즉시 발행. Gemini 프롬프트에 **5대 핵심 가치·보도헌장 원칙** 포함. NotebookLM 다중 제작 도우미(인포그래픽·CSV·PPT·만화) |
| 04 | **교육·정책·환경·AI·글로벌 자동 수집** | **취재원 30종(국내외)** — 대한민국 정책브리핑, 교육부, 9개 시·도교육청(서울·경기·인천·부산·경남·경북·충남·전북·제주), KEDI, KERIS, 국가교육위원회, 한국교육연구소, 기후에너지환경부, 산림청, 국립공원공단, 기상청, 유네스코한국위원회, 과학기술정보통신부, NIPA, 1EdTech, 세듀넷, UN News(기후·교육), UNESCO, UNEP, UNICEF, OECD Education. **2026-12-22 수집 실제 배포 뉴스 스냅샷 164건**(세듀넷 뉴스·공지 8건 포함). **취재원 카테고리·기관별 필터** + 뉴스별 **운동본부 철학 적합도 점수·매칭 가치** 표시. 5대 가치 적합도 30점 필터 → 「아름다운학교신문 시각」(철학 관점 해설) → 데스크 검수 대기/자동 업로드 |
| 05 | **학교·기관·기자 수익공유 허브** | 6대 프로그램, A트랙(수습 6개월 320,000원 / 정식 연 560,000원), B트랙(후원 85%·광고 R/S 20~30%·2단계 협동조합), 시장가 광고 단가표, 참여·상담 신청 |

## 폴더 구조

```
index.html              단일 페이지 앱 (5개 모듈 뷰 · 아이콘 스프라이트 · 철학 헌장 컨테이너)
preview-mobile.html     390×844 폰 프레임으로 같은 페이지를 보여주는 미리보기
manifest.webmanifest    PWA 설치 메타
assets/
  styles.css            신문 지면 스타일 + 철학 헌장·스냅샷 스타일
  engine.js             내장 AI 엔진 (PHILOSOPHY · valueScore · fitScore · transformCandidate 등)
  app.js                UI 상태·렌더링 (localStorage 영속화)
  icon.svg
  photos/               최적화 대표 사진 15장
data/
  bnews-data.js         시드 데이터 (기사 73건 · 검수 대기 5건 · 스냅샷 164건 · 소스 30종 · 철학 메타)
api/                    Vercel 서버리스 확장
build/
  collect_all.py        다층 취재원 수집 스크립트(공개 피드·보도자료 목록·1EdTech 뉴스 페이지)
  select_snapshot.py    취재원별 스냅샷 선별(5대 가치 적합도 상위·최신순)
  update_sedunet_snapshot.py  세듀넷 라이브 뉴스·공지(/news.json)를 sedunet 스냅샷으로 반영
  new_articles.py       신규 시드 기사 32건(실제 보도·보도자료 기반 재구성 원고)
  translations.py       국제기구 스냅샷 한국어 제목·요약
  build_v2.py           build/base_v1.json(기사 41건) + 신규 기사 + 스냅샷 → data/bnews-data.js
  base_v1.json          v1.0 시드 기사 41건 원본
```

## 데이터 갱신

`python3 build/select_snapshot.py && python3 build/build_v2.py` — 수집 원본 `work/tmp/bnews2/sources_raw.json`(collect_all.py 출력)에서 스냅샷을 다시 선별하고 `data/bnews-data.js`를 재생성합니다. 세듀넷은 `select_snapshot.py`가 라이브 뉴스·공지 피드(`https://sedunet-education.vercel.app/news.json`)의 날짜 있는 게시물을 자동으로 읽어 `build/sedunet_news_feed.json`에 보관합니다. 세듀넷만 다시 받으려면 `python3 build/update_sedunet_snapshot.py && python3 build/build_v2.py`.

- `articles`: `{id, slug, section, title, dek, body, author, published_at, source_url, source_name, source_type, youtube_url, tags[], summary[], highlights[], photo, phil_values[], phil_score}`
- `feedSnapshot`: `{source_key, source_name, source_kind, category, title, title_ko, link, date, desc, desc_ko, lang}`
- `sources`: `{key, name, scope, category, cat_code, kind, desc, count}`
- `meta.philosophy`: 5대 가치·보도헌장·운영방식(영역)

## 배포

### GitHub Pages (현재 운영)
`main` 브랜치 루트를 그대로 게시합니다. `.nojekyll` 포함. 빌드 단계 없음.

### Vercel / 서버리스 확장
저장소를 Vercel에 연결하면 `api/*.js`가 자동으로 서버리스 함수가 됩니다.

| 엔드포인트 | 메서드 | 설명 |
|---|---|---|
| `/api/health` | GET | 상태·기사 수·취재원·스냅샷 수 |
| `/api/load` | GET | 기사·대기열·소스·철학 메타·통계 |
| `/api/search` | POST `{query}` | 자사 기사 RAG 답변(환각 0%) |
| `/api/generate` | POST `{memo, level, youtube_url, author}` | 제목 3종·본문·요약·대본·영문·배지·철학 적합도 |
| `/api/publish` | POST `{article, author, org}` | 발행 준비 응답 |
| `/api/support` | POST `{article_id, amount, message}` | 응원 후원 85% 정산 계산 |
| `/api/ingest` | POST `{sources, mode, max_items}` | 스냅샷 5대 가치 적합도 필터·재구성 |
| `/api/inquiry` | POST `{org, contact, ...}` | 참여·상담 접수 |

정적 배포(GitHub Pages)에서는 같은 기능이 모두 브라우저에서 동작하며, 발행 기사·응원 후원·검수 상태·상담 접수는 그 방문자의 브라우저 `localStorage`(`bnews-web.v1`)에 저장됩니다.

## 참고

- 기사 원문: 제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 보도자료 및 수상 사례(41건) + 2026-12-22 수집 실제 배포 뉴스(32건: 대한민국 정책브리핑 부처 보도자료, 교육부·시도교육청·KEDI·KERIS·NIPA·기상청 등 공개 보도, UN News, UNESCO, 1EdTech).
- 글로벌·정책 피드: 30개 취재원 공개 피드·보도자료 스냅샷 164건(2026-12-22 수집, 세듀넷 뉴스·공지 8건 포함).
- 배지: Open Badges 3.0(`VerifiableCredential` + `OpenBadgeCredential`) JSON 미리보기. 발급기관 `아름다운학교신문 × 아름다운학교운동본부`, 학습기록 플랫폼 **세듀넷** 연계를 준비하고 있습니다.
- 원칙: 이 저장소는 기존 `school1004.net`(`beautiful-school-website`), `lenews.kr`, `armin1108-hue/lenews-ai-website`와 별개의 독립 저장소이며 기존 사이트는 수정하지 않습니다.
