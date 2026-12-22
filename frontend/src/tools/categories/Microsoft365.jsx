import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLang, useT } from '../../lib/i18n';
import { useFinished } from '../../account/finished';
import { linkWith, readLink } from '../../lib/shareState';
import { getTool, toolHref } from '../registry';
import { Btn, Choice, CopyBtn, Input, Labeled, Note, Verdict, sub } from '../ui';
import { cleanDomain } from '../logic/domain';
import { cleanTenant, findTenant, m365Records, recordValue } from '../logic/m365';

const SUFFIX = '.onmicrosoft.com';
const EMAIL = /^[^\s@;,!]+@[^\s@;,!]+\.[^\s@;,!]+$/;
const Out = ({ href, children }) => <a className="underline text-white" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
const Heading = ({ children }) => <h3 className="text-lg font-semibold text-white">{children}</h3>;

/** The name of a tenant, with the fixed end already there. */
const TenantInput = ({ value, onChange, placeholder, testid }) => (
  <span className="flex items-center rounded-full focus-within:ring-2 focus-within:ring-[#8ab4f8]" style={sub}>
    <input
      data-testid={testid}
      value={value}
      // A pasted full address would otherwise end in .onmicrosoft.com twice.
      onChange={(e) => onChange(e.target.value.replace(/\.onmicrosoft\.com.*$/i, ''))}
      placeholder={placeholder}
      autoCapitalize="none"
      autoComplete="off"
      spellCheck={false}
      className="flex-1 min-w-0 bg-transparent pl-5 py-3 text-sm text-white outline-none"
    />
    <span className="flex-none pl-1 pr-5 text-sm text-white text-opacity-70">{SUFFIX}</span>
  </span>
);

const TenantCheck = ({ name, setName, onUse }) => {
  const t = useT();
  const [state, setState] = useState({});
  useFinished((state.kind === 'free' || state.kind === 'taken') && state);
  const latest = useRef(0);
  const run = async () => {
    const tenant = cleanTenant(name);
    const turn = ++latest.current;
    if (!tenant) { setState({ kind: 'bad' }); return; }
    setState({ kind: 'busy' });
    const next = await findTenant(tenant + SUFFIX).then((id) => ({ kind: id ? 'taken' : 'free', id, tenant }), () => ({ kind: 'error' }));
    if (turn === latest.current) setState(next);
  };
  return (
    <section className="space-y-4">
      <Heading>{t('Does this tenant name exist?', 'Bestaat deze tenantnaam al?')}</Heading>
      <form className="flex flex-col sm:flex-row gap-3 sm:items-end" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <div className="flex-1 min-w-0">
          <Labeled label={t('Name of the tenant', 'Naam van de tenant')}><TenantInput value={name} onChange={(v) => { setName(v); latest.current += 1; setState({}); }} placeholder={t('yourcompany', 'jouwbedrijf')} testid="m365-tenant" /></Labeled>
        </div>
        <Btn type="submit" disabled={state.kind === 'busy' || !name.trim()} testid="m365-tenant-run">{state.kind === 'busy' ? t('Checking…', 'Bezig…') : t('Check', 'Controleer')}</Btn>
      </form>
      <div aria-live="polite">
        {state.kind === 'bad' && <Verdict state="bad" testid="m365-tenant-result" title={t('A tenant name only has letters, digits and hyphens', 'Een tenantnaam heeft alleen letters, cijfers en koppeltekens')} />}
        {state.kind === 'error' && <Verdict state="warn" testid="m365-tenant-result" title={t('Microsoft gives no clear answer now', 'Microsoft geeft nu geen duidelijk antwoord')}><p>{t('Try again in a moment.', 'Probeer het zo meteen opnieuw.')}</p></Verdict>}
        {state.kind === 'free' && (
          <Verdict state="ok" testid="m365-tenant-result" title={t(`${state.tenant}${SUFFIX} does not exist yet`, `${state.tenant}${SUFFIX} bestaat nog niet`)}>
            <p>{t('The name seems to be free. Microsoft only confirms it when you sign up, because some names are reserved or were used before.', 'De naam lijkt vrij. Microsoft bevestigt dat pas bij het aanmaken, want sommige namen zijn gereserveerd of vroeger al gebruikt.')}</p>
          </Verdict>
        )}
        {state.kind === 'taken' && (
          <Verdict state="info" testid="m365-tenant-result" title={t(`${state.tenant}${SUFFIX} already exists`, `${state.tenant}${SUFFIX} bestaat al`)}>
            <p>{t('You cannot choose this name for a new tenant.', 'Je kan deze naam niet kiezen voor een nieuwe tenant.')}</p>
            <p>{t('Tenant ID', 'Tenant-ID')}: <span className="font-mono text-white">{state.id}</span></p>
            <button type="button" className="underline text-left text-white" onClick={() => onUse(state.tenant)} data-testid="m365-use">{t('This is my tenant: use it for the records below', 'Dit is mijn tenant: gebruik hem voor de records hieronder')}</button>
          </Verdict>
        )}
      </div>
    </section>
  );
};

const STATES = {
  ok: ['#4ade80', 'Already right', 'Staat al goed'],
  set: ['#ffb224', 'To set', 'Nog instellen'],
  copy: ['#8ab4f8', 'Copy from Microsoft', 'Bij Microsoft kopiëren'],
};
const GROUPS = { start: ['Prove the domain is yours', 'Bewijzen dat het domein van jou is'], mail: ['E-mail', 'E-mail'], teams: ['Teams', 'Teams'], devices: ['Devices', 'Toestellen'] };
const TITLES = {
  verify: ['Verification', 'Verificatie'], mx: ['MX: receiving mail', 'MX: mail ontvangen'], autodiscover: ['Autodiscover: Outlook sets itself up', 'Autodiscover: Outlook stelt zichzelf in'],
  spf: ['SPF: who may send', 'SPF: wie mag verzenden'], dkim1: ['DKIM: signature, key 1', 'DKIM: handtekening, sleutel 1'], dkim2: ['DKIM: signature, key 2', 'DKIM: handtekening, sleutel 2'],
  dmarc: ['DMARC: what to do with fake mail', 'DMARC: wat met valse mail'], teams: ['Chatting and calling with other organisations', 'Chatten en bellen met andere organisaties'],
  registration: ['Registering devices', 'Toestellen registreren'], enrollment: ['Enrolling Windows devices in Intune', 'Windows-toestellen aanmelden bij Intune'],
};

const Advice = ({ r, domain, report }) => {
  const t = useT();
  if (r.id === 'verify') {
    return r.state === 'ok' ? null : <p>{t('Microsoft makes this code for you, like MS=ms12345678. You see it when you add the domain in the', 'Deze code maakt Microsoft voor jou, zoals MS=ms12345678. Je ziet hem als je het domein toevoegt in het')} <Out href="https://admin.microsoft.com/Adminportal/Home#/Domains">{t('Microsoft 365 admin center, under Domains', 'Microsoft 365-beheercentrum, bij Domeinen')}</Out>. {t('Already verified? Then you can skip this.', 'Al geverifieerd? Dan mag je dit overslaan.')}</p>;
  }
  if (r.id === 'mx') {
    return (
      <>
        {r.state === 'copy' && <p>{t('New domains get an address from Microsoft with a part that cannot be worked out. Add the domain first, and copy the address from the', 'Nieuwe domeinen krijgen van Microsoft een adres met een deel dat niet te berekenen is. Voeg eerst het domein toe, en kopieer het adres uit het')} <Out href="https://admin.microsoft.com/Adminportal/Home#/Domains">{t('Microsoft 365 admin center, under Domains', 'Microsoft 365-beheercentrum, bij Domeinen')}</Out>. {t('It ends in .mx.microsoft or .mail.protection.outlook.com.', 'Het eindigt op .mx.microsoft of .mail.protection.outlook.com.')}</p>}
        {r.others && <p style={{ color: '#ffb224' }}>{r.state === 'ok'
          ? t('There are also mail servers that are not from Microsoft. Remove those, unless you use a mail filter on purpose.', 'Er staan ook mailservers die niet van Microsoft zijn. Haal die weg, tenzij je bewust een mailfilter gebruikt.')
          : t('Mail goes somewhere else now. Create the mailboxes in Microsoft 365 first, then change this record and remove the old MX records.', 'De mail gaat nu ergens anders heen. Maak eerst de mailboxen in Microsoft 365, wijzig daarna dit record en haal de oude MX-records weg.')}</p>}
      </>
    );
  }
  if (r.id === 'spf') {
    return (
      <>
        {r.now.length > 1 && <p style={{ color: '#ffb224' }}>{t(`There are ${r.now.length} SPF records now, and only one is allowed. This one joins them: remove the old ones.`, `Er staan nu ${r.now.length} SPF-records, en er mag er maar één zijn. Dit record voegt ze samen: haal de oude weg.`)}</p>}
        {r.now.length === 1 && r.state === 'set' && <p>{t('Replace the current record with this one. Your other senders stay in it.', 'Vervang het huidige record door dit. Je andere verzenders blijven erin staan.')}</p>}
        {r.now.length === 0 && <p>{t('Do you also send mail in another way, such as with a newsletter or invoicing program? Then add that sender before -all.', 'Verstuur je ook op een andere manier mail, zoals met een nieuwsbrief- of facturatieprogramma? Zet die verzender er dan bij, vóór -all.')}</p>}
        {r.lookups > 10 && <p style={{ color: '#ffb224' }}>{t(`This takes ${r.lookups} DNS lookups, and receivers allow 10. Remove senders you no longer use.`, `Dit kost ${r.lookups} DNS-opzoekingen, en ontvangers laten er 10 toe. Haal verzenders weg die je niet meer gebruikt.`)}</p>}
      </>
    );
  }
  if (r.id === 'dkim1' && r.state !== 'ok') {
    const page = <Out href="https://security.microsoft.com/authentication?viewid=DKIM">{t('Microsoft Defender, under DKIM', 'Microsoft Defender, bij DKIM')}</Out>;
    return r.state === 'copy'
      ? <p>{t('Microsoft puts a character of its own in this value, so we do not guess it. Choose your domain in', 'Microsoft zet een eigen teken in deze waarde, dus we gokken ze niet. Kies je domein in')} {page} {t('and copy both values. Set both records in your DNS, and then turn DKIM on in Defender.', 'en kopieer beide waarden. Zet beide records in je DNS, en schakel DKIM daarna in Defender in.')}</p>
      : <p>{t('We found this value in the DNS of Microsoft. Compare it with', 'Deze waarde vonden we in de DNS van Microsoft. Vergelijk ze met')} {page}. {t('Set both records in your DNS, and then turn DKIM on in Defender.', 'Zet beide records in je DNS, en schakel DKIM daarna in Defender in.')}</p>;
  }
  if (r.id === 'dkim2' && r.state === 'copy') return <p>{t('In the same place as key 1.', 'Op dezelfde plek als sleutel 1.')}</p>;
  if (r.id === 'dmarc') {
    const at = report.split('@')[1];
    return (
      <>
        {r.now.length > 1 && <p style={{ color: '#ffb224' }}>{t('There is more than one DMARC record now, so receivers ignore them all. Remove the old ones.', 'Er staat nu meer dan één DMARC-record, dus ontvangers negeren ze allemaal. Haal de oude weg.')}</p>}
        {r.state === 'ok' && <p>{t('This is your current record. We leave it as it is.', 'Dit is je huidige record. We laten het zoals het is.')}</p>}
        {r.state === 'set' && at && at.toLowerCase() !== domain && !at.toLowerCase().endsWith(`.${domain}`) && <p style={{ color: '#ffb224' }}>{t(`Reports go to another domain. That domain must allow it with a TXT record ${domain}._report._dmarc.${at} with the value v=DMARC1.`, `De rapporten gaan naar een ander domein. Dat domein moet het toelaten met een TXT-record ${domain}._report._dmarc.${at} met de waarde v=DMARC1.`)}</p>}
      </>
    );
  }
  return null;
};

const Field = ({ label, value, copy }) => (
  <div className="flex flex-wrap items-start gap-x-3 gap-y-1 py-1.5" style={{ borderTop: '1px solid rgba(255,255,255,.08)' }}>
    <span className="flex-none w-full sm:w-20 text-xs sm:text-sm text-white text-opacity-60">{label}</span>
    <span className="flex-1 min-w-0 text-sm font-mono text-white break-all">{value}</span>
    {copy && <span className="flex-none"><CopyBtn text={copy} /></span>}
  </div>
);

const DnsRecord = ({ r, domain, report }) => {
  const t = useT();
  const [color, en, nl] = STATES[r.state];
  const full = r.host ? `${r.host}.${domain}` : domain;
  return (
    <li className="rounded-xl p-4" style={sub} data-testid={`m365-${r.id}`} data-state={r.state}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h5 className="text-sm font-semibold text-white">{t(...TITLES[r.id])}</h5>
        <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: color, color: '#0b0f19' }}>{t(en, nl)}</span>
      </div>
      <Field label={t('Type', 'Type')} value={r.type} />
      <Field label={t('Name', 'Naam')} value={<>{r.host || '@'}<span className="block text-xs text-white text-opacity-60 font-sans">{full}</span></>} copy={r.host || '@'} />
      {r.value && <Field label={t('Value', 'Waarde')} value={r.value} copy={r.value} />}
      {r.value && r.prio !== undefined && <Field label={t('Priority', 'Prioriteit')} value={r.prio} />}
      {r.port && <Field label={t('Weight, port', 'Gewicht, poort')} value={`${r.weight}, ${r.port}`} />}
      {r.state !== 'ok' && r.now.length > 0 && <Field label={t('Now', 'Nu')} value={r.now.map((x) => <span key={x} className="block text-opacity-70 text-white">{x}</span>)} />}
      <div className="text-sm text-white text-opacity-70 mt-2 empty:hidden space-y-1 break-words"><Advice r={r} domain={domain} report={report} /></div>
    </li>
  );
};

const Whose = ({ owner, tenant, domain }) => {
  const t = useT();
  if (owner.domain === undefined || (tenant && owner.tenant === undefined)) return null;
  if (tenant && owner.tenant === null) return <Verdict state="warn" testid="m365-owner" title={t(`${tenant}${SUFFIX} does not exist`, `${tenant}${SUFFIX} bestaat niet`)}><p>{t('Check the name, or create the tenant first.', 'Kijk de naam na, of maak eerst de tenant aan.')}</p></Verdict>;
  if (!owner.domain) return <Verdict state="info" testid="m365-owner" title={t(`${domain} is not in Microsoft 365 yet`, `${domain} zit nog niet in Microsoft 365`)}><p>{t('Add the domain in the admin center first. After that, look here again: we may find more values.', 'Voeg het domein eerst toe in het beheercentrum. Kijk daarna hier opnieuw: misschien vinden we dan meer waarden.')}</p></Verdict>;
  if (!tenant) return <Verdict state="info" testid="m365-owner" title={t(`${domain} is already in a Microsoft tenant`, `${domain} zit al in een Microsoft-tenant`)}><p>{t('Fill in your tenant name to see if it is yours, and to look for the DKIM values.', 'Vul je tenantnaam in om te zien of het de jouwe is, en om de DKIM-waarden te zoeken.')}</p></Verdict>;
  return owner.domain === owner.tenant
    ? <Verdict state="ok" testid="m365-owner" title={t(`${domain} belongs to ${tenant}${SUFFIX}`, `${domain} hoort bij ${tenant}${SUFFIX}`)} />
    : <Verdict state="bad" testid="m365-owner" title={t(`${domain} is in another tenant`, `${domain} zit in een andere tenant`)}><p>{t('A domain can only be in one tenant. Remove it there first, or check the tenant name.', 'Een domein kan maar in één tenant zitten. Verwijder het daar eerst, of kijk de tenantnaam na.')}</p></Verdict>;
};

const Results = ({ d }) => {
  const t = useT();
  const lang = useLang();
  const all = d.rows.filter((r) => r.value).map((r) => `${r.type}\t${r.host || '@'}\t${recordValue(r)}`).join('\n');
  const missing = d.rows.filter((r) => r.state === 'copy').map((r) => `${r.type}\t${r.host || '@'}\t(${t('copy from Microsoft', 'bij Microsoft kopiëren')})`).join('\n');
  return (
    <div className="space-y-5" data-testid="m365-result">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xl font-semibold text-white break-all">{d.domain}</p>
        <div className="flex flex-wrap gap-2">
          <CopyBtn text={`${d.domain}\n\n${[all, missing].filter(Boolean).join('\n')}`} label={t('Copy all records', 'Kopieer alle records')} testid="m365-copy-all" />
          <CopyBtn text={linkWith('m365', { d: d.domain, t: d.tenant })} label={t('Copy a link', 'Kopieer een link')} testid="m365-link" />
        </div>
      </div>
      {!d.exists && <Verdict state="warn" testid="m365-missing" title={t(`${d.domain} is not in DNS yet`, `${d.domain} staat nog niet in de DNS`)}><p>{t('Check the spelling, or register the domain first.', 'Kijk de spelling na, of registreer het domein eerst.')}</p></Verdict>}
      <Whose owner={d.owner} tenant={d.tenant} domain={d.domain} />
      {Object.entries(GROUPS).map(([id, title]) => {
        const rows = d.rows.filter((r) => r.group === id);
        return rows.length > 0 && (
          <section key={id} className="space-y-3">
            <h4 className="text-base font-semibold text-white">{t(...title)}</h4>
            <ul className="space-y-3">{rows.map((r) => <DnsRecord key={r.id} r={r} domain={d.domain} report={d.report} />)}</ul>
          </section>
        );
      })}
      <Note>{t('Use a TTL of 3600 (1 hour) if your DNS asks for one. With Cloudflare, set the CNAME records to "DNS only".', 'Vraagt je DNS om een TTL, neem dan 3600 (1 uur). Zet bij Cloudflare de CNAME-records op "DNS only".')} <Link className="underline" href={toolHref(getTool('domain-check'), lang)}>{t('Everything set? Check the domain.', 'Alles ingesteld? Controleer het domein.')}</Link></Note>
    </div>
  );
};

export const Microsoft365 = () => {
  const t = useT();
  const [name, setName] = useState('');
  const [f, setF] = useState({ domain: '', tenant: '', policy: 'none', report: '', teams: true, devices: false });
  const [state, setState] = useState({});
  useFinished(state.d);
  const latest = useRef(0);
  const set = (key) => (value) => setF((old) => ({ ...old, [key]: value }));

  const run = useCallback(async (form) => {
    const turn = ++latest.current;
    const domain = cleanDomain(form.domain);
    const tenant = cleanTenant(form.tenant);
    const report = form.report.trim();
    if (!domain) { setState({ error: 'domain' }); return; }
    if (domain.endsWith(SUFFIX)) { setState({ error: 'own' }); return; }
    if (form.tenant.trim() && !tenant) { setState({ error: 'tenant' }); return; }
    if (report && !EMAIL.test(report)) { setState({ error: 'report' }); return; }
    setState({ busy: true });
    // Without an answer about the tenant the records are still useful, so that part may fail.
    const id = (d) => findTenant(d).catch(() => undefined);
    try {
      const [records, ofDomain, ofTenant] = await Promise.all([m365Records({ ...form, domain, tenant, report }), id(domain), tenant ? id(tenant + SUFFIX) : undefined]);
      if (turn !== latest.current) return;
      // Microsoft lets a domain into a tenant after the verification, so that part is done.
      const rows = tenant && ofDomain && ofDomain === ofTenant ? records.rows.filter((r) => r.id !== 'verify') : records.rows;
      setState({ d: { ...records, rows, domain, tenant, report, owner: { domain: ofDomain, tenant: ofTenant } } });
      window.history.replaceState(null, '', linkWith('m365', { d: domain, t: tenant }));
    } catch { if (turn === latest.current) setState({ error: 'dns' }); }
  }, []);

  useEffect(() => {
    const shared = readLink('m365');
    if (typeof shared?.d !== 'string') return;
    const form = { domain: shared.d.slice(0, 253), tenant: typeof shared.t === 'string' ? shared.t.slice(0, 63) : '', policy: 'none', report: '', teams: true, devices: false };
    setF(form);
    run(form);
  }, [run]);

  const errors = {
    domain: t('This is not a domain. Type it like example.com.', 'Dit is geen domein. Typ het zoals voorbeeld.be.'),
    own: t('Microsoft sets up onmicrosoft.com itself. Fill in your own domain.', 'onmicrosoft.com stelt Microsoft zelf in. Vul je eigen domein in.'),
    tenant: t('A tenant name only has letters, digits and hyphens', 'Een tenantnaam heeft alleen letters, cijfers en koppeltekens'),
    report: t('The address for reports is not an e-mail address', 'Het adres voor rapporten is geen e-mailadres'),
    dns: t('The lookup failed. Check your connection and try again.', 'De opzoeking is mislukt. Controleer je verbinding en probeer opnieuw.'),
  };
  const Tick = ({ k, children }) => (
    <label className="flex items-center gap-3 text-sm text-white cursor-pointer">
      <input type="checkbox" checked={f[k]} onChange={(e) => set(k)(e.target.checked)} className="w-5 h-5 flex-none accent-[#ffb224]" data-testid={`m365-${k}-on`} />
      {children}
    </label>
  );

  return (
    <div className="space-y-8">
      <TenantCheck name={name} setName={setName} onUse={set('tenant')} />
      <section className="space-y-4 pt-8" style={{ borderTop: '1px solid rgba(255,255,255,.15)' }}>
        <Heading>{t('DNS records for your domain', 'DNS-records voor je domein')}</Heading>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(f); }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Labeled label={t('Domain', 'Domein')}><Input value={f.domain} onChange={set('domain')} placeholder={t('example.com', 'voorbeeld.be')} testid="m365-domain" /></Labeled>
            <Labeled label={t('Your tenant (optional, for DKIM)', 'Je tenant (mag leeg, voor DKIM)')}><TenantInput value={f.tenant} onChange={set('tenant')} placeholder={t('yourcompany', 'jouwbedrijf')} testid="m365-own-tenant" /></Labeled>
          </div>
          <div>
            <p className="text-sm text-white text-opacity-70 mb-2">{t('DMARC: what should receivers do with fake mail?', 'DMARC: wat moeten ontvangers met valse mail doen?')}</p>
            <Choice value={f.policy} onChange={set('policy')} label="DMARC" testid="m365-policy" options={[['none', t('Only watch (to start)', 'Alleen meekijken (om te starten)')], ['quarantine', t('To spam', 'Naar spam')], ['reject', t('Refuse', 'Weigeren')]]} />
          </div>
          <Labeled label={t('E-mail address for DMARC reports (optional)', 'E-mailadres voor DMARC-rapporten (mag leeg)')}><Input value={f.report} onChange={set('report')} placeholder={t('dmarc@example.com', 'dmarc@voorbeeld.be')} testid="m365-report" /></Labeled>
          <div className="space-y-3">
            {Tick({ k: 'teams', children: t('Teams with people outside the organisation', 'Teams met mensen buiten de organisatie') })}
            {Tick({ k: 'devices', children: t('Manage devices with Intune', 'Toestellen beheren met Intune') })}
          </div>
          <Btn type="submit" disabled={state.busy || !f.domain.trim()} testid="m365-run">{state.busy ? t('Looking up…', 'Bezig…') : t('Show the records', 'Toon de records')}</Btn>
        </form>
        <div aria-live="polite">
          {state.error && <Verdict state="bad" testid="m365-error" title={errors[state.error]} />}
          {state.d && <Results d={state.d} />}
        </div>
      </section>
      <Note>{t("The tenant check asks Microsoft's public sign-in service. The current records come from Cloudflare's public DNS service.", 'De tenantcontrole vraagt het aan de openbare aanmelddienst van Microsoft. De huidige records komen van de publieke DNS-dienst van Cloudflare.')}</Note>
    </div>
  );
};
