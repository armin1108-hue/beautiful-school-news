# -*- coding: utf-8 -*-
import re, json, html, datetime, email.utils, os, sys
ROOT = '/workspace/work/beautiful-school-news'
PR = '/workspace/work/press-release-39/01_보도자료/press_releases.md'
PR2 = '/workspace/work/press-release-39/01_보도자료/흥해중학교_보완본.md'
OLD = '/workspace/work/lenews-web/data/lenews-data.js'

def parse_press():
    s = open(PR, encoding='utf-8').read()
    parts = re.split(r'\n## ', s)
    out = {}
    for p in parts:
        head = p.split('\n')[0].strip()
        m = re.match(r'(\d-\d+)\.', head)
        if not m: continue
        if head.startswith('3-27'): continue
        mt = re.search(r'\*\*제목:\*\*\s*(.+)', p)
        mb = re.search(r'\*\*본문:\*\*\s*\n(.*?)(?=\n\*\*해시태그)', p, re.S)
        mh = re.search(r'\*\*해시태그:\*\*\s*(.+)', p)
        if not (mt and mb): continue
        body = mb.group(1).strip()
        out[m.group(1)] = dict(head=head, title=mt.group(1).strip(), body=body,
                               hashtags=(mh.group(1).strip() if mh else ''))
    # 종합 대표 보도자료 (# 1. ...)
    m1 = re.search(r'# 1\. 종합 대표 보도자료.*?\n\n\*\*제목:\*\*\s*(.+?)\n\n\*\*본문:\*\*\s*\n(.*?)(?=\n\*\*해시태그)', s, re.S)
    if m1:
        out['1'] = dict(head='1. 종합 대표 보도자료', title=m1.group(1).strip(), body=m1.group(2).strip(), hashtags='')
    # 흥해중 보완본
    s2 = open(PR2, encoding='utf-8').read()
    seg = s2[s2.index('## 3-27.'):]
    mt = re.search(r'\*\*제목:\*\*\s*(.+)', seg)
    mb = re.search(r'\*\*본문:\*\*\s*\n(.*?)(?=\n\*\*사진 설명)', seg, re.S)
    out['3-27'] = dict(head='3-27. 흥해중학교 (경북 포항) — 아름다운학교운동본부 대표상', title=mt.group(1).strip(),
                        body=mb.group(1).strip(), hashtags='#흥해중학교 #제27회아름다운학교대상 #아름다운학교운동본부대표상')
    return out

PRESS = parse_press()

S_AWARD = '아름다운학교대상'; S_ESG = 'ESG·지속가능'; S_AI = 'AI·에듀테크'; S_LOCAL = '지역·현장학교'; S_POLICY = '정책·교육청'; S_TV = '아름다운학교TV'

MANUAL = {}
def manual(key, **kw): MANUAL[key] = kw

manual('result',
 title='아름다운학교 28개교·ESG경영 우수기관 11곳 선정… 제27회 아름다운학교대상·제5회 ESG경영대상 최종 결과',
 section=S_AWARD, date='2026-11-25', slug='award-2026-final-result',
 body="""아름다운학교운동본부(상임대표 이인규)가 2026년 11월 25일 제27회 아름다운학교대상과 제5회 대한민국 ESG경영대상 최종 수상 학교·기관을 발표했다. 운동본부는 11월 18일 1차 결과를 공개한 뒤 심사위원회 검토를 거쳐 11월 25일 최종 결과를 확정했다. 시상식은 12월 17일(목) 오후 2시 서울 성북구 고려대학교 백주년기념삼성관 국제원격회의실(B1)에서 공동으로 열렸다.

제27회 아름다운학교대상에는 59개교가 응모해 학교 제출 본문과 증빙을 바탕으로 전원 평가를 받았고, 그 가운데 28개교가 수상의 영예를 안았다. 심사는 목적 부합성 20점, 여건 고려 20점, 교육적 열정 20점, 자발적 참여 10점, 지속가능성 10점, 보급 가치 10점, 문제해결성 10점의 7개 항목 100점 체계로 이뤄졌다. 운동본부는 점수 구간이 수상 훈격이나 탈락선이 아니며, 같은 구간 안에서 점수순으로 자동 서열화하지 않는다는 원칙을 적용했다고 밝혔다.

훈격별로는 ▲교육부장관상 3개교(도안초등학교, 부산개성중학교, 청원여자고등학교) ▲기후에너지환경부장관상 1개교(양도중학교) ▲대회장상 2개교(기성초등학교, 전북여자고등학교) ▲시·도교육감상 16개교 ▲한국교직원공제회 이사장상 1개교(금반초등학교) ▲아름다운학교운동본부 대표상 5개교(중남초등학교, 신정고등학교, 선덕여자중학교, 수륜중학교, 흥해중학교)가 선정됐다.

제5회 대한민국 ESG경영대상에서는 11개 기관이 수상 명단에 올랐다. ▲기후에너지환경부장관상 고려대학교 ▲대회장상 국립공원공단 지리산국립공원 경남사무소 ▲서울특별시장상 서민금융진흥원 ▲부산광역시장상 한국남부발전 ▲전남광주통합특별시장상 (사)한국아동청소년안전교육협회 전남지회 ▲강원특별자치도지사상 웰컴투동해시협의회 ▲충청북도지사상 청주도시공사 ▲ESG경영대상조직위원장상에 한국장애인개발원, 기술보증기금, 인천대학교, 호서대학교가 이름을 올렸다.

ESG경영대상은 2026년 개정 심사기준에 따라 정식 ESG 보고서를 보유한 기관은 기후·에너지·온실가스(30), 오염·자원·준법(20), 사회(20), 지배구조(20), 공개·확산(10)을 보는 A유형으로, 보고서가 없는 기관은 동기·과정(20), 여건·독창·실행(15), 자발·주도 참여(15), 연차계획·지속(15), 벤치마킹(15), 전후 변화·기대효과(20)를 보는 B유형으로 나눠 평가했다.

시상식과 수상 학교·기관의 상세 사례는 아름다운학교신문이 면별로 이어서 전한다. 문의: 아름다운학교운동본부 02-765-5778.""",
 tags=['아름다운학교대상','ESG경영대상','수상','선정','교육부장관상','기후에너지환경부장관상'],
 badge='제27회 아름다운학교대상·제5회 ESG경영대상 최종 결과',
 author='아름다운학교신문 편집국')

manual('sedunet',
 title='세듀넷, Open Badges 3.0 국제표준 인증 준비… 학습이력관리 1·2급 온라인 과정과 잇는다',
 section=S_AI, date='2026-12-21', slug='sedunet-openbadges-3.0',
 source_url='https://sedunet-education.vercel.app', source_name='세듀넷',
 body="""아름다운학교운동본부와 한국교육연구소가 운영하는 학습기록·디지털 배지 플랫폼 세듀넷(sedunet-education.vercel.app)이 1EdTech Open Badges 3.0 국제표준 인증을 준비하고 있다. 세듀넷은 학습 활동의 과정과 결과를 기록하고, 이를 검증 가능한 디지털 배지로 발급·보관하는 플랫폼이다.

세듀넷은 현재 자체 배지 발급 체계로 세듀넷 원장(Supabase)에 배지 발급 기록을 직접 남긴다. 배지를 받으려면 이메일 인증을 마친 회원이어야 하며, 네이버·카카오·구글 간편로그인이나 아름다운학교운동본부(school1004.net)·한국교육연구소(keri21.kr) 회원가입으로 먼저 가입하면 된다. 세듀넷은 기관 최초 10건 무료, 이후 배지 발급 건당 330원의 요금과 기관 연간 운영지원 상품을 두고 있다. 다만 아직 블록체인(해시체인) 기반 증명은 아니어서, 대외 공신력이 필요한 발급은 국제표준 인증 검증을 거친 포맷과 함께 설계하고 있다.

Open Badges 3.0 인증은 1EdTech의 Digital Credentials and Badges Alliance 회원(Alliance 이상, 교육기관은 Affiliate) 자격과 회원 기관이 지정한 대표자의 Test Suite 수행이 요건이다. 별도의 심사비는 없고 연회비에 포함되며, 2026년 공개표 기준으로 유럽 기준 기술 공급사 Alliance는 연 573~2,292유로, 교육기관 Affiliate는 연 1,500유로 수준이지만 실제 견적은 국가·매출 구간에 따라 달라진다. 가입 명의 법인과 회원 등급 등은 아직 정해지지 않았다.

아름다운학교운동본부는 인증 준비 산출물로 Open Badges 3.0 인증 사전준비 가이드, 배지 자격증명(credential) 샘플 JSON, 서명(signer) 템플릿을 마련했다. 교육 과정 수료와 활동 인증을 세듀넷 배지로 남기는 학습이력관리 1·2급 온라인 과정과 연계해 운영할 계획이다.""",
 tags=['세듀넷','Open Badges 3.0','디지털 배지','학습이력관리','1EdTech','AI·에듀테크'],
 badge='세듀넷 학습이력·디지털 배지 안내',
 author='아름다운학교신문 편집국')

manual('tv1',
 title='아름다운학교TV, 운동본부 소개 영상 〈좋은 변화는 다음 현장으로〉 공개',
 section=S_TV, date='2026-12-17', slug='tv-good-change-next-field',
 youtube_url='https://youtu.be/fHQzPm9Yuc0', youtube_title='좋은 변화는 다음 현장으로 | 아름다운학교운동본부 소개 영상',
 body="""아름다운학교운동본부가 2000년 창립부터 이어온 26년의 걸음을 담은 소개 영상 〈좋은 변화는 다음 현장으로〉(3분 30초)를 유튜브 아름다운학교TV 채널에 공개했다.

영상은 “‘교실이 무너진다’는 말이 넘쳐나던 때, 여러 시민·교육단체가 교실과 학교의 위기를 두고 밤샘토론을 열었고, 토론은 ‘교육 살리기 선언’으로 이어졌다”며 “해답을 밖에서만 찾지 않고 이미 변화를 만들던 학교를 찾아보기로 했고, 그렇게 첫 ‘아름다운 학교를 찾습니다’ 공모가 시작돼 이 움직임이 아름다운학교운동본부로 이어졌다”고 전한다.

제주 남읍초등학교가 마을 빈집을 고치고, 인천 후정초등학교가 버려진 땅을 꽃과 채소가 자라는 배움터로 바꾼 사례처럼, 학교의 변화를 기록하고 다른 학교와 나누는 일이 운동본부가 걸어온 길이라는 설명이다. 영상은 이어 코로나 이후 기후위기, AI가 바꾸는 일자리, 줄어드는 학령인구와 아이들의 마음 건강이 새로운 과제로 다가오면서 학교와 기관이 긴 안목으로 사회적 책임을 다해야 한다는 생각에서 대한민국 ESG경영대상을 만들었다고 밝힌다. “한 학교에서 시작된 변화가 다음 학교의 출발점이 되도록”이라는 메시지로 끝을 맺는다.

이 영상은 2026년 12월 17일 고려대학교 백주년기념삼성관 국제원격회의실(B1)에서 열린 제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 공동 시상식에서 〈우리가 학교를 바꾼 날〉, 〈오늘을 바꾸는 손〉과 함께 상영됐다.""",
 tags=['아름다운학교TV','좋은 변화는 다음 현장으로','아름다운학교운동본부','소개 영상','ESG경영대상'],
 badge='아름다운학교TV 영상 공개', author='아름다운학교TV')

manual('tv2',
 title='아름다운학교TV, 제27회 아름다운학교대상 상영 영상 〈우리가 학교를 바꾼 날〉 공개',
 section=S_TV, date='2026-12-17', slug='tv-day-we-changed-school',
 youtube_url='https://youtu.be/SJDyRKmTyXE', youtube_title='제27회 아름다운학교대상 〈우리가 학교를 바꾼 날〉',
 body="""아름다운학교운동본부가 제27회 아름다운학교대상 상영 영상 〈우리가 학교를 바꾼 날〉을 유튜브 아름다운학교TV 채널에 공개했다. 이 영상은 2026년 12월 17일 서울 성북구 고려대학교 백주년기념삼성관 국제원격회의실(B1)에서 열린 제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 공동 시상식에서 소개 영상 〈좋은 변화는 다음 현장으로〉, ESG경영대상 상영 영상 〈오늘을 바꾸는 손〉과 함께 상영됐다.

제27회 아름다운학교대상에는 전국에서 59개교가 응모해 28개교가 수상의 영예를 안았다. 교육부장관상에는 도안초등학교, 부산개성중학교, 청원여자고등학교가, 기후에너지환경부장관상에는 양도중학교가 선정됐고, 대회장상에 기성초등학교·전북여자고등학교, 시·도교육감상 16개교, 한국교직원공제회 이사장상에 금반초등학교, 아름다운학교운동본부 대표상에 중남초등학교·신정고등학교·선덕여자중학교·수륜중학교·흥해중학교가 이름을 올렸다.

운동본부는 시상식에서 “한 학교에서 시작된 좋은 변화가 다음 학교의 출발점이 되도록 우수 사례를 발굴하고 나누는 일을 이어가겠다”고 밝혔다. 영상은 아름다운학교TV 유튜브 채널에서 볼 수 있다.""",
 tags=['아름다운학교TV','우리가 학교를 바꾼 날','제27회 아름다운학교대상','시상식','상영 영상'],
 badge='아름다운학교TV 영상 공개', author='아름다운학교TV')

manual('tv3',
 title='아름다운학교TV, 제5회 ESG경영대상 상영 영상 〈오늘을 바꾸는 손〉 공개',
 section=S_TV, date='2026-12-17', slug='tv-hands-changing-today',
 youtube_url='https://youtu.be/Odhhu2yzmYw', youtube_title='제5회 대한민국 ESG경영대상 〈오늘을 바꾸는 손〉',
 body="""아름다운학교운동본부가 제5회 대한민국 ESG경영대상 상영 영상 〈오늘을 바꾸는 손〉을 유튜브 아름다운학교TV 채널에 공개했다. 이 영상은 2026년 12월 17일 고려대학교 백주년기념삼성관 국제원격회의실(B1)에서 열린 공동 시상식에서 〈좋은 변화는 다음 현장으로〉, 〈우리가 학교를 바꾼 날〉과 함께 상영됐다.

제5회 대한민국 ESG경영대상은 한국ESG협회·충북아름다운학교운동본부·사단법인 한국교육연구소·에듀블록플랫폼(주)이 주관하고 기후에너지환경부·강원특별자치도청·부산광역시청·충청북도청·서울특별시청·전남광주통합특별시청·한국교직원공제회가 후원했다. 올해는 11개 기관이 수상했다.

기후에너지환경부장관상에 고려대학교, 대회장상에 국립공원공단 지리산국립공원 경남사무소, 서울특별시장상에 서민금융진흥원, 부산광역시장상에 한국남부발전, 전남광주통합특별시장상에 (사)한국아동청소년안전교육협회 전남지회, 강원특별자치도지사상에 웰컴투동해시협의회, 충청북도지사상에 청주도시공사, ESG경영대상조직위원장상에 한국장애인개발원·기술보증기금·인천대학교·호서대학교가 선정됐다.

운동본부는 2022년 행정안전부 ‘ESG이니셔티브’ 사업을 계기로 같은 해 10월 제1회 대한민국 ESG경영대상과 제23회 아름다운학교대상을 함께 열었고, 2024~2025년에는 지역 ESG 전문가 교육과 학교 건물 에너지 감축 세미나 등 지속가능교육으로 영역을 확장했다. 영상은 아름다운학교TV 유튜브 채널에서 볼 수 있다.""",
 tags=['아름다운학교TV','오늘을 바꾸는 손','ESG경영대상','시상식','상영 영상'],
 badge='아름다운학교TV 영상 공개', author='아름다운학교TV')

manual('tv4',
 title='아름다운학교TV, 국악 가락 창작 캐롤 〈한복 천사들의 크리스마스〉 공개',
 section=S_TV, date='2026-12-19', slug='tv-hanbok-angels-carol',
 youtube_url='https://youtu.be/DyTFlDWluwc', youtube_title='[크리스마스 캐롤] 한복 천사들의 크리스마스 | 한국 전통 민요 창작 캐롤 (실사 AI 뮤직비디오)',
 body="""아름다운학교운동본부 유튜브 채널 아름다운학교TV가 2026년 12월 19일 한국 전통 민요 가락에 실사 영상을 입힌 크리스마스 창작 캐롤 〈한복 천사들의 크리스마스〉를 공개했다. 영상 길이는 1분 53초다.

이 작품은 서양 오케스트라 편성 대신 우리 가락의 정서를 살리고, 등장 장면은 실사 영상으로 담았다. 앞서 만든 첫 버전이 오케스트라에 가깝고 우리 가락을 찾기 어렵다는 지적을 받은 뒤, 전통 민요의 창법과 한국적 정서를 살린 두 번째 버전으로 다시 만들었다. 정면 가창 클로즈업에서 입 모양이 어긋나는 문제가 있어, 노래 장면은 클로즈업 대신 풀샷과 연주 장면 중심으로 다시 편집했다.

아름다운학교TV는 아름다운학교운동본부가 운영하는 영상 채널로, 제27회 아름다운학교대상 수상 학교 소개 영상과 제5회 대한민국 ESG경영대상 소개 영상, 학습이력관리 과정 안내 영상 등을 올리고 있다. 영상은 유튜브 채널에서 볼 수 있다.""",
 tags=['아름다운학교TV','한복 천사들의 크리스마스','국악','민요','창작 캐롤','뮤직비디오'],
 badge='아름다운학교TV 영상 공개', author='아름다운학교TV')

manual('tv5',
 title='아름다운학교TV, 학습이력관리전문가 2급 1·2차시 개정본 무료 공개',
 section=S_TV, date='2026-12-14', slug='tv-learning-record-2level-01-02',
 youtube_url='https://youtu.be/CT475StNFX4', youtube_title='[2급] 학습이력관리 전문가 01-1. 오리엔테이션·점수에 증거를 더하다 | 개정본',
 body="""아름다운학교운동본부가 2026년 12월 14일 유튜브 아름다운학교TV 채널에 〈AI 시대 학습이력관리〉 2급 과정 1·2차시 개정본 4편을 공개했다. 공개된 영상은 01-1 ‘오리엔테이션·점수에 증거를 더하다’, 01-2 ‘증거 카드 만들기’, 02-1 ‘목표에서 배지까지 역설계하기’, 02-2 ‘목표–과제 연결표 작성’이다.

학습이력관리 과정은 학생과 교사, 기관 담당자가 배움의 과정과 성과를 증거로 남기고 이를 디지털 배지로 연결하는 방법을 다룬다. 한국교육연구소가 운영을, 아름다운학교운동본부가 자격 관리를 맡는 AI활용교육전문가 자격(등록민간자격 제2026-000198호)과 함께 운영된다.

2급 3·4차시 4편은 아직 비공개 상태이며 5~10차시는 순차적으로 올릴 예정이다. 1급 과정은 오리엔테이션 1편만 비공개로 올라와 있다. 아름다운학교운동본부는 공개된 1·2차시를 무료로 볼 수 있다고 안내하며 “회원 전체 강의는 준비 중이니 온라인 강의 시청을 위해 입금하지 마시라”고 밝혔다.

교재 『AI 시대 학습이력관리와 디지털 배지』(ISBN 9791122381801)는 2026년 12월 21일 출간 예정이다. 영상은 아름다운학교TV 유튜브 채널에서 볼 수 있다.""",
 tags=['아름다운학교TV','학습이력관리','디지털 배지','온라인 과정','AI활용교육전문가'],
 badge='아름다운학교TV 영상 공개', author='아름다운학교TV')

# 발행일·매체
PRESS_META = {
 '1':   dict(section=S_AWARD, slug='award-2026-ceremony', photo='assets/photos/lead.jpg', featured=True,
             yt='https://youtu.be/SJDyRKmTyXE', ytitle='제27회 아름다운학교대상 〈우리가 학교를 바꾼 날〉',
             badge='제27회 아름다운학교대상·제5회 ESG경영대상 공동시상식 활동 인증',
             caption='제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 공동 시상식 참석자 기념촬영 (2026.12.17, 고려대학교 백주년기념삼성관)',
             tags=['제27회 아름다운학교대상','제5회 대한민국 ESG경영대상','공동 시상식','아름다운학교운동본부','고려대학교']),
 '2-1': dict(section=S_ESG, slug='korea-univ-esg-minister-award', photo='assets/photos/korea-univ.jpg',
             yt='https://youtu.be/KMrs03ef6kE', ytitle='고려대학교 지속가능경영 소개영상 | 제5회 대한민국 ESG경영대상 기후에너지환경부장관상',
             badge='제5회 ESG경영대상 · 고려대학교 지속가능경영 사례 인증',
             caption='고려대학교가 제5회 대한민국 ESG경영대상 기후에너지환경부장관상을 수상했다.',
             tags=['고려대학교','ESG경영대상','기후에너지환경부장관상','다회용컵 순환','2045 넷제로']),
 '2-2': dict(section=S_ESG, slug='jirisan-national-park-esg', badge='제5회 ESG경영대상 · 지리산국립공원 경남사무소 자원활동가 활동 인증',
             tags=['국립공원공단','지리산국립공원','자원활동가','ESG경영대상','대회장상']),
 '2-3': dict(section=S_ESG, slug='seomin-finance-esg', badge='제5회 ESG경영대상 · 서민금융진흥원 고용·복지 연계 활동 인증',
             tags=['서민금융진흥원','ESG경영대상','서울특별시장상','고용·복지 연계','재무상담']),
 '2-4': dict(section=S_ESG, slug='south-power-esg', photo='assets/photos/south-power.jpg',
             badge='제5회 ESG경영대상 · 한국남부발전 자원순환 활동 인증',
             caption='한국남부발전이 제5회 대한민국 ESG경영대상 부산광역시장상을 수상했다.',
             tags=['한국남부발전','ESG경영대상','부산광역시장상','유출지하수','석탄재']),
 '2-5': dict(section=S_ESG, slug='child-safety-jeonnam-esg', badge='제5회 ESG경영대상 · 한국아동청소년안전교육협회 전남지회 활동 인증',
             tags=['한국아동청소년안전교육협회','전남지회','ESG경영대상','안전 쉘터','화재감지기']),
 '2-6': dict(section=S_ESG, slug='welcome-donghae-esg', badge='제5회 ESG경영대상 · 웰컴투동해시협의회 관광·환경 활동 인증',
             tags=['웰컴투동해시협의회','ESG경영대상','강원특별자치도지사상','무릉계곡','플로깅']),
 '2-7': dict(section=S_ESG, slug='cheongju-corp-esg', photo='assets/photos/cheongju-corp.jpg',
             badge='제5회 ESG경영대상 · 청주도시공사 자원순환 활동 인증',
             caption='청주도시공사가 제5회 대한민국 ESG경영대상 충청북도지사상을 수상했다.',
             tags=['청주도시공사','ESG경영대상','충청북도지사상','폐아이스팩','자원순환']),
 '2-8': dict(section=S_ESG, slug='kib-green-finance-esg', photo='assets/photos/kib.jpg',
             badge='제5회 ESG경영대상 · 기술보증기금 녹색금융 활동 인증',
             caption='기술보증기금이 제5회 대한민국 ESG경영대상 ESG경영대상조직위원장상을 수상했다.',
             tags=['기술보증기금','ESG경영대상','조직위원장상','녹색기술금융센터','택소노미평가보증']),
 '2-9': dict(section=S_ESG, slug='incheon-univ-esg', badge='제5회 ESG경영대상 · 인천대학교 ESG·탄소중립 활동 인증',
             tags=['인천대학교','ESG경영대상','조직위원장상','탄소중립','예단포']),
 '2-10': dict(section=S_ESG, slug='hoseo-univ-esg', photo='assets/photos/hoseo.jpg',
             badge='제5회 ESG경영대상 · 호서대학교 캠퍼스 탄소중립 활동 인증',
             caption='호서대학교가 제5회 대한민국 ESG경영대상 ESG경영대상조직위원장상을 수상했다.',
             tags=['호서대학교','ESG경영대상','조직위원장상','스마트 에너지','탄소중립 마이크로디그리']),
 '2-11': dict(section=S_ESG, slug='kdd-esg', badge='제5회 ESG경영대상 · 한국장애인개발원 인권경영 활동 인증',
             tags=['한국장애인개발원','ESG경영대상','조직위원장상','인권경영헌장','플로깅']),
 '3-1': dict(section=S_AWARD, slug='doan-elem-award', photo='assets/photos/doan-elem.jpg',
             yt='https://youtu.be/VFUed4-oKFk', ytitle='도안초등학교 I-SAC 교육과정 | 제27회 아름다운학교대상 교육부장관상',
             badge='제27회 아름다운학교대상 · 증평 도안초 질문형 수업 활동 인증',
             caption='충북 증평 도안초등학교가 제27회 아름다운학교대상 교육부장관상을 수상했다.',
             tags=['도안초등학교','아름다운학교대상','교육부장관상','질문형 수업','증평']),
 '3-2': dict(section=S_AWARD, slug='gaeseong-mid-award', photo='assets/photos/gaeseong-mid.jpg',
             yt='https://youtu.be/QrQ6gTXoqMM', ytitle='부산개성중학교 홍보영상 | 제27회 아름다운학교대상 교육부장관상',
             badge='제27회 아름다운학교대상 · 부산개성중 책임규약·학생자치 활동 인증',
             caption='부산개성중학교가 제27회 아름다운학교대상 교육부장관상을 수상했다.',
             tags=['부산개성중학교','아름다운학교대상','교육부장관상','학교문화 책임규약','학생자치']),
 '3-3': dict(section=S_AWARD, slug='cheongwon-girls-award', photo='assets/photos/cheongwon-girls.jpg',
             yt='https://youtu.be/SqVBNJEhyNM', ytitle='청원여자고등학교 홍보영상 | 제27회 아름다운학교대상 교육부장관상',
             badge='제27회 아름다운학교대상 · 청원여고 선택과목·AI융합실 활동 인증',
             caption='서울 청원여자고등학교가 제27회 아름다운학교대상 교육부장관상을 수상했다.',
             tags=['청원여자고등학교','아름다운학교대상','교육부장관상','고교학점제','AI융합실']),
 '3-4': dict(section=S_AWARD, slug='yangdo-mid-award', photo='assets/photos/yangdo-mid.jpg',
             yt='https://youtu.be/vupxWy4yeVo', ytitle='2026 양도중학교 홍보영상 | 제27회 아름다운학교대상 기후에너지환경부장관상',
             badge='제27회 아름다운학교대상 · 김포 양도중 생태전환교육 활동 인증',
             caption='경기 김포 양도중학교가 제27회 아름다운학교대상 기후에너지환경부장관상을 수상했다.',
             tags=['양도중학교','아름다운학교대상','기후에너지환경부장관상','급식 잔반','생태전환교육']),
 '3-5': dict(section=S_LOCAL, slug='giseong-elem-uljin', photo='assets/photos/giseong-elem.jpg',
             badge='제27회 아름다운학교대상 · 울진 기성초 해양환경교육 활동 인증',
             caption='경북 울진 기성초등학교가 제27회 아름다운학교대상 대회장상을 수상했다.',
             tags=['기성초등학교','울진','아름다운학교대상','대회장상','주니어 다이버','해양교육']),
 '3-8': dict(section=S_LOCAL, slug='sinwol-mid-eco', photo='assets/photos/sinwol-mid.jpg',
             badge='제27회 아름다운학교대상 · 서울 신월중 에코 암행어사 활동 인증',
             caption='서울 신월중학교가 제27회 아름다운학교대상 서울특별시교육감상을 수상했다.',
             tags=['신월중학교','아름다운학교대상','서울특별시교육감상','에코 암행어사','탄소중립 중점학교']),
 '3-9': dict(section=S_LOCAL, slug='haeundae-tourism-high', badge='제27회 아름다운학교대상 · 해운대관광고 진로·복지 활동 인증',
             tags=['해운대관광고등학교','아름다운학교대상','부산광역시교육감상','H-Trace','리스타트 센터']),
 '3-10': dict(section=S_LOCAL, slug='hanulan-mid', badge='제27회 아름다운학교대상 · 대구 한울안중 자치·나눔 활동 인증',
             tags=['한울안중학교','아름다운학교대상','대구광역시교육감상','대안학교','자치']),
 '3-11': dict(section=S_LOCAL, slug='incheon-seohwa-elem', badge='제27회 아름다운학교대상 · 인천서화초 학교숲·에코스마트팜 활동 인증',
             tags=['인천서화초등학교','아름다운학교대상','인천광역시교육감상','학교숲','에코스마트팜']),
 '3-12': dict(section=S_AI, slug='seoil-girls-ai', photo='assets/photos/seoil-girls.jpg',
             badge='제27회 아름다운학교대상 · 대전 서일여고 자기주도학습·AI 해커톤 활동 인증',
             caption='대전 서일여자고등학교가 제27회 아름다운학교대상 대전광역시교육감상을 수상했다.',
             tags=['서일여자고등학교','아름다운학교대상','대전광역시교육감상','AI 해커톤','자기주도학습센터']),
 '3-14': dict(section=S_LOCAL, slug='gamseong-elem-sejong', badge='제27회 아름다운학교대상 · 세종 감성초 공간 설계 활동 인증',
             tags=['감성초등학교','세종','아름다운학교대상','세종특별자치시교육감상','기부채납','공간설계']),
 '3-15': dict(section=S_LOCAL, slug='seongji-high-meal-sharing', badge='제27회 아름다운학교대상 · 용인 성지고 예비식 나눔 활동 인증',
             tags=['성지고등학교','용인','아름다운학교대상','경기도교육감상','예비식 나눔','기부식품']),
 '3-18': dict(section=S_AI, slug='hongnam-elem-ai', photo='assets/photos/hongnam-elem.jpg',
             badge='제27회 아름다운학교대상 · 홍성 홍남초 AI 한마당 활동 인증',
             caption='충남 홍성 홍남초등학교가 제27회 아름다운학교대상 충청남도교육감상을 수상했다.',
             tags=['홍남초등학교','홍성','아름다운학교대상','충청남도교육감상','AI 한마당','에듀테크']),
 '3-20': dict(section=S_LOCAL, slug='gibuk-elem-letters', badge='제27회 아름다운학교대상 · 포항 기북초 손편지 활동 인증',
             tags=['기북초등학교','포항','아름다운학교대상','경상북도교육감상','어린이 문화패스','손편지']),
 '3-22': dict(section=S_LOCAL, slug='jeju-girls-high', badge='제27회 아름다운학교대상 · 제주여고 수업 환류 활동 인증',
             tags=['제주여자고등학교','제주','아름다운학교대상','제주특별자치도교육감상','워드클라우드','수업 환류']),
 '3-26': dict(section=S_AI, slug='suryun-mid-ai-steam', badge='제27회 아름다운학교대상 · 성주 수륜중 AI-STEAM 활동 인증',
             tags=['수륜중학교','성주','아름다운학교대상','아름다운학교운동본부 대표상','AI-STEAM','국악 오케스트라']),
 '3-27': dict(section=S_LOCAL, slug='heunghae-mid-space-ai', photo='assets/photos/heunghae-mid.jpg',
             badge='제27회 아름다운학교대상 · 포항 흥해중 공간혁신·AI 활동 인증',
             caption='경북 포항 흥해중학교가 제27회 아름다운학교대상 아름다운학교운동본부 대표상을 수상했다.',
             tags=['흥해중학교','포항','아름다운학교대상','아름다운학교운동본부 대표상','이팝공감','AI 중점학교']),
}

def make_press_articles():
    arts = []
    for key, meta in PRESS_META.items():
        e = PRESS[key]
        d = dict(
            slug=meta['slug'], section=meta['section'], title=e['title'], body=e['body'],
            author='아름다운학교신문 편집국', published_at='2026-12-21',
            source_url='https://www.school1004.net', source_name='아름다운학교신문', source_type='bnews',
            youtube_url=meta.get('yt',''), youtube_title=meta.get('ytitle',''),
            badge=meta.get('badge','기사 기반 활동 인증'),
            tags=meta.get('tags', []), photo=meta.get('photo',''), photo_alt=e['title'],
            photo_caption=meta.get('caption',''), featured=bool(meta.get('featured')),
        )
        if meta.get('photo') == '':
            d['photo_caption'] = ''
        arts.append(d)
    return arts

def make_manual_articles():
    arts = []
    for k, m in MANUAL.items():
        d = dict(
            slug=m['slug'], section=m['section'], title=m['title'], body=m['body'],
            author=m.get('author','아름다운학교신문 편집국'), published_at=m['date'],
            source_url=m.get('source_url','https://www.school1004.net'),
            source_name=m.get('source_name','아름다운학교신문'),
            source_type=('tv' if m['section']==S_TV else 'bnews'),
            youtube_url=m.get('youtube_url',''), youtube_title=m.get('youtube_title',''),
            badge=m.get('badge','기사 기반 활동 인증'), tags=m.get('tags',[]),
            photo='', photo_alt=m['title'], photo_caption='', featured=False,
        )
        if k.startswith('tv') and m.get('youtube_url'):
            d['source_url'] = m['youtube_url']
        arts.append(d)
    return arts

P_SCALE = '아름다운학교신문 시각 — '
def make_feed_articles():
    old = load_old()
    feed = old['feedSnapshot']
    by = {}
    for f in feed:
        by.setdefault(f['title_ko'], f)

    arts = []
    # P1 모두의 재정 (korea_policy)
    f1 = [f for f in feed if f['source_key']=='korea_policy' and '모두의 재정' in f['title_ko']][0]
    arts.append(dict(
        slug='all-revenues-open', section=S_POLICY, title=f1['title_ko'],
        body=f1['desc_ko'] + "\n\n" + P_SCALE + "중앙정부와 지방자치단체, 교육청의 재정 정보를 한곳에서 비교해 볼 수 있는 통합공개플랫폼이 문을 열었다. 학교 예산과 교육 재정을 살펴보는 학부모·교직원, 지역 교육 현안을 취재하는 기자에게 유용한 자료가 될 것으로 보인다. 아름다운학교신문은 플랫폼이 실제로 어떤 항목을 공개하는지 확인해 후속 기사로 전한다.\n\n원문 출처: 대한민국 정책브리핑 · 기획예산처 (2026-12-21) · " + f1['link'] + " — 이 기사는 대한민국 정책브리핑 공개 보도자료를 바탕으로 아름다운학교신문 AI 편집 데스크가 재구성한 것입니다.",
        author='아름다운학교신문 AI 편집 데스크', published_at='2026-12-21',
        source_url=f1['link'], source_name=f1['source_name'], source_type='gov',
        youtube_url='', youtube_title='', badge='기사 기반 활동 인증 · 국가기관 보도 인용',
        tags=['모두의 재정','기획예산처','교육 재정','재정정보','정책브리핑'],
        photo='', photo_alt=f1['title_ko'], photo_caption='', featured=False))
    # P2 새만금 AI
    f2 = [f for f in feed if f['source_key']=='korea_policy' and '새만금 AI' in f['title_ko']][0]
    arts.append(dict(
        slug='saemangeum-ai-day', section=S_POLICY, title=f2['title_ko'].replace("AI(인공지능)", "AI").replace("인공지능(AI)", "AI"),
        body=f2['desc_ko'][:900] + "\n\n" + P_SCALE + "인공지능 특화 도시를 표방하는 새만금의 논의는 AI 교육 인프라와 지역 인재 양성이 어떻게 연결되는지 보여주는 사례다. 아름다운학교신문은 지역의 AI 교육 프로그램과 학교 연계 계획을 후속 취재로 확인한다.\n\n원문 출처: 대한민국 정책브리핑 · 새만금개발청 (2026-12-21) · " + f2['link'] + " — 이 기사는 대한민국 정책브리핑 공개 보도자료를 바탕으로 아름다운학교신문 AI 편집 데스크가 재구성한 것입니다.",
        author='아름다운학교신문 AI 편집 데스크', published_at='2026-12-21',
        source_url=f2['link'], source_name=f2['source_name'], source_type='gov',
        youtube_url='', youtube_title='', badge='기사 기반 활동 인증 · 국가기관 보도 인용',
        tags=['새만금','AI 데이','인공지능 특화 시범도시','새만금개발청','AI·에듀테크'],
        photo='', photo_alt=f2['title_ko'], photo_caption='', featured=False))
    # P3 UNESCO 홍콩 (global)
    unesco_link = 'https://www.unesco.org/en/articles/bringing-climate-education-life-schools-hong-kong-sar-china'
    arts.append(dict(
        slug='unesco-hongkong-climate-schools', section=S_POLICY,
        title='UNESCO, 홍콩 학교에 기후 교육 도입… 교실에서 배우는 기후행동',
        body="""유네스코(UNESCO)가 중국 홍콩 특별행정구(SAR)의 학교들이 기후 교육을 수업과 학교 생활 전반에 녹여내는 사례를 소개했다. 유네스코는 2026년 12월 17일 갱신한 기사에서 실제 행동을 통해 기후변화를 '가르치는 것'을 넘어 학생들이 주변의 환경 문제를 이해·탐구·대응할 수 있는 역량을 기르는 학교들의 경험을 전했다.

사틴감리교대학(Sha Tin Methodist College) 학생들은 태양광 패널을 활용하고, 대학과 협력해 학교 미기후를 연구하며, 일회용 플라스틱을 대나무·종이 같은 생분해 대체재로 바꾸고 있다. 캠퍼스가 실제 실험실이 되어 학생들이 환경 문제를 들여다보고 실천적 해법을 만들어 가는 구조다. 잉와대학(Ying Wa College)은 환경 학습을 지역사회와 연결해 학생들이 교실 밖 이웃에게 배운 가치를 나누도록 돕는다.

유네스코는 기후 교육이 학교 생활의 일부가 될 때 가장 효과적이라고 설명한다. 교사·학생·학교 지도자가 함께 지속가능성을 '가르치는 것'이 아니라 '경험하는 것'으로 만들며, 시설·운영·거버넌스·지역사회 참여 전반에 기후 행동을 통합하는 '전 학교 접근법'(whole-school approach)이 유네스코 Greening Education Partnership(GEP)의 핵심이다.

유네스코는 이 학교들의 사례가 기후변화를 이해하는 데서 나아가 청년들이 대응을 이끌도록 힘을 실어주는 교육의 모습을 보여준다고 밝혔다. 2027년 1월 나이로비에서 열리는 지속가능발전교육(ESD) 세계회의에서도 이런 사례를 나눌 예정이다.

원문 출처: UNESCO 유네스코 (2026-12-17) · https://www.unesco.org/en/articles/bringing-climate-education-life-schools-hong-kong-sar-china — 이 기사는 UNESCO 공개 기사를 바탕으로 아름다운학교신문 AI 편집 데스크가 한국어로 재구성한 것입니다.""",
        author='아름다운학교신문 AI 편집 데스크', published_at='2026-12-17',
        source_url=unesco_link, source_name='UNESCO 유네스코', source_type='global',
        youtube_url='', youtube_title='', badge='기사 기반 활동 인증 · 글로벌 보도 인용',
        tags=['UNESCO','기후교육','홍콩','그린에듀케이션','지속가능발전교육'],
        photo='', photo_alt='UNESCO 홍콩 학교 기후 교육', photo_caption='', featured=False))
    # P4 UNICEF (global)
    f4 = [f for f in feed if f['source_key']=='un_news_edu' and '유니세프' in f['title_ko']][0]
    arts.append(dict(
        slug='unicef-2027-appeal', section=S_POLICY, title=f4['title_ko'],
        body=f4['desc_ko'] + "\n\n" + P_SCALE + "분쟁과 기후 재난으로 어린이들의 교육과 돌봄이 끊기는 현장이 늘고 있다. 유니세프의 2027년 모금 목표는 긴급 구호와 함께 아이들의 배움을 이어가는 일이 얼마나 큰 규모의 국제 협력을 필요로 하는지 보여준다. 아름다운학교신문은 국내 학교의 국제 이해·나눔 교육 자료로 이 소식을 전한다.\n\n원문 출처: UN News 교육·문화 (2026-12-10) · " + f4['link'] + " — 이 기사는 UN News 공개 보도를 바탕으로 아름다운학교신문 AI 편집 데스크가 한국어로 번역·재구성한 것입니다.",
        author='아름다운학교신문 AI 편집 데스크', published_at='2026-12-10',
        source_url=f4['link'], source_name='UN News 교육·문화', source_type='global',
        youtube_url='', youtube_title='', badge='기사 기반 활동 인증 · 글로벌 보도 인용',
        tags=['유니세프','UNICEF','아동','국제구호','교육'],
        photo='', photo_alt=f4['title_ko'], photo_caption='', featured=False))
    # P5 UN 엘니뇨 (ESG·지속가능, global)
    f5 = [f for f in feed if f['source_key']=='un_news_climate' and ('전례' in f['title_ko'] or '사상 최강' in f['title_ko'])][0]
    arts.append(dict(
        slug='un-elnino-warning', section=S_ESG, title=f5['title_ko'],
        body=f5['desc_ko'] + "\n\n" + P_SCALE + "기후위기가 어린이와 학교 현장에 미치는 영향은 이미 현실이 되고 있다. 사상 최강의 엘니뇨 경고는 기후위기 교육과 탄소중립 학교 실천이 왜 필요한지를 다시금 보여준다. 아름다운학교신문은 아름다운학교대상 수상 학교들의 기후·생태교육 사례와 견주어 이 소식을 전한다.\n\n원문 출처: UN News 기후·환경 (2026-12-03) · " + f5['link'] + " — 이 기사는 UN News 공개 보도를 바탕으로 아름다운학교신문 AI 편집 데스크가 한국어로 번역·재구성한 것입니다.",
        author='아름다운학교신문 AI 편집 데스크', published_at='2026-12-03',
        source_url=f5['link'], source_name='UN News 기후·환경', source_type='global',
        youtube_url='', youtube_title='', badge='기사 기반 활동 인증 · 글로벌 보도 인용',
        tags=['엘니뇨','기후위기','UN','세계기상기구','탄소중립'],
        photo='', photo_alt=f5['title_ko'], photo_caption='', featured=False))
    return arts

def load_old():
    s = open(OLD, encoding='utf-8').read()
    a = s.index('const DATA =') + len('const DATA =')
    b = s.index(';\nif (typeof module')
    return json.loads(s[a:b])

def parse_gn(fn, key, name):
    s = open(fn, encoding='utf-8').read()
    out = []
    for it in re.findall(r'<item>(.*?)</item>', s, re.S):
        t = re.search(r'<title>(.*?)</title>', it, re.S); l = re.search(r'<link>(.*?)</link>', it, re.S)
        d = re.search(r'<pubDate>(.*?)</pubDate>', it); src = re.search(r'<source[^>]*>(.*?)</source>', it)
        if not (t and l and d): continue
        dt = email.utils.parsedate_to_datetime(d.group(1).strip())
        ds = dt.astimezone(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
        title = html.unescape(t.group(1)).strip()
        srcname = html.unescape(src.group(1)).strip() if src else ''
        # strip " - 보도자료 | 기사 - 매체명" / " - 매체명" suffix
        base = re.split(r'\s+-\s+보도자료', title)[0]
        base = re.sub(r'\s+-\s+[^-]{2,30}$', '', base).strip()
        out.append(dict(source_key=key, source_name=name + ' · ' + (srcname or '보도'), source_kind='gov',
                        title=base, title_ko=base, link=l.group(1).strip(), date=ds, desc='', desc_ko='', lang='ko'))
    return out

def build_feed():
    old = load_old()
    snap = [dict(f) for f in old['feedSnapshot']]
    # fix unesco link and title_ko for UNESCO HK item
    for f in snap:
        if f['source_key']=='unesco' and '홍콩' in f['title_ko']:
            f['link'] = 'https://www.unesco.org/en/articles/bringing-climate-education-life-schools-hong-kong-sar-china'
    edu = [x for x in parse_gn('/workspace/work/tmp/gn_edu.xml','edu_ministry','교육부 뉴스') if x['date'] >= '2026-11-30']
    sido = [x for x in parse_gn('/workspace/work/tmp/gn_sido.xml','sido_edu','시도교육청 뉴스') if x['date'] >= '2026-11-18']
    # dedupe by link
    seen = set(f['link'] for f in snap)
    for x in edu + sido:
        if x['link'] in seen: continue
        seen.add(x['link']); snap.append(x)
    return snap

def main():
    press_arts = make_press_articles()
    manual_arts = make_manual_articles()
    feed_arts = make_feed_articles()
    arts = press_arts + manual_arts + feed_arts
    # write intermediate for quickjs enrich
    json.dump(arts, open(os.path.join(ROOT,'build/articles_raw.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
    print('articles raw', len(arts), 'press', len(press_arts), 'manual', len(manual_arts), 'feed', len(feed_arts))

if __name__ == '__main__':
    main()
