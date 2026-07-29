import React, { useState, useMemo } from 'react';
import { UAParser } from 'ua-parser-js';
import { Field, Input, Btn, Output, sub } from '../ui';

const HTTP = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 418: "I'm a teapot", 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout' };
export const HttpStatus = () => {
  const [q, setQ] = useState('');
  const list = Object.entries(HTTP).filter(([c, t]) => !q || c.includes(q) || t.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <Field label="Search code or text"><Input value={q} onChange={setQ} placeholder="404, teapot..." testid="http-search" /></Field>
      <div className="space-y-2">{list.map(([c, t]) => <div key={c} className="rounded-xl p-3 flex gap-4" style={sub}><span className="text-[#8ab4f8] font-mono font-bold">{c}</span><span className="text-white">{t}</span></div>)}</div>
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
      <div className="rounded-xl p-4" style={sub}><p className="text-[#cfe1ff] font-mono" data-testid="mime-result">{clean ? (MIME[clean] || 'application/octet-stream') : '—'}</p></div>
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
      <div className="grid grid-cols-2 gap-3">{Object.entries(rows).map(([k, v]) => <div key={k} className="rounded-xl p-3" style={sub}><p className="text-xs text-white text-opacity-60">{k}</p><p className="text-sm text-[#cfe1ff]" data-testid={`ua-${k}`}>{v}</p></div>)}</div>
    </div>
  );
};

export const DnsLookup = () => {
  const [domain, setDomain] = useState('example.com');
  const [type, setType] = useState('A');
  const [out, setOut] = useState(''); const [err, setErr] = useState(false); const [loading, setLoading] = useState(false);
  const run = async () => {
    setLoading(true);
    try {
      const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`, { headers: { Accept: 'application/dns-json' } });
      const d = await res.json();
      setOut((d.Answer || []).map((a) => `${a.name}  ${type}  ${a.data}  (TTL ${a.TTL})`).join('\n') || 'No records found'); setErr(false);
    } catch (e) { setOut(e.message); setErr(true); }
    setLoading(false);
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2"><Field label="Domain"><Input value={domain} onChange={setDomain} testid="dns-domain" /></Field></div>
        <Field label="Type"><select value={type} onChange={(e) => setType(e.target.value)} data-testid="dns-type" className="w-full rounded-full px-5 py-3 text-sm text-white outline-none" style={sub}>{['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'].map((t) => <option key={t} className="bg-[#11151f]">{t}</option>)}</select></Field>
      </div>
      <Btn onClick={run} testid="dns-run">{loading ? 'Looking up...' : 'Lookup'}</Btn>
      <Field label="Records"><Output value={out} error={err} testid="dns-output" /></Field>
    </div>
  );
};

export const WhoisLookup = () => {
  const [domain, setDomain] = useState('example.com');
  const [out, setOut] = useState(''); const [err, setErr] = useState(false); const [loading, setLoading] = useState(false);
  const run = async () => {
    setLoading(true);
    try {
      const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`);
      if (!res.ok) throw new Error('Not found or not supported');
      const d = await res.json();
      const events = (d.events || []).map((e) => `${e.eventAction}: ${e.eventDate}`).join('\n');
      setOut(`Domain: ${d.ldhName || domain}\nStatus: ${(d.status || []).join(', ')}\n${events}`); setErr(false);
    } catch (e) { setOut(e.message); setErr(true); }
    setLoading(false);
  };
  return (
    <div className="space-y-4">
      <Field label="Domain"><Input value={domain} onChange={setDomain} testid="whois-domain" /></Field>
      <Btn onClick={run} testid="whois-run">{loading ? 'Looking up...' : 'WHOIS Lookup'}</Btn>
      <Field label="Result"><Output value={out} error={err} testid="whois-output" /></Field>
    </div>
  );
};
