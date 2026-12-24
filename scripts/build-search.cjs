// Rebuild after publishing or correcting newsroom stories: node scripts/build-search.cjs
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const articles=require('../data/bnews-data').articles.filter(a=>a.source_type==='bnews'&&a.body&&!a.preview);
const base='https://www.school1004.net/news/';
const brand='아름다운학교신문';
const output=path.join(root,'story');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=a=>base+'story/'+a.slug+'.html';
const summary=a=>a.dek||a.summary?.[0]||a.body.split('\n')[0].slice(0,150);
const publisher={'@type':'NewsMediaOrganization','@id':base+'#publisher',name:brand,url:base};
const lead=base+'assets/photos/lead.jpg';
fs.mkdirSync(output,{recursive:true});
function write(file,url,title,desc,photo,schema,content){
  const html=`<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${brand}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${schema['@type']==='NewsArticle'?'article':'website'}">
<meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="${brand}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${esc(photo||lead)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="${brand}" href="${base}feed.xml">
<link rel="icon" href="../assets/icon.svg"><link rel="stylesheet" href="../assets/story.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...schema}).replaceAll('<','\\u003c')}</script>
</head><body>
<header><a href="../">${brand}</a><nav><a href="./index.html">자체 보도</a><a href="/">운동본부</a></nav></header>
<main>${content}</main>
<footer><a href="../">${brand}</a> · <a href="/">아름다운학교운동본부</a></footer>
<script src="/assets/js/news-stats.js?v=20261224g"></script><script src="../assets/story.js"></script>
</body></html>\n`;
  fs.writeFileSync(path.join(output,file),html);
}
function list(items){
  return '<ul>'+items.map(a=>`<li><a href="./${a.slug}.html"><small>${esc(a.section)} · ${a.published_at}</small>${esc(a.title)}</a></li>`).join('')+'</ul>';
}
for(const a of articles){
  if(!/^[a-z0-9][a-z0-9.-]*$/.test(a.slug)||!/^\d{4}-\d{2}-\d{2}$/.test(a.published_at))throw Error(a.slug);
  const image=a.photo?new URL(a.photo,base).href:null;
  const schema={'@type':'NewsArticle',headline:a.title,description:summary(a),datePublished:a.published_at,
    url:link(a),mainEntityOfPage:link(a),inLanguage:'ko-KR',articleSection:a.section,
    author:{'@type':'Organization',name:a.author,url:base},publisher,...(image?{image:[image]}:{})};
  const body=a.body.split(/\n\s*\n/).filter(Boolean).map(p=>'<p>'+esc(p).replaceAll('\n','<br>')+'</p>').join('\n');
  const related=articles.filter(x=>x!==a&&x.section===a.section).slice(0,3);
  write(a.slug+'.html',link(a),a.title,summary(a),image,schema,`
<article data-slug="${a.slug}">
<small>${esc(a.section)}</small>
<h1>${esc(a.title)}</h1>
${a.dek&&!a.body.startsWith(a.dek)?'<p class="dek">'+esc(a.dek)+'</p>':''}
<div class="byline"><span>${esc(a.author)} · <time datetime="${a.published_at}">${a.published_at}</time></span>
<span hidden data-news-views="${a.slug}"></span><a href="../#${a.slug}">신문 지면에서 보기</a></div>
${image?`<figure><img src="../${esc(a.photo)}" alt="${esc(a.photo_alt||a.title)}"><figcaption>${esc(a.photo_caption||'')}</figcaption></figure>`:''}
${body}
${/^https?:\/\//.test(a.source_url)?`<a class="source" href="${esc(a.source_url)}">자료 출처 · ${esc(a.source_name||a.source_url)}</a>`:''}
</article>
${related.length?'<aside><h2>함께 읽을 기사</h2>'+list(related)+'</aside>':''}`);
}
const title='아름다운학교신문 자체 보도';
write('index.html',base+'story/index.html',title,'아름다운학교대상과 대한민국 ESG경영대상 수상 학교, 기관의 실천 사례와 교육 현장 소식입니다.',lead,
  {'@type':'CollectionPage',url:base+'story/index.html',name:title,publisher},'<h1>'+title+'</h1>'+list(articles));
const items=articles.map(a=>`<item><title>${esc(a.title)}</title><link>${link(a)}</link><guid isPermaLink="true">${link(a)}</guid><description>${esc(summary(a))}</description><pubDate>${new Date(a.published_at+'T00:00:00+09:00').toUTCString()}</pubDate></item>`);
fs.writeFileSync(path.join(root,'feed.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${brand}</title><link>${base}</link><description>학교의 변화와 교육 현장 자체 보도</description><language>ko-KR</language>
${items.join('\n')}
</channel></rss>\n`);
console.log('Generated',articles.length,'news articles, archive and RSS');
