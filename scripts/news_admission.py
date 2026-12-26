"""Fail-closed admission of NEW external headlines. No photo download or editing."""
import argparse
import datetime as dt
import json
import re
from pathlib import Path
from validate_news_images import validate, safe_https

KST = dt.timezone(dt.timedelta(hours=9))
LIMIT = 20
TRANSITION_DAY = dt.date(2026, 12, 26)  # prior-rule run already added 34; no more this KST day
POLICY = "kst-20-actual-photo-v1"
LOCAL_PHOTO = re.compile(r"assets/approved-news/[A-Za-z0-9_/-]+\.(jpg|jpeg|png|webp)")
OPAQUE_REF = re.compile(r"editorial-approval:[A-Za-z0-9_-]{4,80}")
def kst_day(now):
    if now.tzinfo is None:
        raise ValueError("Time zone required")
    return now.astimezone(KST).date()

def ledger(payload):
    items = payload.get("items")
    if not isinstance(items, list):
        raise ValueError("Missing archive items")
    counts, ids = {}, set()
    for a in items:
        ident = a.get("id")
        if not ident or ident in ids:
            raise ValueError("Invalid archive ID; do not rewrite existing archive")
        ids.add(ident)
        if not any(k in a for k in ("admission_policy", "admitted_at", "admission_kst_date")):
            continue  # grandfathered article; publication date is not admission date
        if a.get("admission_policy") != POLICY:
            raise ValueError("Unknown admission policy")
        stamp = dt.datetime.fromisoformat(a["admitted_at"].replace("Z", "+00:00"))
        day = kst_day(stamp)
        if day <= TRANSITION_DAY or a.get("admission_kst_date") != day.isoformat():
            raise ValueError("Invalid admission date")
        image = a.get("image", {})
        if image.get("kind") != "actual_event" or not LOCAL_PHOTO.fullmatch(image.get("src", "")):
            raise ValueError("New admission without real-photo record")
        counts[day.isoformat()] = counts.get(day.isoformat(), 0) + 1
    if any(n > LIMIT for n in counts.values()):
        raise ValueError("Daily cap exceeded; preserve archive")
    saved = payload.get("daily_admissions", {})
    if saved != counts:
        raise ValueError("Admission ledger mismatch; preserve archive")
    return counts

def approvals_by_id(registry):
    if registry.get("version") != 1 or not isinstance(registry.get("approvals"), list):
        raise ValueError("Invalid approved-photo register")
    by_id = {}
    for row in registry["approvals"]:
        ident = row.get("article_id")
        if not isinstance(ident, str) or ident in by_id:
            raise ValueError("Duplicate/missing approval identity")
        by_id[ident] = row
    return by_id

def verified_candidate(item, approval, root, today, canonical_url, image_validator):
    if not approval or approval.get("status") != "approved":
        return None
    if approval.get("article_id") != item["id"] or approval.get("article_title") != item["title"]:
        return None
    if canonical_url(approval.get("article_source_url")) != item["source_url"]:
        return None
    event = approval.get("event_key")
    image = approval.get("image")
    if not isinstance(event, str) or not event.strip() or not isinstance(image, dict):
        return None
    if image.get("kind") != "actual_event" or not LOCAL_PHOTO.fullmatch(image.get("src", "")):
        return None
    if not safe_https(image.get("photo_source_url")) or image.get("reference_for") != "event:"+event:
        return None
    rights = image.get("rights", {})
    if not isinstance(rights, dict) or not OPAQUE_REF.fullmatch(rights.get("proof_ref", "")):
        return None
    if image.get("private_data") == "authorized_reviewed" and not OPAQUE_REF.fullmatch(rights.get("privacy_proof_ref", "")):
        return None
    # Do not emit any contact/consent-document metadata or other registry fields.
    allowed_img = {"src","sha256","kind","alt","caption","credit","reference_for","reuse","rights","private_data","visual_review","photo_source_url"}
    allowed_rights = {"basis","status","proof_ref","checked_on","public_use","license_url","expires_on","privacy_proof_ref"}
    allowed_review = {"status","reviewed_on","event_match"}
    review = image.get("visual_review", {})
    if set(image)-allowed_img or set(rights)-allowed_rights or not isinstance(review,dict) or set(review)-allowed_review:
        return None
    result = dict(item, source_type="external", event_key=event, image=image,
                  photo=image.get("src"),photo_alt=image.get("alt"),photo_caption=image.get("caption"))
    if image_validator([result], root, as_of=today):
        return None
    return result

def admit(previous, incoming, registry, root, now, canonical_url, title_key, seed_titles=(), seed_urls=(), image_validator=validate):
    today = kst_day(now); day = today.isoformat()
    counts = ledger(previous)
    by_id = approvals_by_id(registry)
    archive = previous["items"]  # never mutate, reorder or deduplicate previous records
    ids = {a["id"] for a in archive}
    urls = set(seed_urls) | {canonical_url(a.get("source_url")) for a in archive}
    titles = set(seed_titles) | {title_key(a.get("title", "")) for a in archive}
    old_images = {}
    for a in archive:
        i = a.get("image", {})
        if i.get("sha256"):
            old_images.setdefault(i["sha256"], set()).add((i.get("kind"),i.get("reuse"),i.get("reference_for")))
    left = 0 if today <= TRANSITION_DAY else max(0, LIMIT-counts.get(day,0))
    added = []
    no_photo = duplicates = 0
    if left:
        for item in sorted(incoming,key=lambda a:(a["published_at"],a["id"]),reverse=True):
            if len(added) >= left:
                break
            ident, url, title = item["id"], canonical_url(item.get("source_url")), title_key(item.get("title",""))
            if not url or not title or ident in ids or url in urls or title in titles:
                duplicates += 1; continue
            result = verified_candidate(item,by_id.get(ident),root,today,canonical_url,image_validator)
            if not result:
                no_photo += 1; continue
            image=result["image"]; sha=image["sha256"]
            signature=(image["kind"],image["reuse"],image["reference_for"])
            # Preserve provenance/reuse boundaries across all existing submissions.
            if sha in old_images and (image["reuse"]!="same_event" or old_images[sha]!={signature}):
                no_photo += 1; continue
            old_images.setdefault(sha,set()).add(signature)
            result.update(admission_policy=POLICY,admitted_at=now.astimezone(dt.timezone.utc).isoformat().replace("+00:00","Z"),admission_kst_date=day)
            added.append(result);ids.add(ident);urls.add(url);titles.add(title)
    if added:
        counts[day] = counts.get(day,0)+len(added)
    # Historical records and their relative order remain byte-equivalent JSON values.
    payload = dict(previous, items=added+archive,daily_admissions=counts)
    ledger(payload)
    return payload, {"daily_limit":LIMIT,"admission_kst_date":day,"admitted_today":counts.get(day,0),
                     "transition_hold":today<=TRANSITION_DAY,"new_items":len(added),
                     "skipped_no_verified_photo":no_photo,"skipped_duplicate":duplicates}
def main():
    p=argparse.ArgumentParser();p.add_argument("--verify",type=Path,required=True);a=p.parse_args()
    try:
        counts=ledger(json.loads(a.verify.read_text(encoding="utf-8")))
        print("PASS: KST daily admission ledger, <=20 per day:",counts)
    except (ValueError,TypeError,KeyError,OSError) as e:
        raise SystemExit("HOLD: "+str(e))
if __name__=="__main__":
    main()
