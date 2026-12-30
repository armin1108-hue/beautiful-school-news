/* The three columns share a single editorial selection and cover inventory. */
(function(){
'use strict';
const beats=['정책·교육청','ESG·지속가능','AI·에듀테크'];
const names=['교육계 주요 뉴스','ESG·지속가능','AI·교육혁신'];
const rules=[
 [/녹색배달|다회용기|배달용기|친환경.{0,5}포장/,'box','친환경 소비'],
 [/강수|강우|폭우|홍수|기후변화|가뭄|폭염/,'rain','기후변화'],
 [/유치원|영유아|유아교육|어린이집|보육/,'kindergarten','유아교육'],
 [/임금|교육비|등록금|장학금|학비|교육재정|교육예산/,'budget','교육재정'],
 [/연수|설명회|포럼|심포지엄|세미나/,'seminar','연수·포럼'],
 [/생성형|챗GPT|챗봇|언어모델/i,'model','생성형 AI'],
 [/재활용|폐자원|업사이클|분리배출|폐기물/,'recycle','자원순환'],
 [/다회용|플라스틱|제로웨이스트/,'cup','자원순환'],
 [/급식|잔반|식생활|식습관|먹거리/,'lunch','학교급식'],
 [/태양광|전력|전기|탄소|에너지(?!환경부)|풍력/,'energy','에너지'],
 [/텃밭|농업|먹거리/,'garden','생태교육'],
 [/숲|산림|나무|녹지/,'forest','숲과 환경'],
 [/하천|해양|습지|생태|생물다양성|환경교육/,'river','환경교육'],
 [/해킹|정보보호|사이버|보안|데이터센터/,'data','정보보호'],
 [/반도체|칩셋/,'chip','기술교육'],
 [/산업현장|자동화|스마트팩토리|직업계고/,'factory','진로교육'],
 [/로봇|피지컬|코딩|메이커/,'robot','융합교육'],
 [/에듀테크|태블릿|교과서|디지털|플랫폼|리터러시/,'tablet','디지털 교육'],
 [/과학|실험|연구실/,'science','과학교육'],
 [/독서|도서|북토크|문해|인문/,'library','독서교육'],
 [/수능|대입|입시|고사|시험|진학|평가/,'exam','평가·진학'],
 [/정책|교육청|회의|위원회|예산|공청회|간담회/,'policy','교육정책']
];
const school=/학교|교육|교실|수업|교사|교원|학습|급식|대학|학생|청소년|초등|고교|수능|학부모|대입|진로|늘봄|돌봄|캠퍼스|교과서|유치원|교장|새학기|[12]학기/;
const ai=/인공지능|에듀테크|생성형|챗GPT|코딩|디지털.{0,6}(교육|학습|교과서|수업|배지|전환)|(?:^|[^a-z])ai(?![a-z])/i;
const esg=/탄소|기후위기|기후변화|기후행동|기후교육|재생에너지|에너지\s*(절감|절약|전환)|친환경|생태전환|환경교육|생물다양성|태양광|풍력|폐자원|자원순환|재활용|다회용|ESG|SDGs|지속가능|학교숲|잔반|텃밭|플라스틱/i;
const avoid=/사망|살인|피해자|폭행|성범죄|학대|자살|성폭력|추모|가해|참사|재난/;
const specials={
 'korea-univ-esg-minister-award':[1,'학생이 제안한 다회용 컵, 고려대 캠퍼스에서 돌려 쓰다'],
 'hongnam-elem-ai':[2,'6학년이 직접 연 홍남초 ‘AI 한마당’, 무엇을 했을까'],
 'yangdo-mid-award':[1,'급식 잔반 18.9% 줄인 김포 양도중의 실천'],
 'sinwol-mid-eco':[1,'신월중 학생들이 두 달간 전기 7,791kWh를 줄인 방법'],
 'seoil-girls-ai':[2,'대전 서일여고, 자기주도학습센터에서 AI 해커톤까지']
};
function category(a){
 const t=a.title||'';
 if(!a.auto_source && Object.hasOwn(specials,a.slug))return specials[a.slug][0];
 if(a.press_event||a.section==='아름다운학교TV'||avoid.test(t)||t.length<9||t.length>94||!/[가-힣]/.test(t)||
 /수상|수여|시상|표창|감사패|장관상|아름다운학교대상|경영대상|부고|사설\]|주가|증시|종목|^\[?(인사|포토|사진|동정)\]|사진 출처|보도자료\s*$/.test(t)||
 /블로그|blog|^https?:/i.test(a.source_name||''))return -1;
 if(a.desk_link&&!/수업|교원|교사|학교|교육|돌봄|급식|대학|학생|진로|입시|수능|늘봄|교실|학부모|초등|학습|캠퍼스|청소년|대입|고교|학술|유치원/.test(t)&&!esg.test(t)&&!ai.test(t))return -1;
 if(ai.test(t))return school.test(t)||/에듀테크/.test(t)?2:-1;
 if(esg.test(t))return 1;
 return school.test(t)?0:-1;
}
function art(a,i){
 if(/부정행위|임용|합격자/.test(a.title))return ['exam','시험·평가'];
 if(i===2&&/교과서|리터러시|디지털/.test(a.title))return ['tablet','AI 수업'];
 if(i===1&&/지속가능발전교육|텃밭/.test(a.title))return ['garden','환경교육'];
 const match=rules.find(([re,key])=>re.test(a.title)&&!(i===2&&['policy','school','exam'].includes(key))&&!(i===1&&key==='policy'));
 if(match)return match.slice(1);
 return [['school','학교 현장'],['forest','지속가능성'],['lab','AI 교육']][i];
}
function figure(a,esc){
 const i=category(a);
 if(i<0)return '';
 return '<figure class="nd-figure"><img src="./assets/desk-'+art(a,i)[0]+'.webp" alt="" loading="lazy"><figcaption>기사 주제를 표현한 AI 생성 이미지</figcaption></figure>';
}
function norm(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'').replace(/초등학교/g,'초').replace(/중학교/g,'중').replace(/고등학교/g,'고').replace(/대학교/g,'대').replace(/뉴스$/,'')}
function sourceKey(a){
 try{
   if(!a.source_url)return '';
   const u=new URL(a.source_url);
   for(const k of [...u.searchParams.keys()])if(/^(utm_|fbclid$|gclid$)/i.test(k))u.searchParams.delete(k);
   u.searchParams.sort();
   return u.origin+u.pathname.replace(/\/$/,'')+u.search;
 }catch{return String(a.source_url||'');}
}
function identity(a){
 const t=norm(a.title);
 const grams=new Set();for(let i=0;i+2<t.length;i++)grams.add(t.slice(i,i+3));
 const notes=window.BnewsBriefs?.get(a.id)?.ids;
 const source=sourceKey(a);
 return {id:a.id,slug:a.slug,source,t,grams,stamp:Date.parse(a.published_at),event:a.press_event||a.event_key||notes?.[0]};
}
function same(a,b){
 if(a.id&&a.id===b.id||a.slug&&a.slug===b.slug||a.source&&a.source===b.source||a.t===b.t||a.event&&a.event===b.event)return true;
 if(Math.abs(a.stamp-b.stamp)>7*864e5)return false;
 let overlap=0;for(const g of a.grams)if(b.grams.has(g))overlap++;
 return overlap>=6&&overlap/Math.min(a.grams.size,b.grams.size)>=.43;
}
function select(items,blocked,now=Date.now()){
 const groups=[[],[],[]],used=blocked.filter(Boolean).map(identity),artUsed=new Set();
 const pool=[],latest=new Map();
 for(const a of items){
   const i=category(a),time=Date.parse(a.published_at);
   if(i<0||!Number.isFinite(time)||time>now||/주식|정부지원사업|부고|동정|광고|사설|결혼|사업설명회|인사발령|임명|취임|부임/.test(a.title))continue;
   const [key,label]=art(a,i);
   const age=(now-time)/36e5;
   const relevance=/학생|학교|수업|교실|교육과정|교사|학습|급식|교원|학부모|동아리|교과서|교육현장|진학|늘봄|독서교육|유치원/.test(a.title);
   const score=(age<72?1000:0)-age*1.6+(relevance?27:0)+(/수업|실천|한마당|캠페인|나눔|돌봄|가이드|안내서|학습|학생자치|무상교육/.test(a.title)?13:0)+(school.test(a.title)?12:0)+(a.official?6:0)-Math.max(0,a.title.length-38)*.55-(/업무협약|협약 체결|방문|찾은|간담회/.test(a.title)?22:0);
   const source=a.source_url||a.id;
   if(!latest.has(source)||time>latest.get(source).time)latest.set(source,{a,i,key,label,score,time});
 }
 pool.push(...latest.values());
 pool.sort((x,y)=>y.score-x.score||String(x.a.id).localeCompare(String(y.a.id)));
 for(const strict of [true,false]){
   for(const item of pool){
     const {a,i,key}=item, group=groups[i];
     if(group.length>=(i?3:5)||artUsed.has(key))continue;
     if(strict&&group.some(x=>x.a.source_name&&x.a.source_name===a.source_name))continue;
     const id=identity(a);
     if(used.some(x=>same(id,x)))continue;
     used.push(id);artUsed.add(key);group.push(item);
   }
 }
 return groups;
}
function markup(groups,esc,url){
 if(!groups.some(g=>g.length))return '';
 const columns=groups.map((group,i)=>{
   if(!group.length)return '';
   const links=group.map(({a,key,label},j)=>{
     const title=!a.auto_source&&Object.hasOwn(specials,a.slug)?specials[a.slug][1]:a.title.replace(/\s*(?:>|»)\s*뉴스.*$/,'');
     const day=new Date(Date.parse(a.published_at)+324e5).toISOString().slice(0,10);
     const pic=i&&j===0?'<img src="./assets/desk-'+key+'.webp" loading="lazy" decoding="async" width="824" height="301" alt="">':'';
     return '<a class="nd-link" data-scene="'+key+'" href="'+esc(url(a))+'">'+pic+'<span class="nd-meta"><b>'+esc(label)+'</b><span>'+esc(a.auto_source?a.source_name:'아름다운학교신문')+'</span><time datetime="'+day+'">'+day.slice(5).replace('-','.')+'</time></span><h3>'+esc(title)+'</h3></a>';
   }).join('');
   return '<section class="nd-col"><h2><button type="button" data-reader-topic="'+beats[i]+'" aria-label="'+names[i]+' 더 보기">'+names[i]+'<span aria-hidden="true"> →</span></button></h2>'+links+'</section>';
 }).join('');
 return '<section class="nd-desk" id="news-desk" aria-label="분야별 주요 기사"><div class="nd-columns">'+columns+'</div><p class="nd-credit">대표 이미지는 기사 주제를 표현한 AI 생성 이미지입니다.</p></section>';
}
window.BnewsDesk={select,markup,figure,category,beats};
})();