// Local desk: untrusted feed text is data only. Never fetch arbitrary feed URLs here.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'data/desk.json');
const desk=JSON.parse(fs.readFileSync(out));
const manual=require('../data/external-briefs');
const feed=require('../data/auto-news.json');
const indexed=new Map(feed.items.map(a=>[a.id,a]));
const compare=require('./check-figures.cjs');
const conflicts=new Set(compare(feed.items).flat().map(x=>x.id));
const day=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10).replaceAll('-','');
const numbers=text=>text.replace(/(\d),(?=\d{3})/g,'$1').match(/\d+(?:\.\d+)?/g)||[];
const clean=(s,min,max)=>typeof s==='string'&&s.trim().length>=min&&s.length<=max&&!/[<>\u0000-\u001f]|https?:/i.test(s);
function validate(entries){
  const ids=new Set(manual.keys());
  const photos=new Set([...manual.values()].map(n=>n.image).filter(Boolean));
  for(const n of entries){
    assert(Array.isArray(n.ids)&&n.ids.length&&new Set(n.ids).size===n.ids.length,'Invalid group');
    for(const id of n.ids){
      assert(indexed.has(id)&&!ids.has(id),'Unknown or repeated article: '+id);
      ids.add(id);
    }
    const u=new URL(n.href);
    assert(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&/^[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname)&&!u.hostname.endsWith('.local')&&u.hostname!=='news.google.com','Direct public evidence URL required');
    assert(clean(n.label,2,90)&&clean(n.summary,36,520)&&clean(n.meaning,32,440),'Missing or unsafe copy');
    if(n.scope)assert(clean(n.scope,10,300));
    if(n.image){
      assert(/^desk-\d{8}\.jpg$/.test(n.image)&&!photos.has(n.image)&&clean(n.caption,8,100),'One photo per day');
      const file=path.join(root,'assets/photos',n.image);
      assert(fs.statSync(file).size<650000&&fs.readFileSync(file).readUInt16BE(0)===0xffd8,'Use optimized JPEG');
      photos.add(n.image);
    }
  }
  return {ids,photos};
}
function checkNew(batch){
  assert(Array.isArray(batch)&&batch.length>0&&batch.length<=30);
  const accepted=[];
  for(const n of batch){
    assert(n.checked===true&&n.ids.every(id=>indexed.has(id)&&!conflicts.has(id)),'Review required: conflicting figures or missing evidence');
    const titles=n.ids.map(id=>indexed.get(id).title).join(' ');
    const stamps=n.ids.map(id=>Date.parse(indexed.get(id).published_at));
    assert(Math.max(...stamps)-Math.min(...stamps)<=72*3600000,'Confirm separate reporting dates');
    const values=new Set(numbers(titles+' '+(n.verifiedFigures||'')));
    assert(numbers([n.summary,n.meaning,n.scope].join(' ')).every(x=>values.has(x)),'Unconfirmed number');
    const {ids,summary,meaning,label,href,scope,image,caption}=n;
    if(image)assert(image==='desk-'+day()+'.jpg'&&!/자살|자해|범죄|성폭력|피해자|살인|사망|추모|혐의|학대/.test(titles),'Ineligible photo');
    accepted.push({ids,summary,meaning,label,href,scope,image,caption,generated:true});
  }
  validate([...desk.entries,...accepted]);
  return accepted;
}
function pending(){
  const {ids,photos}=validate(desk.entries);
  const recent=feed.items.filter(a=>!ids.has(a.id)&&Date.parse(feed.updated_at)-Date.parse(a.published_at)<72*3600000);
  const date=day();
  const queue=recent.filter(a=>!conflicts.has(a.id));
  return {date,photoAvailable:!photos.has('desk-'+date+'.jpg'),pending:queue.length,
    review:recent.filter(a=>conflicts.has(a.id)),articles:queue.slice(0,30).map(({id,source_name,published_at,title})=>({id,source_name,published_at,title}))};
}
module.exports={pending,checkNew,validate};
if(require.main===module){
  if(process.argv[2]==='publish'){
    const accepted=checkNew(JSON.parse(fs.readFileSync(process.argv[3],'utf8')));
    const next={revision:new Date().toISOString(),entries:[...accepted,...desk.entries]};
    fs.writeFileSync(out+'.tmp',JSON.stringify(next,null,2)+'\n');
    fs.renameSync(out+'.tmp',out);
    console.log('Ready for publication:',accepted.length);
  }else console.log(JSON.stringify(pending(),null,2));
}
