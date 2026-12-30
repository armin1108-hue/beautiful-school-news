import datetime as dt
import importlib.util
import json
import tempfile
import unittest
from unittest.mock import patch
from io import BytesIO
from pathlib import Path

spec = importlib.util.spec_from_file_location("news_update", Path(__file__).parents[1] / "scripts/update_news.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)
NOW = dt.datetime(2026, 12, 22, 3, tzinfo=dt.timezone.utc)
SOURCE = {"key": "education", "name": "교육부", "section": "정책·교육청"}


def item(title="학교의 지속가능한 교육", url="https://example.org/news/1"):
    return M.normalize(title, url, "Mon, 21 Dec 2026 12:00:00 GMT", "발행 매체", SOURCE, NOW)


class PressDigest(unittest.TestCase):
    def setUp(self):
        spec = importlib.util.spec_from_file_location("press_digest", Path(__file__).parents[1] / "scripts/press_digest.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        self.collect = lambda rows, old=(): module.digest([],old,rows,NOW,M.safe_url)

    def test_related_press_group_by_school_and_outlet(self):
        titles = ["감성초, 아름다운학교대상 수상", "세종 감성초등학교, 제27회 아름다운 학교 대상 교육감상",
                  "홍남초, 아름다운학교대상 수상", "감성초, 아름다운학교대상 수상"]
        rows = [item(t,"https://example.org/"+str(i)) for i,t in enumerate(titles)]
        rows[-1]["source_name"]="다른 신문"
        links = self.collect(rows+[rows[0]])
        self.assertEqual(len(links),4)
        self.assertEqual(len({a["press_event"] for a in links}),2)
        self.assertEqual(links,self.collect([],links))
        self.assertTrue(all("image" not in a and "body" not in a for a in links))

    def test_exclude_similar_awards_and_unsafe_links(self):
        bad = [item("교육청 돌봄 지원"), item("제3회 대한민국 ESG경영대상 고려대 수상"),
               item("제5회 대한민국 ESG경영대상 다른 기관 수상"),
               dict(item("감성초 아름다운학교대상 수상"),source_url="javascript:void(0)"),
               dict(item("홍남초 아름다운학교대상 수상"),source_name="블로그")]
        self.assertFalse(self.collect(bad))
        self.assertEqual(len(self.collect([item("고려대, 제5회 대한민국 ESG경영대상 수상")])),1)

class FeedValidation(unittest.TestCase):
    def test_rss_metadata_not_body(self):
        payload = b'<rss><channel><item><title>AI education - Publisher</title><link>https://example.org/1</link><pubDate>Mon, 21 Dec 2026 12:00:00 GMT</pubDate><source>Publisher</source><description>Full copyrighted body is not copied</description></item></channel></rss>'
        rows = M.parse_rss(payload, SOURCE, NOW)
        self.assertEqual(rows[0]["title"], "AI education")
        self.assertNotIn("body", rows[0])
        self.assertNotIn("description", rows[0])
        self.assertEqual(rows[0]["source_name"], "Publisher")

    def test_source_dates_preserved(self):
        self.assertEqual(item()["published_at"], "2026-12-21T12:00:00Z")

    def test_invalid_dates_and_future_rejected(self):
        for date in [None, "invalid", "2027-01-05"]:
            self.assertIsNone(M.normalize("AI 교육", "https://example.org/1", date, "신문", SOURCE, NOW))

    def test_irrelevant_title_rejected(self):
        self.assertIsNone(item("오늘의 주식 급등 종목"))

    def test_bad_urls_rejected(self):
        for url in ["javascript:alert(1)", "http://example.org", "https://localhost/", "https://127.0.0.1/", "https://user:pass@example.org/", "https://example.org:8080/"]:
            self.assertIsNone(item(url=url))

    def test_tracking_removed(self):
        self.assertEqual(M.safe_url("https://example.org/a?utm_source=x&id=3&fbclid=4#fragment"), "https://example.org/a?id=3")

    def test_distinct_sedunet_anchors(self):
        a = item(url="https://sedunet-education.vercel.app/education/news#news-a")
        b = item(url="https://sedunet-education.vercel.app/education/news#news-b")
        self.assertEqual(len(M.merge([], [a, b])), 1)  # Same title remains one story.
        b["title"] = "AI 시민교육"
        self.assertEqual(len(M.merge([], [a, b])), 2)

    def test_dedup_titles_urls_and_existing_seed(self):
        a = item()
        self.assertEqual(len(M.merge([a], [a, item(url="https://other.org/1")])), 1)
        self.assertEqual(M.merge([], [a], {M.title_key(a["title"])}), [])
        self.assertEqual(M.merge([], [a], known_urls={a["source_url"]}), [])

    def test_outage_keeps_archive(self):
        a = item()
        self.assertEqual(M.merge([a], []), [a])

    def test_stable_id(self):
        self.assertEqual(item()["id"], item()["id"])
        self.assertNotEqual(item()["id"], item(url="https://example.org/2")["id"])

    def test_xml_entities_rejected(self):
        with self.assertRaises(ValueError):
            M.parse_rss(b'<!DOCTYPE rss [<!ENTITY a "test">]><rss/>', SOURCE, NOW)

    def test_sedunet_structure(self):
        payload = json.dumps({"news": [{"id": "news-a", "title": "지속가능 교육", "date": "2026-12-17"}]}).encode()
        self.assertEqual(len(M.parse_sedunet(payload, SOURCE, NOW)), 1)

    def test_transient_feed_retry(self):
        source = dict(SOURCE, url="https://news.google.com/rss/search", type="rss")
        with patch.object(M.urllib.request, "build_opener") as build, patch.object(M.time, "sleep") as sleep:
            read = build.return_value.open
            read.side_effect = [M.urllib.error.HTTPError(source["url"], 503, "", {"Retry-After":"6"}, None),
                                BytesIO(b"<rss><channel/></rss>")]
            self.assertEqual(M.fetch_source(source, NOW), [])
            self.assertEqual(read.call_count, 2)
            sleep.assert_called_once_with(6)
            for code, headers in [(404, {}), (429, {"Retry-After": "60"})]:
                read.reset_mock()
                read.side_effect = M.urllib.error.HTTPError(source["url"], code, "", headers, None)
                with self.assertRaises(M.urllib.error.HTTPError):
                    M.fetch_source(source, NOW)
                self.assertEqual(read.call_count, 1)

    def test_atomic_write(self):
        with tempfile.TemporaryDirectory() as folder:
            p = Path(folder) / "news.json"
            M.write_json(p, {"items": [item()]})
            self.assertEqual(len(json.loads(p.read_text(encoding="utf-8"))["items"]), 1)
            self.assertFalse(p.with_suffix(".tmp").exists())


if __name__ == "__main__":
    unittest.main()
