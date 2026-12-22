import React, { useState } from 'react';
import { Btn, Choice, CopyBtn, Input, Labeled, LinkLife, Note, Stat, sub } from '../ui';
import { useLang, useT } from '../../lib/i18n';
import { keepInLink, linkWith, readLink } from '../../lib/shareState';
import { parseNumber } from '../logic/numbers';
import { energyCost, loan, loanLeft, settle } from '../logic/household';

const useEuro = () => {
  const lang = useLang();
  return (n) => (Number.isFinite(n) ? n.toLocaleString(lang === 'nl' ? 'nl-BE' : 'en-IE', { style: 'currency', currency: 'EUR' }) : '–');
};
const useNumber = () => {
  const lang = useLang();
  return (n, digits = 1) => (Number.isFinite(n) ? n.toLocaleString(lang === 'nl' ? 'nl-BE' : 'en-GB', { maximumFractionDigits: digits }) : '–');
};
/** Text fields kept together, and their value as a number. */
const useFields = (start) => {
  const [v, setV] = useState(start);
  return { v, set: (k) => (x) => setV((o) => ({ ...o, [k]: x })), n: (k) => parseNumber(v[k]), setV };
};

/* ================= Split a bill ================= */
export const BillSplit = () => {
  const t = useT();
  const euro = useEuro();
  const [{ people, costs }, setState] = useState(() => {
    const s = readLink('costs');
    if (Array.isArray(s) && Array.isArray(s[0]) && Array.isArray(s[1]) && s[0].length > 1) {
      return { people: s[0].slice(0, 30).map((x) => String(x).slice(0, 40)), costs: s[1].slice(0, 200).map((c) => ({ by: Math.min(Math.max(Math.trunc(Number(c[0])) || 0, 0), s[0].length - 1), amount: String(c[1]).slice(0, 12), what: String(c[2] || '').slice(0, 60) })) };
    }
    return { people: ['Anna', 'Bram', 'Chris'], costs: [{ by: 0, amount: '60', what: t('Restaurant', 'Restaurant') }, { by: 1, amount: '15', what: t('Parking', 'Parking') }] };
  });
  const pack = (s) => [s.people, s.costs.map((c) => [c.by, c.amount, c.what])];
  const change = (next) => { const s = { people, costs, ...next }; setState(s); keepInLink('costs', pack(s)); };
  const cents = (c) => { const n = parseNumber(c.amount); return n > 0 && n < 1e7 ? Math.round(n * 100) : 0; };
  const { total, payments } = settle(people, costs.map((c) => ({ by: c.by, cents: cents(c) })));
  const name = (i) => people[i].trim() || `${t('Person', 'Persoon')} ${i + 1}`;
  const editCost = (i, v) => change({ costs: costs.map((c, k) => (k === i ? { ...c, ...v } : c)) });
  const result = payments.map((p) => t(`${name(p.from)} pays ${name(p.to)} ${euro(p.cents / 100)}`, `${name(p.from)} betaalt ${euro(p.cents / 100)} aan ${name(p.to)}`));
  return (
    <div className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="text-white font-semibold mb-3">{t('Who takes part?', 'Wie doet mee?')}</legend>
        <div className="grid sm:grid-cols-3 gap-3">
          {people.map((p, i) => (
            <div key={i} className="flex items-center gap-1">
              <Input value={p} onChange={(v) => change({ people: people.map((x, k) => (k === i ? v.slice(0, 40) : x)) })} label={t(`Name ${i + 1}`, `Naam ${i + 1}`)} />
              {people.length > 2 && <button type="button" className="w-9 h-9 flex-none rounded-full text-white" aria-label={t(`Remove ${name(i)}`, `${name(i)} weghalen`)} onClick={() => change({ people: people.filter((_, k) => k !== i), costs: costs.filter((c) => c.by !== i).map((c) => ({ ...c, by: c.by > i ? c.by - 1 : c.by })) })}>×</button>}
            </div>
          ))}
        </div>
        <Btn variant="secondary" disabled={people.length >= 30} onClick={() => change({ people: [...people, ''] })} testid="split-person">{t('Add a person', 'Persoon toevoegen')}</Btn>
      </fieldset>
      <fieldset className="space-y-3">
        <legend className="text-white font-semibold mb-3">{t('What was paid?', 'Wat is er betaald?')}</legend>
        {costs.map((c, i) => (
          <div key={i} className="rounded-xl p-3 grid grid-cols-2 sm:grid-cols-[1fr_1fr_120px_36px] gap-2 items-center" style={sub}>
            <Input value={c.what} onChange={(v) => editCost(i, { what: v.slice(0, 60) })} label={t('What for', 'Waarvoor')} placeholder={t('What for', 'Waarvoor')} />
            <select value={c.by} onChange={(e) => editCost(i, { by: +e.target.value })} aria-label={t('Paid by', 'Betaald door')} className="rounded-full px-4 py-3 text-sm text-white min-w-0" style={{ ...sub, colorScheme: 'dark' }}>
              {people.map((_, k) => <option key={k} value={k} style={{ color: '#000', background: '#fff' }}>{name(k)}</option>)}
            </select>
            <Input value={c.amount} onChange={(v) => editCost(i, { amount: v.slice(0, 12) })} label={t('Amount in euro', 'Bedrag in euro')} placeholder="€" testid={`split-amount-${i}`} />
            <button type="button" className="w-9 h-9 rounded-full text-white" aria-label={t('Remove this cost', 'Deze kost weghalen')} onClick={() => change({ costs: costs.filter((_, k) => k !== i) })}>×</button>
          </div>
        ))}
        <Btn variant="secondary" disabled={costs.length >= 200} onClick={() => change({ costs: [...costs, { by: 0, amount: '', what: '' }] })} testid="split-cost">{t('Add a cost', 'Kost toevoegen')}</Btn>
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <Stat big label={t('Together', 'Samen')} value={euro(total / 100)} testid="split-total" />
        <Stat big label={t('Per person', 'Per persoon')} value={euro(total / 100 / people.length)} testid="split-each" />
      </div>
      <div className="rounded-xl p-5" style={{ background: '#ffb224', color: '#0b0f19' }} aria-live="polite" data-testid="split-result">
        {result.length ? <ul className="space-y-1 font-semibold break-words">{result.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="font-semibold">{t('Nobody owes anything.', 'Niemand is nog iets schuldig.')}</p>}
      </div>
      <div className="flex flex-wrap gap-3">
        <CopyBtn text={result.join('\n')} label={t('Copy who pays whom', 'Kopieer wie wat betaalt')} />
        <CopyBtn text={linkWith('costs', pack({ people, costs }))} label={t('Copy a link to this calculation', 'Kopieer een link naar deze berekening')} testid="split-link" />
      </div>
      <LinkLife />
    </div>
  );
};

/* ================= Discount ================= */
export const DiscountCalculator = () => {
  const t = useT();
  const euro = useEuro();
  const num = useNumber();
  const [mode, setMode] = useState('price');
  const { v, set, n } = useFields({ price: '80', off: '20', extra: '', old: '80', now: '60' });
  const extra = v.extra.trim() ? n('extra') : 0;
  const after = n('price') * (1 - n('off') / 100) * (1 - extra / 100);
  return (
    <div className="space-y-5">
      <Choice label={t('What to work out', 'Wat wil je weten')} value={mode} onChange={setMode} testid="disc-mode" options={[['price', t('The new price', 'De nieuwe prijs')], ['percent', t('How much discount it is', 'Hoeveel korting het is')]]} />
      {mode === 'price' ? (
        <>
          <div className="grid sm:grid-cols-3 gap-4">
            <Labeled label={t('Price in euro', 'Prijs in euro')}><Input value={v.price} onChange={set('price')} testid="disc-price" /></Labeled>
            <Labeled label={t('Discount in %', 'Korting in %')}><Input value={v.off} onChange={set('off')} testid="disc-off" /></Labeled>
            <Labeled label={t('Extra discount in % (optional)', 'Extra korting in % (mag leeg)')}><Input value={v.extra} onChange={set('extra')} testid="disc-extra" /></Labeled>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Stat big label={t('You pay', 'Je betaalt')} value={euro(after)} testid="disc-pay" />
            <Stat big label={t('You save', 'Je bespaart')} value={euro(n('price') - after)} testid="disc-save" />
          </div>
          {extra > 0 && <Note>{t(`Together this is ${num((1 - after / n('price')) * 100)}% off, and not ${num(n('off') + extra)}%, because the extra discount is taken off the lower price.`, `Samen is dit ${num((1 - after / n('price')) * 100)}% korting en geen ${num(n('off') + extra)}%, want de extra korting gaat af van de lagere prijs.`)}</Note>}
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4">
            <Labeled label={t('Old price', 'Oude prijs')}><Input value={v.old} onChange={set('old')} testid="disc-old" /></Labeled>
            <Labeled label={t('New price', 'Nieuwe prijs')}><Input value={v.now} onChange={set('now')} testid="disc-now" /></Labeled>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Stat big label={t('Discount', 'Korting')} value={`${num((1 - n('now') / n('old')) * 100)}%`} testid="disc-percent" />
            <Stat big label={t('You save', 'Je bespaart')} value={euro(n('old') - n('now'))} />
          </div>
        </>
      )}
    </div>
  );
};

/* ================= Fuel ================= */
export const FuelCost = () => {
  const t = useT();
  const euro = useEuro();
  const num = useNumber();
  const [kind, setKind] = useState('fuel');
  const { v, set, n, setV } = useFields({ km: '100', use: '6,5', price: '1,70', people: '1' });
  const [back, setBack] = useState('one');
  const unit = kind === 'fuel' ? 'l' : 'kWh';
  const pick = (k) => { setKind(k); setV((o) => ({ ...o, ...(k === 'fuel' ? { use: '6,5', price: '1,70' } : { use: '18', price: '0,35' }) })); };
  const km = n('km') * (back === 'both' ? 2 : 1);
  const used = (km * n('use')) / 100;
  const cost = used * n('price');
  const people = n('people');
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Choice label={t('Kind of car', 'Soort auto')} value={kind} onChange={pick} testid="fuel-kind" options={[['fuel', t('Petrol or diesel', 'Benzine of diesel')], ['electric', t('Electric', 'Elektrisch')]]} />
        <Choice label={t('Trip', 'Rit')} value={back} onChange={setBack} testid="fuel-back" options={[['one', t('One way', 'Enkel')], ['both', t('There and back', 'Heen en terug')]]} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Labeled label={t('Distance one way in km', 'Afstand enkele rit in km')}><Input value={v.km} onChange={set('km')} testid="fuel-km" /></Labeled>
        <Labeled label={t(`Use in ${unit} per 100 km`, `Verbruik in ${unit} per 100 km`)}><Input value={v.use} onChange={set('use')} testid="fuel-use" /></Labeled>
        <Labeled label={t(`Price per ${unit} in euro`, `Prijs per ${unit} in euro`)}><Input value={v.price} onChange={set('price')} testid="fuel-price" /></Labeled>
        <Labeled label={t('People sharing the cost', 'Aantal mensen dat meebetaalt')}><Input value={v.people} onChange={set('people')} testid="fuel-people" /></Labeled>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <Stat big label={t('This trip costs', 'Deze rit kost')} value={euro(cost)} testid="fuel-cost" />
        <Stat big label={t('Per person', 'Per persoon')} value={euro(people >= 1 ? cost / people : NaN)} testid="fuel-each" />
        <Stat big label={t('You use', 'Je verbruikt')} value={`${num(used)} ${unit}`} testid="fuel-used" />
      </div>
      <Note>{t('The price is an example. Fill in what you paid last time. Wear, insurance and tolls are not included.', 'De prijs is een voorbeeld. Vul in wat je de laatste keer betaalde. Slijtage, verzekering en tol zitten er niet bij.')}</Note>
    </div>
  );
};

/* ================= Electricity ================= */
// Typical power in watt and hours a day; people adjust them to their own appliance.
const APPLIANCES = [['tv', 'Television', 'Televisie', '100', '4'], ['laptop', 'Laptop', 'Laptop', '50', '6'], ['heater', 'Electric heater', 'Elektrische verwarming', '2000', '3'], ['dryer', 'Tumble dryer', 'Droogkast', '2500', '0,5'], ['airfryer', 'Air fryer', 'Airfryer', '1500', '0,5'], ['led', 'LED lamp', 'Ledlamp', '8', '5']];

export const EnergyCost = () => {
  const t = useT();
  const lang = useLang();
  const euro = useEuro();
  const num = useNumber();
  const { v, set, n, setV } = useFields({ watt: '2000', hours: '3', price: '0,35' });
  const row = (days) => energyCost(n('watt'), n('hours'), days, n('price'));
  const year = row(365);
  const now = APPLIANCES.find((a) => a[3] === v.watt && a[4] === v.hours);
  return (
    <div className="space-y-5">
      <Choice label={t('Examples', 'Voorbeelden')} value={now?.[0]} testid="energy-kind" options={APPLIANCES.map((a) => [a[0], lang === 'nl' ? a[2] : a[1]])}
        onChange={(id) => { const a = APPLIANCES.find((x) => x[0] === id); setV((o) => ({ ...o, watt: a[3], hours: a[4] })); }} />
      <div className="grid sm:grid-cols-3 gap-4">
        <Labeled label={t('Power in watt', 'Vermogen in watt')}><Input value={v.watt} onChange={set('watt')} testid="energy-watt" /></Labeled>
        <Labeled label={t('Hours a day', 'Uren per dag')}><Input value={v.hours} onChange={set('hours')} testid="energy-hours" /></Labeled>
        <Labeled label={t('Price per kWh in euro', 'Prijs per kWh in euro')}><Input value={v.price} onChange={set('price')} testid="energy-price" /></Labeled>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <Stat big label={t('A day', 'Per dag')} value={euro(row(1).cost)} testid="energy-day" />
        <Stat big label={t('A month', 'Per maand')} value={euro(year.cost / 12)} testid="energy-month" />
        <Stat big label={t('A year', 'Per jaar')} value={euro(year.cost)} testid="energy-year" />
      </div>
      <Note>{t(`That is ${num(year.kwh, 0)} kWh a year. The price and the examples are rough figures: the power is on the label of the appliance, the price on your energy bill.`, `Dat is ${num(year.kwh, 0)} kWh per jaar. De prijs en de voorbeelden zijn ruwe cijfers: het vermogen staat op het plaatje van het toestel, de prijs op je energiefactuur.`)}</Note>
    </div>
  );
};

/* ================= Loan ================= */
export const LoanCalculator = () => {
  const t = useT();
  const euro = useEuro();
  const { v, set, n } = useFields({ amount: '200000', rate: '3', years: '20' });
  const [kind, setKind] = useState('effective');
  const months = Math.round(n('years') * 12);
  const ok = n('amount') > 0 && n('rate') >= 0 && n('rate') < 100 && months >= 1 && months <= 600;
  const r = ok ? loan(n('amount'), n('rate'), months, kind) : null;
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <Labeled label={t('Amount in euro', 'Bedrag in euro')}><Input value={v.amount} onChange={set('amount')} testid="loan-amount" /></Labeled>
        <Labeled label={t('Interest in % a year', 'Rente in % per jaar')}><Input value={v.rate} onChange={set('rate')} testid="loan-rate" /></Labeled>
        <Labeled label={t('Years', 'Aantal jaar')}><Input value={v.years} onChange={set('years')} testid="loan-years" /></Labeled>
      </div>
      <Choice label={t('Kind of rate', 'Soort rente')} value={kind} onChange={setKind} testid="loan-kind" options={[['effective', t('Effective yearly rate (Belgium)', 'Effectieve jaarrente (België)')], ['nominal', t('Nominal yearly rate (Netherlands)', 'Nominale jaarrente (Nederland)')]]} />
      {r ? (
        <>
          <div className="grid sm:grid-cols-3 gap-3">
            <Stat big label={t('A month', 'Per maand')} value={euro(r.monthly)} testid="loan-month" />
            <Stat big label={t('Interest in total', 'Rente in totaal')} value={euro(r.interest)} testid="loan-interest" />
            <Stat big label={t('You pay back', 'Je betaalt terug')} value={euro(r.total)} testid="loan-total" />
          </div>
          {months >= 24 && (
            <div className="rounded-xl overflow-hidden" style={sub}>
              <table className="w-full text-sm text-white">
                <thead><tr className="text-left"><th className="px-4 py-2">{t('After', 'Na')}</th><th className="px-4 py-2 text-right">{t('Still to pay off', 'Nog af te lossen')}</th></tr></thead>
                <tbody>{[0.25, 0.5, 0.75].map((x) => Math.round((months / 12) * x)).filter((y, i, a) => y > 0 && a.indexOf(y) === i).map((y) => <tr key={y} style={{ borderTop: '1px solid rgba(255,255,255,.1)' }}><td className="px-4 py-2">{y} {t(y === 1 ? 'year' : 'years', 'jaar')}</td><td className="px-4 py-2 text-right">{euro(loanLeft(n('amount'), n('rate'), months, kind, y * 12))}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </>
      ) : <Note>{t('Fill in an amount, a rate and at most 50 years.', 'Vul een bedrag, een rente en hoogstens 50 jaar in.')}</Note>}
      <Note>{t('For a loan with the same payment every month. File costs, insurance and tax benefits are not included, so your bank’s offer is what counts.', 'Voor een lening met elke maand hetzelfde bedrag. Dossierkosten, verzekeringen en belastingvoordelen zitten er niet bij. Het voorstel van je bank is dus wat telt.')}</Note>
    </div>
  );
};
