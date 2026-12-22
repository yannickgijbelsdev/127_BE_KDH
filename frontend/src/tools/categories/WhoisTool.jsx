import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { useLang, useT } from '../../lib/i18n';
import { useFinished } from '../../account/finished';
import { linkWith, readLink } from '../../lib/shareState';
import { getTool, toolHref } from '../registry';
import { Btn, CopyBtn, Input, Labeled, Note, Stat, Verdict, sub } from '../ui';
import { cleanDomain } from '../logic/domain';
import { age, askRegistry, inUse, mailProvider, nameProvider, ownerPage, readDate, statusText } from '../logic/whois';

const locale = (lang) => (lang === 'nl' ? 'nl-BE' : 'en-GB');

const Part = ({ title, children, testid }) => (
  <section className="rounded-xl p-4" style={sub} data-testid={testid}>
    <h3 className="text-sm font-semibold text-white mb-2">{title}</h3>
    {children}
  </section>
);
const Row = ({ label, children }) => (children ? (
  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-1.5 text-sm" style={{ borderTop: '1px solid rgba(255,255,255,.08)' }}>
    <span className="text-white text-opacity-60">{label}</span>
    <span className="text-white break-all sm:text-right">{children}</span>
  </div>
) : null);
// Registries send these addresses, so only ordinary web links become clickable.
const Site = ({ url }) => (/^https?:\/\//i.test(url) ? <a className="underline" href={url} target="_blank" rel="noopener noreferrer nofollow">{url.replace(/^https?:\/\//i, '').replace(/\/$/, '')}</a> : url);

const ROLES = { registrant: ['Owner', 'Eigenaar'], onsite: ['Onsite contact', 'Onsite contactpersoon'], billing: ['Billing', 'Facturatie'], administrative: ['Administration', 'Administratie'], technical: ['Technical contact', 'Technisch contact'], reseller: ['Reseller', 'Verkoper'] };

/** One contact, with only what the registry itself publishes. */
const Contact = ({ c }) => {
  const t = useT();
  const main = c.name || c.organisation;
  return (
    <li className="rounded-lg p-3 text-sm break-words" style={{ background: 'rgba(255,255,255,.05)' }}>
      <p className="text-xs text-white text-opacity-70">{t(...(ROLES[c.role] || [c.role, c.role]))}</p>
      {main && <p className="font-semibold text-white">{main}</p>}
      {c.organisation && c.organisation !== main && <p className="text-white">{c.organisation}</p>}
      {c.email && <p>{/^[^\s@?&]+@[^\s@?&]+$/.test(c.email) ? <a className="underline text-white" href={`mailto:${c.email}`}>{c.email}</a> : <span className="text-white">{c.email}</span>}</p>}
      {c.phone && <p><a className="underline text-white" href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}>{c.phone}</a></p>}
      {c.country && <p className="text-white text-opacity-70">{c.country}</p>}
    </li>
  );
};

/** Where to find the owner when the answer of the registry leaves it out. */
const Owner = ({ r }) => {
  const t = useT();
  const page = ownerPage(r.domain, useLang());
  if (!page) {
    return (
      <Note>
        {t('The registry leaves the owner out of its answer. Many registries do that since the privacy law GDPR.', 'Het register laat de eigenaar weg uit zijn antwoord. Veel registers doen dat sinds de privacywet AVG.')}
        {r.website && <> {t('Its own website sometimes shows more:', 'Op zijn eigen website staat soms meer:')} <Site url={r.website} /></>}
      </Note>
    );
  }
  return (
    <Part title={t('Who is the owner?', 'Wie is de eigenaar?')} testid="whois-owner">
      <p className="text-sm text-white text-opacity-70">
        {page.registry === 'DNS Belgium'
          ? t('DNS Belgium only shows the owner on its own website. For a company or organisation you see the name, address and e-mail address there. The details of private persons stay hidden.', 'DNS Belgium toont de eigenaar alleen op zijn eigen website. Bij een bedrijf of organisatie zie je daar de naam, het adres en het e-mailadres. De gegevens van privépersonen blijven verborgen.')
          : t(`${page.registry}, the registry, only shares this on its own website. What you see there depends on the kind of owner.`, `Het register ${page.registry} deelt dit alleen op zijn eigen website. Wat je daar ziet, hangt af van het soort eigenaar.`)}
      </p>
      <a className="inline-flex items-center gap-2 mt-3 px-5 py-2.5 rounded-full text-sm font-semibold" style={{ background: '#ffb224', color: '#0b0f19' }} href={page.url} target="_blank" rel="noopener noreferrer" data-testid="whois-owner-link">
        {t(`See ${r.domain} at ${page.registry}`, `Bekijk ${r.domain} bij ${page.registry}`)}<ExternalLink className="w-4 h-4" aria-hidden="true" />
      </a>
    </Part>
  );
};

const Report = ({ r, use, name }) => {
  const t = useT();
  const lang = useLang();
  const today = new Date();
  const day = (s) => { const d = readDate(s); return d ? d.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : s; };
  const inNet = use && (use.ips.length > 0 || use.mail.length > 0 || use.ns.length > 0);
  const servers = r?.nameservers?.length ? r.nameservers : use?.ns || [];
  const since = readDate(r?.registered);
  const until = readDate(r?.expires);
  const old = since && age(since, today);
  const left = until && Math.ceil((until - today) / 86400000);
  const contacts = r?.contacts || [];
  return (
    <div className="space-y-4" data-testid="whois-result">
      {r?.found && (
        <Verdict state={left !== null && left < 30 ? 'warn' : 'ok'} testid="whois-verdict" title={t(`${r.domain} is registered`, `${r.domain} is geregistreerd`)}>
          {old && <p>{old.years > 0 ? t(`For ${old.years} years, since ${day(r.registered)}.`, `Al ${old.years} jaar, sinds ${day(r.registered)}.`) : t(`For ${old.days} days, since ${day(r.registered)}. A very new domain in an unexpected e-mail is a reason to be careful.`, `Sinds ${old.days} dagen, op ${day(r.registered)}. Een heel nieuw domein in een onverwachte e-mail is een reden om op te letten.`)}</p>}
          {left !== null && <p>{left >= 0 ? t(`Expires in ${left} days, on ${day(r.expires)}, unless it is renewed.`, `Vervalt over ${left} dagen, op ${day(r.expires)}, als het niet verlengd wordt.`) : t(`Expired on ${day(r.expires)}.`, `Vervallen op ${day(r.expires)}.`)}</p>}
          {r.limited && <p>{t('The registry allows a limited number of questions an hour, so for now we only see that the name is taken. Try again later for the details.', 'Het register laat een beperkt aantal vragen per uur toe. Daarom zien we nu alleen dat de naam bezet is. Probeer het later opnieuw voor de details.')}</p>}
        </Verdict>
      )}
      {r?.found === false && (r.unknown_extension
        ? <Verdict state="bad" testid="whois-verdict" title={t(`The extension .${r.domain.split('.').pop()} does not exist`, `De extensie .${r.domain.split('.').pop()} bestaat niet`)} />
        : inNet
          ? <Verdict state="info" testid="whois-verdict" title={t(`${r.domain} is in use`, `${r.domain} is in gebruik`)}><p>{t('The registry shows nothing about it, but the name does work on the internet.', 'Het register toont er niets over, maar de naam werkt wel op het internet.')}</p></Verdict>
          : <Verdict state="ok" testid="whois-verdict" title={t(`${r.domain} seems to be free`, `${r.domain} lijkt vrij te zijn`)}><p>{t('The registry does not know this name. A registrar can tell you for certain, because some names are reserved.', 'Het register kent deze naam niet. Een registrar kan het met zekerheid zeggen, want sommige namen zijn gereserveerd.')}</p></Verdict>)}
      {r?.found === null && (
        <Verdict state="info" testid="whois-verdict" title={inNet ? t(`${r.domain} is in use`, `${r.domain} is in gebruik`) : t('We cannot see whether this name is taken', 'We kunnen niet zien of deze naam bezet is')}>
          <p>{t('For the registration you have to be at the registry of this extension itself.', 'Voor de registratie moet je bij het register van deze extensie zelf zijn.')} {r.website && <Site url={r.website} />}</p>
        </Verdict>
      )}
      {!r && <Verdict state="warn" testid="whois-verdict" title={t('The registry does not answer now', 'Het register antwoordt nu niet')}><p>{t('Below you see what we can find without it. Try again later for the registration.', 'Hieronder zie je wat we ook zonder vinden. Probeer het later opnieuw voor de registratie.')}</p></Verdict>}

      {r?.found && !r.limited && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label={t('Registered', 'Geregistreerd')} value={day(r.registered) || t('Not shown', 'Niet vermeld')} testid="whois-registered" />
          <Stat label={t('Expires', 'Vervalt')} value={day(r.expires) || t('Not shown', 'Niet vermeld')} testid="whois-expires" />
          <Stat label={t('Changed', 'Gewijzigd')} value={day(r.updated) || t('Not shown', 'Niet vermeld')} />
          <Stat label="Registrar" value={r.registrar?.name || t('Not shown', 'Niet vermeld')} testid="whois-registrar" />
        </div>
      )}

      {inNet && (
        <Part title={t('What it is used for', 'Waarvoor het gebruikt wordt')} testid="whois-use">
          <Row label="Website">{use.ips.length ? <a className="underline" href={`https://${name}`} target="_blank" rel="noopener noreferrer nofollow">{name}</a> : t('No website', 'Geen website')}</Row>
          <Row label={t('Address of the server', 'Adres van de server')}>{use.ips.slice(0, 4).join(', ')}</Row>
          <Row label={t('Name of the server', 'Naam van de server')}>{use.reverse}</Row>
          <Row label={t('Mail runs at', 'Mail loopt via')}>{use.mail.length ? mailProvider(use.mail) || use.mail[0] : t('No mail', 'Geen mail')}</Row>
          <Row label={t('DNS runs at', 'DNS loopt via')}>{nameProvider(servers) || servers[0]}</Row>
        </Part>
      )}

      {r?.found && (r.registrar?.website || r.registrar?.abuse_email || r.registrar?.abuse_phone || contacts.length > 0) && (
        <Part title={t('Who to contact', 'Bij wie je terechtkunt')} testid="whois-contacts">
          {contacts.length > 0 && <ul className="grid sm:grid-cols-2 gap-3 mb-3" data-testid="whois-people">{contacts.map((c, i) => <Contact key={i} c={c} />)}</ul>}
          <Row label={t('Website of the registrar', 'Website van de registrar')}>{r.registrar.website && <Site url={r.registrar.website} />}</Row>
          <Row label={t('Report abuse', 'Misbruik melden')}>{[r.registrar.abuse_email, r.registrar.abuse_phone].filter(Boolean).join(', ')}</Row>
        </Part>
      )}
      {r?.found && !contacts.some((c) => c.role === 'registrant' && (c.name || c.organisation)) && <Owner r={r} />}

      {(servers.length > 0 || r?.status?.length > 0) && (
        <Part title={t('Settings', 'Instellingen')} testid="whois-settings">
          <Row label="Nameservers">{servers.join(', ')}</Row>
          <Row label="DNSSEC">{(r?.dnssec ?? use?.signed) ? t('On', 'Aan') : t('Off', 'Uit')}</Row>
          {(r?.status || []).map((s) => { const x = statusText(s); return <Row key={s} label={s}>{x ? <span style={x[2] ? { color: '#ffb224' } : undefined}>{t(x[0], x[1])}</span> : ' '}</Row>; })}
        </Part>
      )}

      {r?.raw && (
        <details className="rounded-xl p-4" style={sub}>
          <summary className="text-sm font-semibold text-white cursor-pointer">{t('Full answer of the registry', 'Volledig antwoord van het register')} ({r.source})</summary>
          <div className="flex justify-end my-2"><CopyBtn text={r.raw} testid="whois-copy" /></div>
          <pre className="text-xs font-mono text-[#cfe1ff] whitespace-pre-wrap break-words overflow-auto" style={{ maxHeight: 420 }} data-testid="whois-raw">{r.raw}</pre>
        </details>
      )}
      <Note><Link className="underline" href={`${toolHref(getTool('domain-check'), lang)}`}>{t('Check the mail settings and certificate of a domain', 'Controleer de mailinstellingen en het certificaat van een domein')}</Link></Note>
    </div>
  );
};

export const WhoisLookup = () => {
  const t = useT();
  const [text, setText] = useState('');
  const [state, setState] = useState({});
  useFinished(state.report);
  const latest = useRef(0);

  const run = useCallback(async (input) => {
    const name = cleanDomain(input);
    const turn = ++latest.current;
    if (!name) { setState({ error: 'invalid' }); return; }
    setState({ busy: true });
    const [r, use] = await Promise.all([askRegistry(name).catch((e) => ({ failed: e.message })), inUse(name).catch(() => null)]);
    if (turn !== latest.current) return;
    if (r.failed === 'invalid' || (r.failed === 'busy' && !use)) { setState({ error: r.failed }); return; }
    setState({ report: { r: r.failed ? null : r, use, name } });
    window.history.replaceState(null, '', linkWith('d', name));
  }, []);

  useEffect(() => {
    const asked = readLink('d');
    if (typeof asked === 'string') { setText(asked); run(asked); }
  }, [run]);

  return (
    <div className="space-y-5">
      <form className="flex flex-col sm:flex-row gap-3 sm:items-end" onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <div className="flex-1"><Labeled label={t('Domain', 'Domein')}><Input value={text} onChange={setText} placeholder={t('example.com', 'voorbeeld.be')} testid="whois-domain" /></Labeled></div>
        <Btn type="submit" disabled={state.busy} testid="whois-run">{state.busy ? t('Looking up…', 'Bezig…') : t('Look up', 'Zoek op')}</Btn>
      </form>
      <div aria-live="polite">
        {state.error && <Verdict state="bad" testid="whois-error" title={state.error === 'busy' ? t('Too many lookups at once. Wait a minute.', 'Te veel opzoekingen tegelijk. Wacht een minuut.') : t('This is not a domain. Type it like example.com.', 'Dit is geen domein. Typ het zoals voorbeeld.be.')} />}
        {state.report && <Report {...state.report} />}
      </div>
    </div>
  );
};
