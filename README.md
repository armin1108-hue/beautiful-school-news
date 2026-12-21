# 아름다운학교신문 · 아름다운학교TV — AI 신문방송 웹/앱

사단법인 **아름다운학교운동본부**(상임대표 이인규)가 발행하는 공식 AI 신문방송 **「아름다운학교신문 · 아름다운학교TV」**를 실제 접속 가능한 반응형 웹/앱으로 구축한 저장소입니다.
서버·외부 LLM 키 없이 **브라우저에 내장된 AI 엔진**으로 검색·작성·수집·제작 도우미가 100% 동작하며, GitHub Pages 정적 호스팅과 Vercel 서버리스(`api/`) 어느 쪽에도 그대로 올라갑니다.

- **공개 사이트(GitHub Pages):** https://armin1108-hue.github.io/beautiful-school-news/
- **모바일 미리보기(390×844 폰 프레임):** https://armin1108-hue.github.io/beautiful-school-news/preview-mobile.html
- **저장소:** https://github.com/armin1108-hue/beautiful-school-news
- **연계:** 아름다운학교운동본부(https://www.school1004.net) · 세듀넷(Open Badges 3.0, https://sedunet-education.vercel.app) · (사)한국교육연구소

## 화면 구성 (5개 모듈)

| 번호 | 모듈 | 핵심 기능 |
|---|---|---|
| 01 | **독자 포털** | 7개 면(**전체 · 아름다운학교대상 · ESG·지속가능 · AI·에듀테크 · 지역·현장학교 · 정책·교육청 · 아름다운학교TV**), 제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 보도자료와 수상 사례 등 **시드 기사 41건**(대표 사진 15장 최적화 포함), AI 3줄 요약 토글, 노란 형광펜 토글, **아름다운학교TV 유튜브 임베드**, **오마이뉴스형 「이 기자 응원하기」**(1,000/5,000/10,000/30,000원 · 기자 85% 정산 누적), **Open Badges 3.0 JSON** 미리보기(세듀넷 연계) |
| 02 | **AI 지식검색** | 아름다운학교신문 자사 기사 원문만 검색·종합 — 한국어 토크나이징 + BM25 + 핵심 문장 추출(RAG), 인용번호 `[1]`·출처 기사 카드·일치도, 근거가 없으면 답하지 않음(환각 0%). 「운동본부 소식 보기」 버튼은 school1004.net 공지 페이지로 이동 |
| 03 | **AI 뉴스룸 CMS + Google AI Studio** | 4단계 직무(**수습기자 → 전임기자 → 전문기자 → 편집데스크**), 메모 → 제목 3종·정제 본문·형광펜·3줄 요약·**아름다운학교TV 60초 대본**·유튜브 설명란(기사 링크 포함)·영문 요약·**OB 3.0 배지 2종**·3단계 아카이브 교차검증/ESG 지표·4단계 팩트체크 7항목 → **즉시 발행**(브라우저 localStorage 저장 → 포털·AI 검색 바로 반영). Google AI Studio(Gemini) 프롬프트 복사 + 선택적 Gemini API 다듬기. **NotebookLM 다중 제작 도우미**: 인포그래픽 구조 · **엑셀(CSV 다운로드)** · PPT 슬라이드 목차 · 4~8컷 만화 콘티 |
| 04 | **교육·정책·글로벌 자동 수집** | 대한민국 정책브리핑 · **교육부 보도·정책 뉴스** · **시도교육청 교육정책** · UN News(기후/교육) · UNEP · UNESCO 공개 피드의 **2026-12-21 수집 스냅샷(59건)** 내장. 적합도 30점 필터 → 「아름다운학교신문 시각」 재구성 + 3줄 요약·형광펜·60초 대본 → 데스크 검수 대기/자동 업로드 → 승인/제외 → 포털·AI 검색 반영 |
| 05 | **학교·기관·기자 수익공유 허브** | 6대 프로그램 · **A트랙(기관 파견 홍보기자: 수습 6개월 320,000원 / 정식 연 560,000원)** vs **B트랙(수익공유 독립·청년기자: 후원 85% 정산 · 광고 R/S 20~30% · 2단계 협동조합 로드맵)** · 시장가 광고 단가표(배너/기사형/TV/연간 패키지) · 참여·상담 신청 |

디자인: 신문 지면(활판) 스타일 — 신문용지 크림, 잉크 검정, 교정 붉은 펜, ESG 초록, AI 형광펜 노랑. **PC/태블릿**은 마스트헤드 + 상단 모듈 탭 + 브로드시트 다단 지면, **모바일**은 하단 5탭 앱 내비게이션(터치 타깃 44~56px·safe-area 대응)과 단일 열 카드 지면으로 자동 전환됩니다(다크 모드 대응).

## 폴더 구조

```
index.html              단일 페이지 앱 (5개 모듈 뷰 · 아이콘 스프라이트)
preview-mobile.html     390×844 폰 프레임으로 같은 페이지를 보여주는 미리보기
manifest.webmanifest    PWA 설치 메타
assets/
  styles.css            신문 지면 스타일 + 웹/앱 확장 스타일 + 대표 사진 스타일
  engine.js             내장 AI 엔진 (UMD: 브라우저 window.BnewsEngine / Node module.exports)
  app.js                UI 상태·렌더링 (localStorage 영속화)
  icon.svg
  photos/               최적화 대표 사진 15장(lead.jpg 1600px · 수상 장면 850px JPEG)
data/
  bnews-data.js         시드 데이터 (기사 41건 · 검수 대기열 5건 · 피드 스냅샷 59건 · 소스 7개)
api/                    Vercel 서버리스 확장 (같은 engine.js·bnews-data.js 재사용)
  health.js load.js search.js generate.js publish.js support.js ingest.js inquiry.js _lib.js
build/                  시드 데이터 생성 스크립트(보도자료 파싱·요약·하이라이트 계산)
vercel.json
```

## 배포

### GitHub Pages (현재 운영)
`main` 브랜치 루트를 그대로 게시합니다. `.nojekyll` 포함. 빌드 단계 없음.

### Vercel / Next.js 서버리스 확장
저장소를 Vercel에 연결하면 `api/*.js`가 자동으로 서버리스 함수가 됩니다.

| 엔드포인트 | 메서드 | 설명 |
|---|---|---|
| `/api/health` | GET | 상태·기사 수 |
| `/api/load` | GET | 기사·대기열·소스·통계 |
| `/api/search` | POST `{query}` | 자사 기사 RAG 답변(환각 0%) |
| `/api/generate` | POST `{memo, level, youtube_url, author}` | 제목 3종·본문·요약·대본·영문·배지 |
| `/api/publish` | POST `{article, author, org}` | 발행 준비 응답 (영구 저장은 KV/Supabase 연결) |
| `/api/support` | POST `{article_id, amount, message}` | 응원 후원 85% 정산 계산 |
| `/api/ingest` | POST `{sources, mode, max_items}` | 피드 스냅샷 적합도 필터·재구성 |
| `/api/inquiry` | POST `{org, contact, ...}` | 참여·상담 접수 |

정적 배포(GitHub Pages)에서는 같은 기능이 모두 브라우저에서 동작하며, 발행 기사·응원 후원·검수 상태·상담 접수는 그 방문자의 브라우저 `localStorage`(`bnews-web.v1`)에 저장됩니다. 여러 사람이 공유하는 운영 DB가 필요하면 `api/`에 KV/Supabase를 연결하세요.

## 데이터 갱신

`data/bnews-data.js`의 `BNEWS_SEED` 객체를 갱신하면 됩니다.
- `articles`: `{id, slug, section, title, dek, body, author, published_at, source_url, source_name, source_type, youtube_url, youtube_title, badge, tags[], summary[], highlights[], photo, photo_caption, featured}`
- `queue`: 검수 대기/발행 완료 수집 항목
- `feedSnapshot`: 수집 소스 원본 스냅샷(`title_ko`, `desc_ko` 포함)
- `sources`: 수집 소스 7종 설명

## 참고

- 기사 원문: 제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 공동 시상식 보도자료(`work/press-release-39/01_보도자료`)와 수상 학교·기관 공개 자료를 바탕으로 아름다운학교신문이 재구성했습니다. 각 기사 상세의 "아름다운학교운동본부 누리집" 또는 "원문 보기"로 원문을 확인할 수 있습니다.
- 글로벌·정책 피드: 대한민국 정책브리핑, 교육부·시도교육청 관련 최신 보도(Google News RSS 검색 피드), UN News, UNEP, UNESCO 공개 보도.
- 배지: Open Badges 3.0(`VerifiableCredential` + `OpenBadgeCredential`) JSON 미리보기 제공. 발급기관 `아름다운학교신문 × 아름다운학교운동본부`, 학습기록 플랫폼 **세듀넷** 연계를 준비하고 있습니다.
- 원칙: 이 저장소는 기존 `school1004.net`(`beautiful-school-website`), `lenews.kr`, `armin1108-hue/lenews-ai-website`와 별개의 독립 저장소이며 기존 사이트는 수정하지 않습니다.
