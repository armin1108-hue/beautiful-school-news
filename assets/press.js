// Press links are not local photo stories. Only the nine editorial illustrations are used here.
(function(){
 'use strict';
 const open=new Set(), pagesize=4;
 let limit=pagesize, jumped=false;
 const pictures=['학교 공간 설계','디지털 학습','학생 자치','손편지','자원 순환','마을과 학교','바다 탐구','재생에너지','교육 활동 표창'];
 function art(a){
  const n=a.press_art;
  if(!Number.isInteger(n)||n<0||n>8)return '';
  return '<span class="press-art" role="img" aria-label="'+pictures[n]+' 주제의 AI 삽화" style="--x:'+(n%3*50)+'%;--y:'+(Math.floor(n/3)*50)+'%"></span>';
 }
 function groups(items){
  const byEvent=new Map();
  for(const a of items){
   if(!a.press_event)continue;
   if(!byEvent.has(a.press_event))byEvent.set(a.press_event,[]);
   byEvent.get(a.press_event).push(a);
  }
  return Array.from(byEvent.values());
 }
 function mount(host,items,esc,url){
  const clusters=groups(items);
  if(!clusters.length)return;
  host.hidden=false;
  const total=clusters.reduce((n,c)=>n+c.length,0);
  function card(list){
   const a=list[0],key=esc(a.press_event);
   const outlet=x=>esc(x.source_name.replace(/^www\./,''));
   const date=x=>'<time datetime="'+x.press_day+'">'+x.press_day.replaceAll('-','.')+'</time>';
   const original=x=>'<a href="'+esc(x.source_url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(x.source_name+' 원문 새 창에서 읽기 · '+x.title)+'">';
   return '<article class="press-item"><div class="press-line">'+
    '<a class="press-picture" href="'+url(a)+'" tabindex="-1" aria-hidden="true">'+art(a)+'</a>'+
    '<div class="press-copy"><div class="press-credit"><b>'+outlet(a)+'</b>'+date(a)+'</div>'+
    '<h3><a href="'+url(a)+'">'+esc(a.title)+'</a></h3>'+
    (list.length===1?original(a)+'원문 읽기 ↗</a>':'')+'</div></div>'+
    (list.length>1?'<details data-event="'+key+'"'+(open.has(a.press_event)?' open':'')+'><summary aria-label="'+esc(a.title+' 관련 보도 '+list.length+'건')+'">관련 보도 '+list.length+'건</summary><ol>'+
      list.map(x=>'<li>'+original(x)+'<b>'+outlet(x)+'</b>'+date(x)+'<span>'+esc(x.title)+' ↗</span></a></li>').join('')+'</ol></details>':'')+'</article>';
  }
  host.innerHTML='<header><h2 id="press-title">언론이 주목한 아름다운학교</h2><span>외부 보도 <b>'+total+'</b>건</span></header>'+
   '<div class="press-grid">'+clusters.slice(0,limit).map(card).join('')+'</div>'+
   '<footer><small>그림은 보도 주제를 담은 AI 삽화입니다.</small>'+
   (clusters.length>pagesize?'<button type="button" id="press-more">'+(limit>=clusters.length?'접기 ↑':'보도 더 보기 ＋')+'</button>':'')+'</footer>';
  host.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)open.add(d.dataset.event);else open.delete(d.dataset.event);});
  const more=host.querySelector('#press-more');
  if(more)more.onclick=()=>{
   const collapse=limit>=clusters.length, n=limit;
   limit=collapse?pagesize:Math.min(limit+pagesize,clusters.length);
   mount(host,items,esc,url);
   const focus=collapse?host:host.querySelectorAll('h3 a')[n];
   focus.focus({preventScroll:true});
   focus.scrollIntoView({block:collapse?'start':'center'});
  };
  const jump=()=>{if(location.hash==='#press'&&!jumped&&host.isConnected){jumped=true;host.scrollIntoView({block:'start'});}};
  requestAnimationFrame(jump);
 }
 window.addEventListener('hashchange',()=>{jumped=false;});
 window.BnewsPress={mount,art};
})();