const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const seedContext={};vm.runInNewContext(fs.readFileSync('data/bnews-data.js','utf8'),seedContext);
const seed=seedContext.BNEWS_SEED;assert.equal(seed.articles.length,73);
const events={};const context={window:{BNEWS_SEED:seed},document:{addEventListener:(name,cb,capture)=>{events[name]=cb;assert.equal(capture,true)}}};
vm.runInNewContext(fs.readFileSync('assets/news-card-image.js','utf8'),context);
const I=context.window.BnewsCardImage;
const manifest=JSON.parse(fs.readFileSync('assets/reference-category/manifest.json','utf8'));
for(const [section,expected] of Object.entries(manifest)){
  const a={section,photo:'https://unverified.example/image.jpg'};
  const x=I.resolve(a);assert.equal(x.src,expected.src);assert.equal(x.caption,expected.caption);
  const html=I.markup(a);assert(html.includes(expected.src));assert(html.includes(expected.alt));assert(html.includes(expected.caption));assert(!html.includes('unverified.example'));
  assert(fs.existsSync(expected.src));
}
let a={section:'ESG·지속가능',source_type:'external',event_key:'test',image:{kind:'actual_event',src:'https://unverified.example/foo.jpg'}};
assert.equal(I.resolve(a).kind,'category_reference');
a.image.src='assets/../test.jpg';assert.equal(I.resolve(a).kind,'category_reference');
a.image={kind:'actual_event',src:'assets/reviewed-test.jpg',alt:'Fixture',caption:'Verified fixture',credit:'Fixture',sha256:'a'.repeat(64),rights:{status:'verified',public_use:true,proof_ref:'fixture'},visual_review:{status:'verified',event_match:true},reference_for:'event:test',private_data:'none'};
assert.equal(I.resolve(a).kind,'actual_event');
a.image.reference_for='event:other';assert.equal(I.resolve(a).kind,'category_reference');
const f=I.fallback(a), caption={textContent:''}, host={dataset:{newsFallback:f.src,newsFallbackAlt:f.alt,newsFallbackCaption:f.caption},querySelector:()=>caption,classList:{add:x=>assert.equal(x,'image-gate-error')}};
const img={tagName:'IMG',dataset:{},closest:()=>host};
events.error({target:img});assert.equal(img.src,'./'+f.src);assert.equal(img.alt,f.alt);assert.equal(caption.textContent,f.caption);
events.error({target:img});assert.equal(caption.textContent,'이미지 오류 · 편집 확인 필요');
const originals=seed.articles.filter(a=>a.photo), missing=seed.articles.filter(a=>!a.photo);
assert.equal(originals.length,15);assert.equal(missing.length,58);
for(const a of originals){
 const result=I.resolve(a);assert.equal(result.kind,'existing_published_image');assert.equal(result.src,a.photo);assert.equal(result.alt,a.photo_alt);assert.equal(result.caption,a.photo_caption);
 assert.equal(result.credit,'기존 게시 이미지 · 사용권 재검증 미완료');assert(fs.existsSync(a.photo));assert(!I.markup(a).split('class="news-card-image-caption">')[1].includes('실제 사건 사진 아님'));
 assert.equal(I.resolve({...a,source_type:'external'}).kind,'category_reference');
 assert.equal(I.resolve({...a,photo:'https://unverified.example/image.jpg'}).kind,'category_reference');
 assert.equal(I.resolve({...a,slug:'spoof'}).kind,'category_reference');
 assert.equal(I.resolve({...a,photo_caption:'spoof'}).kind,'category_reference');
}
for(const a of missing)assert.equal(I.resolve(a).kind,'category_reference');
const data=JSON.parse(fs.readFileSync('data/auto-news.json','utf8'));
for(const a of data.items) {
 const x=I.resolve({...a,source_type:'external'});
 assert(x.src);assert(['category_reference','actual_event','licensed_reference','original_reference','ai_reference'].includes(x.kind));
}
console.log('PASS 15 exact existing local images + 58 seed gaps + '+data.items.length+' collected cards; original caption/alt, spoof/hotlink denied');
console.log('PASS six categories, unverified legacy URL, invalid path, verified local scope, mismatch, one-shot onerror');
