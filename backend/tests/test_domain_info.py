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
    assert r['status'] == ['clientTransferProhibited']
    assert r['contacts'] == [{'role': 'technical', 'organisation': 'Hosting vzw', 'phone': '+32.16284970'}]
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


IT = """Domain:             voorbeeld.it
Status:             ok
Signed:             no
Created:            1996-01-29 00:00:00

Registrant
  Organization:     Voorbeeld S.p.A

Registrar
  Organization:     Registrar S.r.l.
  Name:             REGISTRAR-REG
  Web:              https://registrar.example
  DNSSEC:           no


Nameservers
  ns1.example.com
  ns2.example.com
"""
CH = """This information is subject to an Acceptable Use Policy.

Domain name:
voorbeeld.ch

Registrar:
Registrar SAS
1 Main Street
FR-75013 Paris

First registration date:
before 1996-01-01

DNSSEC:N

Name servers:
ns1.voorbeeld.ch\t[192.0.2.1]
ns1.voorbeeld.ch\t[2001:db8::1]
ns2.voorbeeld.ch\t[192.0.2.2]
"""
LU = """domainname:     voorbeeld.lu
domaintype:     ACTIVE
nserver:        ns1.example.com
org-country:    US
registrar-name:         Registrar
registrar-email:        abuse@example.com
registrar-url:          http://www.example.com/
"""
DK = """Domain:               voorbeeld.dk
DNS:                  voorbeeld.dk
Registered:           1998-03-11
DNSSEC:               Signed delegation
Status:               Active

Nameservers
Hostname:             ns1.example.com
Hostname:             ns2.example.com
"""


def test_other_layouts():
    two = ['ns1.example.com', 'ns2.example.com']
    r = d.read_whois(IT)
    assert (r['registrar'], r['nameservers'], r['dnssec']) == ({'name': 'Registrar S.r.l.', 'website': 'https://registrar.example'}, two, False)
    assert r['contacts'] == [{'role': 'registrant', 'organisation': 'Voorbeeld S.p.A'}]
    r = d.read_whois(CH)
    assert (r['registrar'], r['registered'], r['dnssec']) == ({'name': 'Registrar SAS'}, 'before 1996-01-01', False)
    assert r['nameservers'] == ['ns1.voorbeeld.ch', 'ns2.voorbeeld.ch'] and r['contacts'] == []
    r = d.read_whois(LU)
    assert r['registrar'] == {'name': 'Registrar', 'website': 'http://www.example.com/', 'abuse_email': 'abuse@example.com'}
    r = d.read_whois(DK)
    assert (r['nameservers'], r['dnssec'], r['registered']) == (two, True, '1998-03-11')
    assert d.read_whois('domain:         voorbeeld.hu\nrecord created: 2000-03-03\n')['registered'] == '2000-03-03'


def test_closed_server(monkeypatch):
    async def ask(host, question, port=43):
        assert host == d.IANA_WHOIS
        return 'whois:        whois.nic.es\nremarks:      Registration information: https://www.dominios.es\n'
    registries(monkeypatch, {})
    monkeypatch.setattr(d, 'ask', ask)
    assert asyncio.run(d.lookup('voorbeeld.es')) == {'domain': 'voorbeeld.es', 'found': None, 'website': 'https://www.dominios.es'}


@pytest.mark.parametrize('text', ['No match for "X.IO".', 'NOT FOUND', 'Domain not found.', '%% No entries found', 'x.eu is free', 'Status: free', 'Domain Status: No Object Found',
                                  'We do not have an entry in our database matching your query.', '% Whois server\n\nNincs talalat / No match'])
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


def test_unreadable_answer_is_not_taken(monkeypatch):
    registries(monkeypatch, {'whois.dns.be': 'Something new\n'})
    assert asyncio.run(d.lookup('voorbeeld.be'))['found'] is None


def test_contacts():
    eu = """Domain: voorbeeld.eu
Script: LATIN

Registrant:
        NOT DISCLOSED!
        Visit www.eurid.eu for the web-based WHOIS.

On-site(s):
        Name: An Voorbeeld
        Organisation: Voorbeeld BV
        Language: nl
        Email: an@example.eu
        Name: Jan Voorbeeld
        Email: jan@example.eu

Technical:
        Organisation: Hosting vzw
        Email: tech@example.eu

Registrar:
        Name: Registrar vzw
        Website: https://www.example.eu
"""
    r = d.read_whois(eu)
    assert r['contacts'] == [
        {'role': 'onsite', 'name': 'An Voorbeeld', 'organisation': 'Voorbeeld BV', 'email': 'an@example.eu'},
        {'role': 'onsite', 'name': 'Jan Voorbeeld', 'email': 'jan@example.eu'},
        {'role': 'technical', 'organisation': 'Hosting vzw', 'email': 'tech@example.eu'},
    ]
    assert r['registrar'] == {'name': 'Registrar vzw', 'website': 'https://www.example.eu'}
    assert d.read_contacts('Onsite Contacts:\n\tName:\tAn\n') == [{'role': 'onsite', 'name': 'An'}]


def test_hidden_contacts(monkeypatch):
    hidden = '        NOT DISCLOSED!\n        Visit www.eurid.eu for the web-based WHOIS.\n'
    r = d.read_whois(f'Domain: voorbeeld.eu\n\nRegistrant:\n{hidden}\nOn-site(s):\n{hidden}\nRegistrar:\n        Name: Registrar vzw\n')
    assert (r['contacts'], r['hidden']) == ([], ['registrant', 'onsite'])
    assert d.read_whois(BE)['hidden'] == ['registrant']
    # A reserved name shows nothing but this.
    registries(monkeypatch, {'whois.dns.be': 'Domain: voorbeeld.be\nStatus: NOT AVAILABLE\n'})
    assert asyncio.run(d.lookup('voorbeeld.be'))['found'] is True


def test_contacts_behind_a_code():
    at = """domain:            voorbeeld.at
registrar:         Registrar ( https://nic.at/registrar/1 )
registrant:        VB123-NICAT
tech-c:            GI7803025-NICAT
tech-c:            WEG99-NICAT
source:            AT-DOM

personname:
organization:      Voorbeeld GmbH
country:           Austria
phone:             +43.1
e-mail:            info@example.at
nic-hdl:           VB123-NICAT
source:            AT-DOM

personname:        DNS Admin
nic-hdl:           GI7803025-NICAT
"""
    assert d.read_contacts(at) == [
        {'role': 'registrant', 'organisation': 'Voorbeeld GmbH', 'country': 'Austria', 'phone': '+43.1', 'email': 'info@example.at'},
        {'role': 'technical', 'name': 'DNS Admin'},
    ]
    assert d.read_contacts('holder:           stifte6931-00001\n') == []
    assert d.read_contacts('org:           Voorbeeld LLC\n') == [{'role': 'registrant', 'name': 'Voorbeeld LLC'}]


def test_contacts_on_separate_lines():
    text = 'Registrant Name: REDACTED FOR PRIVACY\nAdmin Name: An\nAdmin Email: https://form.example.com\nTech Organization: Hosting\nTech Email: tech@example.com\nTech Country: BE\nBilling Country: BE\n'
    assert d.read_contacts(text) == [{'role': 'administrative', 'name': 'An'}, {'role': 'technical', 'organisation': 'Hosting', 'email': 'tech@example.com', 'country': 'BE'}]
