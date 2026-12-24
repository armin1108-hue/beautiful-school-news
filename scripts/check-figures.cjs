// Flag candidates for editorial review. A different number is not by itself an error.
const feed = require('../data/auto-news.json').items;
const day = 86400000;
const figures = /(?<![\d.,])(\d+(?:,\d{3})*(?:\.\d+)?(?:[조만천]\s?\d+)*[만천]?)\s*(개교|곳|명|건|%|억원|개국|학급|가구|기관)/g;
function normalize(n, unit){
  const number = n.replaceAll(',','').replace(/\s/g,'');
  const [whole,rest] = number.includes('조') ? number.split('조') : ['0',number];
  const [high,low] = rest.includes('만') ? rest.split('만') : ['0',rest];
  const [thousands,ones] = low.includes('천') ? low.split('천') : ['0',low];
  return Number(whole)*(unit==='억원'?10000:1e12)+Number(high)*10000+Number(thousands)*1000+Number(ones);
}
function candidates(rows) {
  const groups = new Map(), results = [];
  for (const item of rows.slice().sort((a,b)=>Date.parse(a.published_at)-Date.parse(b.published_at))) {
    const words = new Set(item.title.replace(/\d[\d,.]*/g,' ').match(/[가-힣A-Za-z]{2,}/g));
    const values = new Map();
    for(const [,n,raw] of item.title.matchAll(figures)){
      const unit=raw==='개교'||raw==='개소'?'곳':raw;
      if(!values.has(unit))values.set(unit,new Set());
      values.get(unit).add(normalize(n,unit));
    }
    const time = Date.parse(item.published_at);
    for(const [unit,nums] of values){
      const prior = (groups.get(unit)||[]).filter(r=>time-r.time<=3*day);
      for(const r of prior){
        if(r.item.source_name===item.source_name||r.item.source_key!==item.source_key)continue;
        if([...nums].some(n=>r.nums.has(n)))continue;
        let shared=0;
        for(const word of words)if(r.words.has(word))shared++;
        if(![...words].some(w=>r.words.has(w)&&!['교육부','대학생','만명','억원','지원','내년','올해','발표','운영','투입'].includes(w)))continue;
        if(shared>=3 && shared>=Math.min(words.size,r.words.size)*0.48)results.push([r.item,item]);
      }
      prior.push({item,words,time,nums});
      groups.set(unit,prior);
    }
  }
  return [...new Map(results.map(pair=>[pair.map(x=>x.id).join('|'),pair])).values()];
}
module.exports=candidates;
if(require.main===module){
  const notes=require('../data/external-briefs');

  const pairs=candidates(feed).filter(([a,b])=>{
    const note=notes.get(a.id);
    return !note?.scope||note!==notes.get(b.id);
  });
  console.log('수치 대조 후보 (집계 범위·기준일을 원문에서 확인):',pairs.length);
  for(const pair of pairs)console.log(pair.map(a=>a.id).join(' / '));
}
