#!/usr/bin/env python3
"""Independent synthetic tests, no public data writes."""
import copy
import datetime as dt
import hashlib
import importlib.util
import struct
import zlib
from unittest.mock import patch
import json
import shutil
import tempfile
import unittest
from pathlib import Path
from validate_news_images import validate,CATEGORY_FILE
from apply_category_fallbacks import enrich

ROOT=Path(__file__).resolve().parents[1]
NOW=dt.date(2026,12,26)
MANIFEST=json.loads(CATEGORY_FILE.read_text(encoding="utf-8"))
def fixture(id="test-1",cat="ESG·지속가능"):
    return {"id":id,"title":"합성 검수 제목 "+id,"section":cat,"source_type":"external","source_name":"가상 출처","source_url":"https://example.com/fictional/"+id,"published_at":"2026-12-26T01:00:00Z","auto_source":True,"image":copy.deepcopy(MANIFEST[cat])}
class Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp=tempfile.TemporaryDirectory();cls.root=Path(cls.tmp.name)
        shutil.copytree(ROOT/"assets",cls.root/"assets")
        # Test bytes, not documentary or publishable real-event assets.
        cls.test_bytes=b'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="800" height="450" fill="#123456"/></svg>'
        (cls.root/"assets/technical-fixture.svg").write_bytes(cls.test_bytes)
        cls.test_asset={"src":"assets/technical-fixture.svg","sha256":hashlib.sha256(cls.test_bytes).hexdigest()}
    @classmethod
    def tearDownClass(cls):cls.tmp.cleanup()
    def check(self,a,needle=None,root=None):
        issues=validate(a if isinstance(a,list) else [a],root or self.root,NOW)
        if needle is None:self.assertEqual(issues,[])
        else:self.assertTrue(any(needle in x for x in issues),issues)
    def reference(self,kind="original_reference"):
        a=fixture()
        i=a["image"];i.update(kind=kind,reuse="none",reference_for="article:"+a["id"],caption="AI 생성 참고 이미지 · 실제 사건 사진 아님" if kind=="ai_reference" else "참고 이미지 · 실제 사건 사진 아님")
        i.update(self.test_asset)
        i["rights"]["basis"]={"original_reference":"original","ai_reference":"generated","licensed_reference":"license"}[kind]
        if kind=="licensed_reference":i["rights"]["license_url"]="https://example.com/license"
        return a
    def actual(self):
        a=fixture();a["event_key"]="fictional-event-1"
        i=a["image"];i.update(kind="actual_event",reuse="same_event",reference_for="event:fictional-event-1",caption="합성 행사 사진 (검수용)")
        i.update(self.test_asset)
        i["rights"]["basis"]="owner_authorized";i["visual_review"]["event_match"]=True
        return a
    def test_01_all_six_categories(self):
        self.check([fixture("t"+str(i),c) for i,c in enumerate(MANIFEST)])
    def test_02_category_reuse_allowed(self):self.check([fixture("a"),fixture("b")])
    def test_03_no_image(self):
        a=fixture();del a["image"];self.check(a,"missing mandatory image")
    def test_04_bad_asset_url(self):
        a=fixture();a["image"]["src"]="https://example.com/x.jpg";self.check(a,"unsafe or missing asset")
    def test_05_path_traversal(self):
        a=self.reference();a["image"]["src"]="assets/../secret.svg";self.check(a,"path traversal")
    def test_06_missing_asset(self):
        a=self.reference();a["image"]["src"]="assets/fictional.svg";self.check(a,"missing asset")
    def test_07_hash_mismatch(self):
        a=fixture();a["image"]["sha256"]="0"*64;self.check(a,"hash mismatch")
    def test_08_blank_alt(self):
        a=fixture();a["image"]["alt"]="";self.check(a,"missing alt")
    def test_09_generic_alt(self):
        a=fixture();a["image"]["alt"]="사진";self.check(a,"generic alt")
    def test_10_ai_label(self):self.check(self.reference("ai_reference"))
    def test_11_ai_falsely_actual(self):
        a=self.reference("ai_reference");a["image"]["caption"]="실제 행사 사진";self.check(a,"reference label missing")
    def test_12_actual_event_mismatch(self):
        a=self.actual();a["event_key"]="different";self.check(a,"actual event scope mismatched")
    def test_13_missing_rights(self):
        a=self.actual();a["image"]["rights"]["status"]="unknown";self.check(a,"rights/license/permission unverified")
    def test_14_invalid_license(self):
        a=self.reference("licensed_reference");a["image"]["rights"]["license_url"]="http://example.com";self.check(a,"license URL missing")
    def test_15_expired_rights(self):
        a=self.actual();a["image"]["rights"]["expires_on"]="2026-12-25";self.check(a,"expired")
    def test_16_stale_rights(self):
        a=self.reference("licensed_reference");a["image"]["rights"]["checked_on"]="2026-08-01";self.check(a,"stale")
    def test_17_pi_unchecked(self):
        a=self.actual();a["image"]["private_data"]="unknown";self.check(a,"privacy not cleared")
    def test_18_pi_proof(self):
        a=self.actual();a["image"]["private_data"]="authorized_reviewed";self.check(a,"privacy permission evidence missing")
    def test_19_visual_unreviewed(self):
        a=fixture();a["image"]["visual_review"]["status"]="pending";self.check(a,"visual review not verified")
    def test_20_event_claim_false(self):
        a=self.actual();a["image"]["visual_review"]["event_match"]=False;self.check(a,"event claim inconsistent")
    def test_21_source_invalid(self):
        a=fixture();a["source_url"]="https://user:secret@example.com/a";self.check(a,"invalid source URL")
    def test_22_source_date_invalid(self):
        a=fixture();a["published_at"]="unknown";self.check(a,"invalid publication date")
    def test_23_cross_article_repeat(self):
        a=self.reference();b=copy.deepcopy(a);b["id"]="other";b["image"]["reference_for"]="article:other";self.check([a,b],"duplicate/reuse")
    def test_24_same_event_repeat(self):
        a=self.actual();b=copy.deepcopy(a);b["id"]="other";self.check([a,b])
    def test_25_category_mismatch(self):
        a=fixture();a["section"]="AI·에듀테크";self.check(a,"category fallback scope mismatch")
    def test_26_photo_alias_mismatch(self):
        a=fixture();a["photo"]="assets/old.jpg";self.check(a,"renderer photo alias mismatch")
    def test_27_safe_svg_blocks_script(self):
        a=self.reference();b=b'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><script>bad</script></svg>'
        with tempfile.TemporaryDirectory() as t:
            p=Path(t);(p/"assets").mkdir();(p/"assets/test.svg").write_bytes(b);a["image"].update(src="assets/test.svg",sha256=hashlib.sha256(b).hexdigest());self.check(a,"unsafe svg",p)
    def test_28_broken_raster(self):
        a=self.reference();b=b"not a real png"
        with tempfile.TemporaryDirectory() as t:
            p=Path(t);(p/"assets").mkdir();(p/"assets/test.png").write_bytes(b);a["image"].update(src="assets/test.png",sha256=hashlib.sha256(b).hexdigest());self.check(a,"broken raster" if importlib.util.find_spec("PIL") else "raster decoder unavailable: HOLD",p)
    def test_29_fallback_nonmutation(self):
        a=fixture();del a["image"];original=copy.deepcopy(a)
        out,n=enrich({"version":1,"items":[a]},MANIFEST);self.assertEqual(n,1);self.assertEqual(a,original)
        self.assertEqual({k:out["items"][0][k] for k in original},original);self.check(out["items"])
    def test_30_existing_photo_review(self):
        a=fixture();del a["image"];a["photo"]="assets/old.jpg"
        with self.assertRaises(ValueError):enrich({"items":[a]},MANIFEST)
    def test_31_existing_image_not_overwritten(self):
        a=fixture();a["image"]["rights"]["status"]="unknown"
        out,n=enrich({"items":[a]},MANIFEST);self.assertEqual(n,0);self.check(out["items"],"rights/license/permission unverified")
    def test_32_date_future(self):
        a=fixture();a["image"]["visual_review"]["reviewed_on"]="2026-12-27";self.check(a,"visual review not verified")
    def test_33_tv_card_required(self):
        a=fixture(cat="아름다운학교TV");a["source_type"]="tv";self.check(a);a["image"]=None;self.check(a,"missing mandatory image")
    def test_34_original_source_proof(self):
        a=fixture();a["source_type"]="original";del a["source_url"];self.check(a,"missing editorial source proof");a["source_proof"]="내부 증빙 ID";self.check(a)
    def test_35_reference_article_scope(self):
        a=self.reference();a["image"]["reference_for"]="article:other";self.check(a,"reference not mapped")
    def test_36_missing_caption(self):
        a=fixture();a["image"]["caption"]="";self.check(a,"missing caption")
    def test_37_invalid_status(self):
        a=fixture();a["image"]["rights"]["public_use"]=False;self.check(a,"rights/license/permission unverified")
    def test_38_no_empty_batch(self):self.check([],"nonempty array")
    def test_39_category_asset_cannot_be_disguised(self):
        a=self.actual();m=MANIFEST["ESG·지속가능"];a["image"].update(src=m["src"],sha256=m["sha256"]);self.check(a,"disguised as another kind")
    def png_bytes(self):
        def chunk(t,b):
            return struct.pack(">I",len(b))+t+b+struct.pack(">I",zlib.crc32(t+b)&0xffffffff)
        width,height=400,225
        rows=(b"\0"+b"\x12\x34\x56"*width)*height
        return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",width,height,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(rows))+chunk(b"IEND",b"")
    def test_40_valid_raster_requires_real_decoder(self):
        a=self.reference();b=self.png_bytes()
        with tempfile.TemporaryDirectory() as t:
            p=Path(t);(p/"assets").mkdir();(p/"assets/test.png").write_bytes(b)
            a["image"].update(src="assets/test.png",sha256=hashlib.sha256(b).hexdigest());self.check(a,None if importlib.util.find_spec("PIL") else "raster decoder unavailable: HOLD",p)
    def test_41_no_decoder_fails_closed_even_for_valid_raster(self):
        a=self.reference();b=self.png_bytes();original_import=__import__
        def blocked(name,*args,**kwargs):
            if name=="PIL" or name.startswith("PIL."):raise ImportError("synthetic missing decoder")
            return original_import(name,*args,**kwargs)
        with tempfile.TemporaryDirectory() as t:
            p=Path(t);(p/"assets").mkdir();(p/"assets/test.png").write_bytes(b)
            a["image"].update(src="assets/test.png",sha256=hashlib.sha256(b).hexdigest())
            with patch("builtins.__import__",side_effect=blocked):self.check(a,"raster decoder unavailable: HOLD",p)
if __name__=="__main__":unittest.main(verbosity=2)
