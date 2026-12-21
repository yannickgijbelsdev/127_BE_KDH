import React, { useState, useMemo } from 'react';
import { UAParser } from 'ua-parser-js';
import { Field, Input, Btn, Output, sub, CopyBtn } from '../ui';
import { useT } from '../../lib/i18n';

const HTTP = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 418: "I'm a teapot", 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout' };
// [English, Dutch]
const HTTP_MEANING = {
  200: ['The request worked.', 'Het verzoek is gelukt.'],
  201: ['Something new was made.', 'Er is iets nieuws aangemaakt.'],
  204: ['It worked, and there is nothing to send back.', 'Het is gelukt en er valt niets terug te sturen.'],
  301: ['The page has moved for good.', 'De pagina is voorgoed verhuisd.'],
  302: ['The page is somewhere else for now.', 'De pagina staat tijdelijk ergens anders.'],
  304: ['Nothing changed, use the copy you have.', 'Er is niets veranderd, gebruik de kopie die je hebt.'],
  400: ['The server does not understand the request.', 'De server begrijpt het verzoek niet.'],
  401: ['You need to sign in first.', 'Je moet je eerst aanmelden.'],
  403: ['You are not allowed to see this.', 'Je mag dit niet bekijken.'],
  404: ['There is nothing at this address.', 'Op dit adres staat niets.'],
  405: ['This address does not accept this kind of request.', 'Dit adres aanvaardt dit soort verzoek niet.'],
  409: ['The request clashes with something that is already there.', 'Het verzoek botst met iets wat er al is.'],
  418: ['An April Fools’ joke from 1998.', 'Een aprilgrap uit 1998.'],
  422: ['The request is readable, but its content is not right.', 'Het verzoek is leesbaar, maar de inhoud klopt niet.'],
  429: ['You sent too many requests, wait a moment.', 'Je stuurde te veel verzoeken, wacht even.'],
  500: ['Something went wrong on the server.', 'Er ging iets mis op de server.'],
  502: ['A server behind this one gave a wrong answer.', 'Een server erachter gaf een verkeerd antwoord.'],
  503: ['The server is overloaded or being worked on.', 'De server is overbelast of in onderhoud.'],
  504: ['A server behind this one did not answer in time.', 'Een server erachter antwoordde niet op tijd.'],
};
export const HttpStatus = () => {
  const tr = useT();
  const [q, setQ] = useState('');
  const list = Object.entries(HTTP).filter(([c, t]) => !q || [c, t, tr(...HTTP_MEANING[c])].some((x) => x.toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="space-y-4">
      <Field label="Search code or text"><Input value={q} onChange={setQ} placeholder="404, teapot..." testid="http-search" /></Field>
      <div className="space-y-2">{list.map(([c, t]) => <div key={c} className="rounded-xl p-3 flex gap-4" style={sub}><span className="text-[#8ab4f8] font-mono font-bold">{c}</span><span className="text-white">{t}<span className="block text-sm text-white text-opacity-70">{tr(...HTTP_MEANING[c])}</span></span></div>)}</div>
    </div>
  );
};

const MIME = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', pdf: 'application/pdf', zip: 'application/zip', mp4: 'video/mp4', mp3: 'audio/mpeg', csv: 'text/csv', xml: 'application/xml', woff2: 'font/woff2', wasm: 'application/wasm' };
export const MimeType = () => {
  const [ext, setExt] = useState('');
  const clean = ext.replace(/^\./, '').toLowerCase();
  return (
    <div className="space-y-4">
      <Field label="File extension"><Input value={ext} onChange={setExt} placeholder="png, json, mp4..." testid="mime-input" /></Field>
      <div className="rounded-xl p-4 flex items-center justify-between gap-3" style={sub}><p className="text-[#cfe1ff] font-mono" data-testid="mime-result">{clean ? (MIME[clean] || 'application/octet-stream') : '—'}</p>{clean && <CopyBtn text={MIME[clean] || 'application/octet-stream'} testid="mime-copy" />}</div>
      <div className="flex flex-wrap gap-2">{Object.keys(MIME).map((k) => <button key={k} onClick={() => setExt(k)} className="px-3 py-1.5 rounded-full text-xs text-white" style={sub}>.{k}</button>)}</div>
    </div>
  );
};

export const UserAgentParser = () => {
  const [ua, setUa] = useState(navigator.userAgent);
  const r = useMemo(() => { try { return UAParser(ua); } catch (e) { return new UAParser(ua).getResult(); } }, [ua]);
  const rows = { Browser: `${r.browser?.name || '?'} ${r.browser?.version || ''}`, Engine: `${r.engine?.name || '?'} ${r.engine?.version || ''}`, OS: `${r.os?.name || '?'} ${r.os?.version || ''}`, Device: `${r.device?.vendor || ''} ${r.device?.model || r.device?.type || 'desktop'}`, CPU: r.cpu?.architecture || '?' };
  return (
    <div className="space-y-4">
      <Field label="User-Agent string"><Input value={ua} onChange={setUa} testid="ua-input" /></Field>
      <div className="flex justify-end"><CopyBtn text={Object.entries(rows).map(([k, v]) => `${k}: ${v}`).join('\n')} testid="ua-copy" /></div>
      <div className="grid grid-cols-2 gap-3">{Object.entries(rows).map(([k, v]) => <div key={k} className="rounded-xl p-3" style={sub}><p className="text-xs text-white text-opacity-60">{k}</p><p className="text-sm text-[#cfe1ff]" data-testid={`ua-${k}`}>{v}</p></div>)}</div>
    </div>
  );
};

export const DnsLookup = () => {
  const t = useT();
  const [domain, setDomain] = useState('example.com');
  const [type, setType] = useState('A');
  const [out, setOut] = useState(''); const [err, setErr] = useState(false); const [loading, setLoading] = useState(false);
  const ALL_TYPES = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME', 'SOA', 'SRV', 'CAA'];
  const queryType = async (kind) => {
    const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${kind}`, { headers: { Accept: 'application/dns-json' } });
    const d = await res.json();
    return (d.Answer || []).map((a) => `${a.name}  ${kind}  ${a.data}  (TTL ${a.TTL})`);
  };
  const run = async () => {
    setLoading(true);
    try {
      if (type === 'ALL') {
        const results = await Promise.all(ALL_TYPES.map(async (kind) => {
          try { return { kind, lines: await queryType(kind) }; } catch { return { kind, lines: [] }; }
        }));
        const blocks = results.filter((r) => r.lines.length).map((r) => `── ${r.kind} ──\n${r.lines.join('\n')}`);
        setOut(blocks.join('\n\n') || t('No records found', 'Geen records gevonden')); setErr(false);
      } else {
        const lines = await queryType(type);
        setOut(lines.join('\n') || t('No records found', 'Geen records gevonden')); setErr(false);
      }
    } catch (e) { setOut(e.message); setErr(true); }
    setLoading(false);
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2"><Field label={t('Domain', 'Domein')}><Input value={domain} onChange={setDomain} testid="dns-domain" /></Field></div>
        <Field label="Type"><select value={type} onChange={(e) => setType(e.target.value)} data-testid="dns-type" className="w-full rounded-full px-5 py-3 text-sm text-white outline-none" style={sub}>{['ALL', ...ALL_TYPES].map((t) => <option key={t} className="bg-[#11151f]">{t}</option>)}</select></Field>
      </div>
      <Btn onClick={run} testid="dns-run">{loading ? t('Looking up...', 'Bezig met opzoeken…') : (type === 'ALL' ? t('Show all records', 'Toon alle records') : t('Lookup', 'Zoek op'))}</Btn>
      <Field label="Records"><Output value={out} error={err} testid="dns-output" /></Field>
    </div>
  );
};

const vcardMap = (entity) => {
  const map = {};
  const arr = (entity && entity.vcardArray && entity.vcardArray[1]) || [];
  for (const item of arr) {
    if (!Array.isArray(item)) continue;
    const key = item[0];
    const value = item[3];
    if (key === 'adr') {
      const label = item[1] && item[1].label;
      if (label) map.adr = label;
      else if (Array.isArray(value)) map.adr = value.filter(Boolean).join(', ');
    } else if (key === 'tel' && typeof value === 'string') {
      map.tel = value.replace(/^tel:/, '');
    } else if (typeof value === 'string') {
      map[key] = value;
    }
  }
  return map;
};

const findEntity = (entities, role) => (entities || []).find((e) => e && Array.isArray(e.roles) && e.roles.includes(role));

const parseRdap = (d, domain) => {
  const eventDate = (action) => {
    const e = (d.events || []).find((x) => x.eventAction === action);
    return e ? e.eventDate : '';
  };
  const registrarEnt = findEntity(d.entities, 'registrar');
  const rv = vcardMap(registrarEnt);
  const abuseEnt = registrarEnt && findEntity(registrarEnt.entities, 'abuse');
  const av = vcardMap(abuseEnt);
  const ianaId = registrarEnt && (registrarEnt.publicIds || []).find((p) => (p.type || '').toLowerCase().includes('iana'));

  const contactRoles = ['registrant', 'administrative', 'technical', 'billing'];
  const contacts = contactRoles.map((role) => {
    const ent = findEntity(d.entities, role);
    if (!ent) return null;
    const v = vcardMap(ent);
    if (!v.fn && !v.org && !v.email && !v.tel && !v.adr) return { role, redacted: true };
    return { role, name: v.fn || '', org: v.org || '', email: v.email || '', phone: v.tel || '', address: v.adr || '' };
  }).filter(Boolean);

  return {
    domain: d.ldhName || domain,
    status: d.status || [],
    dnssec: d.secureDNS && (d.secureDNS.delegationSigned || (d.secureDNS.dsData && d.secureDNS.dsData.length)) ? 'Signed (DNSSEC enabled)' : 'Unsigned',
    dates: {
      Registered: eventDate('registration'),
      Updated: eventDate('last changed'),
      Expires: eventDate('expiration'),
    },
    registrar: {
      name: rv.fn || rv.org || (registrarEnt ? registrarEnt.handle : '') || '—',
      ianaId: ianaId ? ianaId.identifier : '',
      abuseEmail: av.email || '',
      abusePhone: av.tel || '',
    },
    nameservers: (d.nameservers || []).map((n) => (n.ldhName || '').toLowerCase()).filter(Boolean),
    contacts,
  };
};

const roleLabels = { registrant: 'Registrant', administrative: 'Administrative', technical: 'Technical', billing: 'Billing' };

export const WhoisLookup = () => {
  const t = useT();
  const [domain, setDomain] = useState('example.com');
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true); setErr(''); setData(null);
    try {
      const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain.trim())}`);
      if (!res.ok) throw new Error(t('Domain not found, or WHOIS/RDAP is not supported for this TLD.', 'Domein niet gevonden, of deze extensie wordt niet ondersteund.'));
      const d = await res.json();
      setData(parseRdap(d, domain.trim()));
    } catch (e) { setErr(e.message || t('Lookup failed. Check the domain and try again.', 'De opzoeking is mislukt. Controleer het domein en probeer opnieuw.')); }
    setLoading(false);
  };

  const Kv = ({ k, v, testid }) => (
    <div className="flex justify-between gap-4 py-1.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <span className="text-white text-opacity-50 text-sm">{k}</span>
      <span className="text-[#cfe1ff] text-sm text-right break-all" data-testid={testid}>{v || '—'}</span>
    </div>
  );
  const CardSection = ({ title, children, testid }) => (
    <div className="rounded-xl p-4" style={sub} data-testid={testid}>
      <p className="text-xs uppercase tracking-wide text-[#8ab4f8] mb-2 font-semibold">{title}</p>
      {children}
    </div>
  );

  return (
    <div className="space-y-4">
      <Field label="Domain"><Input value={domain} onChange={setDomain} testid="whois-domain" /></Field>
      <Btn onClick={run} testid="whois-run">{loading ? 'Looking up...' : 'WHOIS Lookup'}</Btn>

      {err && <p className="text-red-300 text-sm" data-testid="whois-error">{err}</p>}

      {data && (
        <div className="space-y-3" data-testid="whois-result">
          <div className="flex justify-end">
            <CopyBtn
              testid="whois-copy"
              text={[
                `Domain: ${data.domain}`,
                `DNSSEC: ${data.dnssec}`,
                `Status: ${data.status.join(', ')}`,
                ...Object.entries(data.dates).map(([k, v]) => `${k}: ${v ? new Date(v).toUTCString() : '—'}`),
                `Registrar: ${data.registrar.name}`,
                `IANA ID: ${data.registrar.ianaId || '—'}`,
                `Abuse email: ${data.registrar.abuseEmail || '—'}`,
                `Abuse phone: ${data.registrar.abusePhone || '—'}`,
                `Name servers:`,
                ...(data.nameservers.length ? data.nameservers.map((n) => `  ${n}`) : ['  —']),
              ].join('\n')}
            />
          </div>
          <CardSection title={t('Domain', 'Domein')} testid="whois-overview">
            <Kv k={t('Domain', 'Domein')} v={data.domain} testid="whois-domain-name" />
            <Kv k="DNSSEC" v={data.dnssec} testid="whois-dnssec" />
            <Kv k="Status" v={data.status.join(', ')} testid="whois-status" />
          </CardSection>

          <CardSection title={t('Dates', 'Datums')} testid="whois-dates">
            {Object.entries(data.dates).map(([k, v]) => <Kv key={k} k={t(k, { Registered: 'Geregistreerd', Updated: 'Gewijzigd', Expires: 'Vervalt' }[k] || k)} v={v ? new Date(v).toUTCString() : ''} testid={`whois-date-${k.toLowerCase()}`} />)}
          </CardSection>

          <CardSection title="Registrar" testid="whois-registrar">
            <Kv k={t('Name', 'Naam')} v={data.registrar.name} testid="whois-registrar-name" />
            <Kv k="IANA ID" v={data.registrar.ianaId} testid="whois-registrar-iana" />
            <Kv k={t('Abuse email', 'E-mail voor misbruik')} v={data.registrar.abuseEmail} testid="whois-registrar-abuse-email" />
            <Kv k={t('Abuse phone', 'Telefoon voor misbruik')} v={data.registrar.abusePhone} testid="whois-registrar-abuse-phone" />
          </CardSection>

          <CardSection title={`${t('Name servers', 'Nameservers')} (${data.nameservers.length})`} testid="whois-nameservers">
            {data.nameservers.length
              ? <div className="space-y-1">{data.nameservers.map((ns, i) => <p key={i} className="text-[#cfe1ff] text-sm font-mono" data-testid={`whois-ns-${i}`}>{ns}</p>)}</div>
              : <p className="text-white text-opacity-50 text-sm">{t('No name servers listed.', 'Geen nameservers vermeld.')}</p>}
          </CardSection>

          <CardSection title={t('Contacts', 'Contacten')} testid="whois-contacts">
            {data.contacts.length === 0 && <p className="text-white text-opacity-50 text-sm">{t('No contact information published.', 'Er zijn geen contactgegevens gepubliceerd.')}</p>}
            {data.contacts.map((c) => (
              <div key={c.role} className="mb-3 last:mb-0" data-testid={`whois-contact-${c.role}`}>
                <p className="text-white text-sm font-medium mb-1">{roleLabels[c.role] || c.role}</p>
                {c.redacted ? (
                  <p className="text-white text-opacity-40 text-xs">{t('Redacted for privacy (GDPR).', 'Afgeschermd vanwege privacy (AVG).')}</p>
                ) : (
                  <>
                    {c.name && <Kv k={t('Name', 'Naam')} v={c.name} />}
                    {c.org && <Kv k={t('Organization', 'Organisatie')} v={c.org} />}
                    {c.email && <Kv k="Email" v={c.email} />}
                    {c.phone && <Kv k={t('Phone', 'Telefoon')} v={c.phone} />}
                    {c.address && <Kv k={t('Address', 'Adres')} v={c.address} />}
                  </>
                )}
              </div>
            ))}
          </CardSection>
        </div>
      )}
    </div>
  );
};
