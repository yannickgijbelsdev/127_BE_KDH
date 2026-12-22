import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, Choice, CopyBtn, Input, Labeled, LinkLife, Note, Stat, TextArea, sub } from '../ui';
import { useLang, useT } from '../../lib/i18n';
import { keepInLink, linkWith, readLink } from '../../lib/shareState';
import { parseNumber } from '../logic/numbers';
import { addDays, daysBetween, isoWeek, parseDate, today } from '../logic/dates';
import { UNITS, convert } from '../logic/units';
import { bridgeDay, holidays } from '../logic/holidays';
import { mondayOf, momentIn, scaleRecipe, sleepTimes, weeksIn, zoneOffset } from '../logic/daily';

const locale = (lang) => (lang === 'nl' ? 'nl-BE' : 'en-GB');
const plural = (n, one, many) => (n === 1 ? one : many);
const Drop = ({ label, value, onChange, options, testid }) => (
  <Labeled label={label}>
    <select value={value} onChange={(e) => onChange(e.target.value)} data-testid={testid} className="w-full rounded-full px-5 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-[#8ab4f8]" style={{ ...sub, colorScheme: 'dark' }}>
      {options.map(([v, l]) => <option key={v} value={v} style={{ color: '#000', background: '#fff' }}>{l}</option>)}
    </select>
  </Labeled>
);
const dayText = (d, lang, opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => d.toLocaleDateString(locale(lang), { ...opts, timeZone: 'UTC' });

/* ================= Units ================= */
const START = { length: ['cm', 'in'], weight: ['kg', 'lb'], volume: ['cup', 'ml'], temperature: ['c', 'f'], area: ['m2', 'ha'], speed: ['kmh', 'mph'] };

export const UnitConverter = () => {
  const t = useT();
  const lang = useLang();
  const [kind, setKind] = useState('length');
  const [value, setValue] = useState('1');
  const [[from, to], setUnits] = useState(START.length);
  const n = parseNumber(value);
  const show = (x) => x.toLocaleString(locale(lang), { maximumSignificantDigits: 7 });
  const options = UNITS[kind].map((u) => [u[0], lang === 'nl' ? u[2] : u[1]]);
  const name = (id) => options.find((o) => o[0] === id)[1].toLowerCase();
  return (
    <div className="space-y-5">
      <Choice label={t('What to convert', 'Wat wil je omrekenen')} value={kind} onChange={(k) => { setKind(k); setUnits(START[k]); }} testid="unit-kind"
        options={[['length', t('Length', 'Lengte')], ['weight', t('Weight', 'Gewicht')], ['volume', t('Volume and cooking', 'Inhoud en koken')], ['temperature', t('Temperature', 'Temperatuur')], ['area', t('Area', 'Oppervlakte')], ['speed', t('Speed', 'Snelheid')]]} />
      <div className="grid sm:grid-cols-3 gap-4">
        <Labeled label={t('Value', 'Waarde')}><Input value={value} onChange={setValue} testid="unit-value" /></Labeled>
        <Drop label={t('From', 'Van')} value={from} onChange={(v) => setUnits([v, to])} options={options} testid="unit-from" />
        <Drop label={t('To', 'Naar')} value={to} onChange={(v) => setUnits([from, v])} options={options} testid="unit-to" />
      </div>
      {Number.isFinite(n) && <Stat big label={`${show(n)} ${name(from)} ${t('is', 'is')}`} value={`${show(convert(kind, n, from, to))} ${name(to)}`} testid="unit-result" />}
      <Btn variant="secondary" onClick={() => setUnits([to, from])} testid="unit-swap">{t('Swap', 'Wissel om')}</Btn>
    </div>
  );
};

/* ================= Week numbers ================= */
export const WeekNumber = () => {
  const t = useT();
  const lang = useLang();
  const [date, setDate] = useState(today);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const now = parseDate(today());
  const d = parseDate(date);
  const short = (x) => dayText(x, lang, { day: 'numeric', month: 'short' });
  const thisMonday = addDays(now, -((now.getUTCDay() + 6) % 7)).getTime();
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <Stat big label={t('This week is', 'Deze week is')} value={`${t('Week', 'Week')} ${isoWeek(now)}`} testid="week-now" />
        <div className="space-y-3">
          <Labeled label={t('Week number of a date', 'Weeknummer van een datum')}><Input type="date" value={date} onChange={setDate} testid="week-date" /></Labeled>
          {d && <p className="text-white text-sm" data-testid="week-of">{dayText(d, lang)}: <strong style={{ color: '#ffb224' }}>week {isoWeek(d)}</strong></p>}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Btn variant="secondary" onClick={() => setYear(year - 1)}>{year - 1}</Btn>
        <strong className="text-white text-xl" data-testid="week-year">{year}</strong>
        <Btn variant="secondary" onClick={() => setYear(year + 1)}>{year + 1}</Btn>
      </div>
      <ol className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2" data-testid="week-list">
        {Array.from({ length: weeksIn(year) }, (_, i) => {
          const monday = mondayOf(year, i + 1);
          const current = monday.getTime() === thisMonday;
          return (
            <li key={i} aria-current={current ? 'date' : undefined} className="rounded-xl px-3 py-2 text-sm" style={current ? { background: '#ffb224', color: '#0b0f19' } : { ...sub, color: '#fff' }}>
              <strong>{i + 1}</strong> <span className="block text-xs">{short(monday)} – {short(addDays(monday, 6))}</span>
            </li>
          );
        })}
      </ol>
      <Note>{t('Weeks start on Monday, and week 1 is the week with the first Thursday of the year. That is the rule in Belgium, the Netherlands and most of Europe.', 'Een week begint op maandag en week 1 is de week met de eerste donderdag van het jaar. Dat is de regel in België, Nederland en het grootste deel van Europa.')}</Note>
    </div>
  );
};

/* ================= Public holidays ================= */
export const PublicHolidays = () => {
  const t = useT();
  const lang = useLang();
  const [country, setCountry] = useState('be');
  const now = parseDate(today());
  const [year, setYear] = useState(String(now.getUTCMonth() > 9 ? now.getUTCFullYear() + 1 : now.getUTCFullYear()));
  const first = now.getUTCFullYear();
  const name = (h) => (lang === 'nl' ? h[2] : h[1]);
  const next = [...holidays(country, first), ...holidays(country, first + 1)].find((h) => h[0] >= now && h[3]);
  const wait = daysBetween(now, next[0]);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Choice label={t('Country', 'Land')} value={country} onChange={setCountry} options={[['be', t('Belgium', 'België')], ['nl', t('Netherlands', 'Nederland')]]} testid="holiday-country" />
        <Choice label={t('Year', 'Jaar')} value={year} onChange={setYear} options={[0, 1, 2, 3].map((i) => [String(first + i), first + i])} testid="holiday-year" />
      </div>
      <Stat label={t('Next public holiday', 'Volgende feestdag')} value={`${name(next)}, ${wait === 0 ? t('today', 'vandaag') : `${t('in', 'over')} ${wait} ${plural(wait, t('day', 'dag'), t('days', 'dagen'))}`}`} testid="holiday-next" />
      <ul className="space-y-2" data-testid="holiday-list">
        {holidays(country, +year).map((h) => {
          const bridge = h[3] && bridgeDay(h[0]);
          const weekend = [0, 6].includes(h[0].getUTCDay());
          return (
            <li key={h[1]} className="rounded-xl px-4 py-3 text-sm text-white flex flex-wrap justify-between gap-x-4" style={sub}>
              <strong>{name(h)}</strong><span>{dayText(h[0], lang)}</span>
              {!h[3] && <span className="w-full text-white text-opacity-70">{t('Most people work on this day.', 'De meeste mensen werken op deze dag.')}</span>}
              {bridge && <span className="w-full" style={{ color: '#ffb224' }}>{t('Take a day off on', 'Neem vrij op')} {dayText(bridge, lang, { weekday: 'long', day: 'numeric', month: 'long' })} {t('for a long weekend.', 'voor een lang weekend.')}</span>}
              {weekend && country === 'be' && <span className="w-full text-white text-opacity-70">{t('In the weekend: employees get a replacement day.', 'In het weekend: werknemers krijgen een vervangende dag.')}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/* ================= Countdown to a date ================= */
export const Countdown = () => {
  const t = useT();
  const lang = useLang();
  const year = new Date().getFullYear();
  const [[name, at], setGoal] = useState(() => {
    const s = readLink('countdown');
    if (Array.isArray(s) && s.length === 2 && !Number.isNaN(Date.parse(s[1]))) return [String(s[0]).slice(0, 80), String(s[1])];
    return [t('New Year', 'Nieuwjaar'), `${year + 1}-01-01T00:00`];
  });
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const goal = new Date(at).getTime();
  const left = Math.max(0, Math.ceil((goal - now) / 1000));
  const parts = [[Math.floor(left / 86400), t('days', 'dagen')], [Math.floor(left / 3600) % 24, t('hours', 'uur')], [Math.floor(left / 60) % 60, t('minutes', 'minuten')], [left % 60, t('seconds', 'seconden')]];
  return (
    <div className="space-y-5">
      <div className="rounded-xl p-6 text-center space-y-4" style={{ background: '#ffb224', color: '#0b0f19' }}>
        <p className="text-xl font-semibold break-words" data-testid="countdown-name">{name || t('My moment', 'Mijn moment')}</p>
        {Number.isNaN(goal) ? <p>{t('Choose a date.', 'Kies een datum.')}</p> : left === 0 ? <p className="text-3xl font-bold" data-testid="countdown-done">{t('The time has come!', 'Het is zover!')}</p> : (
          <div className="grid grid-cols-4 gap-2" data-testid="countdown-left">
            {parts.map(([n, l]) => <div key={l}><p className="font-bold" style={{ fontSize: 'clamp(28px, 8vw, 64px)', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{n}</p><p className="text-xs sm:text-sm">{l}</p></div>)}
          </div>
        )}
        {!Number.isNaN(goal) && <p className="text-sm">{new Date(at).toLocaleString(locale(lang), { dateStyle: 'full', timeStyle: 'short' })}</p>}
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Labeled label={t('What are you counting down to?', 'Waar tel je naar af?')}><Input value={name} onChange={(v) => setGoal([v.slice(0, 80), at])} testid="countdown-input" /></Labeled>
        <Labeled label={t('Date and time', 'Datum en uur')}><Input type="datetime-local" value={at} onChange={(v) => setGoal([name, v])} testid="countdown-at" /></Labeled>
      </div>
      <CopyBtn text={linkWith('countdown', [name, at])} label={t('Copy a link to this countdown', 'Kopieer een link naar deze afteller')} testid="countdown-link" />
      <LinkLife />
    </div>
  );
};

/* ================= Time zones ================= */
const CITIES = [
  ['Europe/Brussels', 'Brussels', 'Brussel'], ['Europe/Amsterdam', 'Amsterdam', 'Amsterdam'], ['Europe/London', 'London', 'Londen'], ['Europe/Lisbon', 'Lisbon', 'Lissabon'], ['Europe/Athens', 'Athens', 'Athene'], ['Europe/Istanbul', 'Istanbul', 'Istanbul'],
  ['Africa/Casablanca', 'Casablanca', 'Casablanca'], ['Africa/Kinshasa', 'Kinshasa', 'Kinshasa'], ['Africa/Johannesburg', 'Johannesburg', 'Johannesburg'],
  ['America/New_York', 'New York', 'New York'], ['America/Chicago', 'Chicago', 'Chicago'], ['America/Denver', 'Denver', 'Denver'], ['America/Los_Angeles', 'Los Angeles', 'Los Angeles'], ['America/Toronto', 'Toronto', 'Toronto'], ['America/Paramaribo', 'Paramaribo', 'Paramaribo'], ['America/Curacao', 'Curaçao', 'Curaçao'], ['America/Sao_Paulo', 'São Paulo', 'São Paulo'],
  ['Asia/Dubai', 'Dubai', 'Dubai'], ['Asia/Kolkata', 'Mumbai and Delhi', 'Mumbai en Delhi'], ['Asia/Bangkok', 'Bangkok', 'Bangkok'], ['Asia/Jakarta', 'Jakarta', 'Jakarta'], ['Asia/Singapore', 'Singapore', 'Singapore'], ['Asia/Shanghai', 'Beijing and Shanghai', 'Peking en Shanghai'], ['Asia/Tokyo', 'Tokyo', 'Tokio'],
  ['Australia/Perth', 'Perth', 'Perth'], ['Australia/Sydney', 'Sydney', 'Sydney'], ['Pacific/Auckland', 'Auckland', 'Auckland'],
];

export const TimeZones = () => {
  const t = useT();
  const lang = useLang();
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const cities = useMemo(() => (CITIES.some((c) => c[0] === mine) || !mine ? CITIES : [[mine, mine, mine], ...CITIES]), [mine]);
  const [from, setFrom] = useState(mine || 'Europe/Brussels');
  const inZone = (zone, ms) => new Date(ms + zoneOffset(zone, ms) * 60000).toISOString().slice(0, 16);
  const [at, setAt] = useState(() => inZone(mine || 'Europe/Brussels', Date.now()));
  const [to, setTo] = useState(['America/New_York', 'Asia/Tokyo', 'Australia/Sydney'].filter((z) => z !== mine));
  const ms = momentIn(from, at);
  const name = (z) => { const c = cities.find((x) => x[0] === z); return lang === 'nl' ? c[2] : c[1]; };
  const options = cities.map((c) => [c[0], name(c[0])]);
  const free = options.filter(([z]) => !to.includes(z) && z !== from);
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <Drop label={t('When it is this time in', 'Als het zo laat is in')} value={from} onChange={(z) => { setFrom(z); setTo(to.filter((x) => x !== z)); }} options={options} testid="zone-from" />
        <Labeled label={t('Date and time', 'Datum en uur')}><Input type="datetime-local" value={at} onChange={setAt} testid="zone-at" /></Labeled>
      </div>
      {!Number.isNaN(ms) && (
        <ul className="space-y-2" data-testid="zone-list">
          {to.map((z) => {
            const diff = (zoneOffset(z, ms) - zoneOffset(from, ms)) / 60;
            const local = new Date(ms + zoneOffset(z, ms) * 60000);
            const hour = local.getUTCHours();
            return (
              <li key={z} className="rounded-xl px-4 py-3 text-white flex flex-wrap items-center gap-x-4 gap-y-1" style={sub}>
                <strong className="flex-1 min-w-[120px]">{name(z)}<span className="block text-xs font-normal text-white text-opacity-70">{diff === 0 ? t('same time', 'zelfde tijd') : `${Math.abs(diff).toLocaleString(locale(lang))} ${t(Math.abs(diff) === 1 ? 'hour' : 'hours', 'uur')} ${diff > 0 ? t('later', 'later') : t('earlier', 'vroeger')}`} · {hour >= 9 && hour < 17 ? t('office hours', 'kantooruren') : hour >= 23 || hour < 7 ? t('night', 'nacht') : t('awake', 'wakker')}</span></strong>
                <span className="text-right"><strong className="text-xl" style={{ color: '#ffb224', fontVariantNumeric: 'tabular-nums' }}>{local.toISOString().slice(11, 16)}</strong><span className="block text-xs">{dayText(local, lang, { weekday: 'short', day: 'numeric', month: 'short' })}</span></span>
                <button type="button" onClick={() => setTo(to.filter((x) => x !== z))} aria-label={t(`Remove ${name(z)}`, `${name(z)} weghalen`)} className="w-9 h-9 rounded-full text-white" style={sub}>×</button>
              </li>
            );
          })}
        </ul>
      )}
      {free.length > 0 && <Drop label={t('Add a city', 'Voeg een stad toe')} value="" onChange={(z) => z && setTo([...to, z])} options={[['', t('Choose…', 'Kies…')], ...free]} testid="zone-add" />}
      <Note>{t('Summer time is included for the date you choose.', 'Zomertijd is meegerekend voor de datum die je kiest.')}</Note>
    </div>
  );
};

/* ================= Sleep ================= */
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const SleepCalculator = () => {
  const t = useT();
  const lang = useLang();
  const [mode, setMode] = useState('wake');
  const [time, setTime] = useState('07:00');
  const m = /^(\d\d):(\d\d)$/.exec(time);
  return (
    <div className="space-y-5">
      <Choice label={t('What to work out', 'Wat wil je weten')} value={mode} onChange={(v) => { setMode(v); setTime(v === 'wake' ? '07:00' : new Date().toTimeString().slice(0, 5)); }} testid="sleep-mode"
        options={[['wake', t('I must get up at', 'Ik moet opstaan om')], ['bed', t('I go to bed at', 'Ik ga slapen om')]]} />
      <div className="w-44"><Labeled label={t('Time', 'Uur')}><Input type="time" value={time} onChange={setTime} testid="sleep-time" /></Labeled></div>
      {m && (
        <>
          <p className="text-white font-semibold">{mode === 'wake' ? t('Go to bed at one of these times', 'Ga slapen op een van deze uren') : t('Set your alarm for one of these times', 'Zet je wekker op een van deze uren')}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="sleep-times">
            {sleepTimes(mode, +m[1] * 60 + +m[2]).map((s) => <Stat key={s.cycles} big label={`${s.hours.toLocaleString(locale(lang))} ${t('hours of sleep', 'uur slaap')}`} value={hhmm(s.at)} />)}
          </div>
        </>
      )}
      <Note>{t('This counts in sleep cycles of 90 minutes, plus 15 minutes to fall asleep. Those are averages, so see what works for you. Most adults need 7 to 9 hours.', 'We rekenen met slaapcycli van 90 minuten, plus 15 minuten om in slaap te vallen. Dat zijn gemiddelden, dus kijk wat bij jou past. De meeste volwassenen hebben 7 tot 9 uur nodig.')}</Note>
    </div>
  );
};

/* ================= Shopping list ================= */
export const ShoppingList = () => {
  const t = useT();
  const [items, setItems] = useState(() => {
    const s = readLink('list');
    return Array.isArray(s) ? s.slice(0, 200).map((x) => ({ name: String(x[0]).slice(0, 120), done: !!x[1] })) : [];
  });
  const [text, setText] = useState('');
  const state = items.map((i) => [i.name, i.done ? 1 : 0]);
  const change = (next) => { setItems(next); keepInLink('list', next.map((i) => [i.name, i.done ? 1 : 0])); };
  const add = (e) => {
    e.preventDefault();
    const names = text.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
    if (names.length) change([...items, ...names.map((name) => ({ name: name.slice(0, 120), done: false }))].slice(0, 200));
    setText('');
  };
  const left = items.filter((i) => !i.done).length;
  const sorted = items.map((x, i) => ({ ...x, i })).sort((a, b) => a.done - b.done || a.i - b.i);
  return (
    <div className="space-y-5">
      <form onSubmit={add} className="flex gap-2">
        <div className="flex-1"><Input value={text} onChange={setText} placeholder={t('Milk, bread, eggs…', 'Melk, brood, eieren…')} label={t('Add to the list', 'Zet op de lijst')} testid="list-input" /></div>
        <Btn type="submit" testid="list-add">{t('Add', 'Voeg toe')}</Btn>
      </form>
      {items.length === 0 ? <Note>{t('Your list is empty. You can add several things at once with commas.', 'Je lijst is leeg. Met komma’s voeg je meerdere dingen tegelijk toe.')}</Note> : (
        <>
          <p className="text-sm text-white" data-testid="list-left">{left === 0 ? t('Everything is in the basket.', 'Alles ligt in de kar.') : `${t('Still to get', 'Nog te halen')}: ${left}`}</p>
          <ul className="space-y-2" data-testid="list-items">
            {sorted.map((x) => (
              <li key={x.i} className="rounded-xl flex items-center gap-2 pr-2" style={sub}>
                <label className="flex-1 min-w-0 flex items-center gap-3 px-4 py-3 text-white cursor-pointer">
                  <input type="checkbox" checked={x.done} onChange={() => change(items.map((y, k) => (k === x.i ? { ...y, done: !y.done } : y)))} className="w-5 h-5 accent-[#ffb224]" />
                  <span className={`break-words min-w-0 ${x.done ? 'line-through text-opacity-60 text-white' : ''}`}>{x.name}</span>
                </label>
                <button type="button" onClick={() => change(items.filter((_, k) => k !== x.i))} aria-label={t(`Remove ${x.name}`, `${x.name} weghalen`)} className="w-9 h-9 rounded-full text-white">×</button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <CopyBtn text={linkWith('list', state)} label={t('Copy a link to this list', 'Kopieer een link naar deze lijst')} testid="list-link" />
            {left < items.length && <button type="button" className="text-sm text-white underline" onClick={() => change(items.filter((i) => !i.done))}>{t('Remove what is ticked', 'Haal weg wat afgevinkt is')}</button>}
          </div>
          <LinkLife />
        </>
      )}
      <Note>{t('The list is in the address of this page, not on a server. Bookmark it or send the link to your phone. Someone who opens your link gets a copy; later changes do not go back and forth.', 'De lijst zit in het adres van deze pagina, niet op een server. Bewaar het als bladwijzer of stuur de link naar je telefoon. Wie je link opent, krijgt een kopie; latere wijzigingen zien jullie niet van elkaar.')}</Note>
    </div>
  );
};

/* ================= Recipe ================= */
export const RecipeScaler = () => {
  const t = useT();
  const lang = useLang();
  const [from, setFrom] = useState('4');
  const [to, setTo] = useState('6');
  const [text, setText] = useState(() => t('400 g spaghetti\n1 onion\n2 cloves of garlic\n500 g minced meat\n1 tin of tomatoes (400 g)\n½ tsp oregano', '400 g spaghetti\n1 ui\n2 teentjes look\n500 g gehakt\n1 blik tomaten (400 g)\n½ koffielepel oregano'));
  const factor = parseNumber(to) / parseNumber(from);
  const ok = Number.isFinite(factor) && factor > 0;
  const show = (n) => n.toLocaleString(locale(lang), { maximumFractionDigits: n < 10 ? 2 : 0, useGrouping: false });
  const out = ok ? scaleRecipe(text, factor, show) : '';
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 max-w-md">
        <Labeled label={t('Recipe is for', 'Recept is voor')}><Input value={from} onChange={setFrom} testid="recipe-from" /></Labeled>
        <Labeled label={t('You cook for', 'Jij kookt voor')}><Input value={to} onChange={setTo} testid="recipe-to" /></Labeled>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Labeled label={t('Ingredients, one per line', 'Ingrediënten, één per regel')}><TextArea value={text} onChange={setText} rows={10} testid="recipe-in" /></Labeled>
        <div className="space-y-3">
          <Labeled label={t('New amounts', 'Nieuwe hoeveelheden')}><TextArea value={out} rows={10} readOnly testid="recipe-out" /></Labeled>
          {out && <CopyBtn text={out} />}
        </div>
      </div>
      <Note>{t('Only the first number of a line changes. Baking times and the size of the pan do not scale along, so keep an eye on the oven.', 'Alleen het eerste getal van een regel verandert. Baktijden en de maat van de vorm groeien niet mee, dus hou de oven in het oog.')}</Note>
    </div>
  );
};

/* ================= Score keeper ================= */
export const ScoreKeeper = () => {
  const t = useT();
  const [players, setPlayers] = useState(() => {
    const s = readLink('score');
    if (Array.isArray(s) && s.length) return s.slice(0, 20).map((x) => ({ name: String(x[0]).slice(0, 40), score: Number(x[1]) || 0 }));
    return [1, 2].map((n) => ({ name: `${t('Player', 'Speler')} ${n}`, score: 0 }));
  });
  const [step, setStep] = useState('1');
  const change = (next) => { setPlayers(next); keepInLink('score', next.map((p) => [p.name, p.score])); };
  const n = parseNumber(step);
  const by = Number.isFinite(n) && n > 0 ? n : 1;
  const edit = (i, v) => change(players.map((p, k) => (k === i ? { ...p, ...v } : p)));
  const best = Math.max(...players.map((p) => p.score));
  const leading = players.some((p) => p.score !== best);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Choice label={t('Points at a time', 'Punten per keer')} value={step} onChange={setStep} options={['1', '5', '10', '15'].map((x) => [x, `+${x}`])} testid="score-step" />
        <div className="w-28"><Input value={step} onChange={setStep} label={t('Points at a time', 'Punten per keer')} testid="score-custom" /></div>
      </div>
      <ul className="grid sm:grid-cols-2 gap-3" data-testid="score-list">
        {players.map((p, i) => {
          const lead = leading && p.score === best;
          return (
            <li key={i} className="rounded-xl p-4 space-y-3" style={lead ? { ...sub, border: '2px solid #ffb224' } : sub}>
              <div className="flex gap-2 items-center">
                <Input value={p.name} onChange={(v) => edit(i, { name: v.slice(0, 40) })} label={t(`Name of player ${i + 1}`, `Naam van speler ${i + 1}`)} />
                {players.length > 1 && <button type="button" onClick={() => change(players.filter((_, k) => k !== i))} aria-label={t(`Remove ${p.name}`, `${p.name} weghalen`)} className="w-9 h-9 flex-none rounded-full text-white">×</button>}
              </div>
              <div className="flex items-center justify-between gap-2">
                <button type="button" onClick={() => edit(i, { score: p.score - by })} aria-label={`${p.name} -${by}`} className="w-14 h-14 rounded-full text-2xl text-white" style={sub}>−</button>
                <strong className="text-4xl text-white" style={{ fontVariantNumeric: 'tabular-nums' }}>{p.score}</strong>
                <button type="button" onClick={() => edit(i, { score: p.score + by })} aria-label={`${p.name} +${by}`} className="w-14 h-14 rounded-full text-2xl font-bold" style={{ background: '#ffb224', color: '#0b0f19' }}>+</button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => change([...players, { name: `${t('Player', 'Speler')} ${players.length + 1}`, score: 0 }])} disabled={players.length >= 20} testid="score-add">{t('Add a player', 'Speler toevoegen')}</Btn>
        <Btn variant="secondary" onClick={() => change(players.map((p) => ({ ...p, score: 0 })))} testid="score-reset">{t('Back to zero', 'Terug naar nul')}</Btn>
      </div>
      <Note>{t('The score is in the address of this page, so it is still there after a refresh.', 'De stand zit in het adres van deze pagina, dus ze staat er nog als je ververst.')}</Note>
    </div>
  );
};

/* ================= Read aloud ================= */
export const ReadAloud = () => {
  const t = useT();
  const lang = useLang();
  const synth = window.speechSynthesis;
  const [voices, setVoices] = useState([]);
  const [voice, setVoice] = useState('');
  const [text, setText] = useState(() => t('Hello! Type or paste a text and I will read it to you.', 'Hallo! Typ of plak een tekst en ik lees hem voor.'));
  const [rate, setRate] = useState('1');
  const [state, setState] = useState('off');
  const run = useRef(0);
  useEffect(() => {
    if (!synth) return undefined;
    // Only voices on the device itself: others send the text to the maker of the browser.
    const load = () => setVoices(synth.getVoices().filter((v) => v.localService).sort((a, b) => b.lang.startsWith(lang) - a.lang.startsWith(lang) || a.lang.localeCompare(b.lang)));
    load();
    synth.addEventListener?.('voiceschanged', load);
    return () => { synth.removeEventListener?.('voiceschanged', load); run.current += 1; synth.cancel(); };
  }, [synth, lang]);
  const chosen = voices.find((v) => v.voiceURI === voice) || voices[0];
  const play = () => {
    synth.cancel();
    run.current += 1;
    const mine = run.current;
    // Some browsers stop halfway through a long text, so it is read in sentences.
    const parts = (text.match(/[^.!?\n]+[.!?]*\n*/g) || []).flatMap((s) => s.match(/.{1,200}(?:\s|$)|.{1,200}/gs) || []).filter((s) => s.trim());
    const next = (i) => {
      if (run.current !== mine) return;
      if (i >= parts.length) { setState('off'); return; }
      const u = new SpeechSynthesisUtterance(parts[i]);
      u.voice = chosen; u.lang = chosen.lang; u.rate = Number(rate);
      u.onend = () => next(i + 1);
      u.onerror = () => { if (run.current === mine) setState('off'); };
      synth.speak(u);
    };
    setState('on');
    next(0);
  };
  const stop = () => { run.current += 1; synth.cancel(); setState('off'); };
  if (!synth) return <Note>{t('Your browser can not read texts aloud.', 'Je browser kan geen tekst voorlezen.')}</Note>;
  return (
    <div className="space-y-5">
      <Labeled label={t('Text', 'Tekst')}><TextArea value={text} onChange={setText} rows={8} testid="read-text" /></Labeled>
      {voices.length === 0 ? <Note>{t('There is no voice on this device. You can add one in the settings of your device, under speech or language.', 'Er staat geen stem op dit toestel. Je kunt er een toevoegen in de instellingen van je toestel, bij spraak of taal.')}</Note> : (
        <>
          <Drop label={t('Voice', 'Stem')} value={chosen.voiceURI} onChange={setVoice} options={voices.map((v) => [v.voiceURI, `${v.name} (${v.lang})`])} testid="read-voice" />
          {!chosen.lang.startsWith(lang) && <Note>{t('There is no English voice on this device, so it will sound odd.', 'Er staat geen Nederlandse stem op dit toestel, dus het zal vreemd klinken.')}</Note>}
          <Choice label={t('Speed', 'Tempo')} value={rate} onChange={setRate} options={[['0.75', t('Slow', 'Traag')], ['1', t('Normal', 'Gewoon')], ['1.25', t('Quick', 'Vlot')], ['1.6', t('Fast', 'Snel')]]} />
          <Btn onClick={state === 'on' ? stop : play} disabled={!text.trim()} testid="read-play">{state === 'on' ? 'Stop' : t('Read aloud', 'Lees voor')}</Btn>
        </>
      )}
      <Note>{t('Your device reads the text itself, so it is not sent anywhere.', 'Je toestel leest de tekst zelf voor, dus hij wordt nergens naartoe gestuurd.')}</Note>
    </div>
  );
};
