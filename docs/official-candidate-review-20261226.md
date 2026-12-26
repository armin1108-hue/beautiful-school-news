# 공식 검수 후보 입력 · 실제 사진 1건 (검토용, 운영 미등록)

기존 33개 수집 소스/3시간 주기/한국시간 하루 최대 20건·신규 실제 사진 검증 `admit()`/ledger를 그대로 둡니다. 원문 URL이 기존 RSS에 나오지 않을 때, 검수한 공식 기사 원문을 `data/approved-official-candidates.json`로 후보 입력합니다. 이 파일에 넣었다고 기사 등록이 된 것이 아니며, 자동 수집 `incoming`과 동일한 기존 승인사진 레지스트리 조인·중복 제거·실제 사진 검증·20건 상한·오늘 동결 규칙을 통과해야 합니다. 신규 후보를 직접 archive에 append하지 않습니다. 승인되지 않거나 30일 검토 유효기간이 지난 후보는 제외. 공식 출처/날짜·등록일을 구분하고 원문에 정확한 시각이 없는 경우 day precision만 기록합니다.

## 검수 기록: editorial-approval:USGS-FLOOD-20261226-R1
- 원문: [U.S. Geological Survey, USGS flood response](https://www.usgs.gov/mission-areas/water-resources/news/usgs-flood-response), 게시일 2026-12-18(시각 미제공).
- 사진별 공식 출처/권리: [San Juan River, Rapid-Deployment Gage, before and after flooding](https://www.usgs.gov/media/images/san-juan-river-rapid-deployment-gage-and-after-flooding-october-2026), Sources/Usage: Public Domain. 원문 기사에서 해당 사진을 직접 연결. 미국 공공영역 공개 자료(한국 공공누리 유형 불해당), 공개 출처와 사진 크레딧 KRaimer / USGS 보존. 원문 기사 전체/본문 복제하지 않음.
- 공식 Original URL에서 반환된 JPEG의 실제 전체 화면(1000×448)을 검수: 산후안강 수위계·강·수목·교량을 10월 21일과 26일 비교 촬영. 인물·얼굴·미성년자 식별 정보 및 사적 연락처 없음. 이미지 상단 공개 관측소 ID·지명과 USGS 촬영 크레딧은 공식 관측 자료이며 임의 제거·변형하지 않음.
- JPEG 실제 bytes 117,909, SHA256 40cb1aba2f40f30e91270ee0774a0707952dce51d7f12fdd648ac49f6d05e863. Pillow 13.0.0 verify/load, JPEG, 1000×448, EXIF/GPS 없는 JFIF metadata 확인. 원본 bytes 그대로 보존. GitHub blob readback byte-equivalent. 실제 운영 article/data 변경 없음.
- 화산 분화구 사진 Public Domain 공식 표시와 preview를 확인했으나 Original URL 접근 실패로 제외(재시도/우회 없음). 위성 관측 자료는 실제 일반 촬영 사진과 구분하여 제외.
- 2026-12-26 KST 추가 0 동결 유지. 검증된 후보 1건만 이 draft에 포함. 사용권과 공개 그림이 직접 대조된 검토 ID는 편집 검수용이며 PR 병합/실제 workflow 성공/등록 및 게시 증빙이 아님.

## 매일 편집 운영
1. 국내 초·중·고/교육청 공식 원문 우선. 공식 photo media 페이지와 원문 연결, 실제 촬영 범위 확인, 별도 사진 이용허락/공공누리 정확한 유형. 사진 rights 명시가 없는 보도자료/신문사 기사·텍스트만의 공공누리 표기는 제외. 사람·미성년 식별 정보/초상 동의가 불명확하면 제외.
2. 공식 페이지에서 충분한 해상도로 실제 사진을 보고 권리 확인 후만 원본 다운로드, JPEG/PNG/WebP 실제 decoder/해상도/해시/metadata 및 출처·크레딧 점검. 원본 이미지에 민감 개인정보·필요한 동의가 없으면 제외(후처리로 임의 허용 금지). 사진과 기사의 직접 연관 확인. 참고/공통 그림/placeholder/AI/위성관측 이미지 등은 이 실제사진 신규등록 후보에 포함하지 않음.
3. 로컬 승인 경로와 각각의 source URL·event key·원문 제목·일자·리뷰·권리 공개 evidence reference를 승인 레지스트리와 공식 후보 manifest에만 입력. 개인 정보·동의서 원문/비밀은 공개 저장소에 넣지 않음. 허용 source domain은 명시적으로 검수 추가하며 wildcard/임의 호스트 금지.
4. `admit()` 경로만 신규 등록에 사용. 결격 후보 건너뛰고 20건 미만/0 정상. 기존 원천 기사, 73 정적 기사, 기존 15개 사진·TV 편성 및 2,615 archive 기록 유지. 실제 운영 신규 등록 수는 Actions/Pages/readback 별도 검사.
5. CI decoder는 Python 3.12 Linux x86_64 공식 PyPI Pillow 13.0.0 wheel SHA256 고정, no-deps/only-binary/require-hashes. [공식 release SHA](https://pypi.org/project/pillow/13.0.0/). 패키지 불일치/설치 실패시 fail-closed, 외부 사진 자동 다운로드 금지. 실제 해당 wheel 설치/CI 실행은 아직 하지 않음.
6. 검수 상태: 원본 JPEG 실제 decode + GitHub exact byte readback PASS, 5개 in-memory 공식 후보/당일동결/다음날1건/중복/빈사진/만료 모델 검사 PASS(실제 bytes decoder, 임시 파일쓰기 제한으로 file adapter 사용). 실제 자산 경로의 전체 unittest는 저장소 CI에 준비, 이 환경에서는 read-only 제한으로 임시파일 생성에 실패하여 미실행. 실제 source workflow 실행/배포/출판은 미수행.
