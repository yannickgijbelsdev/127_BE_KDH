"""The security scan, against a small website on this computer."""
import asyncio
import json
import socket
import ssl
import subprocess
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

import security_scan as scan
import site_test as s

KEY = 'a' * 48
CODE = '127-97daac0ee9998dfcad6c9c0970da5ca411c86233'  # the same as in frontend/src/tools/logic/logic.test.mjs
PASSWORD = 'hunter2-very-secret'
AWS = 'AKIA' + 'ABCDEFGHIJKLMNOP'
PAGE = b'''<!doctype html><html><head><title>Shop</title><script src="/js/jquery-3.4.1.min.js"></script>
<script src="/js/app.js"></script></head><body>Hello</body></html>'''
LEAKY = {
    '/.env': f'DB_PASSWORD={PASSWORD}\n'.encode(), '/.git/HEAD': b'ref: refs/heads/main\n', '/backup.zip': b'PK\x03\x04' + b'x' * 50_000,
    '/info.php': b'<html><title>phpinfo()</title>PHP Version 8.1', '/uploads/': b'<html><title>Index of /uploads/</title>',
    '/openapi.json': b'{"openapi":"3.1.0"}', '/js/app.js.map': b'{"version":3,"sources":["a.js"]}',
}


class Site(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    asked = []

    def log_message(self, *args):
        pass

    def do_GET(self):
        host = self.headers['Host'].split('.')[0]
        self.asked.append((host, self.path))
        status, body, kind = 200, PAGE, 'text/html'  # every address gives the homepage, as on a single page app
        if self.path == '/js/app.js':
            body, kind = f'const k="{AWS}";\n//# sourceMappingURL=app.js.map'.encode(), 'text/javascript'
        elif self.path == scan.PROOF_FILE and host in ('leaky', 'tidy', 'walled'):
            body = CODE.encode() + b'\n'
        elif host == 'leaky' and self.path in LEAKY:
            body = LEAKY[self.path]
        elif host == 'walled' and self.path not in ('/', '/js/jquery-3.4.1.min.js'):
            status, body = 403, b'no'
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        if host == 'leaky' and self.headers['Origin']:
            self.send_header('Access-Control-Allow-Origin', self.headers['Origin'])
            self.send_header('Access-Control-Allow-Credentials', 'true')
        self.end_headers()
        self.wfile.write(body)


@pytest.fixture
def site(monkeypatch):
    server = ThreadingHTTPServer(('127.0.0.1', 0), Site)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    tried = []

    def connect(address, timeout=None):
        assert address[0] == '93.184.216.34'
        if address[1] == 6379:
            tried.append(address[1])
        elif address[1] != 80:
            tried.append(address[1])
            raise ConnectionRefusedError
        sock = socket.socket()
        sock.settimeout(timeout)
        sock.connect(server.server_address)
        return sock
    monkeypatch.setattr(s.socket, 'create_connection', connect)
    monkeypatch.setattr(s.socket, 'getaddrinfo', lambda host, *_, **__: [(socket.AF_INET, socket.SOCK_STREAM, 0, '', ('93.184.216.34', 0))])
    monkeypatch.setattr(s, 'READING', 0)
    dns = {}

    class Record:
        def __init__(self, text):
            self.strings = [text.encode()]

    def resolve(self, name, kind, lifetime):
        if name in dns:
            return [Record(dns[name])]
        raise scan.dns.resolver.NXDOMAIN
    monkeypatch.setattr(scan.dns.resolver.Resolver, 'resolve', resolve)
    Site.asked.clear()
    server.dns, server.tried = dns, tried
    yield server
    server.shutdown()


def run(url, key=KEY, lang='en'):
    async def collect():
        return [event async for event in scan.Scan(url, lang, key).events()]
    return asyncio.run(collect())


def test_code():
    assert scan.code_of(KEY) == CODE


def test_leaky_website(site):
    events = run('http://leaky.example.com')
    end = events[-1]
    assert end['type'] == 'result' and end['full'], end
    found = {f['id']: f for f in end['findings']}
    assert {'config', 'code', 'backups', 'tools', 'listing', 'docs', 'keys', 'maps', 'ports', 'cors', 'libraries', 'https'} <= set(found)
    assert not {'users', 'errors'} & set(found)
    assert '`/.env`' in found['config']['finding'] and 'Redis (6379)' in found['ports']['finding'] and 'jQuery 3.4.1' in found['libraries']['finding']
    levels = [f['level'] for f in end['findings']]
    assert levels == sorted(levels, key=['high', 'medium', 'low'].index)
    assert sum(level['count'] for level in end['levels']) == len(levels)
    said = json.dumps(events)
    assert PASSWORD not in said and AWS not in said
    assert run('http://leaky.example.com', lang='nl')[-1]['levels'][0]['label'] == 'Dringend'


def test_homepage_on_every_address_is_no_leak(site):
    state = {c['id']: c['state'] for c in run('http://tidy.example.com')[-1]['checks']}
    assert all(state[name] == 'ok' for name in ('config', 'code', 'backups', 'tools', 'listing', 'docs', 'users', 'errors', 'maps'))


def test_firewall_is_no_good_news(site):
    state = {c['id']: c['state'] for c in run('http://walled.example.com')[-1]['checks']}
    assert state['config'] == 'info' and state['backups'] == 'info'


def test_only_with_proof(site):
    end = run('http://stranger.example.com')[-1]
    assert end['type'] == 'error' and end['code'] == 'proof'
    assert {path for _, path in Site.asked} == {'/', scan.PROOF_FILE} and not site.tried
    site.dns['_127-check.stranger.example.com'] = '127-of-someone-else'
    assert run('http://stranger.example.com')[-1]['code'] == 'proof'


def test_proof_in_dns_needs_a_certificate(site):
    site.dns['_127-check.example.com'] = CODE
    assert run('http://stranger.example.com')[-1]['code'] == 'dns_https'
    assert {path for _, path in Site.asked} == {'/', scan.PROOF_FILE}


def test_proof_in_dns_does_not_open_the_ports(site, monkeypatch):
    site.dns['_127-check.example.com'] = CODE
    monkeypatch.setattr(scan.Scan, 'certified', lambda self, url: True)
    end = run('http://stranger.example.com')[-1]
    assert end['full'] and not site.tried
    assert {c['id']: c['state'] for c in end['checks']}['ports'] == 'info'


def test_quick_scan_asks_nothing_unusual(site):
    events = run('http://leaky.example.com', key=None)
    end = events[-1]
    assert end['type'] == 'result' and not end['full'] and not site.tried
    assert {path for _, path in Site.asked} == {'/', '/js/jquery-3.4.1.min.js', '/js/app.js'}
    assert 'keys' not in {c['id'] for c in end['checks']}
    assert [step['id'] for step in events[0]['steps']] == ['open', 'settings', 'scripts']


def test_website_on_the_same_server():
    one = scan.Scan('https://example.com', 'en', KEY)
    assert next(one.judge_ports({}, 'file', True))[1] is None


@pytest.mark.parametrize('url, text, library, old', [
    ('https://a.be/jquery.min.js?ver=3.7.1', '/*! jQuery v3.7.1 | (c)', ('jQuery', '3.7.1'), False),
    ('https://a.be/x.js', '/*! jQuery v1.12.4 | (c)', ('jQuery', '1.12.4'), True),
    ('https://a.be/x.js', '/*! jQuery UI - v1.13.2 - 2022', ('jQuery UI', '1.13.2'), False),
    ('https://cdn.a.be/ajax/libs/jquery/4.0.0/jquery.min.js', '', ('jQuery', '4.0.0'), False),
    ('https://cdn.a.be/npm/bootstrap@4.1.3/dist/js/bootstrap.min.js', '', ('Bootstrap', '4.1.3'), True),
    ('https://cdn.a.be/npm/bootstrap@5.3.0/dist/js/bootstrap.min.js', '', ('Bootstrap', '5.3.0'), False),
    ('https://cdn.a.be/npm/lodash@4.17.21/lodash.min.js', '', ('Lodash', '4.17.21'), True),
    ('https://a.be/npm/@angular/core@17.0.0/index.js', '', (None, None), None),
    ('https://a.be/bootstrap-icons-1.0.0.js', '', (None, None), None),
])
def test_libraries(url, text, library, old):
    assert scan.library_of(url, text) == library
    if old is not None:
        assert scan.outdated(*library) is old


def test_keys():
    def found(text):
        return [owner for owner, pattern in scan.KEYS if pattern.search(text)]
    assert found('mongodb://admin:Tr0ub4dor@db.example.com/x') == ['database']
    assert found('mongodb://user:password@localhost pk_live_' + 'a' * 30 + ' AIza' + 'b' * 35) == []
    assert found('sk_live_' + 'a1' * 12) == ['Stripe']


@pytest.mark.parametrize('old', [True, False])
def test_old_encryption(monkeypatch, tmp_path, old):
    """Against a real TLS server, so this also shows that our own OpenSSL can still offer the old versions."""
    subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=example.com', '-keyout', tmp_path / 'key', '-out', tmp_path / 'cert'], check=True, capture_output=True)
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.load_cert_chain(tmp_path / 'cert', tmp_path / 'key')
    context.set_ciphers('ALL:@SECLEVEL=0')
    context.minimum_version = ssl.TLSVersion.TLSv1 if old else ssl.TLSVersion.TLSv1_2
    listener = socket.create_server(('127.0.0.1', 0))

    def serve():
        sock, _ = listener.accept()
        try:
            context.wrap_socket(sock, server_side=True).close()
        except OSError:
            sock.close()
    threading.Thread(target=serve, daemon=True).start()
    plain = socket.create_connection
    monkeypatch.setattr(s.socket, 'create_connection', lambda address, timeout=None: plain(listener.getsockname(), timeout))
    monkeypatch.setattr(s.Session, 'resolve', lambda self, host: '93.184.216.34')
    assert scan.Scan('https://example.com', 'en').old_tls('example.com') is old
    listener.close()


def test_every_finding_has_its_text():
    from security_scan_texts import CHECKS, LEVELS, STEPS
    for level, title, findings, fix in CHECKS.values():
        assert level in LEVELS and all(len(text) == 2 and all(text) for text in (title, fix, *findings.values()))
    assert all(len(step[2]) == len(step[3]) == 2 for step in STEPS)


def test_route(site):
    import test_security  # sets the environment server.py needs
    from fastapi.testclient import TestClient
    client = TestClient(test_security.server.app)
    answer = client.post('/api/security-scan', json={'url': 'leaky.example.com', 'lang': 'en'})
    assert json.loads(answer.text.strip().splitlines()[-1])['full'] is False
    assert client.post('/api/security-scan', json={'url': 'leaky.example.com', 'key': 'short'}).status_code == 422
