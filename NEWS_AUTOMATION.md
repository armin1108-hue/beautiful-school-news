# 외부 소식 정기 업데이트

`.github/workflows/update-news.yml`에서 3시간 간격(한국시간 00·03·06·09·12·15·18·21시23분 예약)으로 실행한다. GitHub 예약 작업은 지연될 수 있다. 초기 설정·수집기 변경 시 push 실행과 수동 실행도 지원한다. 브라우저를 열어 둘 필요가 없다.

33개 설정 취재원: 기존30개 기관·국제기구와 운동본부·아름다운학교대상·ESG경영대상 검색. Google News 공개 검색 RSS와 세듀넷 공개 JSON을 사용한다. 정책브리핑 자체 RSS는 중단 공지가 있어 해당 주소를 요청하지 않는다. 기관별 검색 결과의 실제 발행 매체를 그대로 표시하며 기관이 직접 발행했다고 주장하지 않는다.

수집 범위는 공개 피드에 나타나는 제목·발행 매체·게시일·원문 링크다. 본문을 복제하거나 AI가 새 사실을 만들어 기사로 발행하지 않는다. 날짜 없는 자료와 미래24시간 초과 게시일, 위험한 URL, 관련 주제가 없는 제목을 제외한다. URL·정규화 제목으로 기존 기사와 새 기록을 중복 제거하며 기존 성공 기록은 수집처 오류에도 보존한다. 초기 검색이 과거 기사 전체를 빠짐없이 수집한다는 의미는 아니다.

변경은 `data/auto-news.json`과 상태 JSON에만 저장한다. 회원·납부·수료·공식 기사 승인·기자 배지는 변경하지 않는다. 새로 추가된 외부 소식에는 회원 기사 작성 배지를 발급하지 않는다. 신문에서는 외부 기사로 구분하고 원문을 읽도록 연결한다. 본문이 없으므로 자동 수집 제목을 자사 기사 전문 기반 AI 답변의 근거에 섞지 않는다.

GitHub 기본 작업 토큰을 사용하며 별도 API 키·결제·유료 저장소가 필요하지 않다. 권한은 콘텐츠 및 Pages 쓰기만 요청한다. fast-forward push만 사용하고 충돌 시 강제 덮어쓰지 않는다. 토큰으로 생성한 커밋은 Pages가 자동으로 빌드되지 않으므로 Pages 빌드 API를 명시적으로 요청한다.

수집 상태와 부분 실패는 `data/auto-news-status.json` 및 Actions 실행 기록에서 확인한다. 전 취재원 실패 시 이전 정상 파일을 보존하고 작업을 실패 처리한다. 정상 수집 파일만 임시 파일에서 교체한다. 화면은5분마다 또는 다시 보이게 될 때 새 정적 피드를 읽으며 이는 서버의3시간 예약 수집과 별개다.

검증: `python -m unittest discover -s tests -p test_news_update.py -v`. 실수집: `python scripts/update_news.py`. Python 표준 라이브러리만 사용한다.

참고: https://docs.github.com/en/rest/pages/pages#request-a-github-pages-build · https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
