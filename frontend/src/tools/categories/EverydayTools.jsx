import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, Choice, Input, Labeled, Note, Stat, TextArea, sub } from '../ui';
import { QrResult, makeQr } from '../qr';
import { useLang, useT } from '../../lib/i18n';
import { parseNumber } from '../logic/numbers';
import { addDays, daysBetween, isoWeek, parseDate, span, toInput, today, weekdaysBetween } from '../logic/dates';

const locale = (lang) => (lang === 'nl' ? 'nl-BE' : 'en-GB');

/* ================= QR code ================= */
const wifiEsc = (s) => s.replace(/([\\;,:"])/g, '\\$1');
const cardEsc = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');

export const QrCode = () => {
  const t = useT();
  const [kind, setKind] = useState('url');
  const [f, setF] = useState({ url: 'https://127.be', text: '', ssid: '', pass: '', sec: 'WPA', name: '', phone: '', email: '', org: '' });
  const [color, setColor] = useState('#000000');
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));

  const text = useMemo(() => {
    if (kind === 'url') {
      const u = f.url.trim();
      return u && !/^[a-z][a-z0-9+.-]*:/i.test(u) ? `https://${u}` : u;
    }
    if (kind === 'text') return f.text;
    if (kind === 'wifi') return f.ssid ? `WIFI:T:${f.sec};S:${wifiEsc(f.ssid)};${f.sec === 'nopass' ? '' : `P:${wifiEsc(f.pass)};`};` : '';
    if (!f.name.trim()) return '';
    return ['BEGIN:VCARD', 'VERSION:3.0', `N:${cardEsc(f.name.trim())};;;;`, `FN:${cardEsc(f.name.trim())}`,
      f.org && `ORG:${cardEsc(f.org)}`, f.phone && `TEL:${f.phone.trim()}`, f.email && `EMAIL:${f.email.trim()}`, 'END:VCARD'].filter(Boolean).join('\n');
  }, [kind, f]);
  const qr = useMemo(() => (text ? makeQr(text) : null), [text]);

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <div className="space-y-4">
        <Choice label={t('What is in the code', 'Wat staat er in de code')} value={kind} onChange={setKind} testid="qr-kind"
          options={[['url', 'Link'], ['wifi', t('Wi-Fi', 'Wifi')], ['contact', t('Contact', 'Contact')], ['text', t('Text', 'Tekst')]]} />
        {kind === 'url' && <Labeled label={t('Web address', 'Webadres')}><Input value={f.url} onChange={set('url')} placeholder="https://" testid="qr-url" /></Labeled>}
        {kind === 'text' && <Labeled label={t('Text', 'Tekst')}><TextArea value={f.text} onChange={set('text')} rows={5} testid="qr-text" /></Labeled>}
        {kind === 'wifi' && (
          <>
            <Labeled label={t('Network name', 'Naam van het netwerk')}><Input value={f.ssid} onChange={set('ssid')} testid="qr-ssid" /></Labeled>
            <Choice label={t('Security', 'Beveiliging')} value={f.sec} onChange={set('sec')} options={[['WPA', 'WPA / WPA2 / WPA3'], ['nopass', t('No password', 'Geen wachtwoord')]]} />
            {f.sec !== 'nopass' && <Labeled label={t('Password', 'Wachtwoord')}><Input value={f.pass} onChange={set('pass')} testid="qr-pass" /></Labeled>}
          </>
        )}
        {kind === 'contact' && (
          <>
            <Labeled label={t('Name', 'Naam')}><Input value={f.name} onChange={set('name')} testid="qr-name" /></Labeled>
            <Labeled label={t('Company', 'Bedrijf')}><Input value={f.org} onChange={set('org')} /></Labeled>
            <Labeled label={t('Phone', 'Telefoon')}><Input value={f.phone} onChange={set('phone')} type="tel" /></Labeled>
            <Labeled label="E-mail"><Input value={f.email} onChange={set('email')} type="email" /></Labeled>
          </>
        )}
        <div>
          <p className="text-sm text-white text-opacity-70 mb-2">{t('Colour', 'Kleur')}</p>
          <div className="flex gap-2">
            {['#000000', '#0b3d91', '#7a1f1f', '#14532d', '#4c1d95'].map((c) => (
              <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} aria-pressed={c === color} className="w-9 h-9 rounded-full" style={{ background: c, border: c === color ? '3px solid #ffb224' : '1px solid rgba(255,255,255,.4)' }} />
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-4">
        {text && !qr
          ? <Note>{t('This is too much text for one QR code.', 'Dit is te veel tekst voor één QR-code.')}</Note>
          : qr
            ? <QrResult qr={qr} color={color} name="qr-code" alt={t('Your QR code', 'Jouw QR-code')} />
            : <Note>{t('Fill in the fields and your code appears here.', 'Vul de velden in en je code verschijnt hier.')}</Note>}
        <Note>{t('The code holds your text itself, so it never expires and nobody counts the scans. Test it with your phone before you print it.', 'Je tekst zit zelf in de code. Die vervalt dus nooit en niemand telt de scans. Test hem met je telefoon voor je hem afdrukt.')}</Note>
      </div>
    </div>
  );
};

/* ================= Percentages ================= */
const PercentRow = ({ label, a, b, setA, setB, before, middle, after, result, testid }) => (
  <div className="rounded-xl p-4 space-y-3" style={sub}>
    <p className="text-sm font-semibold text-white">{label}</p>
    <div className="flex flex-wrap items-center gap-3 text-sm text-white">
      {before && <span>{before}</span>}
      <span className="w-28"><Input value={a} onChange={setA} testid={`${testid}-a`} label={`${label} 1`} /></span>
      <span>{middle}</span>
      <span className="w-28"><Input value={b} onChange={setB} testid={`${testid}-b`} label={`${label} 2`} /></span>
      {after && <span>{after}</span>}
      <strong className="text-lg ml-auto" style={{ color: '#ffb224' }} data-testid={`${testid}-out`}>{result}</strong>
    </div>
  </div>
);

export const PercentageCalculator = () => {
  const t = useT();
  const lang = useLang();
  const [v, setV] = useState({ a1: '15', b1: '80', a2: '12', b2: '80', a3: '80', b3: '92', a4: '80', b4: '15' });
  const set = (k) => (x) => setV((o) => ({ ...o, [k]: x }));
  const n = (k) => parseNumber(v[k]);
  const show = (x, unit = '') => (Number.isFinite(x) ? x.toLocaleString(locale(lang), { maximumFractionDigits: 4 }) + unit : '–');
  const change = ((n('b3') - n('a3')) / Math.abs(n('a3'))) * 100;
  return (
    <div className="space-y-4">
      <PercentRow testid="pct-of" label={t('A percentage of a number', 'Een percentage van een getal')} a={v.a1} b={v.b1} setA={set('a1')} setB={set('b1')} middle={t('% of', '% van')} result={show((n('a1') / 100) * n('b1'))} />
      <PercentRow testid="pct-is" label={t('What percentage is it?', 'Hoeveel procent is het?')} a={v.a2} b={v.b2} setA={set('a2')} setB={set('b2')} middle={t('out of', 'van de')} result={show((n('a2') / n('b2')) * 100, '%')} />
      <PercentRow testid="pct-change" label={t('Increase or decrease', 'Stijging of daling')} a={v.a3} b={v.b3} setA={set('a3')} setB={set('b3')} before={t('from', 'van')} middle={t('to', 'naar')} result={(change > 0 ? '+' : '') + show(change, '%')} />
      <PercentRow testid="pct-off" label={t('Discount', 'Korting')} a={v.a4} b={v.b4} setA={set('a4')} setB={set('b4')} middle={t('minus', 'min')} after="%" result={show(n('a4') * (1 - n('b4') / 100))} />
    </div>
  );
};

/* ================= Dates ================= */
const DateInput = ({ label, value, onChange, testid }) => <Labeled label={label}><Input type="date" value={value} onChange={onChange} testid={testid} /></Labeled>;

export const DateCalculator = () => {
  const t = useT();
  const lang = useLang();
  const now = today();
  const [mode, setMode] = useState('between');
  const [from, setFrom] = useState(now);
  const [to, setTo] = useState(toInput(addDays(parseDate(now), 100)));
  const [days, setDays] = useState('30');
  const [birth, setBirth] = useState('');
  const a = parseDate(from); const b = parseDate(to); const born = parseDate(birth); const nowD = parseDate(now);
  const long = (d) => d.toLocaleDateString(locale(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const unit = (n, one, many) => `${n.toLocaleString(locale(lang))} ${n === 1 ? one : many}`;
  const spanText = (x, y) => {
    const s = span(x, y);
    return [s.years && unit(s.years, t('year', 'jaar'), t('years', 'jaar')), s.months && unit(s.months, t('month', 'maand'), t('months', 'maanden')), unit(s.days, t('day', 'dag'), t('days', 'dagen'))].filter(Boolean).join(', ');
  };
  const n = parseNumber(days);
  const target = a && Number.isInteger(n) && Math.abs(n) < 1e6 ? addDays(a, n) : null;
  const next = born && born <= nowD ? (() => {
    for (let y = nowD.getUTCFullYear(); ; y += 1) {
      const leap = new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1;
      const feb29 = born.getUTCMonth() === 1 && born.getUTCDate() === 29;
      const d = new Date(Date.UTC(y, born.getUTCMonth(), feb29 && !leap ? 28 : born.getUTCDate()));
      if (d >= nowD) return d;
    }
  })() : null;
  const [lo, hi] = a && b && a > b ? [b, a] : [a, b];

  return (
    <div className="space-y-5">
      <Choice label={t('What to calculate', 'Wat wil je berekenen')} value={mode} onChange={setMode} testid="date-mode"
        options={[['between', t('Days between dates', 'Dagen tussen datums')], ['add', t('Add days', 'Dagen optellen')], ['age', t('Age', 'Leeftijd')]]} />
      {mode === 'between' && (
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            <DateInput label={t('From', 'Van')} value={from} onChange={setFrom} testid="date-from" />
            <DateInput label={t('To', 'Tot')} value={to} onChange={setTo} testid="date-to" />
          </div>
          {lo && hi && (
            <div className="grid sm:grid-cols-2 gap-3">
              <Stat big label={t('Days', 'Dagen')} value={unit(daysBetween(lo, hi), t('day', 'dag'), t('days', 'dagen'))} testid="date-days" />
              <Stat big label={t('Monday to Friday', 'Maandag tot vrijdag')} value={unit(weekdaysBetween(lo, hi), t('day', 'dag'), t('days', 'dagen'))} testid="date-weekdays" />
              <Stat label={t('Written out', 'Uitgeschreven')} value={spanText(lo, hi)} />
              <Stat label={t('Week numbers', 'Weeknummers')} value={`${isoWeek(lo)} ${t('to', 'tot')} ${isoWeek(hi)}`} />
            </div>
          )}
          <Note>{t('The first day counts and the last one does not. Public holidays are not taken off.', 'De eerste dag telt mee en de laatste niet. Feestdagen gaan er niet af.')}</Note>
        </>
      )}
      {mode === 'add' && (
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            <DateInput label={t('Start date', 'Startdatum')} value={from} onChange={setFrom} testid="date-start" />
            <Labeled label={t('Number of days (use - to go back)', 'Aantal dagen (gebruik - om terug te gaan)')}><Input value={days} onChange={setDays} testid="date-add" /></Labeled>
          </div>
          {target && <div className="grid sm:grid-cols-2 gap-3"><Stat label={t('Result', 'Resultaat')} value={long(target)} testid="date-result" /><Stat label={t('Week number', 'Weeknummer')} value={isoWeek(target)} /></div>}
        </>
      )}
      {mode === 'age' && (
        <>
          <DateInput label={t('Date of birth', 'Geboortedatum')} value={birth} onChange={setBirth} testid="date-birth" />
          {born && born > nowD && <Note>{t('This date is still to come.', 'Deze datum moet nog komen.')}</Note>}
          {next && (
            <div className="grid sm:grid-cols-2 gap-3">
              <Stat big label={t('Age', 'Leeftijd')} value={unit(span(born, nowD).years, t('year', 'jaar'), t('years', 'jaar'))} testid="date-age" />
              <Stat big label={t('Next birthday', 'Volgende verjaardag')} value={daysBetween(nowD, next) === 0 ? t('Today!', 'Vandaag!') : `${t('in', 'over')} ${unit(daysBetween(nowD, next), t('day', 'dag'), t('days', 'dagen'))}`} testid="date-birthday" />
              <Stat label={t('Exactly', 'Precies')} value={spanText(born, nowD)} />
              <Stat label={t('Days lived', 'Dagen geleefd')} value={daysBetween(born, nowD).toLocaleString(locale(lang))} />
              <Stat label={t('Born on', 'Geboren op')} value={long(born)} />
              <Stat label={t('Birthday falls on', 'Verjaardag valt op')} value={long(next)} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

/* ================= Timer and stopwatch ================= */
const clock = (ms, tenths) => {
  const s = tenths ? Math.floor(ms / 1000) : Math.ceil(ms / 1000);
  const p = (x) => String(x).padStart(2, '0');
  const h = Math.floor(s / 3600);
  return `${h ? `${h}:` : ''}${p(Math.floor(s / 60) % 60)}:${p(s % 60)}${tenths ? `.${Math.floor((ms % 1000) / 100)}` : ''}`;
};

export const Timer = () => {
  const t = useT();
  const [mode, setMode] = useState('timer');
  const [min, setMin] = useState('5');
  const [end, setEnd] = useState(null); // timer: when it ends; stopwatch: when it started
  const [held, setHeld] = useState(null); // what the clock shows while paused
  const [now, setNow] = useState(0);
  const [done, setDone] = useState(false);
  const [laps, setLaps] = useState([]);
  const audio = useRef(null);
  const title = useRef(document.title);

  const minutes = parseNumber(min);
  const total = minutes > 0 && minutes <= 5999 ? Math.round(minutes * 60000) : 0;
  const running = end !== null;
  const shown = mode === 'timer'
    ? Math.max(0, running ? end - now : held ?? total)
    : running ? Math.max(0, now - end) : held ?? 0;

  const beep = () => {
    const c = audio.current;
    if (!c) return;
    for (let i = 0; i < 6; i += 1) {
      const o = c.createOscillator(); const g = c.createGain();
      const at = c.currentTime + i * 0.45;
      o.frequency.value = 880; g.gain.value = 0.25;
      o.connect(g).connect(c.destination); o.start(at); o.stop(at + 0.22);
    }
  };
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (mode === 'timer' && n >= end) { setEnd(null); setHeld(0); setDone(true); beep(); }
    }, mode === 'timer' ? 200 : 60);
    return () => clearInterval(id);
  }, [running, end, mode]);
  // The remaining time is in the tab, so it can be followed from another one.
  const tab = done ? t("Time's up!", 'De tijd is om!') : running ? clock(shown, false) : null;
  useEffect(() => { document.title = tab ? `${tab} | 127` : title.current; }, [tab]);
  useEffect(() => () => { document.title = title.current; audio.current?.close(); }, []);

  const reset = () => { setEnd(null); setHeld(null); setDone(false); setLaps([]); };
  const toggle = () => {
    const n = Date.now();
    setNow(n);
    if (running) { setHeld(shown); setEnd(null); return; }
    if (mode === 'timer') {
      audio.current = audio.current || new (window.AudioContext || window.webkitAudioContext)();
      audio.current.resume();
      setEnd(n + (held || total)); setDone(false);
    } else setEnd(n - (held ?? 0));
  };

  return (
    <div className="space-y-5">
      <Choice label={t('Clock', 'Klok')} value={mode} onChange={(m) => { setMode(m); reset(); }} testid="timer-mode" options={[['timer', 'Timer'], ['stopwatch', 'Stopwatch']]} />
      <div className="rounded-xl py-10 text-center" style={{ ...sub, ...(done ? { background: '#ffb224' } : {}) }}>
        <p className="font-semibold leading-none" role="timer" data-testid="timer-clock" style={{ fontSize: 'clamp(52px, 13vw, 120px)', fontVariantNumeric: 'tabular-nums', color: done ? '#0b0f19' : '#fff' }}>{clock(shown, mode === 'stopwatch')}</p>
        {done && <p className="mt-4 font-semibold" role="alert" style={{ color: '#0b0f19' }}>{t("Time's up!", 'De tijd is om!')}</p>}
      </div>
      {mode === 'timer' && !running && (
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-32"><Labeled label={t('Minutes', 'Minuten')}><Input value={min} onChange={(v) => { setMin(v); reset(); }} testid="timer-min" /></Labeled></div>
          <Choice label={t('Quick choice', 'Snelle keuze')} value={min} onChange={(v) => { setMin(v); reset(); }} options={['1', '3', '5', '10', '25', '45'].map((x) => [x, `${x} min`])} />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Btn onClick={toggle} testid="timer-start" disabled={mode === 'timer' && !running && !(held || total)}>{running ? t('Pause', 'Pauze') : held ? t('Continue', 'Verder') : 'Start'}</Btn>
        {mode === 'stopwatch' && running && <Btn variant="secondary" onClick={() => setLaps((l) => [shown, ...l])} testid="timer-lap">{t('Lap', 'Ronde')}</Btn>}
        <Btn variant="secondary" onClick={reset} testid="timer-reset">{t('Reset', 'Opnieuw')}</Btn>
      </div>
      {laps.length > 0 && (
        <ol className="space-y-2" data-testid="timer-laps">
          {laps.map((l, i) => (
            <li key={laps.length - i} className="rounded-xl px-4 py-2 flex justify-between text-sm text-white" style={sub}>
              <span>{t('Lap', 'Ronde')} {laps.length - i}</span><span>+{clock(l - (laps[i + 1] || 0), true)}</span><span>{clock(l, true)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};
