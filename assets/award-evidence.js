(function(){
 'use strict';
 var source='https://sedunet-education.vercel.app/education/news#news-2026-12-17-awards-ceremony';
 var openBasis={};
 window.BnewsEvidence={awardsMarkup:function(scope){scope=scope==='support'?'support':'main';return '<aside class="reader-award-record" aria-label="소개영상 기준 누적 수상 기록"><p class="award-record-stat"><span>누적 수상</span><strong>636<small>건</small></strong></p><div class="award-record-provenance"><span>소개영상 기준</span><a href="'+source+'" target="_blank" rel="noopener noreferrer">인용자료</a><details class="award-record-basis" data-award-scope="'+scope+'"'+(openBasis[scope]?' open':'')+'><summary>집계 기준</summary><div><p>아름다운학교대상 572건과 대한민국 ESG경영대상 64건을 합한 누적 수상 636건입니다</p><p>2026년 12월 17일 공개 공지가 운동본부 소개영상을 인용한 수치입니다. 원자료의 집계 시점과 중복 제외 여부는 해당 공지에 설명되어 있지 않습니다</p><p>회차별 누적 수상 건수로 안내하며, 중복을 제외한 고유 학교·기관 수와 구분합니다</p><a href="'+source+'" target="_blank" rel="noopener noreferrer">소개영상 인용 공지 확인</a></div></details></div></aside>';}};
 document.addEventListener('click',function(event){var summary=event.target.closest('.award-record-basis>summary');if(summary){var detail=summary.parentElement;openBasis[detail.dataset.awardScope]=!detail.open;}},true);
 document.addEventListener('keydown',function(event){if(event.key!=='Escape')return;var open=Array.from(document.querySelectorAll('.award-record-basis[open]')).find(function(d){return d.contains(document.activeElement);});if(open){event.preventDefault();openBasis[open.dataset.awardScope]=false;open.open=false;open.querySelector('summary').focus({preventScroll:true});}});
})();
