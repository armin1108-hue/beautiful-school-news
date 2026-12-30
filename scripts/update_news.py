"""Scheduled public-feed headlines; standard library only. Never writes member data."""
import argparse
import concurrent.futures
import datetime as dt
import email.utils
import hashlib
import html
import ipaddress
import json
import re
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = "BeautifulSchoolNews/1.0 (+https://www.school1004.net/news/)"
OWN = re.compile(r"아름다운학교|아름다운\s*학교운동|대한민국\s*ESG\s*경영대상|한국교육연구소|세듀넷", re.I)
AI = re.compile(r"\bAI\b|인공지능|디지털|에듀테크|학습이력|배지|edtech|artificial intelligence|digital", re.I)
ENV = re.compile(r"ESG|SDGs|지속가능|탄소|기후|환경|생태|산림|생물다양|climate|environment|sustainab|biodiversity", re.I)
EDU = re.compile(r"교육|학교|학생|교사|교원|교실|학습|돌봄|대학|청소년|education|school|learning|teacher|youth", re.I)
ALLOWED_FEED_HOSTS = {"news.google.com", "sedunet-education.vercel.app"}


def text(value):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", " ", str(value or "")))).strip()


def title_key(value):
    return re.sub(r"[\W_]+", "", unicodedata.normalize("NFKC", value).lower())


def safe_url(value):
    try:
        u = urllib.parse.urlsplit(value)
        if u.scheme != "https" or not u.hostname or u.username or u.password or u.port not in (None, 443):
            return None
        host = u.hostname.lower()
        if host == "localhost" or host.endswith((".localhost", ".local")):
            return None
        try:
            ipaddress.ip_address(host)
            return None
        except ValueError:
            pass
        q = [(k, v) for k, v in urllib.parse.parse_qsl(u.query, keep_blank_values=True)
             if not k.lower().startswith("utm_") and k.lower() not in {"fbclid", "gclid"}]
        fragment = u.fragment if host == "sedunet-education.vercel.app" and re.fullmatch(r"[\w-]{1,180}", u.fragment) else ""
        return urllib.parse.urlunsplit(("https", host, u.path or "/", urllib.parse.urlencode(q), fragment))
    except (ValueError, TypeError):
        return None


def date(value):
    try:
        result = email.utils.parsedate_to_datetime(value)
    except (ValueError, TypeError, IndexError):
        try:
            result = dt.datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        except (ValueError, TypeError):
            return None
    if not result.tzinfo:
        result = result.replace(tzinfo=dt.timezone.utc)
    return result.astimezone(dt.timezone.utc)


def section(title, source):
    if "아름다운학교" in title:
        return "아름다운학교대상"
    if AI.search(title):
        return "AI·에듀테크"
    if ENV.search(title):
        return "ESG·지속가능"
    return source.get("section", "정책·교육청")


def normalize(title, url, published, publisher, source, now):
    title, publisher, link, stamp = text(title), text(publisher), safe_url(url), date(published)
    if not title or len(title) > 260 or not publisher or not link or not stamp:
        return None
    if title.endswith(" - " + publisher):
        title = title[:-(len(publisher) + 3)].strip()
    if stamp > now + dt.timedelta(hours=24):
        return None
    if not (OWN.search(title) or AI.search(title) or ENV.search(title) or EDU.search(title)):
        return None
    ident = hashlib.sha256(link.encode()).hexdigest()[:20]
    return {"id": "external-" + ident, "slug": "external-" + ident,
            "title": title, "published_at": stamp.isoformat().replace("+00:00", "Z"),
            "source_name": publisher[:100], "source_url": link,
            "source_key": source["key"], "section": section(title, source), "auto_source": True}


def parse_rss(payload, source, now):
    if b"<!DOCTYPE" in payload.upper() or b"<!ENTITY" in payload.upper():
        raise ValueError("Feed entities are not accepted")
    root = ET.fromstring(payload)
    items = []
    for node in root.findall(".//item")[:100]:
        publisher = node.find("source")
        p = text(publisher.text) if publisher is not None else "외부 보도"
        item = normalize(node.findtext("title"), node.findtext("link"), node.findtext("pubDate"), p, source, now)
        if item:
            items.append(item)
    return items


def parse_sedunet(payload, source, now):
    data = json.loads(payload)
    rows = data if isinstance(data, list) else data.get("news", data.get("items", []))
    if not isinstance(rows, list):
        raise ValueError("Unexpected news collection")
    items = []
    for row in rows[:150]:
        if not isinstance(row, dict):
            continue
        stamp = row.get("date") or row.get("published_at")
        anchor = row.get("id") or row.get("slug")
        link = row.get("url") or ("https://sedunet-education.vercel.app/education/news#" + str(anchor) if anchor else "")
        item = normalize(row.get("title"), link, stamp, "세듀넷", source, now)
        if item:
            items.append(item)
    return items


class FeedRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if urllib.parse.urlsplit(newurl).hostname not in ALLOWED_FEED_HOSTS:
            raise ValueError("Unexpected feed redirect host")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch_source(source, now):
    url = source["url"]
    if urllib.parse.urlsplit(url).hostname not in ALLOWED_FEED_HOSTS:
        raise ValueError("Feed host is not configured")
    request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/rss+xml, application/json, text/xml"})
    opener = urllib.request.build_opener(FeedRedirects())
    # Retry a temporary feed outage once, within the scheduled job budget.
    for attempt in range(2):
        try:
            with opener.open(request, timeout=18) as response:
                payload = response.read(3_000_001)
            break
        except urllib.error.HTTPError as error:
            if attempt or error.code not in {408, 429, 500, 502, 503, 504}:
                raise
            delay = (error.headers or {}).get("Retry-After", "5").strip()
            if not delay.isdecimal() or int(delay) > 30:
                raise
            error.close()
            time.sleep(max(3, int(delay)))
        except (TimeoutError, urllib.error.URLError):
            if attempt:
                raise
            time.sleep(3)
    if len(payload) > 3_000_000:
        raise ValueError("Feed exceeds size limit")
    parse = parse_sedunet if source["type"] == "sedunet" else parse_rss
    return parse(payload, source, now)


# A reviewed official-article candidate is another input, not an admission path.
# No direct network fetch occurs. The existing 33 scheduled sources remain intact.
OFFICIAL_CANDIDATE_HOSTS = {"www.usgs.gov": ("official-reviewed-usgs", "U.S. Geological Survey")}
def approved_official_candidates(root, now):
    path = root / "data/approved-official-candidates.json"
    if not path.exists():
        return []
    document = json.loads(path.read_text(encoding="utf-8"))
    if document.get("version") != 1 or not isinstance(document.get("candidates"), list):
        raise ValueError("Invalid official candidate manifest")
    output = []
    for row in document["candidates"]:
        if row.get("status") != "approved":
            continue
        if set(row) != {"status","source_url","title","source_name","published_on","section","verified_on","evidence_ref"}:
            raise ValueError("Unexpected official candidate fields")
        url = safe_url(row["source_url"])
        if not url or url != row["source_url"]:
            raise ValueError("Official source URL must be exact canonical HTTPS")
        host = urllib.parse.urlsplit(url).hostname
        publisher = OFFICIAL_CANDIDATE_HOSTS.get(host)
        if not publisher or publisher[1] != row["source_name"]:
            raise ValueError("Unapproved official publisher")
        title = row["title"]
        if not isinstance(title,str) or text(title)!=title or not title or len(title)>260:
            raise ValueError("Invalid official title")
        published = dt.date.fromisoformat(row["published_on"])
        checked = dt.date.fromisoformat(row["verified_on"])
        today = now.astimezone(dt.timezone(dt.timedelta(hours=9))).date()
        if published>today or checked>today or checked<published:
            raise ValueError("Official source date or review date outside bounds")
        if (today-checked).days>30:
            continue  # stale candidate HOLD; do not block existing 33 feeds
        if row["section"] not in {"아름다운학교대상","ESG·지속가능","AI·에듀테크","지역·현장학교","정책·교육청"}:
            raise ValueError("Invalid official category")
        if not re.fullmatch(r"editorial-approval:[A-Za-z0-9_-]{4,80}",row["evidence_ref"]):
            raise ValueError("Evidence must be a non-sensitive review ID")
        ident = "external-"+hashlib.sha256(url.encode()).hexdigest()[:20]
        output.append({"id":ident,"slug":ident,"title":title,"source_name":publisher[1],
                       "source_url":url,"source_key":publisher[0],"section":row["section"],
                       "published_at":published.isoformat(),"published_date_precision":"day",
                       "auto_source":True})
    return output

def seed_keys(root):
    source = (root / "data/bnews-data.js").read_text(encoding="utf-8")
    seed, _ = json.JSONDecoder().raw_decode(source.split("const DATA =", 1)[1].lstrip())
    return {title_key(a["title"]) for a in seed["articles"]}, {safe_url(a.get("source_url")) for a in seed["articles"]}


def merge(existing, incoming, known_titles=(), known_urls=()):
    # Keep previously accepted entries even if a feed is down or no longer returns them.
    combined, urls, titles = [], set(known_urls), set(known_titles)
    for item in existing + sorted(incoming, key=lambda x: x["published_at"], reverse=True):
        url, key = safe_url(item.get("source_url")), title_key(item.get("title", ""))
        if not url or not key or url in urls or key in titles:
            continue
        urls.add(url)
        titles.add(key)
        combined.append(item)
    return sorted(combined, key=lambda x: (x["published_at"], x["id"]), reverse=True)


def write_json(path, data):
    content = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if path.exists() and path.read_text(encoding="utf-8") == content:
        return
    temp = path.with_suffix(".tmp")
    temp.write_text(content, encoding="utf-8")
    temp.replace(path)


def run(root=ROOT):
    now = dt.datetime.now(dt.timezone.utc)
    config = json.loads((root / "data/news-sources.json").read_text(encoding="utf-8"))
    output = root / "data/auto-news.json"
    previous = json.loads(output.read_text(encoding="utf-8")) if output.exists() else {"items": []}
    incoming, status = [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
        futures = {executor.submit(fetch_source, source, now): source for source in config["sources"]}
        for future in concurrent.futures.as_completed(futures):
            source = futures[future]
            try:
                items = future.result()
                incoming.extend(items)
                status.append({"key": source["key"], "name": source["name"], "ok": True, "accepted": len(items)})
            except Exception as error:
                status.append({"key": source["key"], "name": source["name"], "ok": False, "error": f"HTTP {error.code}" if isinstance(error, urllib.error.HTTPError) else type(error).__name__})
    succeeded = sum(row["ok"] for row in status)
    if not succeeded:
        raise RuntimeError("All sources unavailable; preserved last successful feed")
    titles, urls = seed_keys(root)
    # Only new, photo-proven candidates count against the KST admission cap.
    # Historical records remain unchanged; display-only fallback is not eligibility.
    from news_admission import admit
    registry = json.loads((root / "data/approved-news-photos.json").read_text(encoding="utf-8"))
    official = approved_official_candidates(root, now)
    payload, gate = admit(previous, incoming+official, registry, root, now, safe_url, title_key, titles, urls)
    checked = now.isoformat().replace("+00:00", "Z")
    from press_digest import digest
    press = digest(payload["items"], previous.get("press", []), incoming, now, safe_url)
    payload.update(version=1, updated_at=checked, press=press)
    write_json(output, payload)
    report = {"checked_at": checked, "interval_hours": 3, "accepted_total": len(payload["items"]),
              "sources_ok": succeeded, "sources_total": len(status), "approved_official_candidates":len(official),
              "press_links": len(press), "press_groups": len({p["press_event"] for p in press}),
              "press_new": len({p["id"] for p in press} - {p["id"] for p in previous.get("press", [])}),
              "sources": sorted(status, key=lambda x: x["key"]), **gate}
    write_json(root / "data/auto-news-status.json", report)
    print(json.dumps({k:v for k,v in report.items() if k!="sources"}, ensure_ascii=False))



if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=ROOT)
    run(parser.parse_args().root)
