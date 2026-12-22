import { dns } from './domain.js';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** The day in a date as registries write it, at midnight UTC. Null when it is not clear. */
export const readDate = (s) => {
  if (!s) return null;
  const at = (y, m, d) => { const x = new Date(Date.UTC(+y, m - 1, +d)); return x.getUTCMonth() === m - 1 && +y > 1980 && +y < 2200 ? x : null; };
  let m;
  if ((m = /^\D*(\d{4})[-./ ](\d{1,2})[-./ ](\d{1,2})(?!\d)/.exec(s))) return at(m[1], +m[2], m[3]);
  if ((m = /^\D*(\d{4})(\d{2})(\d{2})(?!\d)/.exec(s))) return at(m[1], +m[2], m[3]);
  if ((m = /(\d{1,2})[- .]([a-z]{3})[a-z]*[- .,]+(\d{4})/i.exec(s))) return at(m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, m[1]);
  if ((m = /([a-z]{3})[a-z]*\.? +(\d{1,2}),? .*?(\d{4})/i.exec(s)) && MONTHS.includes(m[1].toLowerCase())) return at(m[3], MONTHS.indexOf(m[1].toLowerCase()) + 1, m[2]);
  // European registries that write 13.06.2012 or 13/06/2012 put the day first.
  if ((m = /^\D*(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(s))) return at(m[3], +m[2], m[1]);
  return null;
};

/** Whole years and days from one day to another. */
export const age = (from, to) => {
  let years = to.getUTCFullYear() - from.getUTCFullYear();
  if (Date.UTC(to.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()) > to.getTime()) years -= 1;
  return { years, days: Math.floor((to - from) / 86400000) };
};

const MAIL = [
  [/\.mail\.protection\.outlook\.com$|\.mx\.microsoft$/, 'Microsoft 365'], [/(^|\.)(google|googlemail)\.com$/, 'Google Workspace'], [/\.(protonmail\.ch)$/, 'Proton Mail'],
  [/\.zoho\.(com|eu)$/, 'Zoho Mail'], [/\.ovh\.net$/, 'OVHcloud'], [/\.mail\.icloud\.com$/, 'iCloud Mail'], [/\.messagingengine\.com$/, 'Fastmail'], [/\.pphosted\.com$|\.ppe-hosted\.com$/, 'Proofpoint'],
  [/\.mimecast\.com$/, 'Mimecast'], [/\.mx\.cloudflare\.net$/, 'Cloudflare Email Routing'], [/\.mailprotect\.be$/, 'Combell'], [/\.transip\.email$/, 'TransIP'], [/\.one\.com$/, 'one.com'], [/\.hostinger\.com$/, 'Hostinger'], [/\.ionos\.\w+$|\.kundenserver\.de$/, 'IONOS'],
];
const NAME = [
  [/\.ns\.cloudflare\.com$/, 'Cloudflare'], [/\.awsdns-\d+\./, 'Amazon Route 53'], [/\.azure-dns\./, 'Azure DNS'], [/\.googledomains\.com$/, 'Google'], [/\.domaincontrol\.com$/, 'GoDaddy'], [/\.combell\.(net|com)$/, 'Combell'],
  [/\.transip\.(net|nl|eu)$/, 'TransIP'], [/\.ovh\.(net|ca)$|\.anycast\.me$/, 'OVHcloud'], [/\.one\.com$/, 'one.com'], [/\.ui-dns\.\w+$/, 'IONOS'], [/\.vercel-dns\.com$/, 'Vercel'], [/\.nsone\.net$/, 'NS1'], [/\.gandi\.net$/, 'Gandi'],
  [/\.openprovider\.(nl|be|eu)$/, 'Openprovider'], [/\.versio\.nl$/, 'Versio'], [/\.registrar-servers\.com$/, 'Namecheap'], [/\.wixdns\.net$/, 'Wix'], [/\.easyhost\.be$/, 'Easyhost'],
];
const known = (list, hosts) => { for (const h of hosts) { const hit = list.find(([re]) => re.test(h.toLowerCase())); if (hit) return hit[1]; } return ''; };
export const mailProvider = (hosts) => known(MAIL, hosts);
export const nameProvider = (hosts) => known(NAME, hosts);

// What the codes of registries mean: [English, Dutch, whether it needs attention].
const STATUS = {
  ok: ['Active, without locks', 'Actief, zonder vergrendeling'],
  active: ['Active', 'Actief'],
  connect: ['Active', 'Actief'],
  notavailable: ['Registered', 'Geregistreerd'],
  clienttransferprohibited: ['Locked against moving to another registrar. That is safe and normal.', 'Vergrendeld tegen verhuizen naar een andere registrar. Dat is veilig en normaal.'],
  servertransferprohibited: ['Locked by the registry against moving', 'Door het register vergrendeld tegen verhuizen'],
  clientupdateprohibited: ['Locked against changes', 'Vergrendeld tegen wijzigingen'],
  serverupdateprohibited: ['Locked by the registry against changes', 'Door het register vergrendeld tegen wijzigingen'],
  clientdeleteprohibited: ['Protected against deletion', 'Beschermd tegen verwijderen'],
  serverdeleteprohibited: ['Protected by the registry against deletion', 'Door het register beschermd tegen verwijderen'],
  clienthold: ['Switched off by the registrar, often because of an unpaid bill', 'Uitgezet door de registrar, vaak door een onbetaalde rekening', true],
  serverhold: ['Switched off by the registry', 'Uitgezet door het register', true],
  inactive: ['Has no name servers, so it does not work', 'Heeft geen nameservers en werkt dus niet', true],
  redemptionperiod: ['Expired and deleted. Only the old owner can still save it.', 'Vervallen en verwijderd. Alleen de vorige eigenaar kan het nog redden.', true],
  pendingdelete: ['Becomes free within days', 'Komt binnen enkele dagen vrij', true],
  pendingtransfer: ['Is being moved to another registrar', 'Verhuist naar een andere registrar', true],
  autorenewperiod: ['Was just renewed automatically', 'Is net automatisch verlengd'],
  quarantine: ['In quarantine after cancellation', 'In quarantaine na opzegging', true],
};
export const statusText = (code) => {
  const key = code.toLowerCase().replace(/^(client|server) /, '$1').replace(/[^a-z]/g, '');
  return STATUS[key] || null;
};

export const reverseName = (ip) => (/^\d+(\.\d+){3}$/.test(ip) ? `${ip.split('.').reverse().join('.')}.in-addr.arpa` : '');

/** What the domain is used for now, from public DNS. */
export const inUse = async (domain, query = dns) => {
  const [a, aaaa, mx, ns] = await Promise.all(['A', 'AAAA', 'MX', 'NS'].map((type) => query(domain, type)));
  const clean = (h) => h.replace(/\.$/, '');
  const mail = mx.data.map((r) => r.split(/\s+/)).sort((x, y) => x[0] - y[0]).map(([, h]) => clean(h || '')).filter(Boolean);
  const reverse = a.data[0] ? (await query(reverseName(a.data[0]), 'PTR').catch(() => ({ data: [] }))).data[0] : '';
  return { ips: [...a.data, ...aaaa.data], reverse: reverse ? clean(reverse) : '', mail, ns: ns.data.map(clean).sort(), signed: a.signed || ns.signed };
};

export const askRegistry = async (domain) => {
  const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/domain`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ domain }) });
  if (!res.ok) throw new Error(res.status === 429 ? 'busy' : res.status === 422 ? 'invalid' : 'unreachable');
  return res.json();
};

/**
 * These registries show the owner only on their own website, and do not allow programs to read it there.
 * So we send people to the page of the domain itself.
 */
export const ownerPage = (domain, lang) => {
  const name = encodeURIComponent(domain);
  if (/\.be$/.test(domain)) return { registry: 'DNS Belgium', url: `https://www.dnsbelgium.be/${lang === 'nl' ? 'nl' : 'en'}/whois/info/${name}/details` };
  if (/\.eu$/.test(domain)) return { registry: 'EURid', url: `https://whois.eurid.eu/en/search/?domain=${name}` };
  return null;
};
