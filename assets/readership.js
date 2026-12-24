(function(){
  'use strict';
  let section,expanded=false;
  const number=n=>n.toLocaleString('ko-KR');
  const date=day=>day.replace(/-/g,'.');
  // API dates are Korean calendar dates, independent of the reader's time zone.
  function ready(data){
    return data.visits>=100 && Date.parse(data.day)-Date.parse(data.start)>=7*86400000;
  }
  function mount(host,articles,esc,url){
    const key=a=>a.official?a.id:a.slug;
    const list=articles.filter(a=>key(a)&&!a.preview&&!a.auto_source);
    host.innerHTML=`
      <header><h2>아름다운학교신문 독자 현황</h2><span class="reach-period"></span></header>
      <div class="reach-overview">
        <div class="reach-metrics"></div>
        <div class="reach-trend"></div>
      </div>
      <div class="reach-top"><h3>기사별 누적 조회</h3><button type="button" aria-controls="reach-list"></button></div>
      <ol id="reach-list"></ol>
      <details><summary>방문·조회 집계 기준</summary>
      <p>한국시간 자정 기준으로 같은 브라우저에서 하루에 한 번 방문을 셉니다. 누적 방문은 일별 방문자 수의 합계로, 여러 날 방문하면 각각 포함됩니다. 기사 본문을 3초 이상 열어 본 경우 기사별로 하루 한 번 집계합니다. 외부 기사, 미리보기, 추적 거부 및 쿠키 차단 브라우저는 조회에서 제외합니다.</p></details>`;
    const $=s=>host.querySelector(s);
    const toggle=$('.reach-top button');
    let ranking=[],last='';
    function rows(){
      const top=ranking.filter(r=>r.views).slice(0,3);
      toggle.textContent=expanded?'접기':'전체 기사 보기';
      toggle.setAttribute('aria-expanded',String(expanded));
      const visible=expanded?ranking:top;
      $('#reach-list').innerHTML=visible.length?visible.map(({a,views},i)=>
        `<li><a href="${url(a)}"><span class="reach-index">${String(i+1).padStart(2,'0')}</span>
        <span class="reach-name">${esc(a.title)}</span>
        <span class="reach-chart" aria-hidden="true"><i style="width:${100*views/(ranking[0].views||1)}%"></i></span>
        <b>${number(views)}회</b></a></li>`).join(''):'<li class="reach-empty">조회가 집계된 기사가 아직 없습니다.</li>';
    }
    toggle.onclick=()=>{expanded=!expanded;rows()};
    section=data=>{
      const signature=JSON.stringify(data);
      if(!host.isConnected||signature===last)return;
      last=signature;
      if(!ready(data)){host.hidden=true;return}
      ranking=list.map(a=>({a,views:data.views[key(a)]||0})).sort((a,b)=>b.views-a.views||b.a.published_at.localeCompare(a.a.published_at));
      const total=Object.values(data.views).reduce((s,n)=>s+n,0);
      $('.reach-period').textContent=date(data.start)+' 집계 시작 · 한국시간';
      const today=data.daily.at(-1).visitors;
      $('.reach-metrics').innerHTML=[['오늘 방문자',today,'명'],['누적 방문',data.visits,'회'],['누적 기사 조회',total,'회']].map(([label,n,unit])=>
        `<div><span>${label}</span><strong class="${n>=1000?'long-count':''}">${number(n)}</strong> ${unit}</div>`).join('');
      const chart=$('.reach-trend');
      chart.hidden=data.daily.length<2;
      const max=Math.max(1,...data.daily.map(d=>d.visitors));
      chart.innerHTML='<h3>일별 방문자</h3><div>'+data.daily.map(d=>
        `<div><b>${number(d.visitors)}</b><i style="height:${36*d.visitors/max}px"></i><time>${esc(date(d.day).slice(5))}</time></div>`).join('')+'</div>';
      rows();
      host.hidden=false;
    };
  }
  document.addEventListener('news:stats',e=>section?.(e.detail));
  window.BnewsTraffic={mount};
})();
