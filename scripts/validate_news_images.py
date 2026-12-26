#!/usr/bin/env python3
"""Deterministic prepublication image/metadata validator; no network or publishing."""
import argparse
import datetime as dt
import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

CATEGORY_FILE = Path(__file__).resolve().parents[1]/"assets/reference-category/manifest.json"
KINDS = {
    "actual_event":{"owner_authorized","license","original"},
    "licensed_reference":{"license","owner_authorized"},
    "original_reference":{"original"},
    "ai_reference":{"generated"},
    "category_reference":{"original"},
}
REF_LABELS={"licensed_reference":"참고 이미지 · 실제 사건 사진 아님","original_reference":"참고 이미지 · 실제 사건 사진 아님","ai_reference":"AI 생성 참고 이미지 · 실제 사건 사진 아님","category_reference":"분야 공통 참고 이미지 · 실제 사건 사진 아님"}
ALLOWED_SECTIONS={"아름다운학교대상","ESG·지속가능","AI·에듀테크","지역·현장학교","정책·교육청","아름다운학교TV"}
SECTION_ALIASES={"아름다운학교":"아름다운학교대상","AI·교육혁신":"AI·에듀테크","학교·지역":"지역·현장학교","교육정책":"정책·교육청"}
def nonempty(x): return isinstance(x,str) and bool(x.strip())
def iso_date(x):
    try:return dt.date.fromisoformat(x)
    except (ValueError,TypeError):return None
def safe_https(s):
    if not nonempty(s):return False
    try:
        u=urlsplit(s); host=u.hostname or ""
        return u.scheme=="https" and bool(host) and not u.username and not u.password and u.port is None and not re.search(r'(^localhost$|\.(local|localhost)$|^[\d.]+$|:)',host,re.I)
    except ValueError:return False
def publication_date(s):
    try:return dt.datetime.fromisoformat(s.replace("Z","+00:00")) if nonempty(s) else None
    except ValueError:return None
def check_svg(data):
    if re.search(rb'<!\s*(DOCTYPE|ENTITY)',data,re.I):return False
    try: root=ET.fromstring(data)
    except ET.ParseError:return False
    if root.tag!="{http://www.w3.org/2000/svg}svg":return False
    allowed={"svg","title","desc","g","rect","path","circle","ellipse","line","polyline","polygon","text","tspan"}
    width=root.attrib.get("width","");height=root.attrib.get("height","")
    try:
        if float(width)<400 or float(height)<225:return False
    except ValueError:return False
    for el in root.iter():
        if el.tag.rsplit("}",1)[-1] not in allowed:return False
        for k,v in el.attrib.items():
            if k.rsplit("}",1)[-1].lower().startswith(("on","href","style")) or re.search(r'url\s*\(|javascript:|https?:|data:',v,re.I):return False
    return True
def check_asset(src,sha,root):
    if not nonempty(src) or not re.fullmatch(r"assets/[A-Za-z0-9_/.-]+\.(svg|png|jpg|jpeg|webp)",src):return "unsafe or missing asset path"
    parts=Path(src).parts
    if ".." in parts or "." in parts:return "path traversal"
    try:p=(root/src).resolve(strict=True);p.relative_to(root.resolve())
    except (OSError,ValueError):return "missing asset or outside root"
    if not p.is_file() or p.stat().st_size==0 or p.stat().st_size>20*1024*1024:return "invalid asset size"
    b=p.read_bytes()
    if not isinstance(sha,str) or not re.fullmatch("[a-f0-9]{64}",sha) or hashlib.sha256(b).hexdigest()!=sha:return "asset hash mismatch"
    if p.suffix==".svg":return None if check_svg(b) else "invalid or unsafe svg"
    # Raster requires real local decoding, not guessed MIME/extension. No network/install.
    try:from PIL import Image
    except ImportError:return "raster decoder unavailable: HOLD"
    try:
        with Image.open(p) as im:
            if im.format!={"jpg":"JPEG","jpeg":"JPEG","png":"PNG","webp":"WEBP"}[p.suffix[1:]]:return "image content does not match extension"
            if im.width<400 or im.height<225 or im.width*im.height>80_000_000:return "invalid resolution"
            im.verify()
        with Image.open(p) as im:
            im.load()
            if im.getexif().get(34853) or im.info.get("exif"):return "raster metadata not confirmed sanitized"
    except Exception:return "broken raster"
    return None
def validate(records,root,as_of=None,max_age_days=90,category_manifest=None):
    now=as_of or dt.date.today()
    known=category_manifest if category_manifest is not None else json.loads(CATEGORY_FILE.read_text(encoding="utf-8"))
    issues=[];used={};ids=set()
    if not isinstance(records,list) or not records:return ["records must be nonempty array"]
    for i,a in enumerate(records):
        ident=a.get("id",f"#{i}") if isinstance(a,dict) else f"#{i}"
        def fail(msg):issues.append(f"{ident}: {msg}")
        if not isinstance(a,dict):fail("record not object");continue
        if not nonempty(ident) or ident in ids:fail("missing/duplicate id")
        else:ids.add(ident)
        if not nonempty(a.get("title")) or not nonempty(a.get("source_name")):fail("missing title or publisher")
        if a.get("source_type") not in {"external","original","official","tv"}:fail("invalid source type")
        if a.get("source_type") in {"external","tv"} and not safe_https(a.get("source_url")):fail("invalid source URL")
        if a.get("source_url") and not safe_https(a.get("source_url")):fail("unsafe source URL")
        if a.get("source_type") in {"original","official"} and not (safe_https(a.get("source_url")) or nonempty(a.get("source_proof"))):fail("missing editorial source proof")
        if publication_date(a.get("published_at")) is None:fail("invalid publication date")
        cat=SECTION_ALIASES.get(a.get("section"),a.get("section"))
        if cat not in ALLOWED_SECTIONS:fail("invalid section")
        img=a.get("image")
        if not isinstance(img,dict):fail("missing mandatory image; text-only forbidden");continue
        k=img.get("kind");reuse=img.get("reuse");scope=img.get("reference_for")
        if k not in KINDS:fail("invalid image kind");continue
        for field in ["alt","caption","credit","reference_for","sha256"]:
            if not nonempty(img.get(field)):fail("missing "+field)
        if str(img.get("alt","")).strip() in {"사진","이미지","기사 이미지","image","photo"}:fail("generic alt")
        label=REF_LABELS.get(k)
        if label and label not in str(img.get("caption","")):fail("reference label missing or misleading event photo")
        if k!="actual_event" and "실제 행사 사진" in str(img.get("caption","")):fail("reference wrongly labeled actual event")
        if k=="actual_event" and (reuse not in {"none","same_event"} or scope!="event:"+str(a.get("event_key","")) or not nonempty(a.get("event_key"))):fail("actual event scope mismatched")
        if k=="actual_event" and ("참고 이미지" in str(img.get("caption","")) or "AI 생성" in str(img.get("caption",""))):fail("actual event caption inconsistent")
        if k!="category_reference" and any(img.get("sha256")==v.get("sha256") or img.get("src")==v.get("src") for v in known.values()):fail("approved category asset disguised as another kind")
        if k=="category_reference":
            if reuse!="category" or scope!="category:"+str(cat):fail("category fallback scope mismatch")
            manifest=known.get(cat)
            if not manifest or any(img.get(f)!=manifest.get(f) for f in ("src","sha256","kind")):fail("not approved category asset")
        if k not in {"actual_event","category_reference"}:
            if reuse not in {"none","same_event"}:fail("invalid reference reuse")
            if reuse=="none" and scope!="article:"+str(ident):fail("reference not mapped to article")
            if reuse=="same_event" and (scope!="event:"+str(a.get("event_key","")) or not nonempty(a.get("event_key"))):fail("reference event scope mismatch")
        if "photo" in a and a["photo"]!=img.get("src"):fail("renderer photo alias mismatch")
        if "photo_alt" in a and a["photo_alt"]!=img.get("alt"):fail("renderer photo_alt alias mismatch")
        if "photo_caption" in a and a["photo_caption"]!=img.get("caption"):fail("renderer caption alias mismatch")
        rights=img.get("rights")
        if not isinstance(rights,dict):fail("rights absent")
        else:
            if rights.get("status")!="verified" or rights.get("public_use") is not True or rights.get("basis") not in KINDS[k] or not nonempty(rights.get("proof_ref")):fail("rights/license/permission unverified")
            checked=iso_date(rights.get("checked_on"))
            if not checked or checked>now:fail("invalid rights check date")
            elif rights.get("basis") in {"owner_authorized","license"} and (now-checked).days>max_age_days:fail("stale external rights check")
            if "expires_on" in rights:
                expiry=iso_date(rights["expires_on"])
                if not expiry or expiry<now:fail("expired/invalid rights")
            if rights.get("basis")=="license" and not safe_https(rights.get("license_url")):fail("license URL missing/unsafe")
        if img.get("private_data") not in {"none","authorized_reviewed"}:fail("privacy not cleared")
        if img.get("private_data")=="authorized_reviewed" and (k!="actual_event" or not isinstance(rights,dict) or not nonempty(rights.get("privacy_proof_ref"))):fail("privacy permission evidence missing")
        review=img.get("visual_review")
        if not isinstance(review,dict) or review.get("status")!="verified" or not iso_date(review.get("reviewed_on")) or iso_date(review.get("reviewed_on"))>now:fail("actual visual review not verified")
        elif review.get("event_match") is not (k=="actual_event"):fail("actual/reference event claim inconsistent")
        asset_issue=check_asset(img.get("src"),img.get("sha256"),root)
        if asset_issue:fail(asset_issue)
        sha=img.get("sha256")
        if isinstance(sha,str):
            current=(reuse,scope,k)
            if sha in used and (reuse=="none" or used[sha]!=current or reuse not in {"category","same_event"}):fail("undisclosed duplicate/reuse across article or event")
            else:used[sha]=current
    return issues
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--records",type=Path,required=True);p.add_argument("--asset-root",type=Path,required=True);p.add_argument("--as-of",type=dt.date.fromisoformat);p.add_argument("--max-age-days",type=int,default=90)
    a=p.parse_args()
    try:
        payload=json.loads(a.records.read_text(encoding="utf-8"));records=payload.get("items") if isinstance(payload,dict) else payload
        issues=validate(records,a.asset_root,a.as_of,a.max_age_days)
    except (OSError,ValueError,TypeError) as e:issues=[f"could not validate: {e}"]
    if issues:
        print("HOLD — image gate failed")
        for issue in issues:print(issue)
        return 1
    print(f"PASS — {len(records)} of {len(records)} image/metadata records; actual production and rights verification remain separate")
    return 0
if __name__=="__main__":
    if hasattr(sys.stdout,"reconfigure"):sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
