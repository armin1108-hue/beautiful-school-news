import copy
import datetime as dt
import unittest
import json
import tempfile
from unittest.mock import patch
import update_news
from pathlib import Path
from news_admission import admit, ledger, POLICY, LIMIT, kst_day
from update_news import safe_url, title_key

def time(day=27,hour=0,minute=0):
    return dt.datetime(2026,12,day,hour,minute,tzinfo=dt.timezone.utc)

def item(i):
    return {"id":"fixture-"+str(i),"title":"교육 기사 "+str(i),"source_name":"가상 기관","source_url":"https://example.invalid/article/"+str(i),
            "published_at":"2026-12-20T00:00:00Z","section":"정책·교육청","auto_source":True}

def approval(a):
    i=a["id"].split("-")[-1]
    return {"article_id":a["id"],"article_title":a["title"],"article_source_url":a["source_url"],"event_key":"event-"+i,"status":"approved",
            "image":{"kind":"actual_event","src":"assets/approved-news/fixture-"+i+".jpg","sha256":format(int(i)+1,"064x"),"alt":"가상 수업 활동 이미지",
                     "caption":"가상 시험 이미지","credit":"가상 출처","photo_source_url":"https://example.invalid/photo/"+i,
                     "reference_for":"event:event-"+i,"reuse":"none",
                     "rights":{"status":"verified","basis":"owner_authorized","public_use":True,"proof_ref":"editorial-approval:fixture_"+i,"checked_on":"2026-12-26"},
                     "private_data":"none","visual_review":{"status":"verified","reviewed_on":"2026-12-26","event_match":True}}}
def fixtures(start=0,n=1):
    a=[item(i) for i in range(start,start+n)]
    return a, {"version":1,"approvals":[approval(x) for x in a]}
def test_validator(rows,root,as_of):
    # Model only: real production validate() additionally verifies rights dates,
    # on-disk hash, image decoder/resolution and sanitized raster.
    i=rows[0]["image"];r=i.get("rights",{});v=i.get("visual_review",{})
    if r.get("status")!="verified" or r.get("public_use") is not True or v.get("event_match") is not True or i.get("private_data") not in ("none","authorized_reviewed"):
        return ["fixture denied"]
    if "expires_on" in r and dt.date.fromisoformat(r["expires_on"])<as_of:return ["expired fixture"]
    return []
def run(previous, incoming, reg, now, validator=test_validator, **kw):
    return admit(previous,incoming,reg,Path("."),now,safe_url,title_key,image_validator=validator,**kw)

class KSTPhotoAdmission(unittest.TestCase):
    def test_transition_day_blocks_all_and_keeps_archive(self):
        old={"items":[{"id":"old","title":"기존","photo":"assets/reference-category/legacy.svg"}]}
        a,r=fixtures(0,40); p,g=run(old,a,r,time(26,8))
        self.assertEqual(g["new_items"],0);self.assertTrue(g["transition_hold"]);self.assertEqual(p["items"],old["items"])
    def test_twenty_cap_and_three_hour_rerun(self):
        a,r=fixtures(0,40);p,g=run({"items":[]},a,r,time())
        self.assertEqual(g["new_items"],20);self.assertEqual(g["admitted_today"],20)
        q,g2=run(p,a,r,time(hour=3));self.assertEqual(g2["new_items"],0);self.assertEqual(q["items"],p["items"])
    def test_partial_daily_budget(self):
        a,r=fixtures(0,7);p,g=run({"items":[]},a,r,time())
        b,s=fixtures(7,30);q,h=run(p,b,s,time(hour=3));self.assertEqual(h["new_items"],13);self.assertEqual(h["admitted_today"],20)
    def test_kst_midnight_resets(self):
        a,r=fixtures(0,20);p,g=run({"items":[]},a,r,time(hour=14,minute=59))
        b,s=fixtures(20,25);q,h=run(p,b,s,time(hour=15))
        self.assertEqual(g["admission_kst_date"],"2026-12-27");self.assertEqual(h["admission_kst_date"],"2026-12-28");self.assertEqual(h["new_items"],20);self.assertEqual(len(q["items"]),40)
    def test_first_day_kst_boundary(self):
        a,r=fixtures(0,1)
        self.assertTrue(run({"items":[]},a,r,time(26,14,59))[1]["transition_hold"])
        self.assertEqual(run({"items":[]},a,r,time(26,15))[1]["new_items"],1)
    def test_publication_date_not_admission_date(self):
        a,r=fixtures();p,g=run({"items":[]},a,r,time())
        self.assertEqual(p["items"][0]["published_at"],"2026-12-20T00:00:00Z");self.assertEqual(p["items"][0]["admission_kst_date"],"2026-12-27")
    def test_history_exact_no_rewrite_reorder(self):
        previous={"items":[{"id":"legacy1","title":"기존","nested":{"x":1}},{"id":"legacy2","title":"기존","photo":""}]};snapshot=copy.deepcopy(previous)
        a,r=fixtures();p,g=run(previous,a,r,time());self.assertEqual(previous,snapshot);self.assertEqual(p["items"][1:],snapshot["items"])
    def test_no_approved_photo_zero(self):
        a,r=fixtures(0,3);p,g=run({"items":[]},a,{"version":1,"approvals":[]},time());self.assertEqual(g["new_items"],0);self.assertEqual(g["skipped_no_verified_photo"],3)
    def test_category_and_svg_denied(self):
        a,r=fixtures()
        for kind,path in [("category_reference","assets/reference-category/fallback.svg"),("actual_event","assets/approved-news/fake.svg"),("ai_reference","assets/approved-news/fake.jpg")]:
            r["approvals"][0]["image"].update(kind=kind,src=path);self.assertEqual(run({"items":[]},a,r,time())[1]["new_items"],0)
    def test_unverified_rights_denied(self):
        a,r=fixtures();r["approvals"][0]["image"]["rights"]["status"]="pending";self.assertEqual(run({"items":[]},a,r,time())[1]["new_items"],0)
    def test_expired_rights_denied(self):
        a,r=fixtures();r["approvals"][0]["image"]["rights"]["expires_on"]="2026-12-26";self.assertEqual(run({"items":[]},a,r,time())[1]["new_items"],0)
    def test_event_and_source_mismatch_denied(self):
        a,r=fixtures();r["approvals"][0]["event_key"]="other";self.assertEqual(run({"items":[]},a,r,time())[1]["new_items"],0)
        a,r=fixtures();r["approvals"][0]["article_source_url"]="https://example.invalid/other";self.assertEqual(run({"items":[]},a,r,time())[1]["new_items"],0)
    def test_privacy_missing_and_raw_fields_denied(self):
        a,r=fixtures();r["approvals"][0]["image"]["private_data"]="authorized_reviewed";self.assertEqual(run({"items":[]},a,r,time())[1]["new_items"],0)
        a,r=fixtures();r["approvals"][0]["image"]["private_contact"]="not allowed";self.assertEqual(run({"items":[]},a,r,time())[1]["new_items"],0)
    def test_same_article_and_title_dedup_and_seed(self):
        a,r=fixtures(0,2);p,g=run({"items":[a[0]]},a+[a[1]],r,time());self.assertEqual(g["new_items"],1)
        p,g=run({"items":[]},a,r,time(),seed_titles={title_key(x["title"]) for x in a});self.assertEqual(g["new_items"],0)
    def test_same_photo_different_event_denied(self):
        a,r=fixtures(0,2);r["approvals"][1]["image"]["sha256"]=r["approvals"][0]["image"]["sha256"]
        self.assertEqual(run({"items":[]},a,r,time())[1]["new_items"],1)
    def test_real_validator_missing_asset_denied(self):
        from validate_news_images import validate
        a,r=fixtures();self.assertEqual(run({"items":[]},a,r,time(),validator=validate)[1]["new_items"],0)
    def test_ledger_tamper_and_duplicate_registry_fail_closed(self):
        a,r=fixtures();p,g=run({"items":[]},a,r,time());p["daily_admissions"]={}
        with self.assertRaises(ValueError):ledger(p)
        r["approvals"].append(r["approvals"][0])
        with self.assertRaises(ValueError):run({"items":[]},a,r,time())
    def test_collector_run_integration_no_approved_photo(self):
        old={"items":[{"id":"legacy1","title":"기존 기사","photo":"assets/reference-category/old.svg","other":{"preserve":True}}]}
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder);(root/"data").mkdir()
            for name,obj in [("news-sources.json",{"sources":[{"key":"fixture","name":"가상"}]}),
                             ("approved-news-photos.json",{"version":1,"approvals":[]}),("auto-news.json",old)]:
                (root/"data"/name).write_text(json.dumps(obj,ensure_ascii=False),encoding="utf-8")
            (root/"data/bnews-data.js").write_text('const DATA = {"articles":[]};',encoding="utf-8")
            with patch.object(update_news,"fetch_source",return_value=[item(1),item(2)]):
                update_news.run(root)
            result=json.loads((root/"data/auto-news.json").read_text(encoding="utf-8"))
            status=json.loads((root/"data/auto-news-status.json").read_text(encoding="utf-8"))
            self.assertEqual(result["items"],old["items"]);self.assertEqual(status["new_items"],0);self.assertEqual(result["daily_admissions"],{})
    def test_aware_time_required(self):
        with self.assertRaises(ValueError):kst_day(dt.datetime(2026,12,27))
if __name__=="__main__":unittest.main(verbosity=2)
