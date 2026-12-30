"""Text-only press links. The photo archive and its admission ledger are separate."""
import datetime as dt
import re
import unicodedata
from urllib.parse import urlsplit

KST = dt.timezone(dt.timedelta(hours=9))
# Aliases and illustration positions for verified cases, not a list of sources.
SCHOOLS = {
    "감성초": 0, "홍남초": 1, "선덕여중": 2, "기북초": 3, "도안초": 5,
    "기성초": 6, "수륜중": 1, "신월중": 7, "양도중": 4, "청원여고": 1,
    "흥해중": 0, "부산개성중": 2, "금반초": 8, "중남초": 8,
    "신정고": 8, "한울안중": 2, "서화초": 5, "제주여고": 2,
    "해운대관광고": 8, "서일여고": 1, "덕과초": 5, "성지고": 8,
}
ESG = {
    "고려대": 4, "호서대": 7, "인천대": 8, "장애인개발원": 8,
    "남부발전": 7, "청주도시공사": 4, "기술보증기금": 8, "서민금융진흥원": 8,
    "지리산국립공원": 5, "웰컴투동해시": 8, "아동청소년안전교육협회": 8,
}

def key(s):
    return re.sub(r"[\W_]", "", unicodedata.normalize("NFKC", s).lower())

def classify(row, day):
    raw = row["title"]
    title = key(raw).replace("여자중", "여중").replace("여자고", "여고")
    # A January follow-up may refer to the December ceremony.
    season = day.year - (day.month == 1)
    edition = re.search(r"제(\d{1,3})회(?:대한민국)?(아름다운학교대상|esg경영대상)", title)
    school = "아름다운학교대상" in title
    movement = "아름다운학교운동본부" in title
    esg = "esg경영대상" in title
    if any(k in title for k in ("지구지킴이에코맘", "공공리더십", "공공혁신정책경영대상")):
        return
    if esg and not (movement or school) and edition and int(edition[1]) != season - 2021:
        return
    schools = [s for s in SCHOOLS if s in title]
    orgs = [s for s in ESG if s in title]
    if school and not schools:
        # Future schools may not yet have a local profile. Require a distinct school word.
        words = re.findall(r"(?<![가-힣])([가-힣]{2,8}?)(초등학교|중학교|고등학교|초|중|고)(?=[,\s·…'’‘“\"]|$)", raw)
        schools = [name.replace("여자", "여") + level[0] for name, level in words
                   if name not in ("학교", "교육", "대한민국", "전국", "아름다운학교대상")]
    if not (school or movement or (esg and orgs)):
        # Specific headline variants on the award feeds with an unambiguous prize.
        if not (row.get("source_key") in ("beautiful_award", "beautiful_school")
                and season == 2026 and day.month in (12, 1)
                and ("홍남초" in title and re.search("충(?:청)?남도?교육감상", title)
                     or "감성초" in title and "감성꿈마루" in title and "교육감상" in title
                     or "도안초" in title and "아름다운학교교육부장관상" in title)):
            return
        school = True
    kind = "school" if school else "movement" if movement else "esg"
    event = f"headline:{season}:" + title
    art = 8
    subjects = schools if school else orgs
    if school and esg and "공동시상식" in title:
        if not re.search("모집|접수|공모안내|예고", title):
            event = "joint:" + str(season)
    elif (school or esg) and len(subjects) == 1:
        subject = subjects[0]
        art = (SCHOOLS if school else ESG).get(subject, 8)
        if (re.search("수상|영예|쾌거|장관상|교육감상|위원장상|시장상|대표상|최우수상|대회장상|선정", title)
                and not re.search("취소|철회|정정|해명|신청|모집|접수|예고|후보|기탁|기부|협약|후속|도전|추진", title)):
            event = f"{kind}:{season}:{subject}"
            if edition and school and int(edition[1]) != season - 1999:
                event += ":" + edition[1]
    elif "에너지" in title or "탄소중립" in title:
        art = 7
    elif "디지털" in title or "인공지능" in title:
        art = 1
    return event, kind, art

def digest(archive, previous, incoming, now, safe_url):
    # Keep links across feed outages. Deduplicate a syndicated headline per outlet.
    seen, links, output = set(), set(), []
    rows = [*previous, *archive, *incoming]
    rows.sort(key=lambda a: (a["published_at"], a["id"], a.get("source_key", "")), reverse=True)
    for row in rows:
        name = row.get("source_name", "").strip()
        url = safe_url(row.get("source_url"))
        if not name or not url or re.search("블로그|blog|세듀넷|아름다운학교신문|외부 보도", name, re.I):
            continue
        host = urlsplit(url).hostname
        if any(host == h or host.endswith("." + h) for h in (
                "school1004.net", "sedunet-education.vercel.app", "blog.naver.com", "tistory.com", "youtube.com")):
            continue
        stamp = dt.datetime.fromisoformat(row["published_at"].replace("Z", "+00:00"))
        if not stamp.tzinfo or stamp > now:
            continue
        day = stamp.astimezone(KST).date()
        if day < dt.date(2026, 11, 25):
            continue
        if not re.fullmatch("external-[a-f0-9]{20}", row.get("id", "")):
            continue
        hit = classify(row, day)
        if not hit:
            continue
        event, kind, art = hit
        identity = (event, key(name), key(row["title"]))
        if identity in seen or url in links:
            continue
        seen.add(identity)
        links.add(url)
        record = {k: row[k] for k in ("id", "title", "published_at", "section", "source_key")}
        record.update(source_url=url, source_name=name, press_event=event,
                      press_kind=kind, press_art=art, press_day=day.isoformat())
        output.append(record)
    return output
