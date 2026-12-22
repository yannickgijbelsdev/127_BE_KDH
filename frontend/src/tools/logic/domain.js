const TYPE = { A: 1, NS: 2, CNAME: 5, PTR: 12, MX: 15, TXT: 16, AAAA: 28, SRV: 33 };
const DKIM_SELECTORS = ['selector1', 'selector2', 'google', 'default', 'dkim', 'mail', 'smtp', 'k1', 'k2', 'k3', 's1', 's2', 'fm1', 'sig1', 'zoho', 'protonmail', 'mailjet', 'mandrill', 'odoo', 'everlytickey1'];

/** The domain in whatever someone pasted: a web address, an e-mail address or the domain itself. */
export const cleanDomain = (input) => {
  const s = input.trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/^.*@/, '').replace(/[/?#:].*$/, '').replace(/\.$/, '').replace(/^www\./, '');
  let host = s;
  try { host = new URL(`http://${s}`).hostname; } catch { return ''; }
  return /^(?=.{4,253}$)([a-z0-9_]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(host) ? host : '';
};

/** Asks Cloudflare's public DNS service. */
export const dns = async (name, type) => {
  const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, { headers: { Accept: 'application/dns-json' } });
  if (!res.ok) throw new Error(`DNS ${res.status}`);
  const d = await res.json();
  const data = (d.Answer || []).filter((a) => a.type === TYPE[type]).map((a) => a.data);
  return { status: d.Status, signed: !!d.AD, data: type === 'TXT' ? data.map(joinTxt) : data };
};

// Long TXT records arrive as several quoted pieces.
export const joinTxt = (data) => {
  const parts = data.match(/"((?:[^"\\]|\\.)*)"/g);
  return parts ? parts.map((p) => p.slice(1, -1).replace(/\\(.)/g, '$1')).join('') : data;
};

export const tags = (record) => Object.fromEntries(record.split(';').map((p) => p.split('=')).filter((p) => p.length > 1).map(([k, ...v]) => [k.trim().toLowerCase(), v.join('=').trim()]));
export const isSpf = (r) => /^v=spf1(\s|$)/i.test(r);

/** Number of DNS lookups an SPF record causes. Receivers give up after ten. */
export const spfLookups = async (record, query, seen = new Set()) => {
  let n = 0;
  for (const term of record.split(/\s+/).slice(1)) {
    const m = /^[+?~-]?(include|a|mx|ptr|exists|redirect)(?:[:=]([^\s/]+))?(?:\/.*)?$/i.exec(term);
    if (!m) continue;
    n += 1;
    const kind = m[1].toLowerCase();
    const next = (m[2] || '').toLowerCase();
    if ((kind === 'include' || kind === 'redirect') && next && !seen.has(next) && seen.size < 25) {
      seen.add(next);
      const sub = (await query(next, 'TXT')).data.find(isSpf);
      if (sub) n += await spfLookups(sub, query, seen);
    }
  }
  return n;
};

const findDmarc = async (domain, query) => {
  // Without its own record a subdomain falls under the domain above it.
  for (let d = domain; d.split('.').length > 1; d = d.split('.').slice(1).join('.')) {
    const found = (await query(`_dmarc.${d}`, 'TXT')).data.filter((r) => /^v=DMARC1/i.test(r));
    if (found.length) return { at: d, records: found };
  }
  return { at: domain, records: [] };
};

const opensOverHttps = async (domain) => {
  // The browser only answers when the certificate is valid, so an answer is proof. No answer can have other causes.
  try { await fetch(`https://${domain}/`, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(8000) }); return true; } catch { return false; }
};

/** Looks everything up. `selector` is an extra DKIM selector to try. Null when the domain does not exist. */
export const inspectDomain = async (domain, selector = '', query = dns, https = opensOverHttps) => {
  const [a, aaaa, ns, mx, txt] = await Promise.all(['A', 'AAAA', 'NS', 'MX', 'TXT'].map((t) => query(domain, t)));
  if (a.status === 3) return null;
  const selectors = [...new Set([selector.trim(), ...DKIM_SELECTORS].filter(Boolean))];
  const [dmarc, dkim, under, secure] = await Promise.all([
    findDmarc(domain, query),
    Promise.all(selectors.map(async (s) => {
      const r = await query(`${s}._domainkey.${domain}`, 'TXT').catch(() => ({ data: [] }));
      return r.data.some((x) => tags(x).p) ? s : null;
    })),
    // "No such name" for _domainkey means that there is no DKIM under any selector at all.
    query(`_domainkey.${domain}`, 'TXT').catch(() => ({ status: null })),
    a.data.length || aaaa.data.length ? https(domain) : null,
  ]);
  const spf = txt.data.filter(isSpf);
  const mailServers = mx.data
    .map((r) => r.split(/\s+/)).map(([p, h]) => ({ prio: Number(p), host: (h || '').replace(/\.$/, '') }))
    .sort((x, y) => x.prio - y.prio);
  const receives = mailServers.some((m) => m.host);
  return {
    ips: [...a.data, ...aaaa.data],
    ns: ns.data.map((n) => n.replace(/\.$/, '')).sort(),
    signed: a.signed || ns.signed,
    mx: mailServers.filter((m) => m.host),
    noMail: mailServers.length > 0 && mailServers.every((m) => !m.host),
    spf,
    lookups: spf.length === 1 ? await spfLookups(spf[0], query).catch(() => null) : null,
    dmarc,
    dkim: dkim.filter(Boolean),
    dkimState: dkim.some(Boolean) ? 'found' : !receives && spf.every((s) => /^v=spf1\s+-all\s*$/i.test(s)) ? 'no-mail' : under.status === 3 ? 'missing' : 'unknown',
    https: secure,
  };
};
