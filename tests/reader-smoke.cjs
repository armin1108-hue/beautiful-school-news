const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),paper=root;
(async()=>{let checks=0;const errors=[],writes=[];const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});fs.mkdirSync(path.join(root,'work/redesign'),{recursive:true});
try{for(const width of [1440,768,390,320]){
 const c=await b.newContext({viewport:{width,height:width>800?1080:844},isMobile:width<500,hasTouch:width<500});
 await c.route('**/*',r=>{const req=r.request(),u=new URL(req.url());if(!['GET','HEAD'].includes(req.method())){if(u.pathname.endsWith('/rpc/bs_news_request')&&['public_list','context'].includes(req.postDataJSON().p_action))return r.continue();writes.push(u.pathname);return r.fulfill({status:403,json:{code:'42501',message:'Read-only preview'}});}return r.continue();});
 const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 if(width===1440||width===390){await p.goto('https://www.school1004.net/news/');await p.waitForTimeout(900);await p.screenshot({path:path.join(root,'work/redesign','before-'+width+'.png')});}
 await c.route('https://www.school1004.net/news/**',r=>{const u=new URL(r.request().url()),suffix=u.pathname.slice(6)||'index.html';const local=path.join(paper,suffix);if(!fs.existsSync(local)||fs.statSync(local).isDirectory())return r.continue();return r.fulfill({path:local,contentType:{'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'}[path.extname(local)]||'application/octet-stream'});});
 await p.goto('https://www.school1004.net/news/');await p.locator('#readerRoot .reader-cover').waitFor();await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));checks++;
 assert(await p.locator('.reader-header').isVisible());assert(!await p.locator('.modtabs').isVisible());checks+=2;
 assert.equal(await p.locator('.reader-cover').count(),1);assert.equal(await p.locator('.reader-headlines article').count(),3);checks+=2;
 await p.screenshot({path:path.join(root,'work/redesign','home-'+width+'.png')});await p.screenshot({path:path.join(root,'work/redesign','home-full-'+width+'.png'),fullPage:true});
 await p.locator('#readerSearchToggle').click();await p.locator('#readerSearchInput').fill('없는주제확인용키워드');await p.locator('#readerSearchForm button[type=submit]').click();await p.getByText('조건에 맞는 기사가 없습니다',{exact:true}).waitFor();checks++;await p.locator('#readerReset').click();
 await p.locator('#readerSearchInput').fill('학교');await p.locator('#readerSearchForm button[type=submit]').click();assert(await p.locator('.reader-row').count()>0);checks++;
 await p.locator('#readerSearchClose').click();await p.locator('[data-reader-section="전체"]').click();
 const firstSave=p.locator('.reader-cover [data-reader-save]');const savedId=await firstSave.getAttribute('data-reader-save');await firstSave.click();assert.equal(await p.locator('.reader-cover [data-reader-save]').getAttribute('aria-pressed'),'true');checks++;
 await p.locator('#readerSaved').click();assert.equal(await p.locator('.reader-row').count(),1);checks++;await p.reload();await p.locator('.reader-cover').waitFor();assert.equal(await p.locator('.reader-cover [data-reader-save]').getAttribute('aria-pressed'),'true');checks++;
 await p.locator('#readerSaved').click();await p.locator('[data-reader-save="'+savedId+'"]').click();await p.getByText('저장한 기사가 없습니다',{exact:true}).waitFor();checks++;await p.locator('#readerReset').click();
 const href=await p.locator('.reader-cover h2 a').getAttribute('href');await p.locator('.reader-cover h2 a').click();await p.locator('.reader-body').waitFor();assert(p.url().includes('#'));checks++;
 const initial=await p.locator('.reader-body').evaluate(el=>getComputedStyle(el).fontSize);await p.locator('#readerFontUp').click();assert.notEqual(await p.locator('.reader-body').evaluate(el=>getComputedStyle(el).fontSize),initial);checks++;
 await p.evaluate(()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.reviewCopied=text;}},configurable:true});});await p.locator('#readerShare').click();assert((await p.evaluate(()=>window.reviewCopied)).startsWith('https://www.school1004.net/news/#'));checks++;
 await p.screenshot({path:path.join(root,'work/redesign','article-'+width+'.png')});await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForFunction(()=>Number(document.querySelector('#readerProgress').getAttribute('aria-valuenow'))===100);checks++;
 await p.goBack();await p.locator('.reader-cover').waitFor();checks++;
 await p.locator('[data-reader-section="아름다운학교TV"]').click();await p.locator('.tv-station').waitFor();assert.equal(new URL(p.url()).hash,'#tv');checks++;
 await p.locator('[data-reader-section="전체"]').click();await p.locator('.reader-cover').waitFor();checks++;
 await p.locator('[data-reader-section="ESG·지속가능"]').click();assert(await p.locator('.reader-row').count()>0);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));checks+=2;
 if(width===1440||width===390){
  await p.locator('.reader-services [data-reader-tool="portal"]').click();await p.locator('.reader-cover').waitFor();
  assert.equal(await p.locator('.reader-services button:visible').count(),5);checks++;
  await p.locator('.reader-ai summary').click();assert(await p.locator('.reader-ai ol').isVisible());checks++;
  await p.locator('[data-reader-audience="organization"]').click();assert((await p.locator('.reader-supportbox .reader-primary').getAttribute('href')).endsWith('/institution-inquiry.html'));assert((await p.locator('.reader-supportbox .reader-text-link').getAttribute('href')).endsWith('#corporate'));checks+=2;
  await p.locator('[data-reader-audience="personal"]').click();assert((await p.locator('.reader-supportbox .reader-primary').getAttribute('href')).endsWith('/membership.html'));checks++;
  await p.locator('#readerCharter > summary').click();assert((await p.locator('#readerCharterContent').innerText()).length>100);checks++;
  await p.locator('.reader-services [data-reader-tool="research"]').click();await p.locator('#qinput').fill('탄소중립');await p.locator('#qform button').click();await p.locator('#researchResult [data-open]').first().click();await p.locator('.reader-body').waitFor();checks++;
  await p.locator('#readerMark').click();assert.equal(await p.locator('#readerMark').getAttribute('aria-pressed'),'true');checks++;
  await p.locator('.reader-services [data-reader-tool="newsroom"]').click();assert.equal(await p.locator('#levelBox .lvl').count(),4);checks++;
  for(const level of [1,2,3,4]){await p.locator('[data-lvl="'+level+'"]').click();assert.equal(await p.locator('[data-lvl="'+level+'"]').getAttribute('aria-pressed'),'true');checks++;}
  await p.locator('#sampleBtn').click();await p.locator('#genBtn').click();await p.locator('#notebookBlock').waitFor();checks++;
  for(const tab of ['info','csv','ppt','comic']){await p.locator('[data-nbtab="'+tab+'"]').click();assert((await p.locator('#nbPanel').innerText()).length>30);checks++;}
  assert.equal(await p.locator('#geminiBtn').count(),1);assert.equal(await p.locator('#publishBtn').innerText(),'공식 기사 작성·제출하기');checks+=2;
  await p.locator('.reader-services [data-reader-tool="ingest"]').click();assert(await p.locator('#ingestBtn').isVisible());assert((await p.locator('#sourceList').innerText()).length>100);checks+=2;
  await p.locator('.reader-services [data-reader-tool="support"]').click();assert(await p.locator('#view-support').isVisible());assert(await p.locator('#view-support a[href*="institution-inquiry"]').count()>0);checks+=2;
  await p.locator('.reader-services [data-reader-tool="portal"]').click();await p.locator('.reader-cover').waitFor();checks++;
  await p.locator('.reader-services [data-reader-tool="newsroom"]').click();await p.locator('#publishBtn').click();await p.waitForURL('**/news/write.html?from=ai');assert((await p.evaluate(()=>JSON.parse(sessionStorage.getItem('school-news.compose-transfer.v1')).payload.body)).length>200);checks++;
 }
 await c.close();
}
assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);console.log(JSON.stringify({readerChecks:checks,failures:0,widths:[1440,768,390,320],screens:'work/redesign',productionWrites:0}));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
