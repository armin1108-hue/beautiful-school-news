const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const events={};const context={window:{},document:{addEventListener:(name,cb,capture)=>{events[name]=cb;assert.equal(capture,true)}}};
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
console.log('PASS six categories, unverified legacy URL, invalid path, verified local scope, mismatch, one-shot onerror');
