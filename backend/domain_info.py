"""Who a domain is registered with, for every extension.

Registries answer in one of two ways: RDAP (over https, in JSON) or the older WHOIS (plain text on
port 43), which a browser cannot reach. IANA, which hands out the extensions, says where to ask.
Nothing is stored in the database: answers stay in memory for a while, without who asked.
"""
import asyncio
import json
import re
import time
import urllib.error
import urllib.request
from collections import OrderedDict, defaultdict, deque

RDAP_SERVERS = 'https://data.iana.org/rdap/dns.json'
IANA_WHOIS = 'whois.iana.org'
TIMEOUT = 12
MAX_BYTES = 300_000
LABEL = re.compile(r'^(?!-)[a-z0-9-]{1,63}(?<!-)$')

# DNS Belgium allows 100 WHOIS questions an hour, and has a separate service that only says whether
# a name is taken: https://docs.dnsbelgium.be/be/general/whoisanddas.html
WHOIS_PER_HOUR = {'whois.dns.be': 90}
AVAILABILITY = {'be': ('das.dns.be', 4343)}
# What a WHOIS server wants to be asked, where it is not just the domain.
QUESTIONS = {'whois.denic.de': '-T dn,ace {}', 'whois.jprs.jp': '{}/e'}
# These have a WHOIS server, but only for addresses they approved.
CLOSED = {'whois.nic.es'}


class NotFound(Exception):
    """The registry does not know this name."""


class Busy(Exception):
    """Too many questions."""


class Unreachable(Exception):
    """The registry did not answer."""


class Limiter:
    """At most `most` questions in `seconds`, per key, in memory."""

    def __init__(self, most: int, seconds: int):
        self.most = most
        self.seconds = seconds
        self.asked = defaultdict(deque)

    def take(self, key: str) -> bool:
        now = time.monotonic()
        if len(self.asked) > 5000:
            self.asked = defaultdict(deque, {k: v for k, v in self.asked.items() if v and now - v[-1] < self.seconds})
        times = self.asked[key]
        while times and now - times[0] > self.seconds:
            times.popleft()
        if len(times) >= self.most:
            return False
        times.append(now)
        return True


class Cache:
    def __init__(self, size: int = 2000):
        self.size = size
        self.items = OrderedDict()

    def get(self, key: str):
        until, value = self.items.get(key, (0, None))
        return value if until > time.monotonic() else None

    def set(self, key: str, value, seconds: int):
        self.items[key] = (time.monotonic() + seconds, value)
        self.items.move_to_end(key)
        while len(self.items) > self.size:
            self.items.popitem(last=False)


answers = Cache()
places = Cache()
hourly = {host: Limiter(most, 3600) for host, most in WHOIS_PER_HOUR.items()}


def clean(domain: str) -> str:
    """The domain in ASCII, or '' when it cannot be one."""
    name = domain.strip().lower().rstrip('.')
    if not name.isascii():
        try:
            name = name.encode('idna').decode()
        except UnicodeError:
            return ''
    labels = name.split('.')
    if len(name) > 253 or not 2 <= len(labels) <= 6 or labels[-1].isdigit():
        return ''
    return name if all(LABEL.match(label) for label in labels) else ''


# ---------- asking ----------

def _get_json(url: str):
    request = urllib.request.Request(url, headers={'Accept': 'application/rdap+json, application/json', 'User-Agent': '127.be'})
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return json.loads(response.read(MAX_BYTES * 10))
    except urllib.error.HTTPError as error:
        if error.code == 404:
            raise NotFound from error
        raise (Busy if error.code == 429 else Unreachable) from error
    except (OSError, ValueError) as error:
        raise Unreachable from error


async def get_json(url: str):
    return await asyncio.to_thread(_get_json, url)


async def ask(host: str, question: str, port: int = 43) -> str:
    """One question to a WHOIS server."""
    async def talk():
        reader, writer = await asyncio.open_connection(host, port)
        try:
            writer.write(f'{question}\r\n'.encode())
            await writer.drain()
            data = b''
            while len(data) < MAX_BYTES and (part := await reader.read(65536)):
                data += part
            return data
        finally:
            writer.close()
    try:
        data = await asyncio.wait_for(talk(), TIMEOUT)
    except (OSError, asyncio.TimeoutError) as error:
        raise Unreachable from error
    try:
        return data.decode()
    except UnicodeDecodeError:
        return data.decode('latin-1')


async def where(tld: str) -> dict:
    """The RDAP address, WHOIS server and website for an extension, according to IANA."""
    known = places.get(tld)
    if known:
        return known
    rdap = places.get('rdap')
    if rdap is None:
        try:
            services = (await get_json(RDAP_SERVERS))['services']
            rdap = {name.lower(): next((u for u in urls if u.startswith('https://')), None) for names, urls in services for name in names}
            places.set('rdap', rdap, 86400)
        except (Unreachable, Busy, NotFound, KeyError, TypeError, ValueError):
            rdap = {}
    place = {'rdap': rdap.get(tld), 'whois': None, 'website': None}
    if not place['rdap']:
        text = await ask(IANA_WHOIS, tld)
        if re.search(r'^% This query returned 0 objects', text, re.M):
            raise NotFound
        found = re.search(r'^whois:\s*([a-z0-9.-]+)\s*$', text, re.M | re.I)
        website = re.search(r'^remarks:.*?(https?://\S+)', text, re.M | re.I)
        server = found and found[1].lower()
        place.update(whois=None if server in CLOSED else server, website=website and website[1])
        # Only remember it when the list of RDAP servers was there as well.
        if rdap:
            places.set(tld, place, 86400)
    return place


# ---------- reading RDAP ----------

def _card(entity: dict) -> dict:
    out = {}
    try:
        for name, params, _kind, value, *_ in entity['vcardArray'][1]:
            if name == 'adr':
                parts = value if isinstance(value, list) else []
                country = parts[-1] if parts else ''
                out['country'] = country if isinstance(country, str) and country else params.get('cc', '')
                out['address'] = params.get('label') or ', '.join(p for p in parts[:-1] if isinstance(p, str) and p)
            elif isinstance(value, str):
                out.setdefault(name, value.removeprefix('tel:'))
    except (KeyError, IndexError, TypeError, ValueError, AttributeError):
        pass
    return out


def _entities(node: dict):
    for entity in node.get('entities') or []:
        yield entity
        yield from _entities(entity)


def _hidden(value) -> bool:
    return not value or bool(re.search(r'redacted|not disclosed|withheld|privacy|data protected|statutory masking', value, re.I))


def read_rdap(data: dict) -> dict:
    events = {e.get('eventAction'): e.get('eventDate') for e in data.get('events') or []}
    registrar, contacts = {}, []
    for entity in _entities(data):
        roles = entity.get('roles') or []
        card = _card(entity)
        if 'registrar' in roles and not registrar.get('name'):
            ids = entity.get('publicIds') or []
            links = [link.get('href') for link in entity.get('links') or [] if link.get('rel') == 'about']
            registrar.update(name=card.get('fn') or card.get('org') or entity.get('handle'), website=card.get('url') or (links[0] if links else None),
                             id=next((i.get('identifier') for i in ids if 'iana' in str(i.get('type', '')).lower()), None))
        if 'abuse' in roles:
            registrar.setdefault('abuse_email', card.get('email'))
            registrar.setdefault('abuse_phone', card.get('tel'))
        for role in ('registrant', 'administrative', 'technical', 'billing', 'reseller'):
            if role in roles:
                contact = {'role': role, **{k: v for k, v in {
                    'name': card.get('fn'), 'organisation': card.get('org'), 'email': card.get('email'), 'phone': card.get('tel'), 'country': card.get('country'),
                }.items() if not _hidden(v)}}
                if len(contact) > 1:
                    contacts.append(contact)
    dns = data.get('secureDNS')
    return {
        'registered': events.get('registration'),
        'updated': events.get('last changed'),
        'expires': events.get('expiration') or events.get('registrar expiration'),
        'status': data.get('status') or [],
        'nameservers': sorted({(n.get('ldhName') or '').lower().rstrip('.') for n in data.get('nameservers') or []} - {''}),
        'dnssec': bool(dns.get('delegationSigned') or dns.get('dsData')) if dns else None,
        'registrar': {k: v for k, v in registrar.items() if v},
        'contacts': contacts,
    }


# ---------- reading WHOIS ----------

FIELDS = {
    'registered': ('registered', 'created', 'creation date', 'created on', 'created date', 'registered on', 'registration date', 'registration time', 'domain registered', 'registered date', 'domain name commencement date', 'first registration date', 'record created'),
    'updated': ('updated date', 'last updated', 'last-update', 'last modified', 'changed', 'modified', 'last updated on', 'last update', 'updated'),
    'expires': ('registry expiry date', 'expiry date', 'expiration date', 'expires', 'expires on', 'expire date', 'expiration time', 'paid-till', 'renewal date', 'expire', 'registrar registration expiration date', 'validity', 'valid until'),
    'status': ('domain status', 'status', 'state', 'flags', 'eppstatus', 'domaintype'),
    'nameservers': ('name server', 'nameservers', 'nameserver', 'name servers', 'nserver', 'domain nameservers', 'domain servers in listed order', 'hostname', 'host name'),
    'dnssec': ('dnssec', 'signed', 'keys', 'dnskey', 'ds rdata', 'ds'),
    'registrar': ('registrar', 'registrar name', 'sponsoring registrar', 'registrar organization', 'registrar-name'),
    'registrar_url': ('registrar url', 'registrar website', 'registrar-url'),
    'registrar_id': ('registrar iana id',),
    'abuse_email': ('registrar abuse contact email', 'registrar-email'),
    'abuse_phone': ('registrar abuse contact phone',),
    'registrant': ('registrant',),
    'country': ('org-country',),
    'reseller': ('reseller',),
}
FIELD_OF = {name: field for field, names in FIELDS.items() for name in names}
FREE = re.compile(
    r'^(?:%+\s*|>+\s*)?(?:no match\b|not found\b|no data found|no entries found|nothing found|no object found|object does not exist|domain not found|'
    r'the queried object does not exist|no information available about|this query returned 0 objects|above domain name is not registered|'
    r'domain .{1,80} (?:is available|not found|has not been registered)|.{0,90}\bis free\b|.{0,90}\bis available for registration|no such domain|we do not have an entry in our database|nincs talalat|'
    r'status:\s*(?:available|free)\s*$|domain status:\s*(?:no object found|available|free)\s*$)', re.I | re.M)
LIMITED = re.compile(r'^\W*(?:-[23]\b|.{0,40}(?:quota exceeded|limit exceeded|too many (?:requests|queries)|excessive quer|query rate|access denied|blacklisted))', re.I | re.M)
NAMESERVER = re.compile(r'^([a-z0-9_-]+(?:\.[a-z0-9_-]+)+)\.?(?:[\s(\[].*)?$', re.I)


CONTACT_FIELDS = {
    'name': 'name', 'personname': 'name', 'person': 'name', 'contact': 'name',
    'organisation': 'organisation', 'organization': 'organisation', 'org': 'organisation', 'company': 'organisation',
    'email': 'email', 'e-mail': 'email', 'phone': 'phone', 'telephone': 'phone', 'country': 'country', 'country/economy': 'country',
}
ROLES = (
    ('onsite', re.compile(r'on-?site\b.*', re.I)),
    ('registrant', re.compile(r'(?:domain )?(?:registrant|holder|owner|org)(?: contact)?', re.I)),
    ('administrative', re.compile(r'(?:admin|administrative)(?: contacts?)?|admin-c', re.I)),
    ('technical', re.compile(r'(?:registrar )?(?:tech|technical)(?: contacts?)?|tech-c', re.I)),
    ('billing', re.compile(r'billing(?: contacts?)?', re.I)),
)
HANDLE = re.compile(r'[A-Z]{2,}\d+-[A-Z]+|[a-z]+\d+-\d{5}')


def _role(name: str) -> str | None:
    name = re.sub(r'\(s\)', '', name).strip()
    return next((role for role, pattern in ROLES if pattern.fullmatch(name)), None)


def _shown(field: str, value: str) -> bool:
    if _hidden(value) or re.search(r'not shown|not available|not published|please (?:visit|query)', value, re.I):
        return False
    return '@' in value if field == 'email' else not HANDLE.fullmatch(value)


def read_contacts(text: str) -> list[dict]:
    """The people and companies a registry names, in the four ways that registries write them."""
    contacts, handles, wanted = [], {}, []
    role, block, open_block = None, {}, None

    def add(kind, field, value):
        nonlocal open_block
        # The same field again means that the next person starts.
        if open_block is None or open_block['role'] != kind or field in open_block:
            open_block = {'role': kind}
            contacts.append(open_block)
        open_block[field] = value

    for line in [*text.splitlines(), '']:
        if line.lstrip().startswith(('%', '#', '>>>', '*')):
            continue
        name, colon, value = (part.strip() for part in line.partition(':'))
        name = name.lower()
        if not name:
            # A block of its own that ends with its code: `registrant: ABC123-NICAT` elsewhere points to it.
            if block.get('nic-hdl'):
                handles[block['nic-hdl']] = {k: v for k, v in block.items() if k != 'nic-hdl'}
            block, open_block = {}, None
            continue
        if not line[:1].isspace():
            role, open_block = (_role(name) if not value else None), None
            if role:
                continue
            one = re.fullmatch(r'(registrant|admin|administrative|tech|technical|billing) (.+)', name)
            if one and value and one[2] in CONTACT_FIELDS:
                field, kind = CONTACT_FIELDS[one[2]], _role(one[1])
                if _shown(field, value):
                    same = next((c for c in contacts if c['role'] == kind and field not in c), None)
                    if same:
                        same[field] = value
                    else:
                        contacts.append({'role': kind, field: value})
            elif value and _role(name):
                wanted.append((_role(name), value))
            if name == 'nic-hdl':
                block['nic-hdl'] = value
            elif name in CONTACT_FIELDS and value and _shown(CONTACT_FIELDS[name], value):
                block.setdefault(CONTACT_FIELDS[name], value)
        elif role and colon and name in CONTACT_FIELDS and value:
            if _shown(CONTACT_FIELDS[name], value):
                add(role, CONTACT_FIELDS[name], value)
    for kind, value in wanted:
        if handles.get(value):
            contacts.append({'role': kind, **handles[value]})
        elif _shown('name', value) and not any(c['role'] == kind for c in contacts):
            contacts.append({'role': kind, 'name': value})
    order = [role for role, _ in ROLES]
    # Only a country says something about an owner, but not about the others.
    unique = [c for i, c in enumerate(contacts) if c not in contacts[:i] and (c['role'] == 'registrant' or set(c) - {'role', 'country'})]
    return sorted(unique, key=lambda c: (c['role'] != 'registrant', order.index(c['role'])))[:12]


def hidden_contacts(text: str) -> list[str]:
    """The kinds of contact that a registry has, but does not show."""
    hidden, role = [], None
    for line in text.splitlines():
        if line.strip() and not line[:1].isspace():
            role = _role(line.strip().removesuffix(':').lower())
        elif role and role not in hidden and re.match(r'\s+not (?:disclosed|shown)', line, re.I):
            hidden.append(role)
    return hidden


def read_whois(text: str) -> dict:
    """Fields from a WHOIS answer. Some registries write `field: value`, others a heading with lines below it."""
    found = defaultdict(list)
    heading, loose = None, False
    for line in text.splitlines():
        if line.lstrip().startswith(('%', '#', '>>>', '*')):
            continue
        if not line.strip():
            if loose:
                heading, loose = None, False
            continue
        if line.strip().lower() in ('registrant', 'registrar', 'nameservers'):
            heading, loose = FIELD_OF[line.strip().lower()], False
            continue
        if line.startswith('DNSSEC:'):
            line = line.replace(':', ': ', 1)
        pair = re.match(r'^(\s*)\[?([A-Za-z][A-Za-z0-9 ./_-]{0,45}?)\]?\s*[.]*:(?:\s+(.*)|\s*)$', line) or re.match(r'^()\[([A-Za-z][A-Za-z ]{1,40})\]\s+(.*)$', line)
        if pair:
            indent, name, value = pair[1], pair[2].strip().lower(), (pair[3] or '').strip()
            field = FIELD_OF.get(name)
            if indent and heading:
                if heading == 'registrar' and name in ('name', 'organisation', 'organization') and value:
                    found['registrar'].append(value)
                    continue
                if heading == 'registrar' and name in ('website', 'web', 'url') and value:
                    found['registrar_url'].append(value)
                    continue
                if heading == 'dnssec':
                    found['dnssec'].append(value or name)
                    continue
                if heading == 'other':
                    continue
            if value:
                heading = heading if indent else None
                if field:
                    found[field].append(value)
            else:
                heading, loose = field or 'other', not indent
        # Below `Registrar:` some registries indent the lines, others end the block with an empty line.
        elif heading and heading != 'other' and (loose or line[:1].isspace()):
            found[heading].append(line.strip())
        elif not loose and not line[:1].isspace():
            heading = None

    def first(field):
        return next((v for v in found[field] if not _hidden(v)), None)

    servers = {m[1].lower() for v in found['nameservers'] if (m := NAMESERVER.match(v))}
    signed = [v.lower() for v in found['dnssec']]
    registrar = {'name': first('registrar'), 'website': first('registrar_url'), 'id': first('registrar_id'), 'abuse_email': first('abuse_email'), 'abuse_phone': first('abuse_phone')}
    contacts = read_contacts(text)
    if first('country') and not any(c['role'] == 'registrant' for c in contacts):
        contacts.insert(0, {'role': 'registrant', 'country': first('country')})
    if first('reseller'):
        contacts.append({'role': 'reseller', 'name': first('reseller')})
    return {
        'registered': first('registered'),
        'updated': first('updated'),
        'expires': first('expires'),
        'status': list(dict.fromkeys(v.split(' http')[0].split(' (http')[0].strip() for v in found['status'] if v.upper() != 'NOT AVAILABLE')),
        'nameservers': sorted(servers),
        'dnssec': not all(re.match(r'(unsigned|no?\b|inactive|none|n/a)', v) for v in signed) if signed else None,
        'registrar': {k: v for k, v in registrar.items() if v},
        'contacts': contacts,
        'hidden': [role for role in hidden_contacts(text) if not any(c['role'] == role for c in contacts)],
    }


# ---------- putting it together ----------

async def _availability(domain: str, tld: str) -> dict | None:
    """Only whether the name is taken."""
    if tld not in AVAILABILITY:
        return None
    host, port = AVAILABILITY[tld]
    try:
        status = re.search(r'^\s*Status:\s*(.+?)\s*$', await ask(host, domain, port), re.M | re.I)
    except Unreachable:
        return None
    if not status or status[1].upper() not in ('AVAILABLE', 'NOT AVAILABLE'):
        return None
    return {'domain': domain, 'found': status[1].upper() == 'NOT AVAILABLE', 'source': host, 'limited': True}


async def _whois(domain: str, tld: str, host: str) -> dict:
    if host in hourly and not hourly[host].take('all'):
        less = await _availability(domain, tld)
        if less:
            return less
        raise Busy
    try:
        text = await ask(host, QUESTIONS.get(host, '{}').format(domain))
    except Unreachable:
        less = await _availability(domain, tld)
        if less:
            return less
        raise
    info = read_whois(text)
    known = info['registered'] or info['nameservers'] or info['registrar'] or re.search(r'^Status:\s*NOT AVAILABLE\s*$', text, re.M | re.I)
    if not known and LIMITED.search(text):
        less = await _availability(domain, tld)
        if less:
            return less
        raise Busy
    if not known and FREE.search(text):
        raise NotFound
    # An answer we can't read says nothing about whether the name is taken.
    return {'domain': domain, 'found': True if known else None, 'source': host, 'raw': text.strip()[:20_000], **info}


async def lookup(domain: str) -> dict:
    """Everything the registry shows about a domain. For shop.example.com it ends at example.com."""
    name = domain.removeprefix('www.') if domain.count('.') > 1 else domain
    labels = name.split('.')
    tld = labels[-1]
    cached = answers.get(name)
    if cached:
        return cached
    try:
        place = await where(tld)
    except NotFound:
        return {'domain': name, 'found': False, 'unknown_extension': True}
    if not place['rdap'] and not place['whois']:
        return {'domain': name, 'found': None, 'website': place['website']}

    # From the whole name to the last two parts, because some registries work one level deeper (co.uk).
    # Belgian names always have two parts, and every question there counts.
    deepest = 2 if tld in AVAILABILITY else min(len(labels), 4)
    result = {'domain': '.'.join(labels[-2:]), 'found': False, 'source': place['whois'] or place['rdap']}
    for size in range(deepest, 1, -1):
        part = '.'.join(labels[-size:])
        try:
            if place['rdap']:
                data = await get_json(f"{place['rdap'].rstrip('/')}/domain/{part}")
                result = {'domain': part, 'found': True, 'source': place['rdap'].split('/')[2], 'raw': json.dumps(data, indent=2, ensure_ascii=False)[:40_000], **read_rdap(data)}
            else:
                result = await _whois(part, tld, place['whois'])
        except NotFound:
            continue
        if result['found']:
            break
    result['website'] = place['website']
    answers.set(name, result, 6 * 3600 if result['found'] and not result.get('limited') else 300)
    return result
