import copy
import datetime as dt
import json
import tempfile
import unittest
from pathlib import Path
import update_news as M
from news_admission import admit, ledger
from validate_news_images import validate

ROOT=Path(__file__).resolve().parents[1]
NOW=dt.datetime(2026,12,27,1,tzinfo=dt.timezone.utc)
ARTICLE="https://www.usgs.gov/mission-areas/water-resources/news/usgs-flood-response"
IDENT="external-392d82fbc98bef280961"
class OfficialCandidate(unittest.TestCase):
    def setUp(self):
        self.reg=json.loads((ROOT/"data/approved-news-photos.json").read_text(encoding="utf-8"))
        self.manifest=json.loads((ROOT/"data/approved-official-candidates.json").read_text(encoding="utf-8"))
        self.rows=M.approved_official_candidates(ROOT,NOW)
        self.actual=next(x for x in self.rows if x["id"]==IDENT)
    def test_exact_canonical_article_and_photo(self):
        self.assertEqual(self.actual["source_url"],ARTICLE)
        self.assertEqual(self.actual["published_at"],"2026-12-18")
        self.assertEqual(self.actual["published_date_precision"],"day")
        approval=next(a for a in self.reg["approvals"] if a["article_id"]==IDENT)
        photo=approval["image"]
        self.assertEqual(photo["kind"],"actual_event")
        self.assertEqual(photo["sha256"],"40cb1aba2f40f30e91270ee0774a0707952dce51d7f12fdd648ac49f6d05e863")
        self.assertEqual(photo["private_data"],"none")
        candidate=dict(self.actual,source_type="external",event_key=approval["event_key"],image=photo)
        self.assertEqual(validate([candidate],ROOT,as_of=NOW.date()),[])
    def test_today_hold_then_tomorrow_real_asset_and_replay(self):
        old={"items":[{"id":"legacy","title":"기존","source_url":"https://example.invalid/old","photo":"legacy.jpg"}]}
        before=copy.deepcopy(old)
        p,g=admit(old,[self.actual],self.reg,ROOT,dt.datetime(2026,12,26,14,59,tzinfo=dt.timezone.utc),M.safe_url,M.title_key)
        self.assertTrue(g["transition_hold"]);self.assertEqual(g["new_items"],0);self.assertEqual(p["items"],old["items"])
        p,g=admit(old,[self.actual],self.reg,ROOT,NOW,M.safe_url,M.title_key)
        self.assertEqual(g["new_items"],1);self.assertEqual(ledger(p),{"2026-12-27":1});self.assertEqual(p["items"][1:],before["items"]);self.assertEqual(old,before)
        replay,g=admit(p,[self.actual],self.reg,ROOT,NOW+dt.timedelta(hours=3),M.safe_url,M.title_key)
        self.assertEqual(g["new_items"],0);self.assertEqual(replay["items"],p["items"])
    def test_manifest_cannot_bypass_photo_gate(self):
        p,g=admit({"items":[]},[self.actual],{"version":1,"approvals":[]},ROOT,NOW,M.safe_url,M.title_key)
        self.assertEqual(g["new_items"],0);self.assertEqual(p["items"],[])
    def test_duplicate_legacy_identity_and_cap(self):
        p,g=admit({"items":[self.actual]},[self.actual],self.reg,ROOT,NOW,M.safe_url,M.title_key)
        self.assertEqual(g["new_items"],0);self.assertEqual(len(p["items"]),1)
        # A full day of already admitted distinct fixture records prevents new admission.
        old=[]
        for n in range(20):
            a=copy.deepcopy(self.actual); a.update(id="fixture-"+str(n),title="fixture "+str(n),source_url="https://example.invalid/"+str(n),admission_policy="kst-20-actual-photo-v1",admitted_at="2026-12-27T01:00:00Z",admission_kst_date="2026-12-27",image={"kind":"actual_event","src":"assets/approved-news/fixture.jpg"})
            old.append(a)
        p,g=admit({"items":old,"daily_admissions":{"2026-12-27":20}},[self.actual],self.reg,ROOT,NOW,M.safe_url,M.title_key)
        self.assertEqual(g["new_items"],0);self.assertEqual(p["items"],old)
    def test_invalid_host_or_future_date_denied(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder);(root/"data").mkdir()
            path=root/"data/approved-official-candidates.json"
            for k,v in [("source_url","https://example.invalid/news"),("published_on","2027-02-01")]:
                manifest=copy.deepcopy(self.manifest);manifest["candidates"][0][k]=v
                path.write_text(json.dumps(manifest),encoding="utf-8")
                with self.assertRaises(ValueError):M.approved_official_candidates(root,NOW)
    def test_stale_candidate_does_not_block_feeds(self):
        self.assertEqual(M.approved_official_candidates(ROOT,dt.datetime(2027,1,27,tzinfo=dt.timezone.utc)),[])
if __name__=="__main__":unittest.main(verbosity=2)
