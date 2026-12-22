(function(){
 'use strict';
 var official=/^(www\.)?school1004\.net$/.test(location.hostname);
 ['view-newsroom','view-ingest','view-support'].forEach(function(id){var el=document.getElementById(id);if(!el)return;var note=document.createElement('div');note.className='official-news-notice';note.innerHTML='<strong>초안 제작 도구</strong><br>여기에서 만드는 기사·배지 정보는 미리보기입니다. <a href="https://www.school1004.net/news/write.html">공식 기사 쓰기</a>에서 제출하고 편집 승인을 받으면 공식 발행과 작성자 배지 발급이 처리됩니다.';if(id==='view-support')note.innerHTML='<strong>사업·수익 기획과 협력 안내</strong><br>기존 기자 교육·광고·수익공유 도구를 유지합니다. 이 화면의 브라우저 저장은 실제 결제·정산·접수가 아닙니다. <a href="https://www.school1004.net/institution-inquiry.html">공식 협력 문의</a> · <a href="https://www.school1004.net/sponsor.html">후원·기업협찬</a>';el.prepend(note);});
 var tab=document.getElementById('tab-newsroom');if(tab)tab.lastChild.textContent='기사 초안 도구';
 if(!official)return;
 function script(src){return new Promise(function(resolve,reject){var s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});}
 async function load(){
  await script('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.8/dist/umd/supabase.min.js');
  await script('/assets/js/supabase-adapter.js?v=20261222-news');
  await script('/assets/js/news-api.js?v=20261222');
  var N=window.SchoolNews,result=await N.request('public_list'),host=document.getElementById('officialNews');
  if(window.BnewsReader){window.BnewsReader.setOfficial(result.items);return;}
  if(!host)return;host.hidden=false;host.className='official-news-list';
  host.innerHTML='<h2>편집 승인된 최신 기사</h2>'+(result.items.length?result.items.slice(0,12).map(function(a){return '<article><small>'+N.esc(a.section)+' · '+N.esc(N.date(a.published_at))+'</small><h3><a href="/news/article.html?id='+encodeURIComponent(a.id)+'">'+N.esc(a.title)+'</a></h3><p>'+N.esc(a.summary)+'</p><small>'+N.esc(a.byline)+'</small></article>';}).join(''):'<p>공식 발행된 기사는 이곳에 표시됩니다. 학교와 지역의 좋은 변화를 기사로 남겨 주세요.</p><a href="/news/write.html">기사 쓰기</a>');
 }
 load().catch(function(){var host=document.getElementById('officialNews');if(host){host.hidden=false;host.className='official-news-notice';host.textContent='공식 기사 목록을 불러오지 못했습니다. 잠시 후 새로고침해 주세요. 아래 기존 기사는 계속 읽을 수 있습니다.';}});
})();
