const assert=require('node:assert/strict');
const fs=require('node:fs');
const articles=require('../data/auto-news.json').items;
const notes=globalThis.BnewsBriefs=require('../data/external-briefs');
const {read,image}=require('../assets/brief');
const compare=require('../scripts/check-figures.cjs');
const frames=new Set();
let images=0,scope=0,custom=0;
for(const a of articles){
 const b=read(a),photo=image(a.title);
 assert(b.summary||b.details.some(([k,v])=>v.trim()));
 assert(b.meaning.length>24);
 if(b.summary)custom++;
 if(b.scope)scope++;
 for(const link of [b.href,b.totalSource].filter(Boolean))assert.equal(new URL(link).protocol,'https:');
 if(photo){
  assert(fs.existsSync(require('node:path').join(__dirname,'..',photo.src)));
  frames.add(photo.src+photo.position);images++;
 }
}
assert.equal(frames.size,8);
const seocheon=articles.filter(a=>/서천.*지진/.test(a.title)&&a.published_at.startsWith('2026-12-23'));
assert(seocheon.length>=8);
for(const a of seocheon){
 const b=notes.get(a.id);
 assert.match(b.scope,/675곳.*4곳.*679곳/);
 assert(b.totalSource);
}
const sample=(n,name='발표',key='moe')=>({id:name,source_name:name,source_key:key,title:'교육부 학교 태양광 설비 설치 '+n,published_at:'2026-12-24T01:00:00Z'});
assert.equal(compare([sample('3천907곳'),sample('3,907개교','신문')]).length,0);
assert.equal(compare([sample('3천907곳'),sample('4459개교','신문')]).length,1);
assert.equal(compare([sample('3천907곳'),sample('4459개교','신문','goe')]).length,0);
assert.equal(compare([sample('1조1천584억원'),sample('1조1584억원','신문')]).length,0);
assert.equal(image('학교폭력 피해자 지원을 위한 학생회 회의'),null);
console.log({articles:articles.length,custom,images,scope,frames:frames.size});
