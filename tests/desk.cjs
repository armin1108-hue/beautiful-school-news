const assert=require('node:assert/strict');
const {checkNew,validate,pending}=require('../scripts/desk.cjs');
const desk=require('../data/desk.json');
const manual=require('../data/external-briefs');
const q=pending();
const {ids}=validate(desk.entries);
assert(q.articles.every(row=>!ids.has(row.id)));
assert(q.articles.length<=30);
assert(manual.get('external-d2ad4a117879a0fb8c2b').image);
if(q.articles.length){
 const candidate={ids:[q.articles[0].id],checked:true,href:'https://example.org/news',label:'검증용 공개 자료',summary:'수업 자료를 준비하는 과정과 함께 학교 안에서 학생이 직접 참여하는 프로그램을 소개합니다.',meaning:'학생이 주제를 고르고 서로의 결과물을 살펴보는 과정을 수업에 적용할 수 있습니다.'};
 assert.equal(checkNew([candidate]).length,1);
 for(const patch of [{href:'javascript:alert(1)'},{href:''},{checked:false},{ids:['unknown']},{image:'../private.jpg'},{summary:candidate.summary+' 999937명'},{ids:[desk.entries[0].ids[0]]}]){
  assert.throws(()=>checkNew([{...candidate,...patch}]));
 }
 assert.throws(()=>checkNew([candidate,candidate]));
}
console.log('PASS desk: input, source, number, duplicate, photo guardrails');
