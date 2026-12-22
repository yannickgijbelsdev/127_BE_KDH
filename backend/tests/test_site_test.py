"""The website test, against a small website on this computer."""
import asyncio
import gzip
import json
import socket
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

import site_test as s

PAGE = """<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Bakkerij Janssens in Genk</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/style.css"><script src="/old.js"></script><script src="/new.js" defer></script></head>
<body><h1>Vers brood</h1><img src="/bread.jpg"><img src="/later.jpg" loading="lazy" alt=""><a href="/x"><svg><title>Winkelmand</title></svg></a>
<a href="/y"><i></i></a><button>Bestel</button><input id="mail"><label for="mail">Mail</label><input name="nameless">
<noscript><img src="/pixel.gif"></noscript><h3>Openingsuren</h3></body></html>"""


class Site(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    asked = []

    def log_message(self, *args):
        pass

    def answer(self, status, body=b'', **headers):
        self.send_response(status)
        for name, value in headers.items():
            self.send_header(name.replace('_', '-'), value)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self.asked.append(self.path)
        host = self.headers['Host']
        if host == 'moved.example.com':
            return self.answer(301, Location='http://www.example.com/')
        if host == 'inside.example.com':
            return self.answer(302, Location='http://private.example.com/')
        if host == 'port.example.com':
            return self.answer(302, Location='http://www.example.com:22/')
        if host == 'circle.example.com':
            return self.answer(302, Location='/')
        if host == 'closed.example.com':
            return self.answer(403)
        if host == 'silent.example.com':
            time.sleep(3)
            return None
        if self.path == '/':
            return self.answer(200, gzip.compress(PAGE.encode()), Content_Type='text/html', Content_Encoding='gzip', Set_Cookie='a=1', Server='nginx/1.2.3')
        if self.path == '/bread.jpg':
            return self.answer(200, b'x' * 300_000, Content_Type='image/jpeg', Cache_Control='max-age=31536000')
        if self.path == '/robots.txt':
            return self.answer(200, b'User-agent: *\nDisallow: /secret\nSitemap: /map.xml\n', Content_Type='text/plain')
        if self.path == '/map.xml':
            return self.answer(200, b'<urlset></urlset>', Content_Type='application/xml')
        if self.path == '/old.js':
            return self.answer(404)
        return self.answer(200, b'a' * 2000, Content_Type='text/css')


@pytest.fixture
def site(monkeypatch):
    server = ThreadingHTTPServer(('127.0.0.1', 0), Site)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    def connect(address, timeout=None):
        if address[1] != 80:
            raise ConnectionRefusedError
        assert address[0] == '93.184.216.34'
        sock = socket.socket()
        sock.settimeout(timeout)
        sock.connect(server.server_address)
        return sock
    monkeypatch.setattr(s.socket, 'create_connection', connect)
    monkeypatch.setattr(s.socket, 'getaddrinfo', lambda host, *_, **__: [(socket.AF_INET, socket.SOCK_STREAM, 0, '', ('10.0.0.5' if host.startswith('private') else '93.184.216.34', 0))])
    monkeypatch.setattr(s, 'public_addresses', lambda host: ['93.184.216.34'] if host == 'private-here.example.com' else ['10.0.0.5'] if host == 'private-everywhere.example.com' else [])
    monkeypatch.setattr(s, 'BETWEEN', 0)
    monkeypatch.setattr(s, 'READING', 0)
    Site.asked.clear()
    yield server
    server.shutdown()


def run(url, lang='en'):
    async def collect():
        return [event async for event in s.Test(url, lang).events()]
    events = asyncio.run(collect())
    json.dumps(events)
    return events


def test_whole_test(site):
    events = run('moved.example.com')
    result = events[-1]
    assert result['type'] == 'result', result
    assert events[0]['type'] == 'plan'
    assert result['url'] == 'http://www.example.com/'
    state = {c['id']: c['state'] for c in result['checks']}
    assert state['https'] == 'bad' and state['redirects'] == 'ok' and state['sitemap'] == 'ok' and state['robots'] == 'ok'
    assert state['description'] == 'bad' and state['viewport'] == 'ok' and state['headings'] == 'warn'
    said = {c['id']: c['finding'] for c in result['checks']}
    assert said['alt'] == '1 of the 2 images have no alt text.'
    assert said['labels'] == '1 of the 2 fields have no label.'
    assert said['names'] == '1 link or button has no text.'
    assert said['blocking'] == 'Before anything shows, the browser waits for 1 script and 1 style file.'
    assert 'bread.jpg' in said['images'] and 'old.js' in said['broken'] and 'nginx/1.2.3' in said['versions']
    assert {f['name'] for f in result['files']} == {'style.css', 'old.js', 'new.js', 'bread.jpg'}
    assert Site.asked.count('/bread.jpg') == s.ROUNDS and len(result['files']) == 4
    assert '/later.jpg' not in Site.asked and '/pixel.gif' not in Site.asked
    costs = [i['cost'] for i in result['improve']]
    assert costs == sorted(costs, reverse=True)
    assert abs(100 - result['score'] - sum(costs)) < 3


def test_website_on_our_own_network(site):
    assert run('http://private-here.example.com')[-1]['type'] == 'result'
    assert run('http://private-everywhere.example.com')[-1]['code'] == 'private'


def test_dutch(site):
    result = run('www.example.com', 'nl')[-1]
    assert [c['label'] for c in result['categories']] == ['Snelheid', 'Vindbaarheid', 'Beveiliging', 'Mobiel en toegankelijk']
    assert any('300 kB' in f['size'] for f in result['files'])


@pytest.mark.parametrize('url, code', [
    ('private.example.com', 'private'), ('inside.example.com', 'private'), ('port.example.com', 'address'), ('circle.example.com', 'redirects'), ('closed.example.com', 'refused'),
    ('127.0.0.1', 'address'), ('localhost', 'address'), ('example.com:22', 'address'), ('ftp://example.com', 'address'), ('http://me:secret@example.com', 'address'), ('', 'address'), ('http://[::1]/', 'address'),
])
def test_refused_addresses(site, url, code):
    end = run(url)[-1]
    assert end['type'] == 'error' and end['code'] == code
    assert '/' not in Site.asked or code != 'address' or url.startswith('port')


def test_stops_in_time(site, monkeypatch):
    monkeypatch.setattr(s, 'TOTAL_SECONDS', .5)
    begin = time.monotonic()
    assert run('http://silent.example.com')[-1]['code'] == 'slow'
    assert time.monotonic() - begin < 2.5


@pytest.mark.parametrize('address, public', [('10.1.2.3', False), ('127.0.0.1', False), ('169.254.169.254', False), ('100.64.0.1', False), ('192.168.1.1', False), ('0.0.0.0', False), ('224.0.0.1', False), ('77.75.48.93', True)])
def test_public(address, public):
    assert s.is_public(address) is public


def test_strange_pages_end_soon():
    begin = time.monotonic()
    s.Page('https://example.com/', '<b>x' * 300_000)
    s.Page('https://example.com/', '<a href=x>' * 100_000 + '</p>' * 100_000)
    assert time.monotonic() - begin < 10


def test_packed_bomb():
    import http.client
    headers = http.client.HTTPMessage()
    headers['Content-Encoding'] = 'gzip'
    assert len(s.unpack(s.Answer('', 200, headers, gzip.compress(b'0' * 30_000_000), {}, 0, True))) == s.MAX_HTML


def test_route(site, monkeypatch):
    import test_security  # sets the environment server.py needs
    from fastapi.testclient import TestClient
    client = TestClient(test_security.server.app)
    monkeypatch.setattr(test_security.server, 'tested_site_limiter', s.domain_info.Limiter(1, 60))
    answer = client.post('/api/site-test', json={'url': 'www.example.com', 'lang': 'en'})
    assert answer.headers['x-accel-buffering'] == 'no'
    assert json.loads(answer.text.strip().splitlines()[-1])['type'] == 'result'
    assert client.post('/api/site-test', json={'url': 'www.example.com'}).status_code == 429
    assert test_security.server.tests_running == 0


def test_names_of_links_inside_each_other():
    page = s.Page('https://example.com/', '<body><h2><a href="/1"><i></i></a></h2><h2><a href="/2"></a>Twee</h2><a href="/3" aria-label="Drie"></a><button><img src="x.png" alt="Zoek"></button>')
    assert [bool(c['named'] or c['text']) for c in page.controls] == [False, False, True, True]
    assert [node['text'].strip() for _, node in page.headings] == ['', 'Twee']


def test_website_on_the_same_server(monkeypatch):
    """The private way in is only for websites that everyone finds at this server, and only over checked https."""
    monkeypatch.setattr(s, 'OWN_HOST', 'own.example.com')
    monkeypatch.setattr(s.socket, 'getaddrinfo', lambda *_, **__: [(socket.AF_INET, socket.SOCK_STREAM, 0, '', ('172.17.0.1', 0))])
    monkeypatch.setattr(s, 'public_addresses', lambda host: {'elsewhere.example.com': ['1.1.1.1'], 'nowhere.example.com': []}.get(host, ['93.184.216.34']))
    session = s.Session()
    assert session.resolve('neighbour.example.com') == '172.17.0.1'
    assert session.resolve('elsewhere.example.com') == '1.1.1.1'
    with pytest.raises(s.Failed):
        session.resolve('nowhere.example.com')
    for port, context in ((80, None), (443, None), (443, session.loose)):
        with pytest.raises(OSError, match='only https'):
            session.connect('neighbour.example.com', port, context)


def test_only_koodh_may_use_it_from_elsewhere():
    import test_security
    from fastapi.testclient import TestClient
    client = TestClient(test_security.server.app)

    def ask(origin, path='/api/site-test'):
        return client.options(path, headers={'Origin': origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type'}).headers.get('access-control-allow-origin')
    assert ask('https://koodh.com') == 'https://koodh.com'
    assert ask('https://koodh.com', '/api/security-scan') == 'https://koodh.com'
    assert ask('https://example.com') is None and ask('https://example.com', '/api/security-scan') is None
    assert ask('https://koodh.com', '/api/domain') is None
    assert client.post('/api/site-test', json={'url': ''}, headers={'Origin': 'https://koodh.com'}).headers['access-control-allow-origin'] == 'https://koodh.com'
