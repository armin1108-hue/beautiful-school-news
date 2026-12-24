const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require('playwright');
const profiles=require('../data/bnews-data').articles;
const base='https://www.school1004.net/news/';
const live=process.env.IMPACT_LIVE==='1';
async function test(b,width){
  const p=await b.newPage({viewport:{width,height:900},isMobile:width<500,serviceWorkers:'block'});
  const errors=[],posts=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  const slug=profiles[0].slug;
  let data={start:'2026-12-17',day:'2026-12-24',daily:[12,10,8,9,16,15,25].map((visitors,i)=>({day:'2026-12-'+(18+i),visitors})),visits:100,views:{[slug]:8,[profiles[1].slug]:3}};
  await p.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url());
    if(u.pathname==='/api/news-stats'&&req.method()==='POST'){
      posts.push(req.postDataJSON().article);
      if(live)return r.abort();
      if(data.views&&posts.at(-1)===slug)data.views[slug]++;
    }
    if(live){
      if(req.method()==='GET'||(u.pathname.endsWith('/rpc/bs_news_request')&&['public_list','context'].includes(req.postDataJSON().p_action)))return r.continue();
      return r.abort();
    }
    if(u.pathname==='/api/news-stats')return r.fulfill({json:width===320?{day:data.day,start:data.start,withheld:true}:data});
    if(u.pathname==='/assets/js/news-stats.js'){
      // Enable the client only in this fully intercepted offline fixture.
      return r.fulfill({contentType:'application/javascript',body:fs.readFileSync(process.env.STATS_JS,'utf8').replace('!navigator.webdriver','true')});
    }
    if(!req.url().startsWith(base))return r.abort();
    const file=path.resolve(__dirname,'..',u.pathname.slice(6)||'index.html');
    return fs.existsSync(file)?r.fulfill({path:file}):r.abort();
  });
  const response=p.waitForResponse(r=>r.url().endsWith('/api/news-stats'));
  await p.goto(base,{waitUntil:'domcontentloaded'});
  data=await (await response).json();
  if(data.withheld){
    await p.waitForSelector('#metric-schools');
    if(!live){
      await p.waitForTimeout(350);
      assert.deepEqual(posts,[null]);
    }
    assert.equal(await p.locator('#readership:visible,[data-news-views]:visible').count(),0);
    assert.deepEqual(errors,[]);
    if(!live){
      await p.evaluate(slug=>location.hash=slug,slug);
      await p.waitForSelector('.reader-body');
      await p.waitForTimeout(3400);
      assert.deepEqual(posts,[null,slug]);
      assert.equal(await p.locator('[data-news-views]:visible').count(),0);
    }else assert.deepEqual(posts,[]);
    console.log('PASS',width,'withheld');
    await p.close();
    return;
  }
  await p.waitForSelector('#readerRoot [data-news-views]:not([hidden])',{state:'attached'});
  if(live&&(data.visits<100||Date.parse(data.day)-Date.parse(data.start)<604800000)){
    assert(await p.isVisible('#school-impact'));
    assert.equal(await p.locator('#readership:visible,[data-news-views]:visible').count(),0);
    assert.deepEqual(posts,[]);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'collection active, front page totals withheld');
    await p.close();
    return;
  }
  await p.waitForSelector('#readership');
  if(!live){
    const show=detail=>p.evaluate(detail=>document.dispatchEvent(new CustomEvent('news:stats',{detail})),detail);
    for(const override of [{start:'2026-12-18'},{visits:99}]){
      await show({...data,...override});
      assert.equal(await p.locator('#readership:visible,[data-news-views]:visible').count(),0);
    }
    await show(data);
    assert(await p.isVisible('#readership'));
    assert(await p.isVisible('.reader-cover [data-news-views]'));
  }
  await p.evaluate(()=>document.fonts.ready);
  const metrics=await p.locator('.reach-metrics strong').allTextContents();
  assert.deepEqual(metrics.map(t=>Number(t.replaceAll(',',''))),[data.daily.at(-1).visitors,data.visits,Object.values(data.views).reduce((a,b)=>a+b,0)]);
  assert.equal(await p.isVisible('.reach-trend'),data.daily.length>1);
  if(!live)assert.equal(await p.locator('#reach-list a').count(),2);
  await p.locator('#readership').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY-80));
  await p.waitForTimeout(550);
  await p.screenshot({path:'/tmp/'+(live?'live':'fixture')+'-reach-'+width+'.jpg'});
  await p.click('.reach-top button');
  assert.equal(await p.locator('#reach-list a').count(),profiles.length+await p.evaluate(()=>BnewsReader.state.official.length));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(!live&&width===390){
    const link=p.locator('#reach-list a').first();
    await link.click();
    await p.waitForSelector('.reader-body');
    await p.waitForTimeout(1000);
    assert.deepEqual(posts,[null]);
    await p.waitForSelector('.reader-meta [data-news-views]:text("조회 9회")');
    await p.goBack();
    await p.waitForSelector('#readership');
    assert.equal(await link.locator('b').innerText(),'9회');
    await link.click();
    await p.waitForTimeout(3300);
    assert.deepEqual(posts,[null,slug]);
  }
  if(live)assert.deepEqual(posts,[]);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,metrics);
  await p.close();
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  try{for(const w of live?[390,1440]:[320,1440,390])await test(b,w)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
