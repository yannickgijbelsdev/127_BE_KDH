import React, { useMemo, useState } from 'react';
import { Btn, Choice, CopyBtn, Input, Labeled, Note, Stat, Verdict, sub } from '../ui';
import { QrResult, makeQr } from '../qr';
import { useLang, useT } from '../../lib/i18n';
import { randomInt } from '../../lib/random';
import { parseNumber } from '../logic/numbers';
import { checkIban, formatIban, formatOgm, makeOgm, paymentQrText, readOgm } from '../logic/banking';
import { checkCompany } from '../logic/company';

const euro = (n, lang) => n.toLocaleString(lang === 'nl' ? 'nl-BE' : 'en-IE', { style: 'currency', currency: 'EUR' });
const Ext = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: '#ffb224' }}>{children}</a>;

const useIbanText = () => {
  const t = useT();
  const lang = useLang();
  const names = new Intl.DisplayNames([lang], { type: 'region' });
  return (r) => {
    if (r.ok) return names.of(r.country);
    if (r.reason === 'format') return t('An IBAN starts with two letters and two digits.', 'Een IBAN begint met twee letters en twee cijfers.');
    if (r.reason === 'country') return t(`We don't know an IBAN country with the code ${r.country}.`, `We kennen geen IBAN-land met de code ${r.country}.`);
    if (r.reason === 'length') return t(`An IBAN from ${names.of(r.country)} has ${r.length} characters, this one has ${r.got}.`, `Een IBAN uit ${names.of(r.country)} heeft ${r.length} tekens, deze heeft er ${r.got}.`);
    return t('The check digits do not match. There is probably a typo in it.', 'De controlecijfers kloppen niet. Er zit waarschijnlijk een typfout in.');
  };
};

/* ================= Payment QR ================= */
export const PaymentQr = () => {
  const t = useT();
  const why = useIbanText();
  const [f, setF] = useState({ name: '', iban: '', amount: '', message: '' });
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const iban = checkIban(f.iban);
  const amount = f.amount.trim() ? parseNumber(f.amount) : 0;
  const amountOk = !f.amount.trim() || (amount >= 0.01 && amount <= 999999999.99);
  const ready = f.name.trim() && iban.ok && amountOk;
  const qr = useMemo(() => (ready ? makeQr(paymentQrText({ ...f, amount })) : null), [ready, f, amount]);
  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <div className="space-y-4">
        <Labeled label={t('Name of the receiver', 'Naam van de ontvanger')}><Input value={f.name} onChange={set('name')} testid="pay-name" /></Labeled>
        <Labeled label="IBAN" hint={f.iban && !iban.ok ? why(iban) : null}><Input value={f.iban} onChange={set('iban')} placeholder="BE68 5390 0754 7034" testid="pay-iban" /></Labeled>
        <Labeled label={t('Amount in euro (optional)', 'Bedrag in euro (mag leeg)')} hint={amountOk ? null : t('This is not a valid amount.', 'Dit is geen geldig bedrag.')}><Input value={f.amount} onChange={set('amount')} placeholder="25,00" testid="pay-amount" /></Labeled>
        <Labeled label={t('Message or structured communication', 'Mededeling, vrij of gestructureerd')} hint={readOgm(f.message.trim()) ? t('Recognised as a Belgian structured communication.', 'Herkend als gestructureerde mededeling.') : null}><Input value={f.message} onChange={set('message')} testid="pay-message" /></Labeled>
      </div>
      <div className="space-y-4">
        {qr
          ? <QrResult qr={qr} name={t('payment-qr', 'betaal-qr')} alt={t('Payment QR code', 'QR-code voor een overschrijving')} />
          : <Note>{t('Fill in a name and a valid IBAN and your code appears here.', 'Vul een naam en een geldige IBAN in en je code verschijnt hier.')}</Note>}
        <Note>{t('Scan it with your own banking app before you share it. Not every bank reads these codes.', 'Scan hem met je eigen bankapp voor je hem deelt. Niet elke bank leest deze codes.')}</Note>
      </div>
    </div>
  );
};

/* ================= VAT ================= */
export const VatCalculator = () => {
  const t = useT();
  const lang = useLang();
  const [amount, setAmount] = useState('100');
  const [rate, setRate] = useState('21');
  const [dir, setDir] = useState('add');
  const a = parseNumber(amount); const r = parseNumber(rate);
  const ok = Number.isFinite(a) && r >= 0;
  const cents = (x) => Math.round((x + Number.EPSILON) * 100) / 100;
  const net = dir === 'add' ? cents(a) : cents(a / (1 + r / 100));
  const vat = dir === 'add' ? cents((a * r) / 100) : cents(a - net);
  return (
    <div className="space-y-5">
      <Choice label={t('Direction', 'Richting')} value={dir} onChange={setDir} testid="vat-dir" options={[['add', t('Add VAT', 'Btw toevoegen')], ['remove', t('Take VAT out', 'Btw eruit halen')]]} />
      <div className="grid sm:grid-cols-2 gap-4">
        <Labeled label={dir === 'add' ? t('Amount without VAT', 'Bedrag zonder btw') : t('Amount with VAT', 'Bedrag met btw')}><Input value={amount} onChange={setAmount} testid="vat-amount" /></Labeled>
        <Labeled label={t('Rate in %', 'Tarief in %')}><Input value={rate} onChange={setRate} testid="vat-rate" /></Labeled>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {[[t('Belgium', 'België'), ['21', '12', '6']], [t('Netherlands', 'Nederland'), ['21', '9']]].map(([c, rates]) => (
          <div key={c}><p className="text-sm text-white text-opacity-70 mb-2">{c}</p><Choice label={c} value={rate} onChange={setRate} options={rates.map((x) => [x, `${x}%`])} /></div>
        ))}
      </div>
      {ok ? (
        <div className="grid sm:grid-cols-3 gap-3">
          <Stat big label={t('Without VAT', 'Zonder btw')} value={euro(net, lang)} testid="vat-net" />
          <Stat big label={`${t('VAT', 'Btw')} ${rate.trim()}%`} value={euro(vat, lang)} testid="vat-vat" />
          <Stat big label={t('With VAT', 'Met btw')} value={euro(cents(net + vat), lang)} testid="vat-gross" />
        </div>
      ) : <Note>{t('Enter an amount and a rate.', 'Vul een bedrag en een tarief in.')}</Note>}
    </div>
  );
};

/* ================= IBAN ================= */
export const IbanCheck = () => {
  const t = useT();
  const why = useIbanText();
  const [text, setText] = useState('');
  const r = text.trim() ? checkIban(text) : null;
  return (
    <div className="space-y-4">
      <Labeled label={t('IBAN to check', 'IBAN om te controleren')}><Input value={text} onChange={setText} placeholder="BE68 5390 0754 7034" testid="iban-input" /></Labeled>
      <div aria-live="polite" className="space-y-4">
        {r && <Verdict state={r.ok ? 'ok' : 'bad'} title={r.ok ? t('This IBAN is correct', 'Deze IBAN klopt') : t('This IBAN is not correct', 'Deze IBAN klopt niet')} testid="iban-verdict"><p>{why(r)}</p></Verdict>}
        {r?.ok && <div className="rounded-xl p-4 flex items-center justify-between gap-3" style={sub}><span className="text-white font-mono break-all" data-testid="iban-formatted">{formatIban(text)}</span><CopyBtn text={formatIban(text)} /></div>}
      </div>
      <Note>{t('This tells you the number is well formed, not that the account exists or whose it is.', 'Dit zegt dat het nummer juist is opgebouwd, niet dat de rekening bestaat of van wie ze is.')}</Note>
    </div>
  );
};

/* ================= Structured communication ================= */
export const StructuredCommunication = () => {
  const t = useT();
  const [mode, setMode] = useState('make');
  const [ref, setRef] = useState('');
  const [check, setCheck] = useState('');
  const made = ref.trim() ? makeOgm(ref) : null;
  const good = readOgm(check.trim());
  return (
    <div className="space-y-5">
      <Choice label={t('What to do', 'Wat wil je doen')} value={mode} onChange={setMode} testid="ogm-mode" options={[['make', t('Create one', 'Maken')], ['check', t('Check one', 'Controleren')]]} />
      {mode === 'make' ? (
        <>
          <Labeled label={t('Your number, such as an invoice or customer number (up to 10 digits)', 'Je eigen nummer, zoals een factuur- of klantnummer (tot 10 cijfers)')}><Input value={ref} onChange={setRef} placeholder="20260042" testid="ogm-ref" /></Labeled>
          <Btn variant="secondary" onClick={() => setRef(Array.from({ length: 10 }, () => randomInt(10)).join(''))} testid="ogm-random">{t('Pick a random number', 'Kies een willekeurig nummer')}</Btn>
          {made && <div className="rounded-xl p-5 flex flex-wrap items-center justify-between gap-3" style={sub}><span className="text-white font-mono text-xl sm:text-2xl" data-testid="ogm-out">{made}</span><CopyBtn text={made} /></div>}
          {ref.trim() && !made && <Note>{t('Use between 1 and 10 digits.', 'Gebruik 1 tot 10 cijfers.')}</Note>}
        </>
      ) : (
        <>
          <Labeled label={t('Structured communication', 'Gestructureerde mededeling')}><Input value={check} onChange={setCheck} placeholder="+++090/9337/55493+++" testid="ogm-check" /></Labeled>
          <div aria-live="polite">
            {check.trim() && (good
              ? <Verdict state="ok" title={t('This communication is correct', 'Deze mededeling klopt')} testid="ogm-verdict"><p>{formatOgm(good)}</p></Verdict>
              : <Verdict state="bad" title={t('This communication is not correct', 'Deze mededeling klopt niet')} testid="ogm-verdict"><p>{t('It needs 12 digits, of which the last two are a check on the first ten.', 'Er horen 12 cijfers in te staan. De laatste twee controleren de eerste tien.')}</p></Verdict>)}
          </div>
        </>
      )}
    </div>
  );
};

/* ================= VAT and company number ================= */
export const CompanyNumber = () => {
  const t = useT();
  const lang = useLang();
  const [text, setText] = useState('');
  const r = text.trim() ? checkCompany(text) : null;
  const country = r && new Intl.DisplayNames([lang], { type: 'region' }).of(r.country === 'EL' ? 'GR' : r.country);
  const title = !r
    ? t('We do not recognise this number', 'We herkennen dit nummer niet')
    : !r.ok ? t('This number is not correct', 'Dit nummer klopt niet')
      : r.checked === 'digits' ? t('This number is well formed', 'Dit nummer is juist opgebouwd') : t('The shape of this number is right', 'De vorm van dit nummer klopt');
  return (
    <div className="space-y-4">
      <Labeled label={t('VAT or company number', 'Btw- of ondernemingsnummer')}><Input value={text} onChange={setText} placeholder="BE 0123.456.789" testid="vatnr-input" /></Labeled>
      <div aria-live="polite">
        {text.trim() && (
          <Verdict state={r?.ok ? (r.checked === 'digits' ? 'ok' : 'info') : 'bad'} title={title} testid="vatnr-verdict">
            {r ? (
              <>
                <p>{r.full} ({country})</p>
                {!r.ok && <p>{r.checked === 'digits' ? t('The check digits do not match. There is probably a typo in it.', 'De controlecijfers kloppen niet. Er zit waarschijnlijk een typfout in.') : t(`A VAT number from ${country} looks different.`, `Een btw-nummer uit ${country} ziet er anders uit.`)}</p>}
                {r.ok && r.checked === 'shape' && <p>{t('For this country we only check the shape, not the check digits.', 'Voor dit land bekijken we alleen de vorm, niet de controlecijfers.')}</p>}
              </>
            ) : <p>{t('Start with the country code, such as BE or NL.', 'Begin met de landcode, zoals BE of NL.')}</p>}
          </Verdict>
        )}
      </div>
      <Note>
        {t('Whether the company really exists and is active, you see in ', 'Of het bedrijf echt bestaat en actief is, zie je in ')}
        <Ext href="https://ec.europa.eu/taxation_customs/vies/">VIES</Ext>
        {t(' (all of the EU) or in the Belgian ', ' (heel de EU) of in de Belgische ')}
        <Ext href="https://kbopub.economie.fgov.be/kbopub/zoeknummerform.html">{t('company register', 'Kruispuntbank van Ondernemingen')}</Ext>.
      </Note>
    </div>
  );
};
