const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require('playwright');
const base='https://www.school1004.net/news/';
const live=process.env.IMPACT_LIVE==='1';
const source=path.resolve(__dirname,'..');
const profiles=require('../data/bnews-data').articles;
const errors=[];

async function test(browser,width){
  const p=await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
  await p.emulateMedia({reducedMotion:width===320?'reduce':'no-preference'});
  p.setDefaultTimeout(12000);
  p.on('pageerror',error=>errors.push(error.message));
  await p.route('**/*',route=>{
    const req=route.request();
    const u=new URL(req.url());
    if(live) {
      if(req.method()==='GET'||(u.pathname.endsWith('/rpc/bs_news_request')&&['public_list','context'].includes(req.postDataJSON().p_action)))return route.continue();
      return route.abort();
    }
    if(process.env.SITE_PUBLIC&&u.pathname==='/assets/images/hero/school-tradition-eco-v2.webp')
      return route.fulfill({path:path.join(process.env.SITE_PUBLIC,u.pathname)});
    if(!req.url().startsWith(base))return route.abort();
    if(width===414&&u.pathname.endsWith('/auto-news.json'))return route.abort();
    const file=path.join(source,u.pathname.slice(6)||'index.html');
    return fs.existsSync(file)?route.fulfill({path:file}):route.abort();
  });
  await p.goto(base,{waitUntil:'domcontentloaded'});
  const missing=!live&&width===414;
  await p.waitForSelector(missing?'#metric-paper':'#metric-media');
  await p.evaluate(()=>document.fonts.ready);
  const metrics=await p.locator('.impact-metrics strong').allTextContents();
  assert.equal(+metrics[0],profiles.filter(a=>a.source_type==='bnews').length+await p.evaluate(()=>BnewsReader.state.official.length));
  assert.deepEqual(metrics.slice(1,3),['17','11']);
  assert.equal(metrics.length,missing?3:4);
  assert.equal(await p.locator('.atlas-plot button').count(),17);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert(await p.evaluate(()=>document.querySelector('.reader-feature').getBoundingClientRect().top<document.querySelector('.reader-tv-shelf').getBoundingClientRect().top));
  const labels=await p.locator('.atlas-plot button').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
  for (const [i,a] of labels.entries())for(const b of labels.slice(i+1)){
    assert(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top,'overlap: '+width+' '+i);
  }
  await p.click('#jump-atlas');
  if(width===390||width===1440||width===320){
    if(width!==320)await p.waitForSelector('.impact-value i:not(:empty)',{state:'attached',timeout:2500});
    await p.waitForTimeout(width===320?250:1150);
    assert.equal(await p.locator('.impact-value i:not(:empty)').count(),0);
    assert(await p.locator('.impact-icon svg').evaluateAll(nodes=>nodes.length===4&&nodes.every(n=>n.getBBox().width>0)));
    assert.deepEqual(await p.locator('.impact-value strong').allTextContents(),metrics);
    assert(await p.locator('.impact-metrics button').evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+1)));
  }
  assert(await p.evaluate(()=>document.querySelector('#school-impact').getBoundingClientRect().top>=document.querySelector('.reader-bar').getBoundingClientRect().bottom-1));
  if ([390,1440].includes(width)){
    await p.waitForTimeout(550);
    await p.screenshot({path:'/tmp/news-impact-'+width+'.jpg'});
  }
  const links=p.locator('#impact-stories li a');
  await p.click('#region-경북');
  assert.equal(await links.count(),4);
  await p.selectOption('#atlas-select','강원');
  assert.equal(await links.count(),0);
  assert.match(await p.innerText('.impact-note'),/아직/);
  await p.click('#metric-regions');
  assert.equal(await links.count(),5);
  if(width===390||width===1440) {
    for(const [i,key] of ['paper','schools','regions','media'].entries()){
      await p.click('#metric-'+key);
      while(await p.locator('#impact-more').getAttribute('data-collapse')==='false')await p.click('#impact-more');
      const urls=await links.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
      assert.equal(new Set(urls).size,+(key==='regions'?metrics[1]:metrics[i]));
      if(key==='schools')assert(urls.every(h=>profiles.some(a=>'#'+a.slug===h&&a.body)));
      if(key==='media')assert(urls.every(h=>h.startsWith('#external-')));
      await p.click('#impact-more');
      assert.equal(await links.count(),5);
    }
    await p.click('#region-경북');
    await links.first().click();
    await p.waitForSelector('.reader-body');
    assert(p.url().endsWith('#giseong-elem-uljin'));
    await p.goBack();
    await p.waitForSelector('#school-impact');
    assert.equal(await links.count(),4);
    if(!live){
      await p.evaluate(()=>BnewsReader.setOfficial([{title:'승인 기사',summary:'학교',byline:'기자',section:'학교',published_at:'2027-01-01',id:'test'}]));
      assert.equal(+(await p.innerText('#metric-paper strong')),+metrics[0]+1);
      assert.match(await p.getAttribute('.reader-headlines h3 a','href'),/article.html\?id=test/);
    }
  }
  console.log('PASS',width,metrics.join('/'));
  await p.close();
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  try{
    for(const w of live?[390,1440]:[320,360,375,390,414,768,820,1024,1100,1440])await test(b,w);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
