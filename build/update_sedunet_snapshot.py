# -*- coding: utf-8 -*-
"""세듀넷 뉴스·공지 라이브 피드(https://sedunet-education.vercel.app/news.json)를
아름다운학교신문 취재원 'sedunet' 스냅샷 항목으로 변환해 build/snapshot_selected.json에 반영한다.

사용: python3 build/update_sedunet_snapshot.py   (또는 select_snapshot.py가 이 모듈을 호출)
- 기존 source_key=='sedunet' 항목은 모두 지우고 라이브 피드의 날짜 있는 게시물로 대체한다(멱등).
- 피드 원문 스냅샷은 build/sedunet_news_feed.json에 보관한다.
"""
import json
import urllib.request

import quickjs

ROOT = '/workspace/work/beautiful-school-news'
FEED_URL = 'https://sedunet-education.vercel.app/news.json'
SOURCE_KEY = 'sedunet'
SOURCE_NAME = '세듀넷(SeDuNet)'
CATEGORY = 'AI·디지털배지·에듀테크'


def fetch_feed(timeout=30):
    req = urllib.request.Request(FEED_URL, headers={'User-Agent': 'beautiful-school-news-collector/1.0'})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return json.load(response)


def fetch_sedunet_items(engine_ctx=None, feed=None):
    """라이브 /news.json의 게시물을 snapshot_selected 항목 형식으로 변환한다."""
    feed = feed or fetch_feed()
    ctx = engine_ctx or quickjs.Context()
    if engine_ctx is None:
        ctx.eval(open(ROOT + '/assets/engine.js', encoding='utf-8').read())
    items = []
    for it in feed.get('items', []):
        title = str(it.get('title') or '').strip()
        date = str(it.get('date') or '').strip()
        summary = str(it.get('summary') or '').strip()
        link = str(it.get('url') or '').strip()
        if not (title and date and link):
            continue
        fit = json.loads(ctx.eval('JSON.stringify(BnewsEngine.fitScore(%s,%s))' % (
            json.dumps(title), json.dumps(summary))))
        items.append({
            'source_key': SOURCE_KEY,
            'source_name': SOURCE_NAME,
            'source_kind': 'platform',
            'category': CATEGORY,
            'title': title,
            'title_ko': title,
            'link': link,
            'date': date,
            'desc': summary,
            'desc_ko': summary,
            'lang': 'ko',
            'dept': it.get('category', ''),
            'fit': fit.get('score', 0),
            'section': fit.get('section', ''),
            'matches': fit.get('matches', []),
            'topValue': fit.get('topValue', ''),
            'values': fit.get('values', []),
        })
    items.sort(key=lambda x: x['date'], reverse=True)
    return items


def main():
    feed = fetch_feed()
    items = fetch_sedunet_items(feed=feed)
    path = ROOT + '/build/snapshot_selected.json'
    selected = json.load(open(path, encoding='utf-8'))
    before = sum(1 for x in selected if x.get('source_key') == SOURCE_KEY)
    selected = [x for x in selected if x.get('source_key') != SOURCE_KEY] + items
    json.dump(selected, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(feed, open(ROOT + '/build/sedunet_news_feed.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('sedunet snapshot: %d -> %d (total %d, feed updated %s)' % (
        before, len(items), len(selected), feed.get('updated', '')))
    return len(items)


if __name__ == '__main__':
    main()
