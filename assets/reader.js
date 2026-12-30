(function(){
 'use strict';
 var app=window.BnewsApp;if(!app)return;
 var $=function(s){return document.querySelector(s);},esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
 var key='beautiful-school-reader.v1',prefs={saved:[],font:18};try{var stored=JSON.parse(localStorage.getItem(key)||'{}');if(stored&&typeof stored==='object'){prefs.saved=stored.saved||[];prefs.font=stored.font||18;}}catch(ignore){}
 if(!Array.isArray(prefs.saved))prefs.saved=[];prefs.saved=prefs.saved.filter(function(x){return typeof x==='string';});prefs.font=Math.max(16,Math.min(24,Number(prefs.font)||18));
 var state={section:'전체',query:'',saved:false,official:[],external:[],limit:12,marks:false,audience:'personal'};
 var labels={'전체':'전체','아름다운학교대상':'아름다운학교','ESG·지속가능':'ESG·지속가능','AI·에듀테크':'AI·교육혁신','지역·현장학교':'학교·지역','정책·교육청':'교육정책','아름다운학교TV':'아름다운학교TV'};
 var root=document.createElement('div');root.id='readerRoot';$('#view-portal').appendChild(root);
 function store(){try{localStorage.setItem(key,JSON.stringify(prefs));}catch(e){notify('이 기기에서 저장 기능을 사용할 수 없습니다');}}
 function icon(name){var path=name==='bookmark'?'<path d="M6 4h12v17l-6-4-6 4z"/>':name==='search'?'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>':'<path d="m6 6 12 12M18 6 6 18"/>';return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';}
 function notify(text){var n=$('#readerNotice');n.textContent=text;n.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(function(){n.hidden=true;},4500);}
 // A photo is required for the illustrated front, not for opening a published text story.
 function stories(){return state.official.concat(state.external,app.data.articles);}
 function newest(a,b){return String(b.published_at||'').localeCompare(String(a.published_at||''));}
 function all(){return stories().filter(a=>window.BnewsCardImage.hasPhoto(a)).sort(newest);}
 function searchable(){
  return stories().filter(a=>!a.auto_source||desk?.category(a)>=0||a.press_event||window.BnewsImpact?.related?.(a)||window.BnewsCardImage.hasPhoto(a)||prefs.saved.includes(String(a.id))).sort(newest);
 }
 function url(a){return a.official?'https://www.school1004.net/news/article.html?id='+encodeURIComponent(a.id):'#'+encodeURIComponent(a.slug||'article-'+a.id);}
 function shared(a){return a.source_type==='bnews'&&!a.preview?'https://www.school1004.net/news/story/'+encodeURIComponent(a.slug)+'.html':a.official?url(a):'https://www.school1004.net/news/'+url(a);}
 function photo(a,priority){return window.BnewsCardImage.markup(a,priority);}
 function date(s){return String(s||'').slice(0,10).replace(/-/g,'.');}
 function meta(a){return '<div class="reader-meta"><span>'+esc(labels[a.section]||a.section)+'</span><time datetime="'+esc(a.published_at)+'">'+esc(date(a.press_day||a.published_at))+'</time>'+(a.auto_source?'<span class="reader-external-label">'+esc(a.auto_source&&window.BnewsBriefs?.get(a.id)?.ids.length>1?'외부 보도 종합':'외부 기사')+'</span>':a.preview?'':'<span hidden data-news-views="'+esc(a.official?a.id:a.slug)+'"></span>')+'</div>';}
 function saveButton(a){if(a.preview)return '';var on=prefs.saved.includes(String(a.id));return '<button class="reader-save" type="button" data-reader-save="'+esc(a.id)+'" aria-pressed="'+on+'" aria-label="'+esc(a.title)+(on?' 저장 취소':' 저장')+'">'+icon('bookmark')+'<span>'+(on?'저장됨':'저장')+'</span></button>';}
 function byline(a){return esc(a.author||a.byline||a.source_name||'아름다운학교신문');}
 function grouped(list){
  if(state.saved)return list;
  const seen=new Set();
  return list.filter(a=>{
   if(a.press_event){if(seen.has(a.press_event))return false;seen.add(a.press_event);return true;}
   if(state.query)return true;
   const note=a.auto_source&&window.BnewsBriefs.get(a.id);
   if(!note||note.ids.length===1)return true;
   if(seen.has(note))return false;
   seen.add(note);
   return true;
  });
 }
 const desk=window.BnewsDesk;
 function row(a){return '<article class="reader-row"><div class="reader-row-copy">'+meta(a)+'<h3><a href="'+url(a)+'">'+esc(a.title)+'</a></h3><p>'+esc(a.dek||a.summary?.[0]||'')+'</p><div class="reader-row-foot"><span>'+byline(a)+'</span>'+saveButton(a)+'</div></div>'+(window.BnewsCardImage.hasPhoto(a)?'<a class="reader-row-photo" href="'+url(a)+'" tabindex="-1">'+photo(a)+'</a>':'')+'</article>';}
 function tvSpotlight(){
  var programs=app.tvPrograms||[],groups=['학교의 변화','지속가능한 내일','AI와 배움'],items=groups.map(function(g){return programs.find(function(v){return v.group===g;});}).filter(Boolean);if(!items.length)return '';
  return '<section class="reader-tv-shelf" aria-labelledby="readerTVTitle"><header class="reader-tv-heading"><div><p class="reader-eyebrow">아름다운학교운동본부 · 영상 편성</p><h2 id="readerTVTitle">아름다운학교TV</h2><p>학교의 좋은 변화를 영상으로 만나는 시간</p></div><a class="reader-tv-all" href="#tv">전체 편성표 보기</a></header><div class="reader-tv-grid">'+items.map(function(v,i){return '<article class="reader-tv-card '+(i===0?'reader-tv-lead':'')+'"><a href="?tv='+encodeURIComponent(v.id)+'#tv" aria-label="'+esc(v.title)+' 아름다운학교TV로 보기"><div class="reader-tv-image" data-video="'+esc(v.id)+'"><span aria-hidden="true" class="reader-tv-play">▶</span></div><div class="reader-tv-caption"><small>'+esc(v.group)+'</small><h3>'+esc(v.title)+'</h3><span>영상 출처: '+esc(v.channel||'아름다운학교운동본부')+'</span></div></a></article>';}).join('')+'</div><div class="reader-tv-community"><p><b>우리 학교의 좋은 변화도 영상으로</b><br>학교 활동 기사와 유튜브 원본 링크를 함께 제안해 주세요. 편집 검토 후 공개합니다.</p><a class="reader-outline" href="https://www.school1004.net/news/write.html">영상 소개 기사 쓰기</a></div></section>';
 }
 function folio(){
  return `<section class="folio-feature" aria-labelledby="folioHeadline">
   <figure class="folio-art"><div class="folio-paper"><span class="press-mark"><img src="./assets/photos/press-1.jpg" width="550" height="550" alt=""><b>1<small>편</small></b></span><span class="press-mark"><img src="./assets/photos/press-5.jpg" width="550" height="550" alt=""><b>5<small>편</small></b></span><span class="press-mark"><img src="./assets/photos/press-10.jpg" width="550" height="550" alt=""><b>10<small>편</small></b></span></div><figcaption>누적 발행 기념 배지 · 1편, 5편, 10편</figcaption></figure>
   <div class="folio-copy"><p class="reporter-kicker">아름다운학교 시민기자단</p>
    <h2 id="folioHeadline">기사 한 편마다, 인증 배지 하나</h2>
    <p>편집 승인 후 공식 발행된 기사가 내 이름의 배지로 쌓입니다. 배지마다 기사 원문과 발급기관의 전자서명을 확인할 수 있습니다.</p>
    <div class="folio-links"><a class="reader-primary" href="https://www.school1004.net/news/write.html">기사 쓰기</a><a href="./reporters.html">인증 배지 안내</a><a href="https://www.school1004.net/news/my.html?tab=badges">내 배지함</a></div>
    <a class="folio-fees" href="https://www.school1004.net/badge-options.html">학교·기관용 배지 발급 안내 및 이용료</a>
   </div>
  </section>`;
 }
 function participant(){return '<section class="reader-participate"><span class="reader-eyebrow">아름다운학교 시민기자단</span><h2>내 이름으로 쌓는<br>기사 발행 기록</h2><p>편집 승인 후 공식 발행된 기사 한 편마다 작성자에게 인증 배지 한 개가 발급됩니다.</p><a class="reader-primary" href="https://www.school1004.net/news/write.html">첫 기사 쓰기</a><div class="reader-reporter-links"><a class="reader-text-link" href="./reporters.html">기자단·배지 안내</a><a class="reader-text-link" href="https://www.school1004.net/news/my.html?tab=badges">내 배지함</a></div></section>'+commercial();}
 function nav(){var buttons=$('#readerSections');buttons.innerHTML=Object.keys(labels).map(function(s){return '<button type="button" data-reader-section="'+esc(s)+'" aria-pressed="'+(s===state.section&&!state.saved)+'">'+esc(labels[s])+'</button>';}).join('');buttons.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){state.section=b.dataset.readerSection;state.saved=false;state.query='';state.limit=12;$('#readerSearchInput').value='';history.pushState(null,'',state.section==='아름다운학교TV'?'#tv':location.pathname+location.search);app.show('portal');});});$('#readerSaved').setAttribute('aria-pressed',String(state.saved));$('#readerSavedCount').textContent=prefs.saved.length||'';}
 function filtered(){var q=state.query.trim().normalize('NFKC').toLocaleLowerCase('ko');return (q||state.saved||state.section!=='전체'?searchable():all()).filter(function(a){return (!state.saved||prefs.saved.includes(String(a.id)))&&(state.section==='전체'||(desk?.category(a)>=0?desk.beats[desk.category(a)]:a.section)===state.section||(!a.auto_source&&a.section===state.section))&&(!q||[a.title,a.dek,a.body,a.author,a.source_name].join(' ').normalize('NFKC').toLocaleLowerCase('ko').includes(q));});}
 // Keep the original article headlines intact on detail, search and saved pages.
 const picks = [
   ['award-2026-ceremony','공동 시상식','제27회 아름다운학교대상·제5회 대한민국 ESG경영대상 공동 시상식 성료','12월 17일 고려대학교에서 열린 시상식에서 28개 학교와 11개 기관이 상을 받았다.'],
   ['giseong-elem-uljin','울진 기성초','전교생이 주니어 다이버, 바다가 교실이 된 학교','지역 기관 13곳과 함께 해양 생태와 안전을 교육과정에 담았다.'],
   ['doan-elem-award','증평 도안초','학생들의 질문은 어떻게 마을의 안전을 바꿨나','4학년 학생들은 학급 투표로 고른 다섯 가지 질문을 군청에 전했다.'],
   ['korea-univ-esg-minister-award','고려대학교','학생이 제안한 다회용컵, 캠퍼스의 일상을 바꾸다','다회용컵 순환부터 폐원단을 활용한 기저귀 가방까지.']
 ];
 function feature(lead,heads){
   const ceremony=lead.slug==='award-2026-ceremony';
   const title=ceremony?'<span>아름다운학교대상 28개교,</span> 대한민국 ESG경영대상 11개 기관 수상':esc(lead.title);
   const dek=ceremony?'12월 17일 고려대학교에서 열린 공동 시상식에서 학교와 지역의 변화를 이끈 28개교와 11개 기관이 상을 받았다.':lead.dek;
   return `<section class="reader-feature" aria-label="주요 기사">
    <article class="reader-cover">
      <div class="cover-line">${meta(lead)}<button type="button" id="jump-atlas"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><use href="./assets/impact-icons.svg#regions"/></svg>전국 학교 변화 지도</button></div>
      <h2><a href="${url(lead)}">${title}</a></h2>
      <a class="reader-cover-photo" href="${url(lead)}" tabindex="-1">${photo(lead,true)}</a>
      <p class="reader-cover-dek">${esc(dek)}</p>
      <div class="reader-row-foot"><span>${byline(lead)}</span>${saveButton(lead)}</div>${aiDesk(lead)}
    </article>
    <aside class="reader-headlines"><h2 class="reader-section-title">현장에서 만난 변화</h2>
      ${heads.map((a,i)=>{
        const pick=picks.find(([slug])=>slug===a.slug);
        return `<article><span class="reader-headline-no">${String(i+1).padStart(2,'0')}</span>
          <div class="reader-meta"><span>${esc(pick?pick[1]:a.byline||a.section)}</span><time>${esc(date(a.published_at))}</time><span hidden data-news-views="${esc(a.official?a.id:a.slug)}"></span></div>
          <h3><a href="${url(a)}">${esc(pick?pick[2]:a.title)}</a></h3>${photo(a)}<p>${esc(pick?pick[3]:a.dek)}</p></article>`;
      }).join('')}
    </aside></section>`;
 }
 // Put repeat coverage later in the feed, without hiding it from search or pagination.
 function diverseFront(stories){
   const front=[],later=[],terms=[];
   for(const a of stories){
     if(front.length>=12){later.push(a);continue;}
     const words=a.title.match(/[가-힣A-Za-z0-9]{3,}/g)||[];
     if(a.auto_source && terms.some(set=>words.filter(w=>set.has(w)).length>=2)) later.push(a);
     else {front.push(a);terms.push(new Set(words));}
   }
   return front.concat(later);
 }
 function landing(list){
  list=grouped(list);
  const special=state.query||state.saved||state.section!=='전체';
  const lead=!special&&(list.find(a=>a.featured&&a.photo)||list.find(a=>a.official)||list[0]);
  const heads=lead?[list.find(a=>a.slug===picks[0][0]),state.official.find(a=>window.BnewsCardImage.hasPhoto(a)),...picks.slice(1).map(([slug])=>list.find(a=>a.slug===slug))]
    .filter(a=>a&&a!==lead).slice(0,3):[];
  const editions=!special&&desk?desk.select(grouped(stories()),[lead,...heads]):null;
  const assigned=new Set(editions?.flat().map(entry=>entry.a.id));
  const rest=lead?diverseFront(list.filter(a=>a!==lead&&!heads.includes(a)&&!assigned.has(a.id))):list;
  var title=state.saved?'저장한 기사':state.query?'검색 결과':state.section==='전체'?'사진 기사 모아보기':labels[state.section];
  var spotlight=app.data.articles.find(function(a){return window.BnewsCardImage.hasPhoto(a)&&a.id!==lead?.id&&!assigned.has(a.id)&&!heads.some(function(h){return h.id===a.id;})&&a.section==='지역·현장학교';});
  root.innerHTML=(lead?feature(lead,heads):'')+
    (!special?'<section id="press" aria-labelledby="press-title" hidden></section><section id="readership" hidden aria-label="신문 독자 통계"></section><section id="school-impact" tabindex="-1" aria-labelledby="impact-heading"></section>'+tvSpotlight()+(editions?desk.markup(editions,esc,url):'')+folio():'')+
    '<div class="reader-main-grid'+(editions?' nd-secondary':'')+'"><section>'+(editions?'<details class="nd-archive" '+(state.limit>12?'open':'')+'><summary>사진 기사 모아보기 <span>'+rest.length+'건</span></summary>':'')+'<header class="reader-list-head"><h2>'+esc(title)+'</h2><span>'+rest.length+'건</span></header>'+(state.query?'<p class="reader-results"><b>'+esc(state.query)+'</b>에 관한 기사를 찾았습니다</p>':'')+(state.saved?'<p class="reader-results">저장한 기사는 이 기기에만 보관됩니다</p>':'')+'<div id="readerRows">'+(rest.length?rest.slice(0,state.limit).map(row).join(''):'<div class="reader-empty"><h3>'+(state.saved?'저장한 기사가 없습니다':'조건에 맞는 기사가 없습니다')+'</h3><p>'+(state.saved?'기사의 저장 버튼을 눌러 다시 읽을 기사를 모아 보세요':'검색어나 분야를 바꾸어 다시 찾아보세요')+'</p><button type="button" class="reader-outline" id="readerReset">전체 기사 보기</button></div>')+'</div>'+(rest.length>state.limit?'<button class="reader-more" type="button" id="readerMore">기사 더 보기 <span>'+Math.min(state.limit,rest.length)+' / '+rest.length+'</span></button>':'')+(editions?'</details>':'')+'</section><aside class="reader-sidebar">'+(spotlight&&!special?'<section class="reader-spotlight"><p class="reader-eyebrow">학교의 변화를 만나다</p><a href="'+url(spotlight)+'">'+photo(spotlight)+'<h3>'+esc(spotlight.title)+'</h3></a></section>':'')+(special?participant():commercial())+'<section class="reader-about"><h2>학교 밖에서 학교를 돕는<br>교육 시민운동</h2><p>학교의 교육과정·문화·공동체·환경을 살피고, 현장의 좋은 변화를 기록해 나눕니다</p><a href="https://www.school1004.net/activity-records.html">운동본부 활동과 기록</a></section></aside></div>';
  if(!special){
    window.BnewsPress?.mount($('#press'),state.external,esc,url);
    const host=$('#school-impact');
    if(lead&&window.BnewsImpact&&window.BnewsRegions){
      window.BnewsImpact.mount(host,list,state.external,esc,url);
    }else $('#jump-atlas')?.remove();
    if(window.BnewsEvidence)root.insertAdjacentHTML('beforeend',window.BnewsEvidence.awardsMarkup());
  }
  var more=$('#readerMore');if(more)more.addEventListener('click',function(){var y=scrollY;state.limit+=12;render();scrollTo(0,y);});var reset=$('#readerReset');if(reset)reset.addEventListener('click',resetAll);
  if(!special){root.querySelectorAll('[data-reader-topic]').forEach(function(b){b.addEventListener('click',function(){document.querySelector('[data-reader-section="'+b.dataset.readerTopic+'"]')?.click();scrollTo(0,0);});});}
 }
 function detail(a){
  var related=all().filter(function(x){return x.id!==a.id&&x.section===a.section;}).slice(0,4);document.title=a.title+' | 아름다운학교신문';
  if(a.auto_source){externalDetail(a);return;}
  root.innerHTML='<article class="reader-article"><a class="reader-back" href="'+location.pathname+location.search+'">전체 기사</a><header class="reader-article-head">'+meta(a)+'<h1>'+esc(a.title)+'</h1><p class="reader-article-dek">'+esc(a.dek||'')+'</p><div class="reader-row-foot"><span>'+byline(a)+(a.source_name&&a.source_name!==a.author?' · '+esc(a.source_name):'')+'</span>'+saveButton(a)+'</div></header><div class="reader-article-tools"><div><button type="button" id="readerFontDown" aria-label="본문 글자 작게">작게</button><button type="button" id="readerFontUp" aria-label="본문 글자 크게">크게</button><button type="button" id="readerMark" aria-pressed="'+state.marks+'">핵심 표시</button><button type="button" id="readerShare">기사 공유</button><button type="button" id="readerPrint">인쇄</button></div><span>본문 읽기</span></div>'+(window.BnewsCardImage.hasPhoto(a)?'<figure class="reader-article-photo">'+photo(a)+'</figure>':desk?.figure(a,esc)||'')+'<div class="reader-article-grid"><div><details class="reader-summary" open><summary>AI 데스크 · 기사 핵심 요약</summary><ol>'+(Array.isArray(a.summary)?a.summary:[]).map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol></details><div class="reader-body" style="font-size:'+prefs.font+'px">'+String(a.body||'').split(/\n\s*\n/).filter(Boolean).map(function(p){return '<p>'+(state.marks?app.marked(p,a.highlights):esc(p)).replace(/\n/g,'<br>')+'</p>';}).join('')+articleVideo(a)+'</div>'+(a.source_url&&/^https?:\/\//.test(a.source_url)?'<div class="reader-source"><b>자료 출처</b><a href="'+esc(a.source_url)+'" target="_blank" rel="noopener noreferrer">'+esc(a.source_name||'원문 확인')+'</a></div>':'')+'<div id="readerShareFallback" hidden><label>공유 주소<input readonly value="'+esc(shared(a))+'" aria-label="기사 공유 주소"></label></div></div><aside class="reader-sidebar"><section class="reader-related"><h2>함께 읽을 기사</h2>'+related.map(function(r){return '<a href="'+url(r)+'">'+photo(r)+'<small>'+esc(labels[r.section]||r.section)+'</small><h3>'+esc(r.title)+'</h3></a>';}).join('')+'</section>'+participant()+'</aside></div></article>';
  $('#readerMark').addEventListener('click',function(){state.marks=!state.marks;render();$('#readerMark').focus({preventScroll:true});});$('#readerFontDown').addEventListener('click',function(){setFont(-1);});$('#readerFontUp').addEventListener('click',function(){setFont(1);});$('#readerPrint').addEventListener('click',function(){print();});
  $('#readerShare').addEventListener('click',async function(){try{if(navigator.share){await navigator.share({title:a.title,url:shared(a)});return;}if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(shared(a));notify('기사 주소를 복사했습니다');}catch(e){if(e.name==='AbortError')return;$('#readerShareFallback').hidden=false;var input=$('#readerShareFallback input');input.focus();input.select();notify('공유 주소를 선택했습니다. 복사해 주세요');}});
  setFont(0);
  if(a.preview){root.insertAdjacentHTML('afterbegin','<div class="official-news-notice"><b>이 브라우저의 초안 미리보기</b><br>공식 발행·배지 발급 전의 원고입니다. <button class="reader-outline" type="button" id="readerPromoteDraft">공식 기사 작성으로 가져가기</button></div>');$('#readerShare').disabled=true;$('#readerShare').textContent='발행 후 공유';$('#readerPromoteDraft').addEventListener('click',function(){try{sessionStorage.setItem('school-news.compose-transfer.v1',JSON.stringify({createdAt:Date.now(),payload:{title:a.title,body:a.body,byline:'',summary:a.dek||'',section:a.section,sources:a.source_url||''}}));location.href='https://www.school1004.net/news/write.html?from=ai';}catch(e){notify('원고를 복사해 기사 쓰기에서 입력해 주세요');}});}
 }
 function externalDetail(a){
  const brief=window.BnewsBrief.read(a);
  const siblings=a.press_event?state.external.filter(x=>x.id!==a.id&&x.press_event===a.press_event):brief.ids?.length>1?state.external.filter(x=>x.id!==a.id&&brief.ids.includes(x.id)):[];
  const sources=siblings.length?`<details class="brief-sources"><summary>같은 사안을 다룬 보도 ${siblings.length}건</summary>${siblings.map(x=>`<a href="${esc(x.source_url)}" target="_blank" rel="noopener noreferrer"><b>${esc(x.source_name)}</b> · ${esc(x.title)}</a>`).join('')}</details>`:'';
  const figure=window.BnewsCardImage.hasPhoto(a)?'<figure class="brief-visual">'+photo(a)+'</figure>':a.press_event&&window.BnewsPress?'<figure><div class="press-detail">'+window.BnewsPress.art(a)+'</div><figcaption>보도 주제를 담은 AI 삽화</figcaption></figure>':desk?.figure(a,esc)||'';
  const scope=brief.scope?'<div class="brief-scope"><strong>숫자의 기준</strong>'+esc(brief.scope)+'</div>':'';
  const facts=brief.summary
   ? '<p>'+esc(brief.summary)+'</p>'
   : '<dl>'+brief.details.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';
  const research=brief.href?'<a href="'+esc(brief.href)+'" target="_blank" rel="noopener noreferrer">참고 자료 · '+esc(brief.label)+'</a>':'';
  const total=brief.totalSource?'<a href="'+esc(brief.totalSource)+'" target="_blank" rel="noopener noreferrer">참고 자료 · '+esc(brief.sourceLabel)+'</a>':'';
  const original='<a class="reader-original" href="'+esc(a.source_url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(a.source_name)+' 원문 기사 읽기 (새 창)">원문 기사 읽기</a>';
  const words=new Set(a.title.match(/[가-힣A-Za-z]{3,}/g)||[]);
  const others=state.external.filter(x=>(!a.press_event||x.press_event!==a.press_event)&&(x.press_event||window.BnewsImpact?.related?.(x)||window.BnewsCardImage.hasPhoto(x))&&x.title.length<=82&&x.id!==a.id&&window.BnewsBriefs?.get(x.id)!==brief)
   .map(x=>({item:x,score:(x.title.match(/[가-힣A-Za-z]{3,}/g)||[]).reduce((n,w)=>n+(words.has(w)?w.length:0),0)}))
   .filter(x=>x.score>=4).sort((x,y)=>y.score-x.score).map(x=>x.item);
  const related=grouped([...others,...app.data.articles.filter(x=>x.section===a.section)]).slice(0,3);
  root.innerHTML=`<article class="reader-article reader-external-article">
   <a class="reader-back" href="${esc(location.pathname+location.search)}">전체 기사</a>
   <header class="reader-article-head">${meta(a)}<h1>${esc(a.title)}</h1>
    <div class="reader-row-foot"><span>원보도 · ${esc(a.source_name)}</span>${saveButton(a)}</div>
   </header>
   <div class="reader-article-grid">
    <div class="reader-external-story">
     <div class="reader-body" style="font-size:${prefs.font}px">
      <section><h2>핵심 내용<small>${brief.generated?'AI 정리 · 자료 대조':brief.href?'관련 자료 종합':brief.summary?'보도 제목 재구성':'공개 제목 기준'}</small></h2>${facts}${scope}</section>
      ${figure}
      <section><h2>교육적 의미<small>아름다운학교신문 해설</small></h2>
       ${brief.topic?'<strong>'+esc(brief.topic)+'</strong>':''}<p>${esc(brief.meaning)}</p>
      </section>
     </div>
     <footer><div><b>${esc(a.source_name)}</b>${research}${total}</div>${original}${sources}</footer>
    </div>
    <aside class="reader-sidebar"><section class="reader-related"><h2>함께 읽을 기사</h2>
     ${related.map(r=>'<a href="'+esc(url(r))+'">'+photo(r)+'<small>'+esc(r.source_name||r.author)+'</small><h3>'+esc(r.title)+'</h3></a>').join('')}
    </section></aside>
   </div>
  </article>`;
 }
 function setFont(delta){prefs.font=Math.max(16,Math.min(24,prefs.font+delta));store();var body=$('.reader-body');if(body)body.style.fontSize=prefs.font+'px';if($('#readerFontDown'))$('#readerFontDown').disabled=prefs.font===16;if($('#readerFontUp'))$('#readerFontUp').disabled=prefs.font===24;progress();}
 function bind(){root.querySelectorAll('[data-reader-save]').forEach(function(b){b.addEventListener('click',function(){var id=b.dataset.readerSave,on=prefs.saved.includes(id);prefs.saved=on?prefs.saved.filter(function(x){return x!==id;}):prefs.saved.concat(id);store();var y=scrollY;render();scrollTo(0,y);var next=root.querySelector('[data-reader-save="'+id+'"]');if(next)next.focus({preventScroll:true});notify(on?'저장을 취소했습니다':'이 기기에 기사를 저장했습니다');});});}
 function resetAll(){state.query='';state.saved=false;state.section='전체';state.limit=12;$('#readerSearchInput').value='';history.pushState(null,'',location.pathname+location.search);app.show('portal');}
 function render(){
  document.querySelectorAll('.reader-services [data-reader-tool]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.readerTool==='portal'));});$('#charterPortal').hidden=true;$('#portalIndex').hidden=true;$('#articleDetail').hidden=true;root.hidden=false;nav();
  var hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch(e){hash='';}
  if(hash!=='tv'&&state.section==='아름다운학교TV')state.section='전체';
  if(hash==='tv'||state.section==='아름다운학교TV'){state.section='아름다운학교TV';nav();root.hidden=true;$('#portalIndex').hidden=false;window.BnewsStats?.track(null);if(!$('#portalLead .tv-station'))app.renderTV();return;}
  $('#portalLead .tv-station')?.remove();
  var a=hash&&stories().find(function(x){return x.slug===hash||'article-'+x.id===hash||String(x.id)===hash;});
  if(!a&&hash.startsWith('draft-')){var draft=(app.persist.published||[]).find(function(x){return 'draft-'+x.id===hash;});if(draft)a=Object.assign({},draft,{preview:true});}
  document.title='아름다운학교신문 | 학교의 좋은 변화를 잇다';if(a)detail(a);
  else if(/^external-[a-f0-9]{20}$/.test(hash)){
   root.innerHTML='<section class="reader-empty"><h2>'+(state.external.length?'해당 외부 보도를 찾을 수 없습니다':state.feedFailed?'외부 보도를 불러오지 못했습니다. 새로고침해 주세요.':'외부 보도를 불러오는 중입니다')+'</h2><a class="reader-back" href="./">전체 기사</a></section>';
  }else landing(filtered());bind();progress();
  if($('#readership'))window.BnewsTraffic?.mount($('#readership'),app.data.articles.concat(state.official).filter(a=>window.BnewsCardImage.hasPhoto(a)),esc,url);
  window.BnewsStats?.track(a?.preview?undefined:a&&!a.auto_source?a.slug:null);
 }
 function progress(){var body=$('.reader-body'),bar=$('#readerProgress');if(!body||app.state.mod!=='portal'){bar.style.transform='scaleX(0)';bar.setAttribute('aria-valuenow','0');return;}var rect=body.getBoundingClientRect(),v=Math.max(0,Math.min(1,(innerHeight-rect.top)/Math.max(1,rect.height)));bar.style.transform='scaleX('+v+')';bar.setAttribute('aria-valuenow',String(Math.round(v*100)));}
 $('#readerSearchToggle').innerHTML=icon('search')+'<span>검색</span>';$('#readerSavedIcon').innerHTML=icon('bookmark');
 var topButton=document.createElement('button');topButton.type='button';topButton.className='reader-top-button';topButton.textContent='맨 위로';topButton.hidden=true;topButton.addEventListener('click',function(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});document.body.appendChild(topButton);window.addEventListener('scroll',function(){topButton.hidden=scrollY<500;},{passive:true});
 function searchOpen(on){$('#readerSearchPanel').hidden=!on;$('#readerSearchToggle').setAttribute('aria-expanded',String(on));if(on)$('#readerSearchInput').focus();}
 $('#readerSearchToggle').addEventListener('click',function(){searchOpen($('#readerSearchPanel').hidden);});$('#readerSearchClose').addEventListener('click',function(){searchOpen(false);$('#readerSearchToggle').focus();});
 $('#readerSearchForm').addEventListener('submit',function(event){event.preventDefault();state.query=$('#readerSearchInput').value.trim();state.limit=12;state.section='전체';state.saved=false;history.pushState(null,'',location.pathname+location.search);app.show('portal');});
 $('#readerSaved').addEventListener('click',function(){state.saved=!state.saved;state.section='전체';state.query='';state.limit=12;$('#readerSearchInput').value='';searchOpen(false);history.pushState(null,'',location.pathname+location.search);app.show('portal');});
 document.querySelectorAll('[data-reader-tool]').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.readerTool==='portal')resetAll();else app.show(b.dataset.readerTool);document.querySelectorAll('.reader-services [data-reader-tool]').forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.readerTool===b.dataset.readerTool));});var d=b.closest('details');if(d)d.open=false;});});
 document.addEventListener('keydown',function(event){if(event.key==='Escape')searchOpen(false);if(event.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){event.preventDefault();searchOpen(true);}});
 window.addEventListener('hashchange',function(){if(app.state.mod!=='portal')app.show('portal');else render();scrollTo(0,0);});window.addEventListener('popstate',function(){if(app.state.mod==='portal')render();});window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress,{passive:true});

 function aiDesk(a){var lines=Array.isArray(a.summary)?a.summary.slice(0,3):a.dek?[a.dek]:[];return '<details class="reader-ai"><summary><b>AI 데스크</b><span>기사 핵심 요약</span></summary><ol>'+lines.map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ol></details>';}
 function articleVideo(a){if(!a.youtube_url)return '';var m=String(a.youtube_url).match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);return '<section class="reader-linked-video"><h2>아름다운학교TV로 함께 보기</h2>'+(m?'<iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'" title="'+esc(a.youtube_title||a.title)+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>':'')+'<a href="'+esc(a.youtube_url)+'" target="_blank" rel="noopener noreferrer">연결된 영상 보기</a></section>';}
 function commercial(){var org=state.audience==='organization';return '<section class="reader-supportbox"><p class="reader-eyebrow">기록을 이어가는 힘</p><h2>좋은 학교의 이야기가<br>계속 전해지도록</h2><div class="reader-support-tabs" role="group" aria-label="참여 대상"><button type="button" data-reader-audience="personal" aria-pressed="'+!org+'">개인</button><button type="button" data-reader-audience="organization" aria-pressed="'+org+'">기관</button></div><p>'+(org?'기관의 교육·ESG 실천을 콘텐츠 제작과 교육 협력으로 연결해 보세요':'회원과 후원자의 참여가 학교의 좋은 경험을 발견하고 나누는 활동을 이어갑니다')+'</p><a class="reader-primary" href="'+(org?'https://www.school1004.net/institution-inquiry.html':'https://www.school1004.net/membership.html')+'">'+(org?'기관·광고 협력 문의':'회원으로 함께하기')+'</a><a class="reader-text-link" href="https://www.school1004.net/sponsor.html#'+(org?'corporate':'personal')+'">'+(org?'기업협찬 혜택 살펴보기':'운동본부 후원하기')+'</a>'+(org?'<small>광고·협찬 콘텐츠는 구분해 표시합니다</small>':'')+'</section>';}
 root.addEventListener('click',function(event){var b=event.target.closest('[data-reader-audience]');if(!b)return;state.audience=b.dataset.readerAudience;var panel=b.closest('.reader-supportbox');panel.outerHTML=commercial();});
 var charterTarget=$('#readerCharterContent'),sourceCharter=$('#charterPortal .charter');if(charterTarget&&sourceCharter){var cloned=sourceCharter.cloneNode(true);cloned.removeAttribute('id');cloned.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id');});charterTarget.appendChild(cloned);}

 window.BnewsReader={setExternal:function(items){var norm=function(t){return String(t||'').normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,'').toLocaleLowerCase('ko');};var titles=new Set(app.data.articles.map(function(a){return norm(a.title);}));var urls=new Set(app.data.articles.map(function(a){return a.source_url;}).filter(Boolean));state.external=items.filter(function(a){var key=norm(a.title);if((!a.press_event&&titles.has(key))||urls.has(a.source_url))return false;titles.add(key);urls.add(a.source_url);return true;});if(app.state.mod==='portal'&&!root.querySelector('.reader-linked-video iframe')){var y=scrollY,active=document.activeElement,inside=root.contains(active),id=inside?active.id:'',save=inside?active.getAttribute('data-reader-save'):null,href=inside&&active.tagName==='A'?active.getAttribute('href'):null;render();scrollTo({top:y,behavior:'instant'});var focus=id?document.getElementById(id):save?Array.from(root.querySelectorAll('[data-reader-save]')).find(function(e){return e.getAttribute('data-reader-save')===save;}):href?Array.from(root.querySelectorAll('a')).find(function(e){return e.getAttribute('href')===href;}):null;if(focus)focus.focus({preventScroll:true});}},render:render,preview:function(id){history.pushState(null,'','#draft-'+id);app.show('portal');},setOfficial:function(items){var next=items.map(function(a){return Object.assign({},a,{official:true,author:a.byline,dek:a.summary});});if(JSON.stringify(next)===JSON.stringify(state.official))return;state.official=next;if(app.state.mod==='portal'&&!root.querySelector('.reader-linked-video iframe'))render();},state:state};render();
})();
