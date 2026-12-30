const assert=require('node:assert/strict');
global.window={};
require('../assets/news-desk.js');
const desk=window.BnewsDesk,now=Date.now();
const item=(id,title,age=1,source_url='https://example.org/'+id)=>({id,slug:id,source_url,title,source_name:'언론'+id,published_at:new Date(now-age*36e5).toISOString()});
const articles=[
 item('school','서울 초등학교 독서교육 프로그램 개편'), item('same','서울 초등학교 독서교육 프로그램 개편 소식'),
 item('alias','전국 학교급식의 새로운 변화',3,'https://example.org/school'),
 item('teacher','교사 대상 친환경 학교 텃밭 운영 교육'),
 item('sun','대학 태양광 발전소 준공'),item('old','전국 학교 하천 생태전환교육',94),
 item('ai','생성형 AI 학습 안내서 배포'),item('future','디지털교과서 활용 교사연수',-12),
 item('off-topic','과학기술자 17명 선정…AI·로봇 연구자 다수')
];
const groups=desk.select(articles,[],now),ids=groups.flat().map(r=>r.a.id);
assert.deepEqual(groups.map(g=>g.length),[1,3,1]);
assert.equal(ids.length,new Set(groups.flat().map(r=>r.key)).size);
assert.equal(groups[1][2].a.id,'old');
assert(!ids.includes('alias')&&!ids.includes('future')&&!ids.includes('off-topic'));
assert.equal(desk.select(articles,[articles[0]],now)[0].length,0);
assert.equal(desk.select([item('latest','도서관 독서교육 나눔 캠페인',0),...articles],[],now)[0][0].a.id,'latest');
console.log('PASS headline groups, topic art, refresh, source aliases, related titles and ordering');