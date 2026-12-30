const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const seedContext={};vm.runInNewContext(fs.readFileSync('data/bnews-data.js','utf8'),seedContext);
const seed=seedContext.BNEWS_SEED;assert(seed.articles.length>=74);
assert.equal(new Set(seed.articles.map(a=>a.slug)).size,seed.articles.length);
assert(seed.articles.some(a=>a.slug==='award-2026-ceremony'&&a.photo));
const events={};let renders=0;const ctx={location:{hostname:'www.school1004.net'},window:{BNEWS_SEED:seed,BnewsReader:{render(){renders++}}},document:{addEventListener:(n,cb)=>{events[n]=cb}}};
vm.runInNewContext(fs.readFileSync('assets/news-card-image.js','utf8'),ctx);
const I=ctx.window.BnewsCardImage;
const legacy=seed.articles.filter(a=>a.photo);
assert.equal(legacy.filter(a=>I.resolve(a).kind==='existing_published_image').length,15);
const contribution=legacy.find(a=>a.slug==='contribution-badges-2026');
assert.equal(I.resolve(contribution).kind,'editorial_graphic');
assert(!I.hasPhoto({...contribution,slug:'not-this-story'}));
for(const a of legacy){assert(I.hasPhoto(a));assert(fs.existsSync(a.photo));assert(I.markup(a).includes('/news/'+a.photo));assert(!I.markup(a).includes('reference-category'));assert(!I.hasPhoto({...a,photo:'https://unknown.example/photo.jpg'}))}
for(const a of seed.articles.filter(a=>!a.photo)){assert(!I.hasPhoto(a));assert.equal(I.markup(a),'')}
let a={section:'ESG·지속가능',source_type:'external',event_key:'test',image:{kind:'actual_event',src:'assets/reviewed-test.jpg',alt:'Fixture',caption:'Verified fixture',credit:'Fixture',sha256:'a'.repeat(64),rights:{status:'verified',public_use:true,proof_ref:'fixture'},visual_review:{status:'verified',event_match:true},reference_for:'event:test',private_data:'none'}};
assert(I.hasPhoto(a));assert(I.markup(a).includes('/news/assets/reviewed-test.jpg'));assert(!I.hasPhoto({...a,image:{...a.image,src:'assets/reference-category/sustainability.svg'}}));assert(!I.hasPhoto({...a,image:{...a.image,reference_for:'event:other'}}));assert(!I.hasPhoto({...a,image:{...a.image,src:'https://unknown.example/test.jpg'}}));
const host={dataset:{newsSource:a.image.src},hidden:false};const img={tagName:'IMG',closest:()=>host,hidden:false};events.error({target:img});assert(host.hidden&&img.hidden);assert(!I.hasPhoto(a));assert.equal(I.markup(a),'');assert.equal(renders,1);events.error({target:img});assert.equal(renders,1);
const data=JSON.parse(fs.readFileSync('data/auto-news.json','utf8'));const eligible=data.items.filter(x=>I.hasPhoto({...x,source_type:'external'}));for(const item of eligible){assert.equal(item.image.kind,'actual_event');assert(fs.existsSync(item.image.src))}assert(data.items.length>=2615);const reader=fs.readFileSync('assets/reader.js','utf8');assert(reader.includes('filter(a=>window.BnewsCardImage.hasPhoto(a))'));assert(reader.includes('window.BnewsCardImage.hasPhoto(a)&&a.id!==lead'));
console.log('PASS exact legacy 15, no public placeholders, real-photo admission, canonical paths, broken photo suppression; archive '+data.items.length+', displayed eligible auto '+eligible.length);
