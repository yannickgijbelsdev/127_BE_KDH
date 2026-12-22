import React, { useCallback, useEffect, useState } from 'react';
import { Btn, CopyBtn, Input, Labeled, LinkLife, Note, Verdict } from '../ui';
import { useT } from '../../lib/i18n';
import { useFinished } from '../../account/finished';
import { linkWith, readLink } from '../../lib/shareState';
import { cleanDomain, inspectDomain, tags } from '../logic/domain';

const Record = ({ children }) => <p className="font-mono text-xs text-[#cfe1ff] break-all">{children}</p>;

/** Large mail providers want DKIM, so not finding it is never shown as harmless. */
const Dkim = ({ r, selector, setSelector, onRetry, checking }) => {
  const t = useT();
  if (r.dkimState === 'found') return <Verdict state="ok" title={t('DKIM is set', 'DKIM is ingesteld')} testid="dom-dkim"><p>{t('Selector', 'Selector')}: {r.dkim.join(', ')}</p></Verdict>;
  if (r.dkimState === 'no-mail') return <Verdict state="info" title={t('No DKIM found', 'Geen DKIM gevonden')} testid="dom-dkim"><p>{t('This domain does not seem to be used for mail. If it does send mail, DKIM has to be set up.', 'Dit domein lijkt niet voor mail te dienen. Verstuurt het toch mail, dan moet DKIM ingesteld zijn.')}</p></Verdict>;
  const missing = r.dkimState === 'missing';
  return (
    <Verdict state={missing ? 'bad' : 'warn'} title={missing ? t('DKIM is missing', 'DKIM ontbreekt') : t('DKIM not found, check this', 'DKIM niet gevonden, kijk dit na')} testid="dom-dkim">
      <p>{t('A domain that sends mail needs DKIM. Without it, many mail providers refuse your mail or put it in spam.', 'Een domein dat mail verstuurt, heeft DKIM nodig. Zonder DKIM weigeren veel mailproviders je mail of zetten ze die bij spam.')}</p>
      {missing
        ? <p>{t('Turn on DKIM at your mail provider and add the record you get there to your DNS.', 'Zet DKIM aan bij je mailprovider en voeg het record dat je daar krijgt toe aan je DNS.')}</p>
        : (
          <>
            <p>{r.tried
              ? t(`There is no DKIM under the selector ${r.tried} either. Check the name at your mail provider, or turn on DKIM there.`, `Ook onder de selector ${r.tried} staat geen DKIM. Kijk de naam na bij je mailprovider, of zet DKIM daar aan.`)
              : t('We tried the best known names. Your provider may use another name, the selector. Fill it in to be sure. No selector? Then turn on DKIM at your mail provider.', 'We probeerden de bekendste namen. Misschien gebruikt je provider een andere naam, de selector. Vul die in om zeker te zijn. Heb je geen selector? Zet DKIM dan aan bij je mailprovider.')}</p>
            <form className="flex flex-col sm:flex-row sm:items-end gap-3 pt-2" onSubmit={(e) => { e.preventDefault(); onRetry(); }}>
              <div className="flex-1 min-w-0"><Labeled label={t('Your DKIM selector', 'Je DKIM-selector')}><Input value={selector} onChange={setSelector} testid="dom-selector" /></Labeled></div>
              <Btn type="submit" disabled={checking || !selector.trim()} testid="dom-selector-run">{checking ? t('Checking…', 'Bezig met controleren…') : t('Check selector', 'Controleer selector')}</Btn>
            </form>
          </>
        )}
    </Verdict>
  );
};

const Report = ({ r, ...retry }) => {
  const t = useT();
  const { spf, dmarc } = r;
  const policy = dmarc.records.length === 1 ? (tags(dmarc.records[0]).p || '').toLowerCase() : '';
  const all = spf.length === 1 ? (/(?:^|\s)([+?~-]?)all(?:\s|$)/i.exec(spf[0]) || [null, null])[1] : null;
  const tooMany = r.lookups !== null && r.lookups > 10;
  return (
    <div className="space-y-3" data-testid="dom-report">
      {r.https === null
        ? <Verdict state="info" title={t('No website', 'Geen website')} testid="dom-https"><p>{t('This domain has no A or AAAA record.', 'Dit domein heeft geen A- of AAAA-record.')}</p></Verdict>
        : r.https
          ? <Verdict state="ok" title={t('The website has a valid certificate', 'De website heeft een geldig certificaat')} testid="dom-https"><p>{t('Your browser opened a secure connection.', 'Je browser kon een beveiligde verbinding maken.')}</p></Verdict>
          : <Verdict state="warn" title={t('No secure connection from here', 'Geen beveiligde verbinding vanaf hier')} testid="dom-https"><p>{t('The certificate may be wrong or expired, or the website is down or does not use HTTPS. Open it in your browser to see which.', 'Het certificaat klopt misschien niet of is verlopen, of de website is onbereikbaar of gebruikt geen HTTPS. Open de site in je browser om te zien wat het is.')}</p></Verdict>}

      {r.mx.length > 0
        ? <Verdict state="ok" title={t('Mail can be delivered', 'Mail kan worden afgeleverd')} testid="dom-mx">{r.mx.map((m) => <Record key={m.host + m.prio}>{m.prio} {m.host}</Record>)}</Verdict>
        : <Verdict state="info" title={t('This domain receives no mail', 'Dit domein ontvangt geen mail')} testid="dom-mx"><p>{r.noMail ? t('That is set on purpose with an empty MX record.', 'Dat is bewust ingesteld met een leeg MX-record.') : t('There is no MX record.', 'Er is geen MX-record.')}</p></Verdict>}

      {spf.length === 0 && <Verdict state="bad" title={t('SPF is missing', 'SPF ontbreekt')} testid="dom-spf"><p>{r.mx.length ? t('SPF says which servers may send mail for this domain. Ask your mail provider which record to add.', 'SPF zegt welke servers voor dit domein mogen mailen. Vraag je mailprovider welk record je moet toevoegen.') : t('This domain gets no mail. If it sends none either, add this TXT record:', 'Dit domein krijgt geen mail. Verstuurt het er ook geen, voeg dan dit TXT-record toe:')}</p>{!r.mx.length && <Record>v=spf1 -all</Record>}</Verdict>}
      {spf.length > 1 && <Verdict state="bad" title={t(`There are ${spf.length} SPF records`, `Er zijn ${spf.length} SPF-records`)} testid="dom-spf"><p>{t('Only one is allowed. With more, receivers ignore SPF. Merge them into one.', 'Er mag er maar één zijn. Bij meer negeren ontvangers SPF. Voeg ze samen tot één.')}</p>{spf.map((s) => <Record key={s}>{s}</Record>)}</Verdict>}
      {spf.length === 1 && (
        <Verdict state={tooMany || all === '+' || all === '' ? 'bad' : all === '-' || all === '~' || /redirect=/i.test(spf[0]) ? 'ok' : 'warn'} title={tooMany ? t('SPF needs too many lookups', 'SPF heeft te veel opzoekingen nodig') : all === '+' || all === '' ? t('SPF lets everyone send', 'SPF laat iedereen mailen') : t('SPF is set', 'SPF is ingesteld')} testid="dom-spf">
          <Record>{spf[0]}</Record>
          {r.lookups !== null && <p>{t(`${r.lookups} of the 10 allowed DNS lookups.`, `${r.lookups} van de 10 toegelaten DNS-opzoekingen.`)}{tooMany && t(' Above 10, receivers treat SPF as an error. Remove services you no longer use.', ' Boven de 10 zien ontvangers SPF als een fout. Haal diensten weg die je niet meer gebruikt.')}</p>}
          {(all === '?' || (all === null && !/redirect=/i.test(spf[0]))) && <p>{t('The record does not say what to do with other senders. End it with ~all or -all.', 'Het record zegt niet wat er met andere afzenders moet gebeuren. Eindig met ~all of -all.')}</p>}
        </Verdict>
      )}

      {dmarc.records.length === 0 && <Verdict state="bad" title={t('DMARC is missing', 'DMARC ontbreekt')} testid="dom-dmarc"><p>{t('Without DMARC anyone can send mail that seems to come from this domain. You can start with this TXT record on ', 'Zonder DMARC kan iedereen mail sturen die van dit domein lijkt te komen. Je kan beginnen met dit TXT-record op ')}_dmarc:</p><Record>v=DMARC1; p=none</Record></Verdict>}
      {dmarc.records.length > 1 && <Verdict state="bad" title={t('There is more than one DMARC record', 'Er is meer dan één DMARC-record')} testid="dom-dmarc"><p>{t('Receivers then ignore DMARC. Keep one.', 'Ontvangers negeren DMARC dan. Hou er één over.')}</p></Verdict>}
      {dmarc.records.length === 1 && (
        <Verdict state={policy === 'reject' || policy === 'quarantine' ? 'ok' : 'warn'} title={policy === 'reject' ? t('DMARC refuses fake mail', 'DMARC weigert valse mail') : policy === 'quarantine' ? t('DMARC sends fake mail to spam', 'DMARC stuurt valse mail naar spam') : t('DMARC only watches', 'DMARC kijkt alleen toe')} testid="dom-dmarc">
          <Record>{dmarc.records[0]}</Record>
          {policy !== 'reject' && policy !== 'quarantine' && <p>{t('Fake mail still arrives. Once your own mail passes, change p to quarantine or reject.', 'Valse mail komt nog altijd aan. Zet p op quarantine of reject zodra je eigen mail goed doorkomt.')}</p>}
          {dmarc.at !== r.domain && <p>{t('Taken over from', 'Overgenomen van')} {dmarc.at}.</p>}
        </Verdict>
      )}

      <Dkim r={r} {...retry} />

      <Verdict state={r.signed ? 'ok' : 'info'} title={r.signed ? t('DNSSEC is on', 'DNSSEC staat aan') : t('DNSSEC is off', 'DNSSEC staat uit')} testid="dom-dnssec">{!r.signed && <p>{t('DNSSEC protects against forged DNS answers. You turn it on where the domain is registered.', 'DNSSEC beschermt tegen vervalste DNS-antwoorden. Je zet het aan waar het domein geregistreerd is.')}</p>}</Verdict>
      <Verdict state="info" title={t('Addresses and name servers', 'Adressen en nameservers')} testid="dom-ns">{[...r.ips, ...r.ns].map((x) => <Record key={x}>{x}</Record>)}</Verdict>
    </div>
  );
};

export const DomainCheck = () => {
  const t = useT();
  const [domain, setDomain] = useState('');
  const [selector, setSelector] = useState('');
  const [state, setState] = useState({ kind: 'idle' });
  useFinished(state.kind === 'done' && !state.checking && state.r);

  const run = useCallback(async (input, sel, keep = false) => {
    const name = cleanDomain(input);
    if (!name) { setState({ kind: 'bad' }); return; }
    // Trying a selector leaves the report in place, so the page does not jump.
    setState((old) => (keep ? { ...old, checking: true } : { kind: 'busy' }));
    try {
      const r = await inspectDomain(name, sel);
      setState(r ? { kind: 'done', r: { ...r, domain: name, tried: sel } } : { kind: 'none', name });
      window.history.replaceState(null, '', linkWith('check', name));
    } catch { setState({ kind: 'error' }); }
  }, []);
  // A shared link holds the domain and checks it straight away.
  useEffect(() => {
    const shared = readLink('check');
    if (typeof shared === 'string') { setDomain(shared.slice(0, 253)); run(shared, ''); }
  }, [run]);

  return (
    <div className="space-y-5">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setSelector(''); run(domain, ''); }}>
        <Labeled label={t('Domain, website or e-mail address', 'Domein, website of e-mailadres')}><Input value={domain} onChange={setDomain} placeholder="koodh.com" testid="dom-input" /></Labeled>
        <Btn type="submit" disabled={state.kind === 'busy' || !domain.trim()} testid="dom-run">{state.kind === 'busy' ? t('Checking…', 'Bezig met controleren…') : t('Check this domain', 'Controleer dit domein')}</Btn>
      </form>
      <div aria-live="polite" className="space-y-4">
        {state.kind === 'bad' && <Verdict state="bad" title={t('This is not a domain name', 'Dit is geen domeinnaam')} testid="dom-message" />}
        {state.kind === 'none' && <Verdict state="bad" title={t(`${state.name} does not exist`, `${state.name} bestaat niet`)} testid="dom-message"><p>{t('There is no such name in DNS.', 'Deze naam staat niet in DNS.')}</p></Verdict>}
        {state.kind === 'error' && <Verdict state="warn" title={t('The lookup failed', 'De opzoeking is mislukt')} testid="dom-message"><p>{t('Check your connection and try again.', 'Controleer je verbinding en probeer opnieuw.')}</p></Verdict>}
        {state.kind === 'done' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xl font-semibold text-white break-all">{state.r.domain}</p>
              <CopyBtn text={linkWith('check', state.r.domain)} label={t('Copy a link to this check', 'Kopieer een link naar deze controle')} testid="dom-link" />
            </div>
            <LinkLife />
            <Report r={state.r} selector={selector} setSelector={setSelector} checking={!!state.checking} onRetry={() => run(state.r.domain, selector.trim(), true)} />
          </>
        )}
      </div>
      <Note>{t("The records come from Cloudflare's public DNS service, and your browser contacts the website itself to test its certificate.", 'De records komen van de publieke DNS-dienst van Cloudflare, en je browser maakt zelf verbinding met de website om het certificaat te testen.')}</Note>
    </div>
  );
};
