import asyncio

import indexnow


class Settings:
    def __init__(self):
        self.doc = None

    async def find_one(self, _query):
        return self.doc

    async def update_one(self, _query, change, upsert):
        self.doc = change['$set']


class Db:
    def __init__(self):
        self.settings = Settings()


def run(monkeypatch, db, sitemap, key=indexnow.KEY):
    sent = []

    def fetch(url, data=None):
        if data:
            sent.append((url, data))
            return ''
        return sitemap if url.endswith('sitemap.xml') else key

    monkeypatch.setattr(indexnow, 'fetch', fetch)
    asyncio.run(indexnow.submit_new_pages(db, wait=0))
    return sent


def test_submits_once_per_change(monkeypatch):
    db = Db()
    one = '<url><loc>https://127.be/</loc></url>'
    sent = run(monkeypatch, db, one)
    assert sent[0][0] == indexnow.ENDPOINT
    assert sent[0][1]['urlList'] == ['https://127.be/']
    assert run(monkeypatch, db, one) == []
    assert len(run(monkeypatch, db, one + '<url><loc>https://127.be/nl/</loc></url>')) == 1


def test_homepage_instead_of_sitemap_or_key_is_not_submitted(monkeypatch):
    # nginx answers an unknown address with the homepage
    assert run(monkeypatch, Db(), '<html></html>') == []
    assert run(monkeypatch, Db(), '<loc>https://127.be/</loc>', key='<html></html>') == []


def test_failure_does_not_raise(monkeypatch):
    def fail(*_args):
        raise OSError('offline')

    monkeypatch.setattr(indexnow, 'fetch', fail)
    assert asyncio.run(indexnow.submit_new_pages(Db(), wait=0)) is False
