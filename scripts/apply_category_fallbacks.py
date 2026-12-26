#!/usr/bin/env python3
"""Prepare a separate private candidate JSON from an existing external headline feed.
Assign approved category reference images only where no image record exists.
Does not fetch URLs, overwrite input, publish, or accept invalid existing rights records.
"""
import argparse
import copy
import json
from pathlib import Path
from validate_news_images import validate, SECTION_ALIASES, CATEGORY_FILE

def enrich(feed,manifest):
    if not isinstance(feed,dict) or not isinstance(feed.get("items"),list):
        raise ValueError("expected feed object with items")
    out=copy.deepcopy(feed)
    count=0
    for a in out["items"]:
        if a.get("auto_source") is not True:
            raise ValueError("only headline-feed auto_source=true records supported")
        cat=SECTION_ALIASES.get(a.get("section"),a.get("section"))
        if cat not in manifest:raise ValueError("no approved category mapping")
        a.setdefault("source_type","external")
        if "image" not in a:
            if a.get("photo") or a.get("photo_alt") or a.get("photo_caption"):
                raise ValueError("existing photo metadata must be reviewed; no silent replacement")
            a["image"]=copy.deepcopy(manifest[cat]);count+=1
        img=a["image"]
        if not isinstance(img,dict):raise ValueError("invalid existing image; review or explicitly replace with safe fallback")
        for alias,key in [("photo","src"),("photo_alt","alt"),("photo_caption","caption")]:
            a.setdefault(alias,img.get(key))
    return out,count

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--input",type=Path,required=True);p.add_argument("--output",type=Path,required=True);p.add_argument("--asset-root",type=Path,required=True)
    a=p.parse_args()
    if a.input.resolve()==a.output.resolve() or a.output.exists():
        p.error("output must be a separate, new private candidate")
    manifest=json.loads(CATEGORY_FILE.read_text(encoding="utf-8"))
    out,n=enrich(json.loads(a.input.read_text(encoding="utf-8")),manifest)
    issues=validate(out["items"],a.asset_root)
    if issues:
        for i in issues[:30]:print(i)
        raise SystemExit(f"HOLD: {len(issues)} issues; no candidate written")
    a.output.write_text(json.dumps(out,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"PASS candidate {len(out['items'])} items; {n} category references assigned; no production change")
if __name__=="__main__":main()
