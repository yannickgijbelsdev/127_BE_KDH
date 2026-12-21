import asyncio

import pytest

import domain_info as d

BE = """% .be Whois Server 6.1
%
% The WHOIS service offered by DNS Belgium and the access to the records in the DNS Belgium
% WHOIS database are provided for information purposes only.

Domain:\tvoorbeeld.be
Status:\tNOT AVAILABLE
Registered:\tWed Jun 13 2012

Registrant:
\tNot shown, please visit www.dnsbelgium.be for webbased whois.

Registrar Technical Contacts:
\tOrganisation:\tHosting vzw
\tLanguage:\tnl
\tPhone:\t+32.16284970

Registrar:
\tName:\tHosting vzw
\tWebsite:\thttps://www.example.be

Nameservers:
\tns1.example.be (192.0.2.1)
\tns1.example.be (2001:db8::1)
\tns2.example.be

Keys:
\tkeyTag:1234 flags:KSK protocol:3 algorithm:ECDSAP256SHA256 pubKey:abc=

Flags:
\tclientTransferProhibited

Please visit www.dnsbelgium.be for more info.
"""
BE_FREE = "% .be Whois Server 6.1\n\nDomain:\tvrij.be\nStatus:\tAVAILABLE\n"
PLAIN = """Domain Name: EXAMPLE.IO
Updated Date: 2026-01-02T03:04:05Z
Creation Date: 2010-01-02T03:04:05Z
Registry Expiry Date: 2027-01-02T03:04:05Z
Registrar: Example Registrar, Inc.
Registrar IANA ID: 292
Registrar Abuse Contact Email: abuse@example.com
Domain Status: clientTransferProhibited https://icann.org/epp#clientTransferProhibited
Registrant Organization: REDACTED FOR PRIVACY
Registrant Country: BE
Name Server: NS1.EXAMPLE.COM
Name Server: ns2.example.com
DNSSEC: unsigned
>>> Last update of WHOIS database: 2026-12-21T00:00:00Z <<<
"""
RDAP = {
    'status': ['active'], 'secureDNS': {'delegationSigned': True},
    'events': [{'eventAction': 'registration', 'eventDate': '2001-02-03T00:00:00Z'}, {'eventAction': 'expiration', 'eventDate': '2030-02-03T00:00:00Z'}],
    'nameservers': [{'ldhName': 'NS1.EXAMPLE.NL.'}],
    'entities': [
        {'roles': ['registrar'], 'publicIds': [{'type': 'IANA Registrar ID', 'identifier': '7'}], 'vcardArray': ['vcard', [['version', {}, 'text', '4.0'], ['fn', {}, 'text', 'Registrar BV']]],
         'entities': [{'roles': ['abuse'], 'vcardArray': ['vcard', [['email', {}, 'text', 'abuse@example.nl'], ['tel', {}, 'uri', 'tel:+31.201234567']]]}]},
        {'roles': ['registrant'], 'vcardArray': ['vcard', [['fn', {}, 'text', 'REDACTED'], ['org', {}, 'text', 'Voorbeeld BV'], ['adr', {}, 'text', ['', '', '', '', '', '', 'NL']]]]},
    ],
}


@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    monkeypatch.setattr(d, 'answers', d.Cache())
    monkeypatch.setattr(d, 'places', d.Cache())
    monkeypatch.setattr(d, 'hourly', {'whois.dns.be': d.Limiter(2, 3600)})


def registries(monkeypatch, whois, rdap=None):
    asked = []

    async def ask(host, question, port=43):
        asked.append((host, question, port))
        if host == d.IANA_WHOIS:
            return {'be': 'whois:        whois.dns.be\nremarks:      Registration information: https://www.dnsbelgium.be\n', 'es': 'remarks:      Registration information: https://www.dominios.es\n'}.get(question, '% This query returned 0 objects.\n')
        return whois[host]

    async def get_json(url):
        if url == d.RDAP_SERVERS:
            return {'services': [[['nl', 'uk'], ['http://old.example/', 'https://rdap.example/']]]}
        asked.append(url)
        if url in (rdap or {}):
            return rdap[url]
        raise d.NotFound

    monkeypatch.setattr(d, 'ask', ask)
    monkeypatch.setattr(d, 'get_json', get_json)
    return asked


def test_clean():
    assert d.clean(' Example.BE. ') == 'example.be'
    assert d.clean('café.be') == 'xn--caf-dma.be'
    for bad in ('', 'be', 'a b.be', '-a.be', 'x.be\r\nhelp', '127.0.0.1', '../x.be', 'a.b.c.d.e.f.g.be'):
        assert d.clean(bad) == '', bad


def test_belgian_domain(monkeypatch):
    asked = registries(monkeypatch, {'whois.dns.be': BE})
    r = asyncio.run(d.lookup('www.voorbeeld.be'))
    assert (r['domain'], r['found'], r['registered'], r['dnssec']) == ('voorbeeld.be', True, 'Wed Jun 13 2012', True)
    assert r['registrar'] == {'name': 'Hosting vzw', 'website': 'https://www.example.be'}
    assert r['nameservers'] == ['ns1.example.be', 'ns2.example.be']
    assert r['status'] == ['NOT AVAILABLE', 'clientTransferProhibited']
    assert r['contacts'] == []
    assert 'DNS Belgium' in r['raw']
    asyncio.run(d.lookup('voorbeeld.be'))
    assert asked.count(('whois.dns.be', 'voorbeeld.be', 43)) == 1  # the second answer comes from memory


def test_belgian_free_and_limit(monkeypatch):
    registries(monkeypatch, {'whois.dns.be': BE_FREE, 'das.dns.be': 'Domain:\tx.be\nStatus:\tNOT AVAILABLE\n'})
    assert asyncio.run(d.lookup('vrij.be'))['found'] is False
    asyncio.run(d.lookup('vrij2.be'))
    r = asyncio.run(d.lookup('derde.be'))  # over the limit: the service that only knows taken or free
    assert r['found'] is True and r['limited'] is True and r['source'] == 'das.dns.be'


def test_belgian_blocked(monkeypatch):
    registries(monkeypatch, {'whois.dns.be': '-3: IP address blocked for abuse\n', 'das.dns.be': '-2'})
    with pytest.raises(d.Busy):
        asyncio.run(d.lookup('voorbeeld.be'))


def test_plain_whois():
    r = d.read_whois(PLAIN)
    assert r['registered'] == '2010-01-02T03:04:05Z' and r['updated'] == '2026-01-02T03:04:05Z' and r['expires'] == '2027-01-02T03:04:05Z'
    assert r['registrar'] == {'name': 'Example Registrar, Inc.', 'id': '292', 'abuse_email': 'abuse@example.com'}
    assert r['nameservers'] == ['ns1.example.com', 'ns2.example.com'] and r['dnssec'] is False
    assert r['status'] == ['clientTransferProhibited']
    assert r['contacts'] == [{'role': 'registrant', 'country': 'BE'}]


@pytest.mark.parametrize('text', ['No match for "X.IO".', 'NOT FOUND', 'Domain not found.', '%% No entries found', 'x.eu is free', 'Status: free', 'Domain Status: No Object Found'])
def test_free(text):
    assert d.FREE.search(text)


def test_terms_do_not_mean_free():
    assert not d.FREE.search(BE + PLAIN + 'The data is not available for marketing, and nothing here is found to be binding.')


def test_rdap(monkeypatch):
    registries(monkeypatch, {}, {'https://rdap.example/domain/voorbeeld.nl': RDAP, 'https://rdap.example/domain/bbc.co.uk': RDAP})
    r = asyncio.run(d.lookup('winkel.voorbeeld.nl'))
    assert (r['domain'], r['expires'], r['dnssec'], r['nameservers']) == ('voorbeeld.nl', '2030-02-03T00:00:00Z', True, ['ns1.example.nl'])
    assert r['registrar'] == {'name': 'Registrar BV', 'id': '7', 'abuse_email': 'abuse@example.nl', 'abuse_phone': '+31.201234567'}
    assert r['contacts'] == [{'role': 'registrant', 'organisation': 'Voorbeeld BV', 'country': 'NL'}]
    assert asyncio.run(d.lookup('www.bbc.co.uk'))['domain'] == 'bbc.co.uk'
    assert asyncio.run(d.lookup('bestaatniet.nl')) == {'domain': 'bestaatniet.nl', 'found': False, 'source': 'https://rdap.example/', 'website': None}


def test_without_public_data(monkeypatch):
    registries(monkeypatch, {})
    assert asyncio.run(d.lookup('voorbeeld.es')) == {'domain': 'voorbeeld.es', 'found': None, 'website': 'https://www.dominios.es'}
    assert asyncio.run(d.lookup('voorbeeld.bestaatniet'))['unknown_extension'] is True


def test_real_connection():
    async def go():
        async def answer(reader, writer):
            writer.write(b'you asked ' + await reader.readline())
            await writer.drain()
            writer.close()
        server = await asyncio.start_server(answer, '127.0.0.1', 0)
        async with server:
            return await d.ask('127.0.0.1', 'x.be', server.sockets[0].getsockname()[1])
    assert asyncio.run(go()) == 'you asked x.be\r\n'
