// Use stable feed IDs, not a topical match, for verified background and editorial notes.
(function () {
  const notes = [
    {
      "ids": [
        "external-d2ad4a117879a0fb8c2b"
      ],
      "image": "desk-20261224.jpg",
      "caption": "모형 다리와 설계도를 비교하는 프로젝트 수업의 예시",
      "summary": "경기도교육청이 직업계고 학생들의 캡스톤디자인 수업 성과를 공유하는 자리를 마련했습니다. 캡스톤디자인은 학생이 전공에서 배운 기술을 활용해 실제 문제의 해결책을 설계하는 수업입니다. 경기 직업교육 계획에서는 지역 기업이나 공공기관이 과제를 제안하는 방식도 소개합니다.",
      "meaning": "학생들이 처음 만든 결과물을 사용자의 의견에 따라 어떻게 바꿨는지 살펴보세요. 지역의 문제를 발견하고 해결책을 시험하는 과정에서 어떤 전공 지식이 필요했는지 구체적으로 드러납니다.",
      "label": "경기도교육청 · 경기직업교육 활성화 기본계획",
      "href": "https://www.goe.go.kr/resource/goe/na/bbs_2675/2026/05/199aeaef-4eaf-4796-bc6c-821fb611dc9e.pdf#page=50"
    },
    {
      "ids": [
        "external-522361ccfe932c9156fa",
        "external-42fed760fc344a6534c5",
        "external-95348c20567cd7979a08",
        "external-e72e020b2901bf009968",
        "external-8722d5159cca48e79c9b",
        "external-b842eb1f13fb5d9ef246",
        "external-f84efe861c98aff9adf7"
      ],
      "summary": "전북교육청이 기능이 겹치거나 오랫동안 회의가 열리지 않은 위원회를 정비하기로 했습니다. 새 위원회를 만들기 전에는 협의 절차를 거치고, 역할이 비슷한 일부 위원회는 통합할 계획입니다.",
      "meaning": "학교 안의 여러 회의도 실제로 어떤 결정을 내리고 누가 실행했는지를 기록해 볼 수 있습니다. 회의 횟수와 참여자 의견이 학교 운영에 반영된 정도를 나눠 살펴보는 방법입니다.",
      "label": "연합뉴스 · 전북교육청 위원회 운영 현황",
      "href": "https://www.yna.co.kr/view/AKR20261224059600055",
      "scope": "9월 말 기준 전체 위원회는 536개입니다. 이 중 2년 연속 회의를 열지 않은 65개는 본청 8개와 교육지원청 57개를 합친 수입니다. 65개가 모두 폐지된다는 뜻은 아닙니다."
    },
    {
      "ids": [
        "external-797fab665a61115448ad",
        "external-328c417472374ab539c7",
        "external-256824b8a5ec14943075",
        "external-dc5106ad143addaaacbd",
        "external-9b90182eda0d0614080b"
      ],
      "summary": "감사원이 경기도교육청의 고3 운전면허·자격증 취득 지원 사업에서 예산을 편성한 과정을 점검했습니다. 감사원은 예산 편성 절차를 위반하지는 않았다고 판단했습니다. 다만 별도로 필요한 보건복지부와의 사전 협의가 빠졌고 참여 수요를 충분히 반영하지 못했다고 지적했습니다.",
      "meaning": "설문에서 참여 의사를 밝힌 학생 수와 실제 신청자 수는 다를 수 있습니다. 학생회에서 행사를 계획할 때도 예상 참여율을 달리해 예산을 계산해 보면 남는 비용을 줄일 방법이 보입니다.",
      "label": "연합뉴스 · 감사 결과 보도",
      "href": "https://www.yna.co.kr/view/AKR20261224076600001",
      "totalSource": "https://www.news1.kr/politics/president/6397630",
      "sourceLabel": "뉴스1 · 예산 편성과 사전 협의",
      "scope": "사업비로 편성한 금액은 372억 원입니다. 이 가운데 집행하지 못한 금액이 126억 원으로 전체의 약 34%입니다. 일부 제목의 ‘300억’은 사업 규모를 대략 표현한 것입니다."
    },
    {
      "ids": ["external-f56c902cfa54b100f37d","external-9549521f86ed01cb922a","external-b352804b9a9dfb77a927"],
      "summary": "교육부는 2027년 학술연구에 1조 1,584억 원을 지원할 계획입니다. 인문사회 분야에 5,136억 원, 이공 분야에 6,448억 원을 배정했습니다.",
      "scope": "전년 대비 전체 예산 증가율은 8.1%입니다. 10%와 20%는 인문사회 분야에서 각각 신진 연구자와 중견 연구자에게 적용되는 연구비 인상률입니다.",
      "meaning": "예산 기사에 나온 비율마다 ‘무엇을 기준으로 한 변화인가’를 써 보세요. 두 분야의 총액과 연구자 한 명이 받는 금액을 구분하면 전체 증가율과 개별 인상률이 달라도 모순이 아닌 이유를 설명할 수 있습니다.",
      "label": "교육부 · 학술연구지원사업 종합계획",
      "href": "https://eiec.kdi.re.kr/policy/materialView.do?num=291844",
      "totalSource": "https://www.fnnews.com/news/202612221158466774",
      "sourceLabel": "파이낸셜뉴스 · 분야별 인상률"
    },
    {
      "ids": [
        "external-102c4b136edf3f2a192b",
        "external-5ff91c5ed81c36bf8fcc",
        "external-ae959b59dae509ea3c33",
        "external-5072e0ab919d66394efe"
      ],
      "summary": "전북교육청이 2027년 AI 교육을 이끌 학교를 공모합니다. 선도학교는 수업과 평가에 AI를 적용하는 방법을 찾고, 중점학교는 AI와 정보 교육에 초점을 둡니다.",
      "meaning": "AI 교육을 강화한다는 같은 목표 아래에서도 교과 수업에 도구를 적용하는 일과 기술의 원리를 가르치는 일은 다릅니다. 두 학교 유형을 비교해 우리 학교 학생에게 필요한 경험을 골라 볼 수 있습니다.",
      "label": "전주일보 · 학교 유형별 운영 계획",
      "href": "https://www.jjilbo.co.kr/news/articleView.html?idxno=404969",
      "scope": "2027년 선정 계획은 선도학교 110개교와 중점학교 90개교를 합해 총 200개교입니다. 선정이 끝난 학교 수가 아닙니다."
    },
    {
      "ids": [
        "external-ad9d2f351b0ec0bd8fc5",
        "external-b95d02bf4042bdc75f96",
        "external-287dce0937a02d0609a5",
        "external-1bf0a46c2c7d88432b62",
        "external-b5c74d54de2d1a64d0d1",
        "external-9259e4484aaa197487a6"
      ],
      "summary": "교육부가 학교 옥상과 주차장 등을 활용해 전기를 생산하는 ‘햇빛이음학교’ 사업을 확대합니다. 학교에서 생산한 전력의 기록은 기후와 에너지를 공부하는 수업 자료로도 활용할 계획입니다.",
      "meaning": "우리 학교가 전기를 가장 많이 쓰는 시간과 태양광 발전량이 가장 많은 시간은 같을까요? 시간대별 그래프 두 개를 겹쳐 보면 전기를 아낄 방법을 구체적으로 토론할 수 있습니다.",
      "label": "교육부 · 햇빛이음학교 추진 계획",
      "href": "https://www.korea.kr/multi/visualNewsView.do?newsId=148978453",
      "scope": "2027~2030년 추가 설치 대상은 3,907개교입니다. 2026년 시범사업 552개교까지 합한 2030년 목표는 4,459개교입니다."
    },
    {
      "ids": [
        "external-e21d0f6db01278516e9c",
        "external-752f389ee81bd3283eb2",
        "external-8cfb5d917e0704a643bf",
        "external-b741147e90b99cbc30f2",
        "external-db673a1f9916ac667f14",
        "external-4e6de3d67dca623f8300",
        "external-c2620f43b1835fc635ef",
        "external-fc2c759f8b417580fce4"
      ],
      "summary": "제주교육청이 2027년 1월 1일자 지방공무원 인사를 발표했습니다. 3월에 새로 문을 열 학교 세 곳의 행정 업무가 이어지도록 인력을 배치하는 일도 고려했습니다.",
      "meaning": "학교가 새로 문을 열기 전에 어떤 준비가 필요할까요? 학생 배정부터 시설 관리까지 필요한 업무를 정리하면 교실 밖에서 교육을 뒷받침하는 다양한 직무가 보입니다.",
      "label": "서귀포신문 · 직급별 인사 규모",
      "href": "https://www.seogwipo.co.kr/news/articleView.html?idxno=237399",
      "scope": "5급 이상 53명과 6급 이하 169명을 합친 전체 인사 규모는 222명입니다. 53명은 전체 인원에 포함됩니다."
    },
    {
      "ids": [
        "external-a82ed06769bc23fb2e72",
        "external-075fc709bf87325bf974",
        "external-dc2fe892e03d273ef9c1",
        "external-7885d4501b002d4ffe6b",
        "external-fef15c40612b5d1e8b7a",
        "external-31681786e2efe994bd7b",
        "external-7c5c1a94e644642c00db",
        "external-6a44170aad9d5e6cad93",
        "external-70c624a2e119f312473c"
      ],
      "summary": "충남 서천에서 규모 3.6의 지진이 발생한 뒤 산림청이 2차 피해를 막기 위해 진앙 주변의 산사태와 땅밀림 위험을 점검한다고 밝혔습니다.",
      "label": "연합뉴스 · 점검 대상별 집계",
      "href": "https://www.yna.co.kr/view/AKR20261223112600063",
      "sourceLabel": "환경일보 · 전체 점검 대상",
      "totalSource": "https://www.hkbs.co.kr/news/articleView.html?idxno=842126",
      "scope": "산사태 취약지역만 세면 675곳(충남 535곳, 전북 140곳)입니다. 여기에 땅밀림 우려지역 4곳(충남 1곳, 전북 3곳)을 포함한 전체 점검 대상은 679곳입니다.",
      "meaning": "같은 날 나온 두 제목에서 점검 장소가 네 곳 차이 나는 이유를 찾아보세요. 충남과 전북을 행으로, 산사태와 땅밀림을 열로 둔 표를 그리면 부분 합계와 전체 합계를 구분하는 연습이 됩니다."
    },
    {
      "ids": [
        "external-00ff09444556c70a21aa",
        "external-a97b6e0f7097e2011459",
        "external-a0f024714ef74643e651",
        "external-2ff5e6653497eac189f1",
        "external-8553d223a578864952c8",
        "external-d31c4a11f46dbc0474ea",
        "external-e76ff42ceb8c9bcb0b61",
        "external-160813c0bfaf15e82364",
        "external-b19e58a4b9413adde8b1",
        "external-e75e92300036f095a7a5"
      ],
      "summary": "경기도교육청이 지역 추천 방식으로 2027년 3월 1일자 교육장 임용 예정자를 발표했습니다. 안산과 용인, 파주 등이 이번 선발 지역에 포함됐습니다.",
      "scope": "이번에 추가 선발한 지역은 7곳입니다. 기존 11곳까지 합해 지역 추천 방식을 적용하는 지역은 모두 18곳입니다.",
      "label": "뉴시스 · 지역 추천 교육장 선발",
      "href": "https://www.newsis.com/view/NISX20261223_0003921452",
      "meaning": "지역의 참여가 선발 이후에도 이어질까요? 지역에서 제안한 교육 과제 하나를 골라 새 교육장의 업무 계획에 어떻게 담기는지 살펴보는 활동으로 이어갈 수 있습니다."
    },
    {
      "ids": [
        "external-d134b96076bedbfeb014",
        "external-a3472d3d78ba8c59d9c6",
        "external-2fa03cc0eed43518f83a",
        "external-b1f773a08b021b5850fc",
        "external-89aaf3b57b166f1331db"
      ],
      "summary": "경기도교육청이 학생들이 스마트폰 사용 습관을 돌아보는 ‘폰프리 100일의 기적’ 활동을 마무리하며 참여 학생과 가족을 위한 영화 관람 행사를 마련했습니다.",
      "meaning": "휴대전화를 쓰지 않은 시간만 세면 무엇을 새로 경험했는지 놓치기 쉽습니다. 가족과 본 영화에서 서로 다르게 기억하는 장면을 꺼내 이야기하면 함께 보낸 시간이 대화로 이어집니다."
    },
    {
      "ids": [
        "external-78b5f6ce79475a5a1d57",
        "external-53390b50298a73bd6179",
        "external-280e3a341029080b8606",
        "external-fbe2812932217df28a51",
        "external-b4a8138c0edb6338fa3f"
      ],
      "summary": "경주 선덕여중이 제27회 아름다운학교대상에서 대표상을 받았습니다. 관련 보도는 학생 공약이 점심시간을 105분으로 늘리는 일로 이어진 사례를 소개했습니다.",
      "meaning": "점심시간이 늘었을 때 학생들이 직접 고르는 활동과 그 활동에 쓸 수 있는 공간은 충분할까요? 학생자치회가 바뀐 시간표에 대한 의견을 다시 모으면 다음 공약의 근거가 됩니다."
    },
    {
      "ids": [
        "external-3bd464e1d22b0cabfeea",
        "external-6de26e6e98b12b8c34f0",
        "external-4887c54204c6b184fd08",
        "external-537878e705ff0fb39017",
        "external-bd4f3171b6c6952b56b0",
        "external-613dc89981706ebe6a86",
        "external-ae2f7978ecaef548b4b8",
        "external-d64388980d6346cd10b7"
      ],
      "summary": "고려대가 제5회 대한민국 ESG경영대상에서 기후에너지환경부장관상을 받았습니다. 캠퍼스에서 학생이 제안한 다회용 컵 순환 사업은 시범 도입 후 인문사회계 캠퍼스에서 한 달에 최대 2,500개가 순환하는 규모로 이어졌습니다.",
      "meaning": "다회용 컵 사업에서 ‘몇 개를 나눠 줬나’와 ‘몇 번 다시 썼나’는 다른 질문입니다. 학교 축제에서도 대여·반납·재사용 횟수를 따로 기록해 보면 자원이 어디서 낭비되는지 알 수 있습니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/korea-univ-esg-minister-award.html"
    },
    {
      "ids": [
        "external-437028fbd28f4ce8f3e9",
        "external-42ade836413eabcd7e97",
        "external-d1666d88499e2a7b5511"
      ],
      "summary": "울진 기성초가 개교 100주년인 2026년 제27회 아름다운학교대상 대회장상을 받았습니다. 다섯 학교가 통합된 뒤 기성면에 남은 유일한 초등학교로, 학생들이 사는 지역은 약 99㎢에 걸쳐 있습니다.",
      "meaning": "작은 학교에서는 학생 수만으로 통학 여건을 짐작하기 어렵습니다. 마을별 이동 시간과 방과 후 귀가 수단을 함께 그려 보면 어느 시간대에 공동 활동을 열어야 참여하기 쉬운지 보입니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/giseong-elem-uljin.html"
    },
    {
      "ids": [
        "external-16f0f2f354c289e6d420",
        "external-66413b63e07d1ee3e173",
        "external-4a03874b2e2b17db8bec",
        "external-135f8a0b570ee933badb",
        "external-0dbecfdb8660259787c0"
      ],
      "summary": "증평 도안초가 제27회 아름다운학교대상 교육부장관상을 받았습니다. 학생 114명이 다니는 이 학교는 문화시설을 자주 찾기 어려운 지역 여건 속에서 학생들의 질문을 중심으로 독서와 예술, AI 활동을 연결했습니다.",
      "meaning": "한 가지 질문을 책과 그림, 디지털 자료로 각각 풀어 보면 같은 주제도 다르게 보입니다. 활동이 끝난 뒤 처음 질문이 어떻게 바뀌었는지를 학생의 말로 기록해 볼 만합니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/doan-elem-award.html"
    },
    {
      "ids": [
        "external-744e5ad856cc720c351f"
      ],
      "summary": "성주 수륜중이 제27회 아름다운학교대상에서 운동본부 대표상을 받았습니다. 이 학교에서는 학생이 주제를 고르는 탐구와 발표에 더해 국악 연주, 연극, 학생 주도 축제로 배움을 나눴습니다.",
      "meaning": "관객을 만나는 발표에는 리허설과 수정이 따릅니다. 완성된 공연뿐 아니라 친구들의 의견을 듣고 고친 대목을 기록하면 개별 학생의 기여가 더 잘 드러납니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/suryun-mid-ai-steam.html"
    },
    {
      "ids": [
        "external-3f12f72beca1c659e542",
        "external-bcae0c1f0137d20f44f4",
        "external-27e86ba94487e06818a7",
        "external-a81266d0dc8ae2179030",
        "external-10f47ea5b82da2eef915",
        "external-4b016f0ad2c065603cc0",
        "external-96f3796ed1f8a266cdef",
        "external-2d2978ae8f22fada0ea7",
        "external-3a8c60842fda11d558c9",
        "external-3090a87114d4673293be",
        "external-fa5fd578cdf5473e97d3",
        "external-286d4fcab6b64587e70e"
      ],
      "summary": "호서대가 제5회 대한민국 ESG경영대상 조직위원장상을 받았습니다. 대학은 아산캠퍼스에서 추진한 에너지 효율화 사업과 지속가능성 교육 실적을 함께 경영보고서에 담았습니다.",
      "meaning": "학교 건물은 에너지 수업에 쓸 수 있는 가까운 자료입니다. 학생들이 전력 사용량을 살필 때 계절과 건물 이용 인원도 함께 적으면 절감 효과를 더 정확하게 해석할 수 있습니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/hoseo-univ-esg.html"
    },
    {
      "ids": [
        "external-82308a752da186612b00",
        "external-fbab0b7cb8c00d732356",
        "external-c2201442ecce0e679157"
      ],
      "summary": "한국장애인개발원이 제5회 대한민국 ESG경영대상 조직위원장상을 받았습니다. 개발원은 장애인의 권리 보장과 자립 지원을 기관의 사회적 책임과 연결했습니다.",
      "meaning": "수업 자료의 자막과 대체 텍스트, 현장 체험 장소의 이동 경로를 학생과 함께 점검해 볼 수 있습니다. 참여에 필요한 조건을 당사자가 직접 제안할 기회가 있는지도 중요합니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/kdd-esg.html"
    },
    {
      "ids": [
        "external-1bde4333bec50ac10a7d",
        "external-6a91926dc44fb554ba6c",
        "external-bc4ef0b09d47e7864232",
        "external-eb41466f19902b0aa97d",
        "external-2792edd8f52b3ae510f3",
        "external-e659bfe45e08203cbde9",
        "external-62645193aa9e1b9e6895",
        "external-1948fc2724a103c2ab31",
        "external-4ccf101d700077b8a110",
        "external-d80e0122641f9aa8f1e7",
        "external-e7e616f69a47a5313c99",
        "external-9dc258a84584a86c32f5",
        "external-5be84bbe8bd90607c3f6",
        "external-032eadd26ccba3386e3b"
      ],
      "summary": "한국남부발전이 대한민국 ESG경영대상 부산광역시장상을 받았습니다. 2018년과 비교해 온실가스 배출량을 41% 줄였고, 흘러나오는 지하수를 연간 7만 톤 규모로 재활용했습니다.",
      "meaning": "감축률과 재활용량은 서로 다른 단위의 성과입니다. 학생들이 비교 기준이 되는 연도와 측정 기간을 찾아 표시하면 환경 보고서의 숫자를 읽는 연습이 됩니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/south-power-esg.html"
    },
    {
      "ids": [
        "external-954ed41db215903c3919",
        "external-32019ff459aa441a036a",
        "external-df014e2118ecafbff4d9"
      ],
      "summary": "서민금융진흥원이 대한민국 ESG경영대상 서울특별시장상을 받았습니다. 2025년 금융 상담과 함께 고용이나 복지 서비스로 이어진 연계 실적은 두 분야를 합해 10만 1,431건이었습니다.",
      "meaning": "‘연계 건수’와 ‘지원을 받은 사람 수’가 왜 다른지 살펴볼 만합니다. 한 사람이 여러 서비스를 이용하는 사례를 표로 만들어 보면 통계를 해석할 때 단위가 중요한 이유를 알 수 있습니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/seomin-finance-esg.html"
    },
    {
      "ids": [
        "external-24eb22cca0826ad610f6",
        "external-d057e68a8189337322f3"
      ],
      "summary": "청주도시공사가 대한민국 ESG경영대상 충청북도지사상을 받았습니다. 폐아이스팩과 헌 청바지를 다시 쓰는 사업 외에 소각시설 견학과 자원순환 현장 교육도 운영했습니다.",
      "meaning": "교실에서 자주 버리는 물건 하나를 정해 수거 이후의 이동 경로를 따라가 보세요. 어떤 상태로 배출해야 다시 쓸 수 있는지 현장 담당자에게 물을 질문이 구체화됩니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/cheongju-corp-esg.html"
    },
    {
      "ids": [
        "external-2ee285f7ca6679bc222e"
      ],
      "summary": "아름다운학교대상과 대한민국 ESG경영대상의 공동 시상식이 열렸습니다. 제27회 아름다운학교대상에는 학교 28곳이, 제5회 ESG경영대상에는 기관 11곳이 선정됐습니다.",
      "meaning": "학교의 수업 사례와 기관의 운영 사례를 같은 주제로 묶어 읽어 볼 수 있습니다. 예를 들어 자원순환을 가르치는 교실과 실제 수거를 담당하는 기관이 함께 할 수 있는 일은 무엇일까요?",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/award-2026-ceremony.html"
    },
    {
      "ids": [
        "external-bb0c92aaf15fcc9333a6"
      ],
      "summary": "대전이문고가 한국교육학술정보원 정제영 원장을 초청해 학생들과 AI 시대의 배움에 관해 이야기하는 자리를 마련했습니다. 학생이 무엇을 배워야 하는지, 배운 것을 시험에서 어떻게 확인할지가 이번 북토크의 주제입니다.",
      "meaning": "AI가 답을 제시해도 그 답을 채택할 이유는 학생이 설명해야 합니다. 같은 질문에 대한 두 답변을 읽고, 어느 쪽의 근거가 더 믿을 만한지 서로에게 설명하는 수업으로 이어갈 수 있습니다.",
      "label": "학교 행사 안내",
      "href": "https://goejeonghs.djsch.kr/boardCnts/view.do?action=view&boardID=49793&boardSeq=9886383&lev=0&m=0208"
    },
    {
      "ids": [
        "external-bbc3047114da45be2e4e"
      ],
      "summary": "12월 24일 정부서울청사에서 열린 화상 국무회의에 홍익표 통일부 장관과 차정인 국가교육위원장이 참석했습니다. 뉴스핌이 담은 장면은 두 사람이 대화하는 모습으로, 대화 내용은 공개되지 않았습니다.",
      "meaning": "사진에서 직접 확인할 수 있는 사실과 설명을 읽어야 알 수 있는 정보를 나눠 보세요. 서로 대화하는 모습만으로 두 기관이 특정 정책에 합의했다고 말할 수 없는 이유를 토론하기 좋은 사례입니다.",
      "label": "뉴스핌 사진 보도",
      "href": "https://www.newspim.com/news/view/20261224000324"
    },
    {
      "ids": [
        "external-abdd984ccfc551e0e83d",
        "external-cf6126e856174d215348",
        "external-064c060a77de2dc6215f"
      ],
      "summary": "제주 지역 초·중·고 학생 45명이 제6기 학생인권참여위원으로 활동합니다. 임기는 1년입니다. 위원들은 학교생활에서 겪는 인권 문제를 논의하고, 실태조사와 교육청의 인권 정책에 학생 의견을 전달합니다.",
      "meaning": "학생 대표가 낸 의견이 학교 규칙을 어떻게 바꿨는지까지 돌아보면 참여의 의미가 더 분명해집니다. 학급에서 제안 한 가지를 정해 담당자 답변과 달라진 점을 다음 회의에서 함께 확인해 볼 수 있습니다.",
      "label": "제주교육청 발표",
      "href": "https://jje.go.kr/board/view.jje?boardId=BBS_0000216&dataSid=1490949&menuCd=DOM_000000201004000000&paging=ok&startPage=1"
    },
    {
      "ids": [
        "external-41ff6df9193eab8f57b0",
        "external-69e0604d535f052ce9f9",
        "external-905aa109f75317ce79c7",
        "external-cd55a29a45c49a7c1c88",
        "external-48f8572b2a1eee6d9ede",
        "external-810af8ca9bc111451b15",
        "external-e0a74e489c2ed8ca595a",
        "external-50254655e65724e6838d",
        "external-803a2b23b70eabe8303f",
        "external-05195a398b978e8a33c8"
      ],
      "summary": "경기도교육청이 교사들이 제안한 개선 과제 100건을 검토해 80건의 해결 방안을 마련했습니다. 이 중에는 단계적으로 시행할 과제도 있습니다. 나머지 14건은 관계기관 협의나 법령 개정이 필요하고, 6건은 해결이 어렵다고 봤습니다.",
      "meaning": "교사가 수업을 준비하는 시간이 늘었는지 살펴보면 행정 개선의 효과를 가늠할 수 있습니다. 같은 업무를 처리하는 데 걸리는 시간과 반복 제출하는 서류 수를 개선 전후로 비교해 볼 만합니다.",
      "label": "교사 제안 검토 관련 보도",
      "href": "https://www.gijn.kr/news/articleView.html?idxno=430135"
    },
    {
      "ids": [
        "external-8f05400ce7e5cb3aa3e8"
      ],
      "summary": "교육플러스가 주목한 쟁점은 AI를 활용한 시험 부정행위에 각국이 어떻게 대응하느냐입니다. 특히 평가 방식 자체가 어떻게 달라지고 있는지를 묻습니다.",
      "meaning": "과제 초안과 최종본 사이에서 무엇을 고쳤는지 학생이 직접 설명하면 사고 과정을 볼 수 있습니다. AI를 써도 되는 단계와 반드시 스스로 해야 할 일을 과제 안내에 구분해 두는 것이 출발점입니다."
    },
    {
      "ids": [
        "external-d8943704e40915693b4d"
      ],
      "summary": "학교를 통합한 뒤 대학에 진학하는 비율이 올랐다면 정책의 성공으로 볼 수 있을까요? 한국교육개발원의 관련 연구는 진학률과 함께 지역의 연령별 인구 변화도 살폈습니다. 분석에는 2008년부터 2024년까지의 학교별 통계가 쓰였습니다.",
      "meaning": "통합으로 새로 들을 수 있게 된 수업과 길어진 등하교 시간을 함께 살펴보면 학생의 하루가 보입니다. 진학률 같은 평균 지표가 놓치는 변화는 무엇인지 지역별로 비교해 볼 수 있습니다.",
      "label": "한국교육개발원 연구",
      "href": "https://kedi.re.kr/khome/main/announce/selectBroadAnnounceForm.do?article_sq_no=36581&board_sq_no=3&selectTp=0"
    },
    {
      "ids": [
        "external-c75664f95c4c59602490",
        "external-d55f4cdd8e6fbf8c02a6",
        "external-8031621d9ab5d6718acd",
        "external-f57c1fc04e98d0c46916",
        "external-6798b29fd078f4d2c758",
        "external-9d755701d6dd21dc1a7e",
        "external-1a8a182893f3505567a8",
        "external-90aec2f201ceaf1ab102",
        "external-2158fc40ccc787aed4b0",
        "external-2f2c730c8d7c5ac55a70",
        "external-0635c005d70b0accffda",
        "external-f373a76e0500047c39f4",
        "external-afd20a88f2527a20d082",
        "external-0c68093548eb93503ba6"
      ],
      "summary": "경기도교육청과 경기도사회서비스원이 12월 23일 돌봄 지원 협약을 맺었습니다. 가족을 돌보느라 공부하거나 쉴 시간이 부족한 청소년을 찾아, 가정에는 돌봄 서비스를, 학생에게는 심리·학습 지원을 연결할 계획입니다.",
      "meaning": "학생이 가족 사정을 여러 곳에서 반복해 설명해야 한다면 도움을 청하기 어려울 수 있습니다. 학교에서 처음 상담한 뒤 어느 지역 기관이 이어받는지, 학생은 누구에게 진행 상황을 물을 수 있는지가 중요합니다.",
      "label": "협약 관련 보도 · 더팩트",
      "href": "https://news.tf.co.kr/read/releasecopy/2405127.htm"
    },
    {
      "ids": [
        "external-ee106ac33292c7cb6870"
      ],
      "summary": "뉴스핌이 김성환 기후에너지환경부 장관과 이용철 법무부 장관의 국무회의 참석 장면을 전했습니다. 사진 제목에서 알 수 있는 범위는 참석자와 회의의 종류까지입니다.",
      "meaning": "사회 수업에서 국무회의 사진과 실제 회의 결과 자료를 나란히 읽어 볼 수 있습니다. 누가 참석했는지와 어떤 안건이 결정됐는지는 각각 어느 자료에서 확인할 수 있을까요?"
    },
    {
      "ids": [
        "external-cc099df9ec984cf0fabe",
        "external-0bd26e63d2074ef8dc0e",
        "external-95dc1128f40ea68a443c",
        "external-938523ca59ea9bc64be8"
      ],
      "summary": "경기도교육청이 유아 체험 장소를 찾는 가족과 교직원을 위해 ‘해봄길’을 마련했습니다. 여러 기관에 흩어져 있던 체험처를 지역별로 모아 자연·생태, 과학·기술, 문화·예술 등 관심 분야에 따라 찾아볼 수 있습니다.",
      "meaning": "같은 지역에서도 아이가 직접 관찰하거나 만질 수 있는 대상은 장소마다 다릅니다. 아이가 궁금해하는 질문 하나를 먼저 정하고 두 체험처에서 각각 어떤 답을 찾을 수 있을지 비교해 보세요.",
      "label": "이데일리 보도",
      "href": "https://www4.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=02971686645681800"
    },
    {
      "ids": [
        "external-873a54a70c9cef6efa3b",
        "external-068ea857cf59212d0e4a"
      ],
      "summary": "경북교육청이 교육부의 적극행정 경진대회에서 12회 연속 상을 받았다는 소식입니다. 보도는 한 번의 성과보다 여러 해에 걸친 수상 기록에 주목했습니다.",
      "meaning": "다른 학교가 참고할 만한 대목은 수상한 업무에서 어떤 불편을 발견하고 어떤 절차를 바꿨는지입니다. 우리 학교에서 반복되는 민원 하나를 골라 같은 방법을 적용할 수 있을지 살펴볼 수 있습니다."
    },
    {
      "ids": [
        "external-53484ffd0f011579950e"
      ],
      "summary": "부산교육청이 학교 밖 청소년의 배움을 지원하는 항목으로 ‘교육 참여 활동비’를 새로 마련한다는 소식입니다. 학교 밖에서 교육 활동에 참여할 때 드는 비용이 이번 보도의 초점입니다.",
      "meaning": "수업료 외에도 교통비나 준비물 비용이 참여를 가로막을 수 있습니다. 지역 학습 프로그램을 안내할 때 지원되는 항목과 본인이 부담할 비용을 나눠 보여주면 청소년이 선택하기 쉬워집니다."
    },
    {
      "ids": [
        "external-8e66051003c50fc95c34",
        "external-b9ae6b453b84bd214d0d",
        "external-5f1eb578547384ec6cd7"
      ],
      "summary": "산림청이 2027년 정책을 준비하며 지역 산림관리 담당자들과 조직 운영과 산림재난 대응 방안을 논의했습니다. 소나무류 재선충병의 확산을 막는 일과 산불 예방·진화 체계가 주요 의제였습니다.",
      "meaning": "지역의 숲을 수업의 출발점으로 삼아 볼 수 있습니다. 병해충 피해와 산불 피해를 기록한 지도를 비교하고, 각각 언제 어디에서 관찰 자료가 필요한지 학생들이 조사 계획을 세워 보는 방식입니다.",
      "label": "산림정책 회의 관련 보도",
      "href": "https://www.woodkorea.co.kr/news/articleView.html?idxno=93401"
    },
    {
      "ids": [
        "external-f2acdbb802f550d7cfcb"
      ],
      "summary": "첫 인공지능 안전 주간에는 일반 시민도 참여할 수 있는 프로그램이 마련됐습니다. AI가 어떤 상황에서 잘못 작동하는지 점검하는 대회와 안전 문제를 이야기하는 공연, 퀴즈가 포함됐습니다.",
      "meaning": "수업에서도 AI가 만든 문장 한 개를 골라 출처를 따라가 볼 수 있습니다. 인용한 자료가 실제로 있는지, 원자료가 같은 뜻을 말하는지 따로 확인하면 그럴듯한 답의 한계를 발견할 수 있습니다.",
      "label": "정책브리핑 자료",
      "href": "https://m.korea.kr/briefing/pressReleaseView.do?newsId=156794869"
    },
    {
      "ids": [
        "external-ebd64afaba4745abfe9d",
        "external-4d16987f36d3883f1f8b",
        "external-4d0ecaf2db16846c3e39"
      ],
      "summary": "포항 기북초가 제27회 아름다운학교대상에서 경상북도교육감상을 받았습니다. 학생들은 다모임에서 나온 의견을 국어 시간에 제안문으로 다듬어 학교 밖으로 보냈고, 여덟 기업이 편지에 답했습니다.",
      "meaning": "실제로 답장을 보낼 독자가 생기면 제안서에 어떤 근거가 빠져 있는지 학생 스스로 살피게 됩니다. 답장을 받은 뒤 첫 제안에서 달라진 생각을 다시 쓰는 과정까지 수업으로 이어갈 수 있습니다.",
      "label": "아름다운학교신문 취재",
      "href": "https://www.school1004.net/news/story/gibuk-elem-letters.html"
    }
  ];
  const byId = new Map(notes.flatMap(note => note.ids.map(id => [id, note])));
  if(typeof module!=='undefined')module.exports=byId;
  else window.BnewsBriefs=byId;
})();
