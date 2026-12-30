(function () {
  'use strict';
  // Verified school profiles only. A mention in a roundup is not a profile.
  const profiles = [
    ['doan-elem-award','충북','도안초등학교','학생들의 질문이 마을 안전을 바꾸다'],
    ['giseong-elem-uljin','경북','기성초등학교','전교생이 주니어 다이버가 된 바닷가 학교'],
    ['sinwol-mid-eco','서울','신월중학교','에코 암행어사, 두 달간 전기 7,791kWh 절감'],
    ['gaeseong-mid-award','부산','부산개성중학교','책임규약과 학생자치로 학교폭력 접수 17건에서 9건으로'],
    ['cheongwon-girls-award','서울','청원여자고등학교','180가지 선택과목 조합과 AI융합실'],
    ['yangdo-mid-award','경기','양도중학교','급식 잔반을 18.9% 줄인 학생들'],
    ['haeundae-tourism-high','부산','해운대관광고등학교','졸업 후의 진로까지 살피는 리스타트 센터'],
    ['hanulan-mid','대구','한울안중학교','자치 대화로 나눔을 실천한 기숙형 대안학교'],
    ['incheon-seohwa-elem','인천','인천서화초등학교','학교숲과 에코스마트팜에서 자라는 마음'],
    ['seoil-girls-ai','대전','서일여자고등학교','자기주도학습센터에서 AI 해커톤까지'],
    ['gamseong-elem-sejong','세종','감성초등학교','69명이 다니는 작은 학교의 공간 설계'],
    ['seongji-high-meal-sharing','경기','성지고등학교','버려지던 예비식, 이웃과 나누다'],
    ['hongnam-elem-ai','충남','홍남초등학교','6학년이 직접 연 AI 한마당'],
    ['gibuk-elem-letters','경북','기북초등학교','복식학급 17명의 손편지에 답장이 오다'],
    ['jeju-girls-high','제주','제주여자고등학교','익명 워드클라우드로 수업에 학생 의견을 담다'],
    ['suryun-mid-ai-steam','경북','수륜중학교','국악 오케스트라와 AI 융합교육이 만나다'],
    ['heunghae-mid-space-ai','경북','흥해중학교','이팝공감에서 요양병원 봉사까지']
  ];
  // Match both the award and its actual recipients. Other competitions use similar names.
  function related(a) {
    if (!a.source_name.trim() || /블로그|blog|세듀넷|아름다운학교신문/i.test(a.source_name)) return false;
    const day = new Date(Date.parse(a.published_at) + 9*3600000).toISOString().slice(0,10);
    if (day < '2026-11-25' || day > '2026-12-31') return false;
    if(a.press_event)return a.press_kind!=='movement'&&!a.press_event.startsWith('headline:');
    const t = a.title.replace(/[^가-힣0-9A-Za-z]/g,'');
    return (/아름다운학교대상/.test(t) && /제27회|공동시상식|도안초|기성초|기북초|수륜중|선덕여(자)?중|흥해중|양도중|청원여(자)?고|부산개성중|신월중/.test(t)) ||
      (/ESG경영대상/i.test(t) && /고려대|호서대|인천대|장애인개발원|남부발전|청주도시공사|기술보증기금|서민금융진흥원|지리산국립공원|웰컴투동해시|아동청소년안전교육협회/.test(t));
  }

  const state = {view:'schools', region:'', limit:5};
  let reveal, shown=false;
  function animateMetrics(band) {
    reveal?.disconnect();
    const motion=matchMedia('(prefers-reduced-motion: no-preference)');
    if(shown||!motion.matches||!window.IntersectionObserver)return;
    reveal=new IntersectionObserver(([entry],observer)=>{
      if(!entry.isIntersecting||!band.isConnected)return;
      observer.disconnect();
      shown=true;
      const values=Array.from(band.querySelectorAll('.impact-value'));
      const start=performance.now();
      function tick(now){
        if(!band.isConnected)return;
        let running=false;
        values.forEach((el,i)=>{
          const t=motion.matches?Math.max(0,Math.min(1,(now-start-i*75)/840)):1;
          // Keep the real number in the accessibility tree and reserve its width.
          const counter=el.querySelector('i');
          if(t===1){counter.textContent='';return}
          running=true;
          counter.textContent=Math.floor(Number(el.dataset.total)*(1-(1-t)**3)).toLocaleString('ko-KR');
        });
        if(running)requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    },{threshold:0.18});
    reveal.observe(band);
  }
  function mount(host, articles, external, esc, url) {
    const own = articles.filter(a => a.official || a.source_type === 'bnews');
    const bySlug = new Map(own.map(a => [a.slug,a]));
    const schools = profiles.filter(([slug])=>bySlug.has(slug)).map(([slug,region,name,title])=>
      ({region,name,title,article:bySlug.get(slug)}));
    const counts = new Map();
    for (const s of schools) counts.set(s.region,(counts.get(s.region)||0)+1);
    const reports = external.filter(related);
    const outlets = new Set(reports.map(a=>a.source_name.trim().toLowerCase().replace(/^www\./,'').replace(/^gukjenews\.com$/,'국제뉴스')));
    const metrics = [
      ['paper','자체 보도',own.length,'건'],
      ['schools','학교별 사례',schools.length,'개교'],
      ['regions','소개 지역',counts.size,'개 시·도']
    ];
    if (reports.length) metrics.push(['media','수상 관련 외부 보도',reports.length,'건']);
    if (!metrics.some(m=>m[0]===state.view)) state.view='schools';
    const regions = window.BnewsRegions;
    const fill = r => 'density-' + Math.min(counts.get(r)||0,3);
    const levels = ['초등학교','중학교','고등학교'].map(level=>
      [level,schools.filter(s=>s.name.endsWith(level)).length]);
    host.innerHTML = `
      <div class="impact-band">
        <h2 id="impact-heading">숫자로 보는 보도와 확산</h2>
        <div class="impact-metrics">${metrics.map(([key,label,n,unit])=>
          `<button type="button" id="metric-${key}" data-view="${key}" aria-controls="impact-stories">
            <span class="impact-icon" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><use href="./assets/impact-icons.svg#${key}"/></svg></span>
            <span class="impact-label">${label}</span>
            <span class="impact-value" data-total="${n}"><strong>${n.toLocaleString('ko-KR')}</strong><i aria-hidden="true"></i></span> ${unit}</button>`).join('')}</div>
      </div>
      <div class="impact-spread">
        <div class="atlas">
          <div class="atlas-head"><h3>전국 학교 변화 지도</h3>
            <button type="button" data-region="" id="atlas-reset">전국 보기</button></div>
          <div class="atlas-plot">
            <svg viewBox="0 0 420 536" aria-hidden="true" focusable="false">
              ${regions.map(([r,x,y,d])=>`<path class="${fill(r)}" data-area="${r}" d="${d}" fill-rule="evenodd"/>`).join('')}
              ${regions.map(([,x,y,,end])=>end?`<line x1="${x}" y1="${y}" x2="${end[0]}" y2="${end[1]}"/><circle cx="${end[0]}" cy="${end[1]}" r="3"/>`:'').join('')}
            </svg>
            ${regions.map(([r,x,y])=>`<button type="button" id="region-${r}" data-region="${r}" aria-controls="impact-stories" aria-label="${r} ${counts.get(r)||0}개교" style="left:${x/420*100}%;top:${y/536*100}%">${r}${counts.has(r)?` <b>${counts.get(r)}</b>`:''}</button>`).join('')}
          </div>
          <div class="atlas-key">${['기사 없음','1개교','2개교','3개교 이상'].map((t,i)=>`<span><i class="density-${i}"></i>${t}</span>`).join('')}</div>
        </div>
        <div id="impact-stories" tabindex="-1">
          <div class="impact-title"><h3 aria-live="polite"></h3><select aria-label="학교 사례 지역" id="atlas-select"><option value="">전국</option>${regions.map(([r])=>r).sort((a,b)=>a.localeCompare(b,'ko')).map(r=>`<option>${r}</option>`).join('')}</select></div>
          <div class="impact-split">
            <div aria-hidden="true">${levels.map(([,n])=>`<i style="flex:${n}"></i>`).join('')}</div>
            <p>${levels.map(([level,n])=>`<span>${level} <b>${n}</b></span>`).join('')}</p>
          </div>
          <p class="impact-note"></p>
          <ol></ol>
          <button type="button" id="impact-more"></button>
        </div>
      </div>
      <details class="impact-source"><summary>집계 기준과 출처</summary>
        <p>자체 보도는 현재 지면의 아름다운학교신문 기사와 불러온 편집 승인 기사입니다. 외부 뉴스와 초안은 제외합니다. 지도는 제27회 아름다운학교대상 개별 사례 기사에 실린 초·중·고를 학교당 한 번 집계합니다. 색은 수상 순위가 아닌 소개 학교 수를 나타냅니다.</p>
        <p>외부 보도는 2026.11.25~12.31 사이에 발행된 수집 기사 중 두 대상의 명칭과 회차·수상처 등을 제목으로 대조한 관련 기사입니다. 같은 주소와 같은 매체의 중복 제목, 블로그는 제외하며, 신문 인용이나 독자 수를 뜻하지 않습니다.</p>
        <p>지도: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> 기반 시도별 안내도</p>
      </details>`;
    const $ = selector => host.querySelector(selector);
    function update() {
      const {view,region,limit}=state;
      const isMap=view==='schools'||view==='regions';
      const list=isMap?schools.filter(s=>!region||s.region===region):view==='paper'?own:reports;
      host.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
      host.querySelectorAll('[data-region]').forEach(b=>b.setAttribute('aria-pressed',isMap&&b.dataset.region===region));
      host.querySelectorAll('[data-area]').forEach(path=>path.classList.toggle('selected',isMap&&path.dataset.area===region));
      $('#atlas-select').hidden=!isMap;
      $('#atlas-select').value=region;
      $('.impact-split').hidden=!isMap || !!region;
      $('.impact-title h3').textContent=(isMap?(region||'전국')+' 학교 이야기':view==='paper'?'자체 보도':'수상 관련 외부 보도')+' · '+list.length+(isMap?'개교':'건');
      $('.impact-note').textContent=view==='media'?outlets.size+'개 출처에서 확인한 두 대상 관련 기사입니다. 신문 인용 건수와는 다릅니다.':view==='paper'?'아름다운학교신문 기사와 편집 승인 기사':region&&!list.length?'이 지역은 아직 개별 학교 사례 기사가 없습니다.':'';
      $('ol').innerHTML=list.slice(0,limit).map(item=>{
        const article=isMap?item.article:item;
        const label=isMap?item.region+' · '+item.name:article.source_name||article.byline||'아름다운학교신문';
        return `<li><a href="${url(article)}"><span>${esc(label)}${isMap?'':' · '+esc((article.press_day||article.published_at).slice(0,10).replace(/-/g,'.'))}</span><strong>${esc(item.title)}</strong></a></li>`;
      }).join('');
      $('#impact-more').hidden=list.length<=5;
      $('#impact-more').dataset.collapse=String(limit>=list.length);
      $('#impact-more').textContent=limit>=list.length?'접기':'기사 더 보기 ('+limit+' / '+list.length+')';
    }
    function select(view,region) {
      Object.assign(state,{view,region,limit:5});
      update();
      if (matchMedia('(max-width: 767px)').matches && view!=='regions') {
        $('#impact-stories').scrollIntoView({block:'start'});
        $('#impact-stories').focus({preventScroll:true});
      } else if (view==='regions') $('.atlas').scrollIntoView({block:'start'});
    }
    document.getElementById('jump-atlas').onclick=()=>{
      Object.assign(state,{view:'schools',region:'',limit:5});
      update();
      host.focus({preventScroll:true});
      host.scrollIntoView();
    };
    host.onclick = event=>{
      const target=event.target.closest('[data-region],[data-area],[data-view],#impact-more');
      if(!target)return;
      if(target.id==='impact-more'){
        const collapse=target.dataset.collapse==='true';
        state.limit=collapse?5:state.limit+5;
        update();
        if(collapse) $('#impact-stories').scrollIntoView({block:'start'});
      } else select(target.dataset.view||'schools',target.dataset.region||target.dataset.area||'');
    };
    $('#atlas-select').onchange=e=>select('schools',e.target.value);
    update();
    animateMetrics($('.impact-band'));
  }
  window.BnewsImpact={mount,related};
})();
