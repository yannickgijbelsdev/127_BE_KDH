import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Btn, Choice, CopyBtn, Input, Labeled, Note, Verdict, sub } from '../ui';
import { useLang, useT } from '../../lib/i18n';
import { useFinished } from '../../account/finished';
import { EMPTY, addEvent, readEvents } from '../logic/siteTest';
import { codeOf, hostOf, ownKey } from '../logic/securityScan';
import { COLORS, Coded, Mark, Progress } from './SiteTest';

const line = '1px solid rgba(255,255,255,.08)';
const LEVEL_COLORS = { high: COLORS.bad, medium: COLORS.warn, low: COLORS.info };

const Copyable = ({ label, value, testid }) => (
  <div className="py-2">
    <p className="text-xs text-white text-opacity-70 mb-1">{label}</p>
    <div className="flex flex-wrap items-center gap-2">
      <code className="font-mono text-sm text-[#cfe1ff] break-all" data-testid={testid}>{value}</code>
      <CopyBtn text={value} />
    </div>
  </div>
);

/** How to show that a website is yours. */
const Proof = ({ code, host }) => {
  const t = useT();
  const [way, setWay] = useState('file');
  const name = host || t('example.com', 'voorbeeld.be');
  const download = () => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: '127-check.txt' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <section className="rounded-xl p-4 space-y-4" style={sub} data-testid="scan-proof">
      <div>
        <h3 className="text-lg font-semibold text-white">{t('First show that the website is yours', 'Toon eerst dat de website van jou is')}</h3>
        <p className="text-sm text-white text-opacity-70 mt-1">{t('Put this code on your website once. It belongs to this browser and works for all your websites.', 'Zet deze code één keer op je website. Ze hoort bij deze browser en werkt voor al je websites.')}</p>
      </div>
      <Choice label={t('Where do you put the code?', 'Waar zet je de code?')} value={way} onChange={setWay} testid="scan-way" options={[['file', t('As a file', 'Als bestand')], ['dns', t('In the DNS', 'In de DNS')]]} />
      {way === 'file' ? (
        <div>
          <p className="text-sm text-white">{t('Make a text file at this address, with only the code in it.', 'Maak een tekstbestand op dit adres, met alleen de code erin.')}</p>
          <Copyable label={t('Address', 'Adres')} value={`https://${name}/.well-known/127-check.txt`} />
          <Copyable label={t('Content', 'Inhoud')} value={code} testid="scan-code" />
          <div className="mt-2"><Btn variant="secondary" onClick={download} testid="scan-download">{t('Download the file', 'Download het bestand')}</Btn></div>
        </div>
      ) : (
        <div>
          <p className="text-sm text-white">{t('Add a TXT record. This only works for a website with https and a valid certificate, and open ports are only checked when you use the file.', 'Voeg een TXT-record toe. Dit werkt alleen bij een website met https en een geldig certificaat, en open poorten controleren we alleen als je het bestand gebruikt.')}</p>
          <Copyable label={t('Name', 'Naam')} value={`_127-check.${name.replace(/^www\./, '')}`} />
          <Copyable label={t('Value', 'Waarde')} value={code} testid="scan-code" />
        </div>
      )}
    </section>
  );
};

const Report = ({ r, onFull }) => {
  const t = useT();
  const name = r.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const [high, medium] = r.levels.map((l) => l.count);
  const title = high ? t('Something needs to be solved urgently', 'Er is iets dat je dringend moet oplossen')
    : medium ? t('There are important points to solve', 'Er zijn belangrijke punten om op te lossen')
      : r.findings.length ? t('We found no serious problems, only small improvements', 'We vonden geen ernstige problemen, alleen kleine verbeterpunten') : t('We found no problems', 'We vonden geen problemen');
  const summary = [`${t('Security scan', 'Beveiligingsscan')} ${name}`, ...r.findings.map((x) => `- ${x.label}: ${x.title}. ${x.finding} ${x.fix}`)].join('\n');
  return (
    <div className="space-y-6" data-testid="scan-result">
      <Verdict state={high ? 'bad' : medium ? 'warn' : 'ok'} title={title} testid="scan-verdict">
        <p className="break-all">{name}</p>
        <p>{r.full ? t('Full scan', 'Volledige scan') : t('Quick scan: we did not look for open files, leaked keys and open ports.', 'Snelle scan: we zochten niet naar openstaande bestanden, gelekte sleutels en open poorten.')}</p>
      </Verdict>
      <dl className="grid grid-cols-3 gap-3">
        {r.levels.map((l) => (
          <div key={l.id} className="rounded-xl p-4 flex flex-col-reverse" style={sub}>
            <dt className="text-xs text-white text-opacity-70">{l.label}</dt>
            <dd className="text-3xl font-semibold" style={{ color: l.count ? LEVEL_COLORS[l.id] : '#fff' }} data-testid={`scan-${l.id}`}>{l.count}</dd>
          </div>
        ))}
      </dl>
      {r.note && <Verdict state="info" title={t('Good to know', 'Goed om te weten')}><p>{r.note}</p></Verdict>}
      {r.findings.length > 0 && (
        <section data-testid="scan-findings">
          <h3 className="text-lg font-semibold text-white mb-3">{t('What to solve', 'Wat je moet oplossen')}</h3>
          <ol className="space-y-3">
            {r.findings.map((x) => (
              <li key={x.id} className="rounded-xl p-4" style={sub}>
                <div className="flex flex-wrap justify-between gap-x-3">
                  <h4 className="text-white font-semibold">{x.title}</h4>
                  <span className="text-sm font-semibold" style={{ color: LEVEL_COLORS[x.level] }}>{x.label}</span>
                </div>
                <p className="text-sm text-white text-opacity-70 mt-1 break-words"><Coded>{x.finding}</Coded></p>
                <p className="text-sm text-white mt-2 break-words"><Coded>{x.fix}</Coded></p>
              </li>
            ))}
          </ol>
        </section>
      )}
      <details className="rounded-xl p-4" style={sub} data-testid="scan-checks">
        <summary className="text-sm font-semibold text-white cursor-pointer">{t('Everything we checked', 'Alles wat we nagekeken hebben')} ({r.checks.length})</summary>
        <ul className="mt-3">
          {r.checks.map((x) => (
            <li key={x.id} className="flex gap-3 py-2.5" style={{ borderTop: line }}>
              <Mark state={x.state} />
              <div className="min-w-0"><p className="text-sm font-semibold text-white">{x.title}</p><p className="text-sm text-white text-opacity-70 break-words"><Coded>{x.finding}</Coded></p></div>
            </li>
          ))}
        </ul>
      </details>
      <div className="flex flex-wrap items-center gap-3">
        {!r.full && <Btn onClick={onFull} testid="scan-to-full">{t('This is my website, scan everything', 'Dit is mijn website, scan alles')}</Btn>}
        <CopyBtn text={summary} label={t('Copy the report', 'Kopieer het rapport')} testid="scan-copy" />
      </div>
      <Note>{t('We look for common mistakes from the outside. No findings does not prove that a website is safe.', 'We zoeken van buitenaf naar veelgemaakte fouten. Niets gevonden is geen bewijs dat een website veilig is.')}</Note>
    </div>
  );
};

const SecurityScan = () => {
  const t = useT();
  const lang = useLang();
  const [text, setText] = useState('');
  const [mode, setMode] = useState('quick');
  const [proof, setProof] = useState(null); // { key, code }
  const [busy, setBusy] = useState(false);
  const [scan, setScan] = useState(EMPTY);
  useFinished(!busy && !scan.error && scan.result);
  const stop = useRef(null);
  useEffect(() => () => stop.current?.abort(), []);

  const choose = useCallback(async (next) => {
    stop.current?.abort();
    setBusy(false);
    setScan(EMPTY);
    setMode(next);
    if (next === 'full') {
      const key = ownKey();
      setProof({ key, code: await codeOf(key) });
    }
  }, []);

  const run = async () => {
    const url = text.trim();
    if (!url) return;
    stop.current?.abort();
    const own = new AbortController();
    stop.current = own;
    const failed = (error) => setScan((s) => ({ ...s, error }));
    setScan(EMPTY);
    setBusy(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/security-scan`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url, lang, ...(mode === 'full' && { key: proof.key }) }), signal: own.signal });
      if (res.status === 429) failed(t('It is busy, or this website was just scanned a few times. Wait a minute.', 'Het is druk, of deze website is net al een paar keer gescand. Wacht een minuut.'));
      else if (!res.ok) throw new Error(res.status);
      else {
        let ended = false;
        await readEvents(res.body, (e) => {
          if (own.signal.aborted) return;
          ended = ended || e.type === 'result' || e.type === 'error';
          setScan((s) => addEvent(s, e));
        });
        if (!ended) throw new Error('cut off');
      }
    } catch {
      if (own.signal.aborted) return;
      failed(t('The scan stopped halfway. Check your connection and try again.', 'De scan is halverwege gestopt. Controleer je verbinding en probeer het opnieuw.'));
    }
    if (stop.current === own) setBusy(false);
  };

  const now = scan.steps.find((s) => s.state === 'busy');
  const full = mode === 'full';
  return (
    <div className="space-y-6">
      <Choice label={t('Which scan?', 'Welke scan?')} value={mode} onChange={choose} testid="scan-mode" options={[['quick', t('Quick scan', 'Snelle scan')], ['full', t('Full scan of my website', 'Volledige scan van mijn website')]]} />
      <form className="flex flex-col sm:flex-row gap-3 sm:items-end" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <div className="flex-1"><Labeled label={t('Address of the website', 'Adres van de website')}><Input value={text} onChange={setText} placeholder={t('example.com', 'voorbeeld.be')} testid="scan-url" /></Labeled></div>
        <Btn type="submit" disabled={busy || !text.trim() || (full && !proof)} testid="scan-run">{busy ? t('Scanning…', 'Bezig met scannen…') : t('Scan', 'Scan')}</Btn>
      </form>
      <p role="status" className="sr-only">{busy ? now?.label : scan.result ? `${t('Done', 'Klaar')}: ${scan.result.levels.map((l) => `${l.label} ${l.count}`).join(', ')}` : ''}</p>
      {scan.error && <div role="alert"><Verdict state="bad" title={scan.error} testid="scan-error" /></div>}
      {full && proof && !busy && !scan.result && <Proof code={proof.code} host={hostOf(text)} />}
      {!scan.error && !scan.result && busy && <Progress {...scan} />}
      {scan.result && <Report r={scan.result} onFull={() => choose('full')} />}
    </div>
  );
};

export default SecurityScan;
