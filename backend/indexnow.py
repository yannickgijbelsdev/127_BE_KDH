"""Tells Bing and the other IndexNow search engines about the pages of 127.be after a deploy.

Google does not take part in IndexNow; it reads the sitemap.
"""
import asyncio
import hashlib
import json
import logging
import re
import urllib.request

ORIGIN = 'https://127.be'
# Not a secret: the same key is served at {ORIGIN}/{KEY}.txt, which proves the site is ours.
KEY = '130454d83b49ad5b81e68a5d80cf664e'
ENDPOINT = 'https://api.indexnow.org/indexnow'
WAIT_SECONDS = 120  # the new pages go live around the same time as the backend

logger = logging.getLogger(__name__)


def sitemap_urls(xml: str) -> list[str]:
    return re.findall(r'<loc>([^<]+)</loc>', xml)


def payload(urls: list[str]) -> dict:
    return {'host': '127.be', 'key': KEY, 'keyLocation': f'{ORIGIN}/{KEY}.txt', 'urlList': urls}


def fetch(url: str, data: dict | None = None) -> str:
    request = urllib.request.Request(
        url,
        data=json.dumps(data).encode() if data else None,
        headers={'Content-Type': 'application/json; charset=utf-8', 'User-Agent': '127.be'},
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        return response.read().decode()


async def submit_new_pages(db, wait: float = WAIT_SECONDS) -> bool:
    """Submits the sitemap once for every change in its list of pages. Never raises: the site works without it."""
    try:
        await asyncio.sleep(wait)
        urls = sitemap_urls(await asyncio.to_thread(fetch, f'{ORIGIN}/sitemap.xml'))
        if not urls or (await asyncio.to_thread(fetch, f'{ORIGIN}/{KEY}.txt')).strip() != KEY:
            return False
        digest = hashlib.sha256('\n'.join(sorted(urls)).encode()).hexdigest()
        sent = await db.settings.find_one({'_id': 'indexnow'})
        if sent and sent.get('digest') == digest:
            return False
        await asyncio.to_thread(fetch, ENDPOINT, payload(urls))
        await db.settings.update_one({'_id': 'indexnow'}, {'$set': {'digest': digest}}, upsert=True)
        logger.info('IndexNow: submitted %d pages', len(urls))
        return True
    except Exception as error:
        logger.warning('IndexNow: not submitted (%s)', error)
        return False
