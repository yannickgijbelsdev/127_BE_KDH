import { dns, isSpf, spfLookups } from './domain.js';

const SPF = 'include:spf.protection.outlook.com';
const OUR_MX = /\.mail\.protection\.outlook\.com$|\.mx\.microsoft$/;
const PARTITIONS = [...'abcdefghijklmnopqrstuvwxyz'];
const bare = (host) => (host || '').toLowerCase().replace(/\.$/, '');

/** The part before .onmicrosoft.com, from a name, a whole address or an e-mail address. '' when it cannot be one. */
export const cleanTenant = (input) => {
  const s = input.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^.*@/, '').replace(/\.onmicrosoft\.com.*$/, '');
  return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(s) ? s : '';
};

/** The id of the tenant that a domain belongs to, or null when Microsoft knows no such tenant. */
export const findTenant = async (domain, get = fetch) => {
  const res = await get(`https://login.microsoftonline.com/${domain}/v2.0/.well-known/openid-configuration`);
  const d = await res.json();
  if (res.ok) {
    const id = /\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\//.exec(d.token_endpoint || '');
    if (id) return id[1];
  } else if (/AADSTS90002\b/.test(d.error_description || '')) return null;
  throw new Error('Unexpected answer from Microsoft');
};

/** One SPF record that keeps every sender in the current ones and adds Microsoft. */
export const spfWithMicrosoft = (records) => {
  if (!records.length) return `v=spf1 ${SPF} -all`;
  const terms = records.flatMap((r) => r.trim().split(/\s+/).slice(1));
  const isAll = (x) => /^[+?~-]?all$/i.test(x);
  const others = [...new Set(terms.filter((x) => !isAll(x) && x.toLowerCase() !== SPF))];
  const senders = others.filter((x) => !/^redirect=/i.test(x));
  const redirect = others.find((x) => /^redirect=/i.test(x));
  // "all" makes receivers ignore a redirect, so a record with a redirect keeps that as its end.
  const end = terms.find(isAll) || redirect || '-all';
  return ['v=spf1', SPF, ...senders, end].join(' ');
};

// Since 2025 (DKIM) and 2026 (MX) new domains get a letter from Microsoft in their address.
// It cannot be worked out, but the right address exists in the DNS of Microsoft and the others do not.
const firstThatExists = async (names, type, good, query) => {
  const found = await Promise.all(names.map((n) => query(n, type).then((r) => r.data.some(good), () => false)));
  const hits = names.filter((_, i) => found[i]);
  return hits.length === 1 ? hits[0] : '';
};

const mailServer = async (dashed, query) => {
  const old = `${dashed}.mail.protection.outlook.com`;
  if ((await query(old, 'A')).data.length) return old;
  return firstThatExists(PARTITIONS.map((p) => `${dashed}.${p}-v1.mx.microsoft`), 'A', Boolean, query);
};

const dkimTarget = async (dashed, tenant, query) => {
  const key = (r) => /(^|;)\s*p=[^;\s]/.test(r);
  const at = (rest) => `selector1-${dashed}._domainkey.${tenant}.${rest}`;
  const old = at('onmicrosoft.com');
  if ((await query(old, 'TXT')).data.some(key)) return old;
  return firstThatExists(PARTITIONS.map((p) => at(`${p}-v1.dkim.mail.microsoft`)), 'TXT', key, query);
};

/**
 * The DNS records that Microsoft 365 needs on a domain, next to what is there now.
 * state: ok (already there), set (to add or change), copy (only Microsoft can tell the value).
 */
export const m365Records = async ({ domain, tenant = '', policy = 'none', report = '', teams = true, devices = false }, query = dns) => {
  const ask = async (name, type) => {
    const r = await query(name ? `${name}.${domain}` : domain, type);
    // Everything but "found" and "no such name" is a failed lookup, and says nothing about the records.
    if (r.status !== 0 && r.status !== 3) throw new Error(`DNS ${r.status}`);
    return r;
  };
  const dashed = domain.replace(/\./g, '-');
  const cname = async (id, group, host, value) => {
    const now = (await ask(host, 'CNAME')).data.map(bare);
    return { id, group, type: 'CNAME', host, value, now, state: now[0] === value ? 'ok' : 'set' };
  };

  const [root, mxNow, txt, dmarcTxt, dk1, dk2] = await Promise.all([
    ask('', 'A'), ask('', 'MX'), ask('', 'TXT'), ask('_dmarc', 'TXT'), ask('selector1._domainkey', 'CNAME'), ask('selector2._domainkey', 'CNAME'),
  ]);

  const servers = mxNow.data.map((r) => r.trim().split(/\s+/)).map(([p, h]) => ({ prio: Number(p), host: bare(h) })).filter((m) => m.host);
  const ours = servers.find((m) => OUR_MX.test(m.host));
  const mxValue = ours ? ours.host : await mailServer(dashed, query);
  const mx = {
    id: 'mx', group: 'mail', type: 'MX', host: '', value: mxValue, prio: ours ? ours.prio : 0, now: servers.map((m) => `${m.prio} ${m.host}`),
    others: servers.some((m) => !OUR_MX.test(m.host)), state: ours ? 'ok' : mxValue ? 'set' : 'copy',
  };

  const spfNow = txt.data.filter(isSpf);
  const spfOk = spfNow.length === 1 && spfNow[0].toLowerCase().split(/\s+/).includes(SPF);
  const spfValue = spfOk ? spfNow[0] : spfWithMicrosoft(spfNow);
  const spf = { id: 'spf', group: 'mail', type: 'TXT', host: '', value: spfValue, now: spfNow, state: spfOk ? 'ok' : 'set', lookups: await spfLookups(spfValue, query).catch(() => null) };

  const isDkim = (h) => /\._domainkey\..+(\.onmicrosoft\.com|\.dkim\.mail\.microsoft)$/.test(h) && (!tenant || h.includes(`._domainkey.${tenant}.`));
  const dkimNow = [dk1, dk2].map((r) => r.data.map(bare));
  const present = dkimNow.map((now) => now.find(isDkim) || '');
  const first = present[0] || (present[1] && present[1].replace(/^selector2-/, 'selector1-')) || (tenant ? await dkimTarget(dashed, tenant, query) : '');
  const dkim = [1, 2].map((n, i) => {
    const value = present[i] || first.replace(/^selector1-/, `selector${n}-`);
    return { id: `dkim${n}`, group: 'mail', type: 'CNAME', host: `selector${n}._domainkey`, value, now: dkimNow[i], state: present[i] ? 'ok' : value ? 'set' : 'copy' };
  });

  const dmarcNow = dmarcTxt.data.filter((r) => /^v=DMARC1/i.test(r));
  const dmarc = {
    id: 'dmarc', group: 'mail', type: 'TXT', host: '_dmarc', now: dmarcNow, state: dmarcNow.length === 1 ? 'ok' : 'set',
    value: dmarcNow.length === 1 ? dmarcNow[0] : `v=DMARC1; p=${policy}${report ? `; rua=mailto:${report}` : ''}`,
  };

  const verified = txt.data.find((r) => /^MS=ms\d+$/i.test(r));
  const rows = [
    { id: 'verify', group: 'start', type: 'TXT', host: '', value: verified || '', now: verified ? [verified] : [], state: verified ? 'ok' : 'copy' },
    mx, await cname('autodiscover', 'mail', 'autodiscover', 'autodiscover.outlook.com'), spf, ...dkim, dmarc,
  ];
  if (teams) {
    const now = (await ask('_sipfederationtls._tcp', 'SRV')).data.map((r) => bare(r).replace(/\s+/g, ' '));
    const value = 'sipfed.online.lync.com';
    rows.push({ id: 'teams', group: 'teams', type: 'SRV', host: '_sipfederationtls._tcp', value, prio: 100, weight: 1, port: 5061, now, state: now.some((r) => r.endsWith(` 5061 ${value}`)) ? 'ok' : 'set' });
  }
  if (devices) {
    rows.push(...await Promise.all([
      cname('registration', 'devices', 'enterpriseregistration', 'enterpriseregistration.windows.net'),
      cname('enrollment', 'devices', 'enterpriseenrollment', 'enterpriseenrollment-s.manage.microsoft.com'),
    ]));
  }
  return { exists: root.status !== 3, rows };
};

/** One record in a single value, as many DNS screens and zone files want it. */
export const recordValue = (r) => (r.type === 'SRV' ? `${r.prio} ${r.weight} ${r.port} ${r.value}` : r.type === 'MX' ? `${r.prio} ${r.value}` : r.value);
