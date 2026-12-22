"""Tests a website and gives it a score out of 100: speed, findability, security, and mobile and accessible use.

The visitor chooses which address our server opens, so every connection goes through Session.connect: it only
opens ports 80 and 443 on public addresses, and connects to the exact address it checked. Redirects and the files
of a page follow the same road. Nothing is stored.

What the visitor reads is in site_test_texts.py. run() yields events, which server.py sends as lines of JSON.
"""
import asyncio
import http.client
import ipaddress
import logging
import os
import re
import socket
import ssl
import statistics
import threading
import time
import zlib
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from urllib.parse import quote, urljoin, urlsplit, urlunsplit
from urllib.robotparser import RobotFileParser

import dns.exception
import dns.resolver

import domain_info
from site_test_texts import CATEGORIES, CHECKED, CHECKS, ELSEWHERE, ERRORS, KINDS, METRICS, NEIGHBOUR, ROUND, SCRIPTED, STEPS, amount, size, spoken

USER_AGENT = 'Mozilla/5.0 (compatible; 127-website-test/1.0; +https://127.be/tools/website-test/)'
TIMEOUT = 10            # seconds without a sign of life from the website
FILES_SECONDS = 20      # for all files of the page together
TOTAL_SECONDS = 55      # for the whole test
MAX_FILES = 80
MAX_HTML = 2_000_000
MAX_FILE = 8_000_000
MAX_REDIRECTS = 6
# The website this backend belongs to. VDC sets it.
OWN_HOST = urlsplit(os.environ.get('FRONTEND_URL', '')).hostname
MEASUREMENTS = 7        # of the response time, spread over a few seconds so one hiccup does not count
ROUNDS = 3              # of downloading all files
BETWEEN = .4            # seconds between two measurements
READING = .2            # seconds each check stays in view while the test runs
PARALLEL = 6            # what a browser does per website

logger = logging.getLogger(__name__)


class Failed(Exception):
    """The test cannot go on. The code is a key of ERRORS."""

    def __init__(self, code: str, detail: str = ''):
        super().__init__(code)
        self.code, self.detail = code, detail


# ---------- fetching ----------

def is_public(address: str) -> bool:
    ip = ipaddress.ip_address(address)
    return ip.is_global and not ip.is_multicast


def public_addresses(host: str) -> list:
    """What the rest of the internet gets to hear."""
    resolver = dns.resolver.Resolver(configure=False)
    resolver.nameservers = ['1.1.1.1', '8.8.8.8']
    try:
        return [record.address for record in resolver.resolve(host, 'A', lifetime=5)]
    except dns.exception.DNSException:
        return []


def start_url(text: str) -> tuple:
    """The address to test, and whether the visitor chose http or https. None when it is not a web address."""
    text = text.strip()
    chosen = bool(re.match(r'^[a-z][a-z0-9+.-]*://', text, re.I))
    try:
        parts = urlsplit(text if chosen else f'https://{text}')
        host, port = domain_info.clean(parts.hostname or ''), parts.port
    except ValueError:
        return None, False
    if parts.scheme.lower() not in ('http', 'https') or not host or parts.username is not None or port not in (None, 80, 443):
        return None, False
    netloc = host if port is None else f'{host}:{port}'
    return tidy(urlunsplit((parts.scheme.lower(), netloc, parts.path or '/', parts.query, ''))), chosen


def tidy(url: str) -> str:
    """An address as it goes over the line: without #part, spaces and accents."""
    parts = urlsplit(url)
    safe = "/%:=&?~+!$,;'@()*[]"
    return urlunsplit((parts.scheme, parts.netloc, quote(parts.path or '/', safe=safe), quote(parts.query, safe=safe), ''))


class Answer:
    def __init__(self, url, status, headers, body, times, wire, complete):
        self.url, self.status, self.headers, self.body = url, status, headers, body
        self.times, self.wire, self.complete = times, wire, complete

    def header(self, name: str) -> str:
        return ', '.join(self.headers.get_all(name) or [])


class Session:
    """The connections of one test. close() ends them all, also those another thread is waiting for."""

    def __init__(self):
        self.lock = threading.Lock()
        self.open = set()
        self.idle = {}
        self.addresses = {}
        self.neighbours = set()  # websites on the same server as this test
        self.closed = False
        self.cert_error = None
        self.strict = ssl.create_default_context()
        self.loose = ssl._create_unverified_context()

    def close(self):
        with self.lock:
            self.closed = True
            for sock in self.open:
                try:
                    sock.shutdown(socket.SHUT_RDWR)
                except OSError:
                    pass

    def hang_up(self):
        """Ends the connections that wait for another request, so the next round starts like a new visitor."""
        with self.lock:
            waiting = [connection for kept in self.idle.values() for connection in kept]
            self.idle.clear()
        for connection in waiting:
            self.drop(connection)

    def resolve(self, host: str) -> str:
        if host not in self.addresses:
            try:
                found = socket.getaddrinfo(host, None, socket.AF_INET, socket.SOCK_STREAM)
            except (OSError, UnicodeError) as error:
                raise Failed('dns', host) from error
            ips = [entry[4][0] for entry in found]
            if not all(is_public(ip) for ip in ips):
                # Koodh VDC gives websites on this server a private address, because a container cannot reach the
                # public address of its own server. That way in is only used for websites that everyone finds at
                # this very server, only over https and with the name on the certificate checked.
                outside = public_addresses(host)
                if OWN_HOST and outside and set(outside) == set(public_addresses(OWN_HOST)) and all(is_public(ip) for ip in outside):
                    self.addresses[host] = ips[0]
                    self.neighbours.add(host)
                    return ips[0]
                ips = outside
            # One private address among them is enough to refuse.
            if not ips or not all(is_public(ip) for ip in ips):
                raise Failed('private', host)
            self.addresses[host] = ips[0]
        return self.addresses[host]

    def connect(self, host: str, port: int, context=None):
        """A connection, with how long each part of it took in ms."""
        begin = time.monotonic()
        ip = self.resolve(host)
        if host in self.neighbours and (port != 443 or context is None or context.verify_mode != ssl.CERT_REQUIRED):
            raise OSError('only https to a website on our own server')
        named = time.monotonic()
        sock = socket.create_connection((ip, port), TIMEOUT)
        sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        connected = time.monotonic()
        with self.lock:
            if self.closed:
                sock.close()
                raise OSError('closed')
            self.open.add(sock)
        if context:
            raw = sock
            try:
                sock = context.wrap_socket(raw, server_hostname=host)
            except BaseException:
                raw.close()
                raise
            finally:
                with self.lock:
                    self.open.discard(raw)
            with self.lock:
                self.open.add(sock)
        secured = time.monotonic()
        return sock, {'dns': (named - begin) * 1000, 'connect': (connected - named) * 1000, 'tls': (secured - connected) * 1000}

    def drop(self, connection):
        with self.lock:
            self.open.discard(connection.sock)
        connection.close()

    def get(self, url: str, limit: int = MAX_FILE, body: bool = True, fresh: bool = False, until: float = None, encoding: str = 'gzip, deflate', extra: dict = None) -> Answer:
        """One request, without following redirects. The body stops at `limit` bytes."""
        parts = urlsplit(url)
        if parts.scheme not in ('http', 'https') or not parts.hostname or parts.username is not None:
            raise Failed('address', url)
        try:
            host, port = parts.hostname.encode('idna').decode().lower(), parts.port or (443 if parts.scheme == 'https' else 80)
        except (UnicodeError, ValueError) as error:
            raise Failed('address', url) from error
        if port not in (80, 443):
            raise Failed('address', url)
        key = (parts.scheme, host, port)
        with self.lock:
            kept = None if fresh or not self.idle.get(key) else self.idle[key].pop()
        if kept:
            try:
                return self._ask(kept, key, parts, {'dns': 0, 'connect': 0, 'tls': 0}, limit, body, until, encoding, extra)
            except (OSError, http.client.HTTPException):
                pass  # the website had closed it already, so open a new one
        context = None
        if parts.scheme == 'https':
            context = self.loose if self.cert_error else self.strict
        sock, times = self.connect(host, port, context)
        connection = http.client.HTTPConnection(host, port)
        connection.sock = sock
        connection.auto_open = 0  # or http.client opens a connection by itself, past the check above
        return self._ask(connection, key, parts, times, limit, body, until, encoding, extra)

    def _ask(self, connection, key, parts, times, limit, body, until, encoding, extra):
        keep = False
        try:
            begin = time.monotonic()
            target = (parts.path or '/') + (f'?{parts.query}' if parts.query else '')
            default = 443 if parts.scheme == 'https' else 80
            connection.putrequest('GET', target, skip_host=True, skip_accept_encoding=True)
            for name, value in {
                'Host': key[1] if key[2] == default else f'{key[1]}:{key[2]}', 'User-Agent': USER_AGENT, 'Accept': '*/*' if encoding != 'gzip, deflate' else 'text/html,application/xhtml+xml,*/*;q=0.8',
                'Accept-Encoding': encoding, 'Accept-Language': 'nl,en;q=0.8', **(extra or {}),
            }.items():
                connection.putheader(name, value)
            connection.endheaders()
            response = connection.getresponse()
            times = {**times, 'wait': (time.monotonic() - begin) * 1000}
            chunks, wire = [], 0
            while body and wire < limit:
                if until and time.monotonic() > until:
                    break
                part = response.read1(65536)
                if not part:
                    break
                chunks.append(part)
                wire += len(part)
            complete = response.isclosed() or response.length == 0
            if complete:
                response.close()
            keep = body and complete and not response.will_close
            times['read'] = (time.monotonic() - begin) * 1000 - times['wait']
            return Answer(urlunsplit(parts), response.status, response.headers, b''.join(chunks), times, wire, complete)
        finally:
            if keep:
                with self.lock:
                    self.idle.setdefault(key, []).append(connection)
            else:
                self.drop(connection)

    def follow(self, url: str, **options) -> tuple:
        """The answer at the end of the redirects, and the addresses on the way."""
        way = [url]
        while True:
            answer = self.get(way[-1], **options)
            target = answer.header('location')
            if answer.status not in (301, 302, 303, 307, 308) or not target:
                return answer, way
            target = tidy(urljoin(way[-1], target))
            if target in way or len(way) > MAX_REDIRECTS:
                raise Failed('redirects')
            way.append(target)

    def handshake(self, host: str) -> dict:
        """What the website offers when a modern browser connects: HTTP version, TLS version, end of the certificate."""
        context = self.loose if self.cert_error else ssl.create_default_context()
        if not self.cert_error:
            context.set_alpn_protocols(['h2', 'http/1.1'])
        sock, _ = self.connect(host, 443, context)
        try:
            ends = (sock.getpeercert() or {}).get('notAfter')
            return {'http2': sock.selected_alpn_protocol() == 'h2', 'tls': sock.version(), 'days': int((ssl.cert_time_to_seconds(ends) - time.time()) // 86400) if ends else None}
        finally:
            with self.lock:
                self.open.discard(sock)
            sock.close()


def unpack(answer: Answer) -> bytes:
    """The text of a page. Never more than MAX_HTML, however small it was packed."""
    kind = answer.header('content-encoding').lower()
    if kind in ('gzip', 'x-gzip', 'deflate'):
        for bits in ((47,) if kind != 'deflate' else (15, -15)):
            try:
                return zlib.decompressobj(bits).decompress(answer.body, MAX_HTML)
            except zlib.error:
                continue
        raise Failed('unreadable')
    if kind not in ('', 'identity'):
        raise Failed('unreadable')
    return answer.body


# ---------- reading the page ----------

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
SILENT = ('script', 'style', 'noscript', 'template')
HEADINGS = ('h1', 'h2', 'h3', 'h4', 'h5', 'h6')
DEEPEST = 300           # no real page nests deeper, and it keeps a strange one from taking all day


def named(attributes: dict) -> bool:
    return bool(attributes.get('aria-label', '').strip() or attributes.get('aria-labelledby') or attributes.get('title', '').strip())


class Page(HTMLParser):
    """What a page says about itself, and which files it names."""

    def __init__(self, url: str, text: str):
        super().__init__(convert_charrefs=True)
        self.base = url
        self.title = self.lang = self.canonical = self.icon = None
        self.meta, self.files = {}, {}
        self.headings, self.images, self.fields, self.controls = [], [], [], []
        self.labels = set()
        self.structured = self.has_doctype = False
        self.blocking = {'script': 0, 'style': 0}
        self.words = 0
        self.in_head = True
        # Which tags are open. `watched` are the ones that need a text: links, buttons and headings.
        self.stack, self.opened, self.watched = [], Counter(), []
        self.feed(text)
        self.close()

    def silent(self):
        return any(self.opened[name] for name in SILENT)

    def handle_decl(self, decl):
        self.has_doctype = self.has_doctype or decl.lower().startswith('doctype html')

    def add(self, address, kind):
        try:
            url = tidy(urljoin(self.base, (address or '').strip()))
            parts = urlsplit(url)
        except ValueError:
            return
        if address and address.strip() and parts.scheme in ('http', 'https') and parts.hostname:
            self.files.setdefault(url, kind)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_starttag(self, tag, attrs):
        a = {name: (value or '') for name, value in reversed(attrs)}
        silent = self.silent()
        if tag not in VOID and len(self.stack) < DEEPEST:
            node = None
            if not silent and (tag == 'button' or (tag == 'a' and 'href' in a) or tag in HEADINGS) and len(self.watched) < 10:
                node = {'text': '', 'named': named(a)}
                self.watched.append(node)
                if tag in HEADINGS:
                    self.headings.append((int(tag[1]), node))
                elif a.get('aria-hidden') != 'true':
                    self.controls.append(node)
            self.stack.append((tag, node))
            self.opened[tag] += 1
        if tag == 'body':
            self.in_head = False
        if silent:
            return
        if tag == 'html':
            self.lang = a.get('lang', '').strip()
        elif tag == 'base' and a.get('href'):
            self.base = urljoin(self.base, a['href'])
        elif tag == 'meta':
            name = (a.get('name') or a.get('property') or a.get('http-equiv') or '').lower()
            if name:
                self.meta.setdefault(name, a.get('content', '').strip())
            if a.get('charset'):
                self.meta['charset'] = a['charset']
        elif tag == 'link':
            rel = a.get('rel', '').lower().split()
            if 'canonical' in rel:
                self.canonical = a.get('href', '').strip()
            if 'icon' in rel or 'apple-touch-icon' in rel:
                self.icon = True
            if 'stylesheet' in rel and 'alternate' not in rel and 'disabled' not in a:
                self.add(a.get('href'), 'style')
                if a.get('media', 'all').strip().lower() in ('', 'all', 'screen'):
                    self.blocking['style'] += 1
            elif 'preload' in rel and a.get('as') in ('font', 'style', 'script', 'image'):
                self.add(a.get('href'), a['as'])
            elif 'modulepreload' in rel:
                self.add(a.get('href'), 'script')
        elif tag == 'script':
            kind = a.get('type', '').strip().lower()
            if kind == 'application/ld+json':
                self.structured = True
            elif a.get('src') and kind in ('', 'module', 'text/javascript', 'application/javascript') and 'nomodule' not in a:
                self.add(a['src'], 'script')
                if self.in_head and kind != 'module' and 'async' not in a and 'defer' not in a:
                    self.blocking['script'] += 1
        elif tag == 'img':
            self.images.append('alt' in a or a.get('aria-hidden') == 'true' or a.get('role') == 'presentation')
            if a.get('alt', '').strip():
                for node in self.watched:
                    node['named'] = True
            if a.get('loading', '').lower() != 'lazy':
                self.add(a.get('src'), 'image')
        elif tag == 'label' and a.get('for'):
            self.labels.add(a['for'])
        elif tag in ('input', 'select', 'textarea') and a.get('type', '').lower() not in ('hidden', 'submit', 'button', 'reset', 'image') and a.get('aria-hidden') != 'true':
            self.fields.append((a.get('id'), named(a) or self.opened['label'] > 0))
        if 'itemscope' in a:
            self.structured = True

    def handle_endtag(self, tag):
        if tag == 'head':
            self.in_head = False
        while self.opened[tag]:
            name, node = self.stack.pop()
            self.opened[name] -= 1
            if node:
                self.watched.pop()  # the same order as the stack
            if name == tag:
                return

    def handle_data(self, data):
        if not data.strip():
            return
        if self.stack and self.stack[-1][0] == 'title':
            if self.opened['svg']:
                for node in self.watched:
                    node['named'] = True
            else:
                self.title = (self.title or '') + data
            return
        if self.silent():
            return
        for node in self.watched:
            node['text'] = (node['text'] + ' ' + data.strip())[:200]
        if not self.in_head:
            self.words += len(data.split())


def read_page(answer: Answer) -> Page:
    raw = unpack(answer)
    found = re.search(r'charset=["\']?([\w-]+)', answer.header('content-type'), re.I) or re.search(r'<meta[^>]+charset=["\']?([\w-]+)', raw[:4096].decode('latin-1'), re.I)
    try:
        text = raw.decode(found[1] if found else 'utf-8', 'replace')
    except LookupError:
        text = raw.decode('utf-8', 'replace')
    return Page(answer.url, text)


# ---------- judging ----------

def first_byte(times: dict) -> float:
    return times['connect'] + times['tls'] + times['wait']


def scale(value: float, good: float, bad: float) -> float:
    """1 up to `good`, 0 from `bad`, and in between in proportion."""
    return max(0.0, min(1.0, (bad - value) / (bad - good)))


def state_of(score) -> str:
    return 'info' if score is None else 'ok' if score >= .9 else 'warn' if score >= .5 else 'bad'


def max_age(header: str) -> int:
    found = re.search(r'max-age=(\d+)', header, re.I)
    return 0 if re.search(r'no-store|no-cache', header, re.I) or not found else int(found[1])


def judge_speed(times, loaded, page, main, files, missed, way, http2):
    """Yields (check, score, key of the finding, values of the finding)."""
    good = [f for f in files if f['status'] and f['status'] < 400]
    total = main.wire + sum(f['bytes'] for f in files)
    count = 1 + len(files) + missed
    yield 'response', scale(times['first'], 800, 2400), 'is', {'time': amount(times['first'])}
    if missed:
        yield 'loaded', 0, 'slow', {'files': missed}
    else:
        yield 'loaded', scale(loaded, 1500, 6000), 'is', {'time': amount(loaded)}
    yield 'weight', scale(total, 1_500_000, 6_000_000), 'is', {'size': size(total)}
    yield 'requests', scale(count, 50, 150), 'is', {'count': count}
    scripts, styles = page.blocking['script'], page.blocking['style']
    yield 'blocking', 1 if not scripts and styles <= 3 else max(0, 1 - scripts * .2 - max(0, styles - 3) * .08), 'is' if scripts or styles else 'none', {'scripts': scripts, 'styles': styles}
    images = [f for f in good if f['kind'] == 'image']
    heavy = [f for f in images if f['bytes'] > 250_000 or (f['bytes'] > 100_000 and re.search(r'image/(jpe?g|png|gif|bmp)', f['type']))]
    if images:
        yield 'images', 1 if not heavy else max(0, .8 - .1 * len(heavy)), 'heavy' if heavy else 'ok', {'count': len(heavy), 'size': size(sum(f['bytes'] for f in heavy)), 'name': max(heavy, key=lambda f: f['bytes'])['name'] if heavy else ''}
    else:
        yield 'images', None, 'none', {}
    packable = [f for f in good if f['kind'] in ('script', 'style') and f['bytes'] > 1400]
    unpacked = [f for f in packable if not f['packed']]
    plain_page = main.wire > 1400 and not main.header('content-encoding')
    share = (len(unpacked) + (2 if plain_page else 0)) / (len(packable) + 2)
    yield 'packing', 1 - share, 'page' if plain_page else 'files' if unpacked else 'ok', {'count': len(unpacked)}
    own = urlsplit(main.url).hostname
    keepable = [f for f in good if f['host'] == own]
    short = [f for f in keepable if f['keep'] < 7 * 86400]
    if keepable:
        yield 'keeping', 1 - len(short) / len(keepable), 'short' if short else 'ok', {'count': len(short), 'all': len(keepable)}
    else:
        yield 'keeping', None, 'none', {}
    if http2 is not None:
        yield 'http2', 1 if http2 else 0, 'ok' if http2 else 'old', {}
    hops = len(way) - 1
    yield 'redirects', 1 if hops <= 1 else scale(hops, 1, 4), 'is' if hops else 'none', {'count': hops}
    broken = [f for f in files if f['status'] in (None, 404, 410) or (f['status'] or 0) >= 500]
    yield 'broken', 1 if not broken else max(0, .6 - .2 * len(broken)), 'is' if broken else 'ok', {'count': len(broken), 'name': broken[0]['name'] if broken else ''}


def judge_seo(page, main, robots, sitemap):
    title = ' '.join((page.title or '').split())
    yield 'title', 0 if not title else 1 if 10 <= len(title) <= 65 else .6, 'none' if not title else 'is', {'title': title[:120], 'length': len(title)}
    about = page.meta.get('description', '')
    yield 'description', 0 if not about else 1 if 50 <= len(about) <= 170 else .6, 'none' if not about else 'is', {'length': len(about)}
    rules = f"{page.meta.get('robots', '')},{page.meta.get('googlebot', '')},{main.header('x-robots-tag')}".lower()
    hidden = 'noindex' in rules or re.search(r'(^|[,\s])none([,\s]|$)', rules)
    blocked = robots['blocks']
    yield 'index', 0 if hidden or blocked else 1, 'noindex' if hidden else 'robots' if blocked else 'ok', {}
    tops = [node['text'].strip() for level, node in page.headings if level == 1]
    yield 'h1', 0 if not tops else 1 if len(tops) == 1 else .7, 'none' if not tops else 'one' if len(tops) == 1 else 'more', {'count': len(tops), 'text': (tops[0] if tops else '')[:120]}
    yield 'content', 1 if page.words >= 150 else .6 if page.words >= 40 else 0, 'is', {'count': page.words}
    yield 'canonical', 1 if page.canonical else 0, 'ok' if page.canonical else 'none', {}
    yield 'robots', 1 if robots['found'] else 0, 'ok' if robots['found'] else 'none', {}
    yield 'sitemap', 1 if sitemap else 0, 'ok' if sitemap else 'none', {}
    social = [name for name in ('og:title', 'og:description', 'og:image') if not page.meta.get(name)]
    yield 'social', 1 - len(social) / 3, 'none' if social else 'ok', {'names': ', '.join(social)}
    yield 'structured', 1 if page.structured else 0, 'ok' if page.structured else 'none', {}


def judge_security(page, main, session, line, to_https):
    https = main.url.startswith('https://')
    if not https:
        yield 'https', 0, 'none', {}
    elif session.cert_error:
        yield 'https', 0, 'broken', {'reason': session.cert_error}
    elif line and line['days'] is not None:
        yield 'https', 1 if line['days'] >= 10 else .5, 'is', {'count': line['days']}
    else:
        yield 'https', 1, 'ok', {}
    if to_https is None:
        yield 'to_https', None, 'unknown', {}
    else:
        yield 'to_https', 1 if to_https else 0, 'ok' if to_https else 'none', {}
    if https:
        mixed = [u for u in page.files if u.startswith('http://')]
        yield 'mixed', 0 if mixed else 1, 'is' if mixed else 'ok', {'count': len(mixed)}
        long_enough = max_age(main.header('strict-transport-security')) >= 180 * 86400
        yield 'hsts', 1 if long_enough else .5 if main.header('strict-transport-security') else 0, 'ok' if long_enough else 'short' if main.header('strict-transport-security') else 'none', {}
    policy = main.header('content-security-policy').lower()
    limits = 'script-src' in policy or 'default-src' in policy
    yield 'csp', 1 if limits else .5 if policy else 0, 'ok' if limits else 'part' if policy else 'none', {}
    framed = 'frame-ancestors' in policy or main.header('x-frame-options')
    yield 'frames', 1 if framed else 0, 'ok' if framed else 'none', {}
    sniff = 'nosniff' in main.header('x-content-type-options').lower()
    yield 'sniff', 1 if sniff else 0, 'ok' if sniff else 'none', {}
    referrer = main.header('referrer-policy') or page.meta.get('referrer')
    yield 'referrer', 1 if referrer else 0, 'ok' if referrer else 'none', {}
    cookies = main.headers.get_all('set-cookie') or []
    if cookies and https:
        loose = [c.split('=')[0].strip()[:40] for c in cookies if not re.search(r';\s*secure\b', c, re.I)]
        yield 'cookies', 0 if loose else 1, 'is' if loose else 'ok', {'names': ', '.join(loose[:4])}
    tells = [v for v in (main.header('server'), main.header('x-powered-by'), page.meta.get('generator', '')) if re.search(r'\d+\.\d+', v)]
    yield 'versions', 0 if tells else 1, 'is' if tells else 'ok', {'names': ', '.join(tells)[:120]}


def judge_access(page):
    view = page.meta.get('viewport', '').replace(' ', '').lower()
    locked = 'user-scalable=no' in view or 'user-scalable=0' in view or re.search(r'maximum-scale=1(\.0*)?(,|$)', view)
    yield 'viewport', 0 if 'width=' not in view else .5 if locked else 1, 'none' if 'width=' not in view else 'locked' if locked else 'ok', {}
    yield 'lang', 1 if page.lang else 0, 'ok' if page.lang else 'none', {'lang': (page.lang or '')[:20]}
    without = page.images.count(False)
    if page.images:
        yield 'alt', 1 - without / len(page.images) if without else 1, 'is' if without else 'ok', {'count': without, 'all': len(page.images)}
    else:
        yield 'alt', None, 'none', {}
    nameless = [i for i, named in page.fields if not named and i not in page.labels]
    if page.fields:
        yield 'labels', 1 - len(nameless) / len(page.fields), 'is' if nameless else 'ok', {'count': len(nameless), 'all': len(page.fields)}
    else:
        yield 'labels', None, 'none', {}
    empty = [c for c in page.controls if not c['named'] and not c['text'].strip()]
    if page.controls:
        yield 'names', 1 if not empty else max(0, .8 - len(empty) / len(page.controls) * 2), 'is' if empty else 'ok', {'count': len(empty)}
    levels = [level for level, _ in page.headings]
    if levels:
        jumps = sum(1 for a, b in zip(levels, levels[1:]) if b > a + 1)
        yield 'headings', 1 if not jumps else .5, 'is' if jumps else 'ok', {'count': jumps}
    yield 'icon', 1 if page.icon else 0, 'ok' if page.icon else 'none', {}
    yield 'doctype', 1 if page.has_doctype else 0, 'ok' if page.has_doctype else 'none', {}


# ---------- putting it together ----------

class Test:
    seconds = None  # for the whole test, when it is not TOTAL_SECONDS

    def __init__(self, text: str, lang: str):
        self.lang = 'en' if lang == 'en' else 'nl'
        self.url, self.chosen = start_url(text)
        self.session = Session()
        # The files have threads of their own, so one that hangs does not hold up the rest of the test.
        self.pool = ThreadPoolExecutor(1, thread_name_prefix='site-test')
        self.files_pool = ThreadPoolExecutor(PARALLEL, thread_name_prefix='site-test-files')
        self.results = []

    def say(self, texts):
        return texts[0 if self.lang == 'en' else 1]

    def thread(self, function, *args, **options):
        return asyncio.get_running_loop().run_in_executor(self.pool, lambda: function(*args, **options))

    def step(self, name, state, detail=None):
        return {'type': 'step', 'id': name, 'state': state, **({'detail': detail} if detail else {})}

    def check(self, name, score, finding, values):
        category, weight, title, findings, fix = CHECKS[name]
        result = {
            'type': 'check', 'id': name, 'category': category, 'state': state_of(score), 'title': self.say(title),
            'finding': spoken(self.say(findings[finding]), values, self.lang), 'score': None if score is None else round(score, 2), 'weight': weight,
        }
        if score is not None and score < .9:
            result['fix'] = self.say(fix)
        self.results.append(result)
        return {k: v for k, v in result.items() if k not in ('score', 'weight', 'fix')}

    # Everything below runs in threads.

    def open(self):
        """The page itself, after redirects."""
        first = self.url
        while True:
            try:
                return self.session.follow(first, limit=MAX_HTML, fresh=True)
            except ssl.SSLCertVerificationError as error:
                if self.session.cert_error:
                    raise Failed('unreachable') from error
                self.session.cert_error = error.verify_message
            except (OSError, http.client.HTTPException) as error:
                if self.chosen or not first.startswith('https://'):
                    raise Failed('slow' if isinstance(error, TimeoutError) else 'unreachable') from error
                first = 'http://' + first[len('https://'):]

    def file(self, url, kind, zero, until):
        begin = time.monotonic()
        parts = urlsplit(url)
        entry = {
            'url': url, 'name': (parts.path.rstrip('/').rsplit('/', 1)[-1] or parts.hostname)[:80], 'host': parts.hostname, 'kind': kind,
            'start': (begin - zero) * 1000, 'status': None, 'bytes': 0, 'type': '', 'packed': False, 'keep': 0, 'complete': False,
        }
        try:
            answer, _ = self.session.follow(url, until=until, encoding='gzip, deflate, br')
            entry.update(status=answer.status, bytes=answer.wire, type=answer.header('content-type').lower(), packed=bool(answer.header('content-encoding')), keep=max_age(answer.header('cache-control')), complete=answer.complete)
        except (Failed, OSError, http.client.HTTPException, ValueError):
            pass
        entry['ms'] = (time.monotonic() - begin) * 1000
        return entry

    def small(self, url):
        try:
            answer, _ = self.session.follow(url, limit=300_000)
            return answer if answer.status == 200 else None
        except (Failed, OSError, http.client.HTTPException, ValueError):
            return None

    def robots(self, url):
        """robots.txt, whether it closes this page, and whether there is a sitemap."""
        answer = self.small(urljoin(url, '/robots.txt'))
        text = ''
        if answer:
            try:
                text = unpack(answer).decode('utf-8', 'replace')
            except Failed:
                pass
        if not text.strip() or text.lstrip().startswith('<'):
            text = ''
        rules = RobotFileParser()
        rules.parse(text.splitlines())
        named = re.findall(r'^\s*sitemap:\s*(\S+)', text, re.I | re.M)[:2]
        sitemap = False
        for place in [*named, '/sitemap.xml']:
            try:
                found = self.small(tidy(urljoin(url, place)))
                if found and (b'<urlset' in (plain := unpack(found)[:20_000]) or b'<sitemapindex' in plain or plain[:2] == b'\x1f\x8b'):
                    sitemap = True
                    break
            except (Failed, ValueError):
                continue
        return {'found': bool(text), 'blocks': bool(text) and not rules.can_fetch('Googlebot', url)}, sitemap

    def http_goes_to_https(self, host):
        if host in self.session.neighbours:
            return None  # we only get in over https
        try:
            answer, way = self.session.follow(f'http://{host}/', body=False, fresh=True)
            return way[-1].startswith('https://')
        except (OSError, http.client.HTTPException):
            return True  # nothing answers without encryption, which is just as safe
        except Failed:
            return False

    def handshake(self, host):
        try:
            return self.session.handshake(host)
        except (Failed, OSError):
            return None

    async def download(self, wanted, files):
        """All files once, the way a browser does it. Fills `files`, and ends with how many did not make it in time."""
        zero = time.monotonic()
        until = zero + FILES_SECONDS
        waiting = {asyncio.get_running_loop().run_in_executor(self.files_pool, self.file, url, sort, zero, until) for url, sort in wanted}
        while waiting and time.monotonic() < until:
            done, waiting = await asyncio.wait(waiting, timeout=max(.1, until - time.monotonic()), return_when=asyncio.FIRST_COMPLETED)
            for job in done:
                entry = job.result()
                files.append(entry)
                yield {'type': 'file', 'name': entry['name'], 'host': entry['host'], 'kind': self.say(KINDS[entry['kind']]), 'size': spoken('{size}', {'size': size(entry['bytes'])}, self.lang), 'ms': round(entry['ms']), 'status': entry['status'], 'done': len(files), 'total': len(wanted)}
        for job in waiting:
            job.cancel()
        yield {'type': 'missed', 'count': len(waiting)}

    async def show(self, step, found):
        """The checks of a step one by one, slowly enough to read along."""
        count = 0
        for one in found:
            result = self.check(*one)
            count += 1
            yield self.step(step, 'busy', result['title'])
            yield result
            await asyncio.sleep(READING)
        yield self.step(step, 'done', spoken(self.say(CHECKED), {'count': count}, self.lang))

    # The test itself.

    async def run(self):
        if not self.url:
            raise Failed('address')
        yield {'type': 'plan', 'steps': [{'id': name, 'label': self.say(label), 'about': self.say(about)} for name, label, about in STEPS]}

        yield self.step('open', 'busy', self.url)
        main, way = await self.thread(self.open)
        if main.status in (401, 403, 429, 503):
            raise Failed('refused', str(main.status))
        if main.status >= 400:
            raise Failed('status', str(main.status))
        kind = main.header('content-type').lower()
        if kind and 'html' not in kind:
            raise Failed('no_page')
        page = await self.thread(read_page, main)
        host = urlsplit(main.url).hostname
        yield self.step('open', 'done', main.url)

        yield self.step('response', 'busy')
        measured, begin = [main.times], time.monotonic()
        while len(measured) < MEASUREMENTS and time.monotonic() - begin < 10:
            yield self.step('response', 'busy', f'{len(measured)}/{MEASUREMENTS}, {spoken("{time}", {"time": amount(first_byte(measured[-1]))}, self.lang)}')
            await asyncio.sleep(BETWEEN)
            try:
                measured.append((await self.thread(self.session.get, main.url, body=False, fresh=True)).times)
            except (Failed, OSError, http.client.HTTPException):
                break
        times = {'dns': main.times['dns'], **{part: statistics.median(m[part] for m in measured) for part in ('connect', 'tls', 'wait')}, 'first': statistics.median(map(first_byte, measured))}
        yield self.step('response', 'done', spoken('{time}', {'time': amount(times['first'])}, self.lang))

        yield self.step('files', 'busy')
        wanted = list(page.files.items())[:MAX_FILES]
        rounds = []
        while True:
            begin, files, missed = time.monotonic(), [], 0
            async for event in self.download(wanted, files):
                if event['type'] == 'missed':
                    missed = event['count']
                else:
                    yield event
            if not rounds or not missed:
                rounds.append((max((f['start'] + f['ms'] for f in files), default=0), files, missed))
            # Not again when it is slow or heavy: that would only bother the website.
            if missed or not files or len(rounds) == ROUNDS or time.monotonic() - begin > 5 or sum(f['bytes'] for f in files) > 10_000_000:
                break
            await asyncio.sleep(BETWEEN)
            self.session.hang_up()
            yield self.step('files', 'busy', spoken(self.say(ROUND), {'round': len(rounds) + 1, 'rounds': ROUNDS}, self.lang))
        took, files, missed = sorted(rounds, key=lambda x: x[0])[(len(rounds) - 1) // 2]
        loaded = times['first'] + main.times['read'] + took
        line = await self.thread(self.handshake, host) if main.url.startswith('https://') else None
        async for event in self.show('files', judge_speed(times, loaded, page, main, files, missed, way, line and line['http2'])):
            yield event

        yield self.step('seo', 'busy')
        robots, sitemap = await self.thread(self.robots, main.url)
        async for event in self.show('seo', judge_seo(page, main, robots, sitemap)):
            yield event

        yield self.step('security', 'busy')
        to_https = main.url.startswith('https://') and await self.thread(self.http_goes_to_https, host)
        async for event in self.show('security', judge_security(page, main, self.session, line, to_https)):
            yield event

        yield self.step('access', 'busy')
        async for event in self.show('access', judge_access(page)):
            yield event
        yield self.result(main, times, loaded, files, missed, len(page.files) - len(wanted), page)

    def result(self, main, times, loaded, files, missed, left_out, page):
        categories, exact = [], 0
        for name, share, label in CATEGORIES:
            counted = [r for r in self.results if r['category'] == name and r['score'] is not None]
            possible = sum(r['weight'] for r in counted) or 1
            earned = sum(r['weight'] * r['score'] for r in counted) / possible
            for r in counted:
                r['cost'] = round(share * r['weight'] * (1 - r['score']) / possible, 1)
            exact += share * earned
            categories.append({'id': name, 'label': self.say(label), 'score': round(earned * 100), 'share': share})
        total = main.wire + sum(f['bytes'] for f in files)
        values = {
            'first': amount(times['first']), 'loaded': None if missed else amount(loaded), 'size': size(total), 'files': 1 + len(files) + missed,
        }
        improve = sorted((r for r in self.results if 'fix' in r), key=lambda r: -r['cost'])
        longest = max((f['start'] + f['ms'] for f in files), default=1)
        return {
            'type': 'result', 'url': main.url, 'score': round(exact), 'categories': categories,
            'metrics': [{'id': name, 'label': self.say(label), 'value': '> ' + spoken('{v}', {'v': amount(FILES_SECONDS * 1000)}, self.lang) if values[name] is None else spoken('{v}', {'v': values[name]}, self.lang)} for name, label in METRICS],
            'timing': {part: round(times[part]) for part in ('dns', 'connect', 'tls', 'wait')},
            'improve': [{k: r[k] for k in ('id', 'category', 'state', 'title', 'finding', 'fix', 'cost')} for r in improve],
            'checks': [{k: r[k] for k in ('id', 'category', 'state', 'title', 'finding')} for r in self.results],
            'files': [{
                'name': f['name'], 'host': f['host'], 'kind': self.say(KINDS[f['kind']]), 'size': spoken('{size}', {'size': size(f['bytes'])}, self.lang), 'ms': round(f['ms']), 'status': f['status'],
                'from': round(f['start'] / longest * 100, 1), 'width': round(max(.8, f['ms'] / longest * 100), 1),
            } for f in sorted(files, key=lambda f: f['start'])],
            'left_out': left_out + missed,
            # Such a page is nearly empty until its scripts run, and we do not run them.
            'note': self.note(main, page),
        }

    def note(self, main, page):
        asked, landed = urlsplit(self.url).hostname, urlsplit(main.url).hostname
        if asked.split('.')[-2:] != landed.split('.')[-2:]:
            return spoken(self.say(ELSEWHERE), {'asked': asked, 'landed': landed}, self.lang)
        if landed in self.session.neighbours:
            return self.say(NEIGHBOUR)
        return self.say(SCRIPTED) if page.words < 40 and 'script' in page.files.values() else None

    def error(self, code, detail=''):
        return {'type': 'error', 'code': code, 'text': spoken(self.say(ERRORS.get(code, ERRORS['unreachable'])), {'detail': detail}, self.lang)}

    async def events(self):
        """run(), with an end to it: a result, or an error the visitor can read."""
        steps = self.run()
        # Closing the connections ends whatever the threads are waiting for.
        end = asyncio.get_running_loop().call_later(self.seconds or TOTAL_SECONDS, self.session.close)
        try:
            async for event in steps:
                if self.session.closed:
                    raise Failed('slow')
                yield event
        except Failed as failed:
            yield self.error('slow' if self.session.closed else failed.code, failed.detail)
        except (OSError, http.client.HTTPException):
            yield self.error('slow' if self.session.closed else 'unreachable')
        except Exception:
            logger.exception('website test stopped')  # without the address, which is nobody's business
            yield self.error('slow' if self.session.closed else 'unreadable')
        finally:
            end.cancel()
            self.session.close()
            for pool in (self.pool, self.files_pool):
                pool.shutdown(wait=False, cancel_futures=True)
            await steps.aclose()
