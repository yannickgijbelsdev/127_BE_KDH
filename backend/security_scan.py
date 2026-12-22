"""Looks for security problems of a website. It only reads: nothing is guessed, sent in or changed.

There are two scans. The quick one looks at what every visitor's browser gets anyway, so anyone may run it on any
website. The full one also asks for files that should not be public, and tries ports. That is only allowed on a website
of your own, so it first looks for proof: a code on the website itself or in its DNS. The code is a hash of a key that
stays in the visitor's browser, so a code that everyone can see is of no use to anyone else.

Found files and keys are named, but what is in them is never shown. The texts are in security_scan_texts.py.
"""
import asyncio
import hashlib
import http.client
import re
import secrets
import socket
import ssl
import time
import warnings
from collections import Counter
from urllib.parse import urljoin, urlsplit

import dns.exception
import dns.resolver

from security_scan_texts import CHECKS, ELSEWHERE, ERRORS, LEVELS, STEPS
from site_test import MAX_HTML, Failed, Test, judge_security, read_page, tidy, unpack
from site_test_texts import ERRORS as TEST_ERRORS
from site_test_texts import spoken

KEY = r'^[A-Za-z0-9_-]{22,64}$'
PROOF_FILE = '/.well-known/127-check.txt'
PROOF_NAME = '_127-check'
SCRIPTS = 25            # of the page, to look for old libraries and keys
SCRIPT_SIZE = 3_000_000
PROBE_SIZE = 20_000     # enough to recognise a file
PROBE_SECONDS = 35
PORT_SECONDS = 2.5
STRANGER = 'https://127-security-scan.example'


def code_of(key: str) -> str:
    return '127-' + hashlib.sha256(key.encode()).hexdigest()[:40]


# ---------- what should not be public ----------

def text_like(pattern: str, flags=re.M):
    """The file holds this, and is not a web page: many websites answer every address with their homepage."""
    found = re.compile(pattern.encode(), flags)
    return lambda body: bool(found.search(body)) and not re.match(rb'\s*<(!doctype|html|head)', body, re.I)


def page_like(*words: str):
    return lambda body: all(word.encode() in body for word in words)


ENV = text_like(r'^(export\s+)?[A-Z][A-Z0-9_]{2,}\s*=')
SQL = re.compile(rb'CREATE TABLE|INSERT INTO|-- (MySQL|MariaDB|PostgreSQL database) dump')
COMPOSE = text_like(r'^services:\s*$')
OPENAPI = text_like(r'"(openapi|swagger)"\s*:\s*"\d')


def backup_like(body: bytes) -> bool:
    return body.startswith((b'PK\x03\x04', b'\x1f\x8b', b'SQLite format 3')) or bool(SQL.search(body))


# (check it belongs to, path, how to recognise it)
PLACES = [
    *(('config', path, ENV) for path in ('/.env', '/.env.local', '/.env.production', '/.env.backup', '/.env.bak', '/.env.old', '/backend/.env', '/api/.env')),
    *(('config', path, text_like(r'DB_PASSWORD')) for path in ('/wp-config.php.bak', '/wp-config.php.old', '/wp-config.php.save', '/wp-config.php~', '/wp-config.txt')),
    *(('config', path, text_like(r'<\?php')) for path in ('/config.php.bak', '/config.php.old', '/config.php~')),
    *(('config', path, COMPOSE) for path in ('/docker-compose.yml', '/docker-compose.yaml', '/compose.yaml')),
    *(('config', path, text_like(r'-----BEGIN [A-Z ]*PRIVATE KEY-----')) for path in ('/id_rsa', '/.ssh/id_rsa', '/server.key', '/privkey.pem')),
    ('config', '/.aws/credentials', text_like(r'^aws_access_key_id\s*=')),
    ('config', '/.git-credentials', text_like(r'^https?://[^:\s]+:[^@\s]+@')),
    ('config', '/.npmrc', text_like(r'_authToken\s*=')),
    ('config', '/.htpasswd', text_like(r'^[^:\s<]+:(\$|\{SHA\})')),
    ('code', '/.git/HEAD', text_like(r'\A(ref: refs/|[0-9a-f]{40}\s*\Z)')),
    ('code', '/.git/config', text_like(r'^\[core\]')),
    ('code', '/.svn/wc.db', lambda body: body.startswith(b'SQLite format 3')),
    *(('backups', path, backup_like) for path in (
        '/backup.zip', '/backup.tar.gz', '/backup.sql', '/backup.sql.gz', '/dump.sql', '/dump.sql.gz', '/database.sql', '/db.sql', '/db.sqlite3',
        '/site.zip', '/www.zip', '/website.zip', '/{host}.zip', '/{host}.tar.gz', '/{host}.sql', '/{name}.zip', '/{name}.sql')),
    *(('tools', path, page_like('PHP Version', 'phpinfo')) for path in ('/phpinfo.php', '/info.php', '/test.php', '/_profiler/phpinfo')),
    ('tools', '/server-status', page_like('Apache Server Status')),
    ('tools', '/adminer.php', page_like('Adminer', '<form')),
    ('tools', '/phpmyadmin/', page_like('phpMyAdmin', '<form')),
    ('tools', '/actuator/env', text_like(r'"propertySources"')),
    ('tools', '/telescope/requests', page_like('<title>Telescope')),
    ('tools', '/elmah.axd', page_like('Error log for')),
    ('tools', '/metrics', text_like(r'^# HELP ')),
    *(('docs', path, OPENAPI) for path in ('/openapi.json', '/api/openapi.json', '/swagger.json', '/swagger/v1/swagger.json', '/v2/api-docs')),
    ('users', '/wp-json/wp/v2/users', text_like(r'\A\s*\[\s*\{.*"slug"\s*:', re.S)),
]
FOLDERS = ('/uploads/', '/files/', '/backup/', '/backups/', '/logs/', '/wp-content/uploads/')
LISTING = re.compile(rb'<title>\s*(Index of /|Directory listing for )', re.I)
SOURCE_MAP = re.compile(rb'\s*\{\s*"(version|file|sources|mappings|names|sections)"\s*:')
CRASH = re.compile(rb'Traceback \(most recent call last\)|<b>(Fatal|Parse) error</b>:|Whoops\\|\bat (java|org\.springframework)\.|You\'re seeing this error because you have <code>DEBUG = True|Microsoft \.NET Framework Version')

# Keys that never belong in a page. Keys that are made to be public, such as those of Google Maps or Stripe (pk_), are left out.
KEYS = [
    ('Amazon AWS', r'\bAKIA[0-9A-Z]{16}\b'),
    ('Stripe', r'\b[sr]k_live_[0-9a-zA-Z]{20,}'),
    ('GitHub', r'\b(?:gh[pousr]_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{60,})'),
    ('GitLab', r'\bglpat-[0-9A-Za-z_-]{20}'),
    ('Slack', r'\bxox[bpars]-[0-9A-Za-z-]{20,}'),
    ('OpenAI', r'\bsk-(?:proj-)?[0-9A-Za-z_-]{20,}T3BlbkFJ[0-9A-Za-z_-]{20,}'),
    ('Anthropic', r'\bsk-ant-[0-9A-Za-z_-]{30,}'),
    ('SendGrid', r'\bSG\.[0-9A-Za-z_-]{22}\.[0-9A-Za-z_-]{43}'),
    ('Mollie', r'\blive_[0-9A-Za-z]{30,}\b'),
    ('private key', r'-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----\s*[A-Za-z0-9+/=\\]{40}'),
    ('database', r'\b(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis)://[^\s:/"\'`$<>{}]+:(?!(?i:pass|secret|wachtwoord|xxx|your|\*))[^\s@"\'`$<>{}]{4,}@[\w.-]+'),
]
KEYS = [(owner, re.compile(pattern)) for owner, pattern in KEYS]

# (port, service, how bad it is when everyone can reach it)
PORTS = [
    (21, 'FTP', 'medium'), (23, 'Telnet', 'high'), (445, 'SMB', 'high'), (1433, 'SQL Server', 'high'), (2375, 'Docker', 'high'), (3306, 'MySQL', 'high'),
    (3389, 'Remote Desktop', 'high'), (5432, 'PostgreSQL', 'high'), (5900, 'VNC', 'high'), (6379, 'Redis', 'high'), (8006, 'Proxmox', 'medium'),
    (9000, 'Portainer', 'medium'), (9200, 'Elasticsearch', 'high'), (11211, 'Memcached', 'high'), (27017, 'MongoDB', 'high'),
]

# Safe from this version on, per major version, from the list of Retire.js of December 2026. A major version that
# is not named here is newer than the known problems. None: no version of it is safe any more.
LIBRARIES = {
    'jQuery': (r'jquery', {1: None, 2: None, 3: (3, 5, 0)}),
    'jQuery UI': (r'jquery[.-]ui', {1: (1, 13, 2)}),
    'Bootstrap': (r'bootstrap', {2: None, 3: (3, 4, 2), 4: (4, 3, 1)}),
    'AngularJS': (r'angular(?:js)?', {1: None}),
    'Lodash': (r'lodash', {4: (4, 18, 1)}),
    'Moment.js': (r'moment', {2: (2, 31, 0)}),
    'Underscore': (r'underscore', {1: (1, 13, 8)}),
    'Handlebars': (r'handlebars', {4: (4, 7, 10)}),
}
# In the comment at the top of the file itself.
BANNERS = {
    'jQuery': r'jQuery (?:JavaScript Library )?v(\d+\.\d+\.\d+)', 'jQuery UI': r'jQuery UI - v(\d+\.\d+\.\d+)', 'Bootstrap': r'Bootstrap v(\d+\.\d+\.\d+)',
    'AngularJS': r'AngularJS v(\d+\.\d+\.\d+)', 'Moment.js': r'//! version : (\d+\.\d+\.\d+)', 'Underscore': r'Underscore\.js (\d+\.\d+\.\d+)', 'Handlebars': r'handlebars v(\d+\.\d+\.\d+)',
}


def library_of(url: str, text: str) -> tuple:
    """(name, version) of a known library, from its own first lines or else from its address."""
    for name, pattern in BANNERS.items():
        found = re.search(pattern, text[:1500])
        if found:
            return name, found[1]
    path = urlsplit(url).path.lower()
    for name, (word, _) in LIBRARIES.items():
        # /jquery-3.4.1.min.js, /jquery/3.4.1/jquery.min.js and /npm/jquery@3.4.1/dist/jquery.min.js
        found = re.search(rf'/{word}(?:\.js)?[@/-]v?(\d+\.\d+\.\d+)(?:[./]|$)', path)
        if found:
            return name, found[1]
    return None, None


def outdated(name: str, version: str) -> bool:
    numbers = tuple(map(int, version.split('.')))
    safe = LIBRARIES[name][1]
    if numbers[0] not in safe:
        return numbers[0] < min(safe)
    return safe[numbers[0]] is None or numbers < safe[numbers[0]]


# ---------- the scan ----------

class Scan(Test):
    seconds = 100

    def __init__(self, text: str, lang: str, key: str = None):
        super().__init__(text, lang)
        self.code = code_of(key) if key else None

    def check(self, name, score, finding, values):
        """A finding with a level when something is wrong. `score` is the level, or a score of the website test."""
        level, title, findings, fix = CHECKS[name]
        if isinstance(score, str):
            level = score
        elif score is None or score >= .9:
            level = None
        elif score == .5 and name == 'https':
            level = 'medium'  # it still works, but not for long
        result = {
            'type': 'check', 'id': name, 'state': 'info' if score is None else 'ok' if level is None else 'bad' if level == 'high' else 'warn',
            'title': self.say(title), 'finding': spoken(self.say(findings[finding]), values, self.lang),
        }
        self.results.append({**result, 'level': level, 'fix': self.say(fix)})
        return result

    # Everything below runs in threads.

    def ask(self, url, **options):
        """An answer, or None when there is none."""
        try:
            return self.session.get(url, **options)
        except (Failed, OSError, http.client.HTTPException, ValueError):
            return None

    def proof(self, url) -> str:
        """How the website shows that this visitor may scan it: with a file, in the DNS, or not."""
        answer = self.ask(urljoin(url, PROOF_FILE), limit=1000, encoding='identity')
        if answer and answer.status == 200 and answer.body.strip() == self.code.encode():
            return 'file'
        resolver = dns.resolver.Resolver(configure=False)
        resolver.nameservers = ['1.1.1.1', '8.8.8.8']
        labels = urlsplit(url).hostname.split('.')
        # A code at example.com counts for www.example.com as well.
        for start in range(len(labels) - 1):
            try:
                records = resolver.resolve('.'.join([PROOF_NAME, *labels[start:]]), 'TXT', lifetime=5)
            except dns.exception.DNSException:
                continue
            if any(b''.join(record.strings).strip() == self.code.encode() for record in records):
                return 'dns'
        return ''

    def certified(self, url) -> bool:
        return url.startswith('https://') and not self.session.cert_error

    def old_tls(self, host):
        """Whether the server still accepts TLS 1.0 or 1.1. None when we cannot tell."""
        context = ssl._create_unverified_context() if self.session.cert_error else ssl.create_default_context()
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', DeprecationWarning)
            context.minimum_version = ssl.TLSVersion.TLSv1
            context.maximum_version = ssl.TLSVersion.TLSv1_1
        context.set_ciphers('ALL:@SECLEVEL=0')
        try:
            sock, _ = self.session.connect(host, 443, context)
        except ssl.SSLCertVerificationError:
            return True  # it got as far as the certificate
        except (ssl.SSLError, ConnectionError):
            return False
        except (Failed, OSError):
            return None
        with self.session.lock:
            self.session.open.discard(sock)
        sock.close()
        return True

    def trusts_strangers(self, url):
        """Whether any other website may read the answers a logged-in visitor gets."""
        answer = self.ask(url, body=False, extra={'Origin': STRANGER})
        if not answer:
            return None
        return answer.header('access-control-allow-origin') == STRANGER and answer.header('access-control-allow-credentials').lower() == 'true'

    def script(self, url):
        try:
            answer, _ = self.session.follow(url, limit=SCRIPT_SIZE)
            if answer.status == 200:
                return unpack(answer).decode('utf-8', 'replace')
        except (Failed, OSError, http.client.HTTPException, ValueError):
            pass
        return ''

    def probe(self, url):
        """(status, first part of the file), or (None, b'') without an answer."""
        answer = self.ask(url, limit=PROBE_SIZE, encoding='identity')
        if not answer:
            return None, b''
        body = answer.body
        if answer.header('content-encoding'):
            try:
                body = unpack(answer)[:PROBE_SIZE]
            except Failed:
                body = b''
        return answer.status, body

    def port_open(self, ip, port):
        try:
            socket.create_connection((ip, port), PORT_SECONDS).close()
            return True
        except OSError:
            return False

    async def side_by_side(self, step, function, jobs, answers, seconds):
        """Fills `answers` with what function(job) says for each job, as far as it comes in on time."""
        loop, end = asyncio.get_running_loop(), time.monotonic() + seconds
        waiting = {loop.run_in_executor(self.files_pool, function, job): job for job in jobs}
        while waiting and time.monotonic() < end:
            done, _ = await asyncio.wait(waiting, timeout=max(.1, end - time.monotonic()), return_when=asyncio.FIRST_COMPLETED)
            for job in done:
                answers[waiting.pop(job)] = job.result()
            yield self.step(step, 'busy', f'{len(answers)}/{len(jobs)}')
        for job in waiting:
            job.cancel()

    # What the answers mean.

    def judge_settings(self, page, main, line, to_https, old, strangers):
        yield from judge_security(page, main, self.session, line, to_https)
        if main.url.startswith('https://'):
            yield 'tls', None if old is None else 0 if old else 1, 'unknown' if old is None else 'old' if old else 'ok', {}
        if strangers is not None:
            yield 'cors', 0 if strangers else 1, 'open' if strangers else 'ok', {}

    def judge_scripts(self, scripts):
        found = {library_of(url, text) for url, text in scripts.items()} - {(None, None)}
        old = sorted(f'{name} {version}' for name, version in found if outdated(name, version))
        yield 'libraries', 'medium' if old else 1, 'old' if old else 'ok' if found else 'none', {'names': ', '.join(old), 'count': len(found)}

    def judge_places(self, answers, asked):
        """asked: (check, url, recognise)."""
        found = {}
        # A website that turns us away, or is too slow, was not really looked at.
        lost = sum(1 for _, url, _ in asked if answers.get(url, (None,))[0] in (None, 429, 503))
        firewall = sum(1 for _, url, _ in asked if answers.get(url, (None,))[0] in (401, 403, 406))
        unsure = lost > len(asked) * .1 or firewall > len(asked) * .6
        for name, url, recognise in asked:
            status, body = answers.get(url, (None, b''))
            if status is not None and (status == 200 or name == 'errors') and recognise(body):
                found.setdefault(name, []).append(urlsplit(url).path)
        for name in ('config', 'code', 'backups', 'tools', 'listing', 'docs', 'users', 'errors'):
            places = found.get(name, [])
            if places:
                yield name, CHECKS[name][0], 'found', {'names': ', '.join(f'`{place}`' for place in places[:6]), 'count': len(places)}
            else:
                yield name, None if unsure else 1, 'unknown' if unsure else 'ok', {}

    def judge_leaks(self, texts, maps):
        keys = sorted({(owner, urlsplit(url).path.rsplit('/', 1)[-1] or '/') for url, text in texts.items() for owner, pattern in KEYS if pattern.search(text)})
        yield 'keys', 'high' if keys else 1, 'found' if keys else 'ok', {'names': ', '.join(f'{owner} (`{place}`)' for owner, place in keys[:6])}
        yield 'maps', 'low' if maps else 1, 'found' if maps else 'ok', {'names': ', '.join(f'`{place}`' for place in maps[:3]), 'count': len(maps)}

    def judge_ports(self, answers, proof, neighbour):
        if neighbour or proof != 'file':
            yield 'ports', None, 'neighbour' if neighbour else 'dns', {}
            return
        found = [(port, service, level) for port, service, level in PORTS if answers.get(port)]
        if len(found) > 8:
            yield 'ports', None, 'all', {}  # a firewall that answers for every port
        elif len(answers) < len(PORTS):
            yield 'ports', None, 'unknown', {}
        else:
            level = 'high' if any(level == 'high' for *_, level in found) else 'medium'
            yield 'ports', level if found else 1, 'found' if found else 'ok', {'names': ', '.join(f'{service} ({port})' for port, service, _ in found), 'count': len(found)}

    # The scan itself.

    async def run(self):
        if not self.url:
            raise Failed('address')
        yield {'type': 'plan', 'steps': [{'id': name, 'label': self.say(label), 'about': self.say(about)} for name, full, label, about in STEPS if self.code or not full]}

        yield self.step('open', 'busy', self.url)
        main, _ = await self.thread(self.open)
        if main.status in (401, 403, 429, 503):
            raise Failed('refused', str(main.status))
        if main.status >= 400:
            raise Failed('status', str(main.status))
        kind = main.header('content-type').lower()
        if kind and 'html' not in kind:
            raise Failed('no_page')
        page = await self.thread(read_page, main)
        host, https = urlsplit(main.url).hostname, main.url.startswith('https://')
        yield self.step('open', 'done', main.url)

        proof = ''
        if self.code:
            yield self.step('owner', 'busy')
            proof = await self.thread(self.proof, main.url)
            if not proof:
                raise Failed('proof', host)
            # The DNS only shows whose name it is. The certificate shows that this server belongs to the name:
            # anyone can point a name of their own to someone else's server.
            if proof == 'dns' and not self.certified(main.url):
                raise Failed('dns_https', host)
            yield self.step('owner', 'done')

        yield self.step('settings', 'busy')
        line = await self.thread(self.handshake, host) if https else None
        old = await self.thread(self.old_tls, host) if https else None
        to_https = https and await self.thread(self.http_goes_to_https, host)
        strangers = await self.thread(self.trusts_strangers, main.url)
        async for event in self.show('settings', self.judge_settings(page, main, line, to_https, old, strangers)):
            yield event

        yield self.step('scripts', 'busy')
        wanted = [url for url, sort in page.files.items() if sort == 'script'][:SCRIPTS]
        scripts = {}
        async for event in self.side_by_side('scripts', self.script, wanted, scripts, 20):
            yield event
        async for event in self.show('scripts', self.judge_scripts(scripts)):
            yield event

        if proof:
            async for event in self.full(main, page, host, proof, scripts):
                yield event
        yield self.summary(main, proof)

    async def full(self, main, page, host, proof, scripts):
        yield self.step('files', 'busy')
        bare = host.removeprefix('www.')
        asked = [(name, urljoin(main.url, path.format(host=bare, name=bare.split('.')[0])), recognise) for name, path, recognise in PLACES]
        own = [urlsplit(url).path.rsplit('/', 1)[0] + '/' for url in page.files if urlsplit(url).hostname == host]
        folders = dict.fromkeys([*[folder for folder in own if folder != '/'][:6], *FOLDERS])
        asked += [('listing', urljoin(main.url, folder), LISTING.search) for folder in folders]
        asked.append(('errors', urljoin(main.url, f'/127-scan-{secrets.token_hex(6)}'), CRASH.search))
        answers = {}
        async for event in self.side_by_side('files', self.probe, list(dict.fromkeys(url for _, url, _ in asked)), answers, PROBE_SECONDS):
            yield event
        async for event in self.show('files', self.judge_places(answers, asked)):
            yield event

        yield self.step('leaks', 'busy')
        named = {}
        for url, text in scripts.items():
            found = re.findall(r'[#@] sourceMappingURL=(\S+)', text[-2000:])
            if found and not found[-1].startswith('data:'):
                place = tidy(urljoin(url, found[-1]))
                if urlsplit(place).hostname == host:
                    named[place] = None
        answers = {}
        async for event in self.side_by_side('leaks', self.probe, list(named)[:10], answers, 15):
            yield event
        maps = [urlsplit(url).path for url, (status, body) in answers.items() if status == 200 and SOURCE_MAP.match(body)]
        texts = {**scripts, main.url: unpack(main)[:MAX_HTML].decode('utf-8', 'replace')}
        async for event in self.show('leaks', self.judge_leaks(texts, maps)):
            yield event

        yield self.step('ports', 'busy')
        neighbour, answers = host in self.session.neighbours, {}
        # Only with the file: that shows the code is on this very server. In the DNS anyone can point to someone else's.
        if proof == 'file' and not neighbour:
            ip = self.session.resolve(host)
            async for event in self.side_by_side('ports', lambda port: self.port_open(ip, port), [port for port, *_ in PORTS], answers, 15):
                yield event
        async for event in self.show('ports', self.judge_ports(answers, proof, neighbour)):
            yield event

    def summary(self, main, proof):
        wrong = sorted((r for r in self.results if r['level']), key=lambda r: list(LEVELS).index(r['level']))
        counts = Counter(r['level'] for r in wrong)
        asked, landed = urlsplit(self.url).hostname, urlsplit(main.url).hostname
        return {
            'type': 'result', 'url': main.url, 'full': bool(proof),
            'levels': [{'id': name, 'label': self.say(label), 'count': counts[name]} for name, label in LEVELS.items()],
            'findings': [{**{k: r[k] for k in ('id', 'state', 'level', 'title', 'finding', 'fix')}, 'label': self.say(LEVELS[r['level']])} for r in wrong],
            'checks': [{k: r[k] for k in ('id', 'state', 'title', 'finding')} for r in self.results],
            'note': spoken(self.say(ELSEWHERE), {'asked': asked, 'landed': landed}, self.lang) if asked.split('.')[-2:] != landed.split('.')[-2:] else None,
        }

    def error(self, code, detail=''):
        texts = {**TEST_ERRORS, **ERRORS}
        return {'type': 'error', 'code': code, 'text': spoken(self.say(texts.get(code, texts['unreachable'])), {'detail': detail}, self.lang)}
