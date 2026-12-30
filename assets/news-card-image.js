/* Approved local reference assets. No third-party image hotlinks. */
(function(){
'use strict';
const defaults=Object.freeze({"아름다운학교대상": {"src": "assets/reference-category/school-award.svg", "sha256": "a4edd6b5307436f2b8176a24d6a790171eae655fce36373651d4707c47f88154", "kind": "category_reference", "alt": "학교의 변화와 성장을 나타내는 책과 별 도식", "caption": "분야 공통 참고 이미지 · 실제 사건 사진 아님", "credit": "아름다운학교신문 자체 제작 분야 도식", "reference_for": "category:아름다운학교대상", "reuse": "category", "rights": {"basis": "original", "status": "verified", "proof_ref": "자체 제작 벡터 원본: build_category_refs.py", "checked_on": "2026-12-26", "public_use": true}, "private_data": "none", "visual_review": {"status": "verified", "reviewed_on": "2026-12-26", "event_match": false}}, "ESG·지속가능": {"src": "assets/reference-category/sustainability.svg", "sha256": "f8cc2cf0e36bef88585129bdcfb0d0ce688360f6e6d4aef150c78ed021575e2d", "kind": "category_reference", "alt": "잎과 순환을 나타내는 지속가능성 개념 도식", "caption": "분야 공통 참고 이미지 · 실제 사건 사진 아님", "credit": "아름다운학교신문 자체 제작 분야 도식", "reference_for": "category:ESG·지속가능", "reuse": "category", "rights": {"basis": "original", "status": "verified", "proof_ref": "자체 제작 벡터 원본: build_category_refs.py", "checked_on": "2026-12-26", "public_use": true}, "private_data": "none", "visual_review": {"status": "verified", "reviewed_on": "2026-12-26", "event_match": false}}, "AI·에듀테크": {"src": "assets/reference-category/ai-edtech.svg", "sha256": "be993253f40e37dc9c69a68d66e78414b0d49cdf93bb1e56bc8255413e94a635", "kind": "category_reference", "alt": "연결된 노드와 화면으로 표현한 교육 기술 개념 도식", "caption": "분야 공통 참고 이미지 · 실제 사건 사진 아님", "credit": "아름다운학교신문 자체 제작 분야 도식", "reference_for": "category:AI·에듀테크", "reuse": "category", "rights": {"basis": "original", "status": "verified", "proof_ref": "자체 제작 벡터 원본: build_category_refs.py", "checked_on": "2026-12-26", "public_use": true}, "private_data": "none", "visual_review": {"status": "verified", "reviewed_on": "2026-12-26", "event_match": false}}, "지역·현장학교": {"src": "assets/reference-category/local-school.svg", "sha256": "c906cbe86f8f3adda6baeeded00fbefbc188754e0a842fd91691aaa93ac82765", "kind": "category_reference", "alt": "학교와 마을의 연결을 나타내는 건물 및 점선 도식", "caption": "분야 공통 참고 이미지 · 실제 사건 사진 아님", "credit": "아름다운학교신문 자체 제작 분야 도식", "reference_for": "category:지역·현장학교", "reuse": "category", "rights": {"basis": "original", "status": "verified", "proof_ref": "자체 제작 벡터 원본: build_category_refs.py", "checked_on": "2026-12-26", "public_use": true}, "private_data": "none", "visual_review": {"status": "verified", "reviewed_on": "2026-12-26", "event_match": false}}, "정책·교육청": {"src": "assets/reference-category/policy-education.svg", "sha256": "98c3f97528d0164713cb1c8b9fdb99d61985583435b06b126a4b0215c0b334be", "kind": "category_reference", "alt": "공공 문서와 확인 표시를 나타내는 교육정책 개념 도식", "caption": "분야 공통 참고 이미지 · 실제 사건 사진 아님", "credit": "아름다운학교신문 자체 제작 분야 도식", "reference_for": "category:정책·교육청", "reuse": "category", "rights": {"basis": "original", "status": "verified", "proof_ref": "자체 제작 벡터 원본: build_category_refs.py", "checked_on": "2026-12-26", "public_use": true}, "private_data": "none", "visual_review": {"status": "verified", "reviewed_on": "2026-12-26", "event_match": false}}, "아름다운학교TV": {"src": "assets/reference-category/school-tv.svg", "sha256": "a5b4b42c1925bd53bd6fa38cb2f97f049eabc30b1d36c70c97f3d9b0f4a79539", "kind": "category_reference", "alt": "영상 재생 화면과 신호선을 나타내는 방송 개념 도식", "caption": "분야 공통 참고 이미지 · 실제 사건 사진 아님", "credit": "아름다운학교신문 자체 제작 분야 도식", "reference_for": "category:아름다운학교TV", "reuse": "category", "rights": {"basis": "original", "status": "verified", "proof_ref": "자체 제작 벡터 원본: build_category_refs.py", "checked_on": "2026-12-26", "public_use": true}, "private_data": "none", "visual_review": {"status": "verified", "reviewed_on": "2026-12-26", "event_match": false}}});
const aliases={'아름다운학교':'아름다운학교대상','AI·교육혁신':'AI·에듀테크','학교·지역':'지역·현장학교','교육정책':'정책·교육청'};
const text=x=>typeof x==='string'&&x.trim().length>0;
const safe=x=>text(x)&&/^assets\/[A-Za-z0-9_/.-]+\.(svg|png|jpe?g|webp)$/.test(x)&&!x.split('/').some(p=>p==='..'||p==='.');
// Preserve previously published, first-party local seed images without fetching,
// copying, or asserting newly verified event/usage rights. Match only the exact
// baseline slug/path and existing seed alt/caption, not an arbitrary article URL.
const legacyAllowlist=Object.freeze({"award-2026-ceremony":"assets/photos/lead.jpg","korea-univ-esg-minister-award":"assets/photos/korea-univ.jpg","south-power-esg":"assets/photos/south-power.jpg","cheongju-corp-esg":"assets/photos/cheongju-corp.jpg","kib-green-finance-esg":"assets/photos/kib.jpg","hoseo-univ-esg":"assets/photos/hoseo.jpg","doan-elem-award":"assets/photos/doan-elem.jpg","gaeseong-mid-award":"assets/photos/gaeseong-mid.jpg","cheongwon-girls-award":"assets/photos/cheongwon-girls.jpg","yangdo-mid-award":"assets/photos/yangdo-mid.jpg","giseong-elem-uljin":"assets/photos/giseong-elem.jpg","sinwol-mid-eco":"assets/photos/sinwol-mid.jpg","seoil-girls-ai":"assets/photos/seoil-girls.jpg","hongnam-elem-ai":"assets/photos/hongnam-elem.jpg","heunghae-mid-space-ai":"assets/photos/heunghae-mid.jpg"});
const legacySeed=new Map((window.BNEWS_SEED?.articles||[]).filter(a=>a.source_type==='bnews'&&legacyAllowlist[a.slug]===a.photo&&text(a.photo_alt)&&text(a.photo_caption)).map(a=>[a.slug,Object.freeze({src:a.photo,alt:a.photo_alt,caption:a.photo_caption})]));
function legacyImage(a){
 const old=legacySeed.get(a.slug);
 if(a.source_type!=='bnews'||!old||a.photo!==old.src||a.photo_alt!==old.alt||a.photo_caption!==old.caption)return null;
 return {...old,kind:'existing_published_image',credit:'기존 게시 이미지 · 사용권 재검증 미완료'};
}
function fallback(a){return defaults[aliases[a.section]||a.section]||defaults['정책·교육청'];}
// The editorial graphic uses three of the movement's published badge designs.
function resolve(a){
 if(a.source_type==='bnews'&&a.slug==='contribution-badges-2026'&&a.photo==='assets/photos/contribution-2026.jpg'&&text(a.photo_alt)&&text(a.photo_caption)){
  return {kind:'editorial_graphic',src:'assets/photos/contribution-2026.jpg',alt:a.photo_alt,caption:a.photo_caption,credit:'그래픽 제공 아름다운학교운동본부'};
 }
 const f=fallback(a), old=legacyImage(a), i=a.image, r=i?.rights, v=i?.visual_review;
 if(old)return old;
 if(a.source_type!=='external'||!i||i.kind==='category_reference')return f;
 if(!safe(i.src)||!text(i.alt)||!text(i.caption)||!text(i.credit)||!text(i.sha256)||!r||r.status!=='verified'||r.public_use!==true||!text(r.proof_ref)||!v||v.status!=='verified'||!['none','authorized_reviewed'].includes(i.private_data))return f;
 const labels={licensed_reference:'참고 이미지 · 실제 사건 사진 아님',original_reference:'참고 이미지 · 실제 사건 사진 아님',ai_reference:'AI 생성 참고 이미지 · 실제 사건 사진 아님'};
 if(i.kind==='actual_event'){if(v.event_match!==true||!text(a.event_key)||i.reference_for!=='event:'+a.event_key)return f;}else if(!labels[i.kind]||v.event_match!==false||!i.caption.includes(labels[i.kind]))return f;
 if(Object.values(defaults).some(x=>x.src===i.src||x.sha256===i.sha256))return f;
 return i;
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Public cards require a genuine, local event photograph (an approved editorial graphic or the exact existing first-party seed image).
const failed=new Set();
function hasPhoto(a){const i=resolve(a);return !!i&&['actual_event','existing_published_image','editorial_graphic'].includes(i.kind)&&/\.(?:png|jpe?g|webp)$/i.test(i.src)&&!failed.has(i.src);}
function publicPath(src){return typeof location!=='undefined'&&/^(?:www\.)?school1004\.net$/i.test(location.hostname)?'/news/'+src:'./'+src;}
function markup(a,priority){
 if(!hasPhoto(a))return '';
 const i=resolve(a);return '<span class="news-card-visual" data-news-source="'+esc(i.src)+'"><img src="'+esc(publicPath(i.src))+'" alt="'+esc(i.alt)+'" loading="'+(priority?'eager':'lazy')+'" width="1200" height="675" decoding="async"><span class="news-card-image-caption">'+esc(i.caption+' · '+i.credit)+'</span></span>';
}
document.addEventListener('error',function(e){
 const img=e.target,host=img?.closest?.('.news-card-visual');
 if(!host||img.tagName!=='IMG')return;
 const src=host.dataset.newsSource;if(!src||failed.has(src))return;
 failed.add(src);host.hidden=true;img.hidden=true;
 // No replacement picture, no duplicate fallback, no deletion of source articles.
 if(window.BnewsReader?.render)window.BnewsReader.render();
},true);
window.BnewsCardImage={resolve,fallback,hasPhoto,publicPath,markup};
})();
