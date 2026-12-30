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
 function pressLinks(archive,rows){
  if(!Array.isArray(rows))return archive;
  const meta=new Map(rows.filter(a=>a&&typeof a.press_event==='string'&&a.press_event.length<=290&&
   ['movement','school','esg'].includes(a.press_kind)&&Number.isInteger(a.press_art)&&a.press_art>=0&&a.press_art<=8&&
   /^\d{4}-\d\d-\d\d$/.test(a.press_day)).map(a=>[a.id,a]));
  const byId=new Map(archive.map(a=>[a.id,a])), news=[];
  for(const a of clean(rows)){
   const m=meta.get(a.id);
   if(!m||m.source_url!==a.source_url)continue;
   let item=byId.get(a.id);
   if(item&&item.source_url!==a.source_url)continue;
   if(!item){item=a;news.push(item);}
   Object.assign(item,{press_event:m.press_event,press_day:m.press_day,press_kind:m.press_kind,press_art:m.press_art});
  }
  return news.concat(archive).sort((a,b)=>b.published_at.localeCompare(a.published_at));
 }
 function health(stamp,count){
  var host=document.getElementById('view-ingest');if(!host)return;var note=document.getElementById('autoNewsHealth');if(!note){note=document.createElement('p');note.id='autoNewsHealth';note.className='tip';host.insertBefore(note,host.firstChild);}
  note.textContent='외부 소식 보관 '+count.toLocaleString('ko-KR')+'건 · 3시간마다 확인 · 사진 기사 하루 최대 20건 · 교육계 주요 뉴스는 출처 링크로 갱신 · 관련 언론 보도는 원문 링크로 별도 제공 · 최근 확인 '+new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(stamp));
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
  try{var response=await fetch('./data/auto-news.json',{cache:'no-cache',signal:controller.signal});if(!response.ok)throw Error('Feed unavailable');var payload=await response.json();if(payload.version!==1||!Array.isArray(payload.items)||!Number.isFinite(Date.parse(payload.updated_at)))throw Error('Invalid feed');var version=payload.updated_at+'|'+payload.items.length+'|'+await desk();if(version===lastVersion)return;var items=pressLinks(clean(payload.items),payload.press);
    const ids=new Set(items.map(x=>x.id));
    if(Array.isArray(payload.headlines)){
      for(const link of clean(payload.headlines)){
        if(ids.has(link.id)) continue;
        ids.add(link.id);
        delete link.image;
        link.desk_link=true;
        items.push(link);
      }
    }if(payload.items.length&&!items.length)throw Error('Invalid entries');if(!items.length&&lastItems.length)return;lastVersion=version;lastItems=items;if(window.BnewsReader)window.BnewsReader.setExternal(items);health(payload.updated_at,items.length);}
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
