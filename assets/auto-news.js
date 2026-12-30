(function(){
 'use strict';
 var pending=false,lastVersion='',lastItems=[];
 var sections=['아름다운학교대상','ESG·지속가능','AI·에듀테크','지역·현장학교','정책·교육청'];
 function clean(items){
  var seen=new Set();return items.filter(function(a){
   if(!a||typeof a.title!=='string'||!a.title.trim()||a.title.length>260||!/^external-[a-f0-9]{20}$/.test(a.id)||!sections.includes(a.section)||!Number.isFinite(Date.parse(a.published_at))||typeof a.source_name!=='string')return false;
   try{var u=new URL(a.source_url);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hostname==='localhost'||/\.(?:local|localhost)$/.test(u.hostname)||/^\[|^[\d.]+$/.test(u.hostname))return false;}catch(e){return false;}
   if(seen.has(a.id))return false;seen.add(a.id);return true;
  }).map(function(a){return {id:a.id,slug:a.id,title:a.title,section:a.section,published_at:a.published_at,source_name:a.source_name.slice(0,100),source_url:a.source_url,author:a.source_name.slice(0,100),source_type:'external',auto_source:true,image:a.image,event_key:a.event_key,body:'',summary:[],dek:'',tags:[]};});
 }
 function health(stamp,count){
  var host=document.getElementById('view-ingest');if(!host)return;var note=document.getElementById('autoNewsHealth');if(!note){note=document.createElement('p');note.id='autoNewsHealth';note.className='tip';host.insertBefore(note,host.firstChild);}
  note.textContent='외부 소식 보관 '+count.toLocaleString('ko-KR')+'건 · 실제 사진 확인 기사만 공개 · 3시간마다 확인 · 신규 하루 최대 20건(한국시간), 실제 사진 검증 필수 · 최근 확인 '+new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(stamp));
 }
 async function desk(){
  try{
   const response=await fetch('./data/desk.json',{cache:'no-cache',signal:AbortSignal.timeout(4000)});
   if(!response.ok)return '';
   const data=await response.json();
   if(!Array.isArray(data.entries))return '';
   for(const note of data.entries){
    if(!Array.isArray(note.ids)||!note.summary||!note.meaning||!/^https:\/\//.test(note.href))continue;
    for(const id of note.ids)window.BnewsBriefs.set(id,note);
   }
   return data.revision||'';
  }catch(e){return '';}
 }
 async function refresh(){
  if(pending)return;pending=true;var controller=new AbortController(),timer=setTimeout(function(){controller.abort();},12000);
  try{var response=await fetch('./data/auto-news.json',{cache:'no-cache',signal:controller.signal});if(!response.ok)throw Error('Feed unavailable');var payload=await response.json();if(payload.version!==1||!Array.isArray(payload.items)||!Number.isFinite(Date.parse(payload.updated_at)))throw Error('Invalid feed');var version=payload.updated_at+'|'+payload.items.length+'|'+await desk();if(version===lastVersion)return;var items=clean(payload.items);if(payload.items.length&&!items.length)throw Error('Invalid entries');if(!items.length&&lastItems.length)return;lastVersion=version;lastItems=items;if(window.BnewsReader)window.BnewsReader.setExternal(items);health(payload.updated_at,items.length);}
  catch(e){
   if(!lastItems.length&&window.BnewsReader){
    window.BnewsReader.state.feedFailed=true;
    if(/^#external-[a-f0-9]{20}$/.test(location.hash))window.BnewsReader.render();
   }
  }
  finally{clearTimeout(timer);pending=false;}
 }
 window.BnewsAutoNews={refresh:refresh,clean:clean,get items(){return lastItems.slice();}};
 refresh();setInterval(function(){if(!document.hidden)refresh();},300000);document.addEventListener('visibilitychange',function(){if(!document.hidden)refresh();});
})();
