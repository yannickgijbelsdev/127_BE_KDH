import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Btn, Choice, CopyBtn, Input, Labeled, LinkLife, Note, Stat, TextArea, sub } from '../ui';
import { useLang, useT } from '../../lib/i18n';
import { useFinished } from '../../account/finished';
import { randomInt, shuffle } from '../../lib/random';
import { linkWith, readLink } from '../../lib/shareState';
import { drawNames, makeTeams, readNames } from '../logic/draw';
import { WORDS } from '../logic/words';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= Decision wheel ================= */
const SLICES = [['#ffb224', '#0b0f19'], ['#f7f9fd', '#0b0f19'], ['#33415f', '#f7f9fd'], ['#8ab4f8', '#0b0f19']];
const sliceColor = (i, n) => (i === n - 1 && n > 1 && n % SLICES.length === 1 ? SLICES[2] : SLICES[i % SLICES.length]);
const at = (deg, r) => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];

export const DecisionWheel = () => {
  const t = useT();
  const [text, setText] = useState(() => {
    const shared = readLink('wheel');
    if (Array.isArray(shared)) return shared.map(String).join('\n').slice(0, 5000);
    return t('Pizza\nPasta\nTacos\nSushi\nFries\nSalad', 'Pizza\nPasta\nTaco\'s\nSushi\nFrietjes\nSalade');
  });
  const items = useMemo(() => text.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 100), [text]);
  const [turn, setTurn] = useState(0);
  const [winner, setWinner] = useState(null);
  const [spinning, setSpinning] = useState(false);
  useFinished(!spinning && winner, true);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const n = items.length;
  const step = 360 / (n || 1);

  const spin = () => {
    if (spinning || n < 2) return;
    const win = randomInt(n);
    // The pointer is at the top. Stop somewhere inside the winning slice, never on its edge.
    const inside = (0.12 + (randomInt(1000) / 1000) * 0.76) * step;
    const goal = (360 - (win * step + inside)) % 360;
    const ms = calm() ? 0 : 5000;
    setWinner(null); setSpinning(true);
    setTurn((r) => r + (ms ? 360 * 6 : 360) + ((goal - (r % 360) + 360) % 360));
    timer.current = setTimeout(() => { setSpinning(false); setWinner(items[win]); }, ms);
  };
  const remove = () => {
    const lines = text.split('\n');
    const i = lines.findIndex((s) => s.trim() === winner);
    setText(lines.filter((_, k) => k !== i).join('\n')); setWinner(null);
  };
  const size = n > 40 ? 5 : n > 20 ? 7 : n > 12 ? 9 : 11;

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <div className="space-y-4">
        <div className="relative mx-auto" style={{ maxWidth: 420 }}>
          <svg viewBox="-110 -112 220 222" className="w-full block" aria-hidden="true">
            <g style={{ transform: `rotate(${turn}deg)`, transformOrigin: '0 0', transition: spinning ? 'transform 5s cubic-bezier(.12,.75,.12,1)' : 'none' }}>
              {n === 0 && <circle r="100" fill="#33415f" />}
              {items.map((name, i) => {
                const [bg, fg] = sliceColor(i, n);
                const [x1, y1] = at(i * step, 100); const [x2, y2] = at((i + 1) * step, 100);
                const label = name.length > 16 ? `${name.slice(0, 15)}…` : name;
                return (
                  <g key={`${i}-${name}`}>
                    {n === 1 ? <circle r="100" fill={bg} /> : <path d={`M0 0L${x1} ${y1}A100 100 0 ${step > 180 ? 1 : 0} 1 ${x2} ${y2}Z`} fill={bg} />}
                    <text transform={`rotate(${(i + 0.5) * step - 90}) translate(94 0)`} textAnchor="end" dominantBaseline="central" fontSize={size} fontWeight="600" fill={fg}>{label}</text>
                  </g>
                );
              })}
              <circle r="14" fill="#0b0f19" />
            </g>
            <path d="M-9 -112H9L0 -92Z" fill="#fff" stroke="#0b0f19" strokeWidth="2" />
          </svg>
        </div>
        <div className="flex justify-center"><Btn onClick={spin} disabled={spinning || n < 2} testid="wheel-spin">{spinning ? t('Spinning…', 'Draait…') : t('Spin the wheel', 'Draai aan het rad')}</Btn></div>
      </div>
      <div className="space-y-4">
        <div aria-live="assertive">
          {winner !== null && (
            <div className="rounded-xl p-5" style={{ background: '#ffb224', color: '#0b0f19' }}>
              <p className="text-sm font-medium">{t('The wheel chose', 'Het rad kiest')}</p>
              <p className="text-2xl font-semibold break-words" data-testid="wheel-winner">{winner}</p>
              <button type="button" onClick={remove} className="mt-2 text-sm underline font-medium" data-testid="wheel-remove">{t('Take it off the wheel', 'Haal van het rad')}</button>
            </div>
          )}
        </div>
        <Labeled label={t('One choice per line', 'Eén keuze per regel')}><TextArea value={text} onChange={(v) => { setText(v); setWinner(null); }} rows={9} testid="wheel-items" /></Labeled>
        <div className="flex flex-wrap items-center gap-3">
          <CopyBtn text={linkWith('wheel', items)} label={t('Copy a link to this wheel', 'Kopieer een link naar dit rad')} testid="wheel-link" />
          <button type="button" className="text-sm text-white text-opacity-70 underline" onClick={() => setText((x) => shuffle(x.split('\n').filter((s) => s.trim())).join('\n'))}>{t('Shuffle', 'Schudden')}</button>
        </div>
        <LinkLife />
        {n < 2 && <Note>{t('Add at least two choices.', 'Voeg minstens twee keuzes toe.')}</Note>}
      </div>
    </div>
  );
};

/* ================= Dice, coin, random number ================= */
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const Die = ({ value, sides }) => (
  <svg viewBox="0 0 60 60" width="64" height="64" role="img" aria-label={String(value)}>
    <rect width="60" height="60" rx="12" fill="#f7f9fd" />
    {sides === 6
      ? PIPS[value].map((p) => <circle key={p} cx={15 + (p % 3) * 15} cy={15 + Math.floor(p / 3) * 15} r="5" fill="#0b0f19" />)
      : <text x="30" y="31" textAnchor="middle" dominantBaseline="central" fontSize="24" fontWeight="700" fill="#0b0f19">{value}</text>}
  </svg>
);

export const DiceCoin = () => {
  const t = useT();
  const [mode, setMode] = useState('dice');
  const [count, setCount] = useState('2');
  const [sides, setSides] = useState('6');
  const [dice, setDice] = useState([]);
  const [flips, setFlips] = useState([]);
  const [lo, setLo] = useState('1'); const [hi, setHi] = useState('100');
  const [numbers, setNumbers] = useState([]);
  const thrown = { dice, coin: flips, number: numbers }[mode];
  useFinished(thrown.length > 0 && thrown, true);
  const a = Number(lo); const b = Number(hi);
  const range = lo.trim() !== '' && hi.trim() !== '' && Number.isSafeInteger(a) && Number.isSafeInteger(b) && b > a && b - a < 2 ** 32 - 1;
  const heads = flips.filter(Boolean).length;
  return (
    <div className="space-y-5">
      <Choice label={t('What to throw', 'Wat wil je gooien')} value={mode} onChange={setMode} testid="dice-mode" options={[['dice', t('Dice', 'Dobbelstenen')], ['coin', t('Coin', 'Munt')], ['number', t('Number', 'Getal')]]} />
      {mode === 'dice' && (
        <>
          <div className="space-y-3">
            <Choice label={t('Number of dice', 'Aantal dobbelstenen')} value={count} onChange={setCount} options={['1', '2', '3', '4', '5', '6'].map((x) => [x, x])} />
            <Choice label={t('Sides', 'Zijden')} value={sides} onChange={(s) => { setSides(s); setDice([]); }} options={['4', '6', '8', '10', '12', '20'].map((x) => [x, `D${x}`])} />
          </div>
          <Btn testid="dice-roll" onClick={() => setDice(Array.from({ length: +count }, () => randomInt(+sides) + 1))}>{t('Roll', 'Gooi')}</Btn>
          <div aria-live="polite" className="space-y-3">
            {dice.length > 0 && <><div className="flex flex-wrap gap-3" data-testid="dice-result">{dice.map((d, i) => <Die key={i} value={d} sides={+sides} />)}</div><Stat big label={t('Total', 'Totaal')} value={dice.reduce((x, y) => x + y, 0)} testid="dice-total" /></>}
          </div>
        </>
      )}
      {mode === 'coin' && (
        <>
          <Btn testid="coin-flip" onClick={() => setFlips((f) => [randomInt(2) === 0, ...f])}>{t('Flip the coin', 'Gooi de munt op')}</Btn>
          <div aria-live="polite">
            {flips.length > 0 && (
              <div className="grid sm:grid-cols-3 gap-3">
                <Stat big label={t('Result', 'Resultaat')} value={flips[0] ? t('Heads', 'Kop') : t('Tails', 'Munt')} testid="coin-result" />
                <Stat big label={t('Heads', 'Kop')} value={heads} />
                <Stat big label={t('Tails', 'Munt')} value={flips.length - heads} />
              </div>
            )}
          </div>
        </>
      )}
      {mode === 'number' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <Labeled label={t('From', 'Van')}><Input value={lo} onChange={setLo} testid="num-lo" /></Labeled>
            <Labeled label={t('Up to and including', 'Tot en met')}><Input value={hi} onChange={setHi} testid="num-hi" /></Labeled>
          </div>
          <Btn testid="num-pick" disabled={!range} onClick={() => setNumbers((l) => [a + randomInt(b - a + 1), ...l].slice(0, 20))}>{t('Pick a number', 'Kies een getal')}</Btn>
          <div aria-live="polite">
            {numbers.length > 0 && <Stat big label={t('Number', 'Getal')} value={numbers[0]} testid="num-out" />}
          </div>
          {numbers.length > 1 && <Note>{t('Before that:', 'Daarvoor:')} {numbers.slice(1).join(', ')}</Note>}
        </>
      )}
    </div>
  );
};

/* ================= Reaction test ================= */
const ROUNDS = 5;
export const ReactionTest = () => {
  const t = useT();
  const [state, setState] = useState('idle'); // idle, wait, go, early, hit, done
  const [times, setTimes] = useState([]);
  useFinished(state === 'done' && times);
  const since = useRef(0);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const wait = () => {
    setState('wait');
    timer.current = setTimeout(() => {
      setState('go');
      // Start counting once the colour is really on the screen.
      requestAnimationFrame(() => requestAnimationFrame((ts) => { since.current = Math.max(ts, performance.now()); }));
    }, 1200 + randomInt(2800));
  };
  const press = () => {
    if (state === 'wait') { clearTimeout(timer.current); setState('early'); return; }
    if (state === 'go') {
      if (!since.current) return;
      const ms = Math.round(performance.now() - since.current);
      since.current = 0;
      const all = [...times, ms];
      setTimes(all);
      setState(all.length >= ROUNDS ? 'done' : 'hit');
      return;
    }
    if (state === 'done' || state === 'idle') setTimes([]);
    wait();
  };
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  const text = {
    idle: [t('Click to start', 'Klik om te starten'), t('Click as soon as the block turns amber. You get five turns.', 'Klik zodra het vlak oranje wordt. Je krijgt vijf beurten.')],
    wait: [t('Wait for amber…', 'Wacht op oranje…'), ''],
    go: [t('Click!', 'Klik!'), ''],
    early: [t('Too early', 'Te vroeg'), t('Click to try this turn again.', 'Klik om deze beurt opnieuw te doen.')],
    hit: [`${times[times.length - 1]} ms`, `${t('Turn', 'Beurt')} ${times.length} ${t('of', 'van')} ${ROUNDS}. ${t('Click for the next one.', 'Klik voor de volgende.')}`],
    done: [`${avg} ms`, t('Your average. Click to play again.', 'Je gemiddelde. Klik om opnieuw te spelen.')],
  }[state];
  const amber = state === 'go';
  return (
    <div className="space-y-4">
      <button type="button" onPointerDown={(e) => { e.preventDefault(); press(); }} onKeyDown={(e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); press(); } }}
        data-testid="react-pad" data-state={state} className="w-full rounded-xl grid place-content-center text-center p-6 select-none"
        style={{ height: 300, background: amber ? '#ffb224' : state === 'early' ? '#7a1f1f' : '#1a2132', color: amber ? '#0b0f19' : '#fff', touchAction: 'manipulation' }}>
        <span className="text-3xl sm:text-4xl font-semibold" data-testid="react-text">{text[0]}</span>
        <span className="mt-3 text-sm">{text[1]}</span>
      </button>
      {times.length > 0 && <div className="grid grid-cols-3 gap-3"><Stat label={t('Average', 'Gemiddeld')} value={`${avg} ms`} /><Stat label={t('Fastest', 'Snelste')} value={`${Math.min(...times)} ms`} /><Stat label={t('Turns', 'Beurten')} value={times.join(', ')} testid="react-times" /></div>}
      <Note>{t('Your screen, mouse and browser add a few milliseconds, so compare scores on the same device.', 'Je scherm, muis en browser tellen een paar milliseconden mee. Vergelijk scores dus op hetzelfde toestel.')}</Note>
    </div>
  );
};

/* ================= Typing test ================= */
const makeText = (lang) => Array.from({ length: 260 }, () => WORDS[lang][randomInt(WORDS[lang].length)]);

export const TypingTest = () => {
  const t = useT();
  const page = useLang();
  const [lang, setLang] = useState(page);
  const [secs, setSecs] = useState('60');
  const [words, setWords] = useState(() => makeText(page));
  const [typed, setTyped] = useState([]); // finished words
  const [cur, setCur] = useState('');
  const [end, setEnd] = useState(null);
  const [left, setLeft] = useState(60);
  const [over, setOver] = useState(false);
  useFinished(over && typed.length > 0 && typed);
  const input = useRef(null);
  const here = useRef(null);
  const box = useRef(null);

  const reset = (l = lang, s = secs) => { setWords(makeText(l)); setTyped([]); setCur(''); setEnd(null); setLeft(+s); setOver(false); setTimeout(() => input.current?.focus(), 0); };
  useEffect(() => {
    if (!end) return undefined;
    const id = setInterval(() => {
      const s = Math.max(0, (end - Date.now()) / 1000);
      setLeft(Math.ceil(s));
      if (!s) { setEnd(null); setOver(true); }
    }, 100);
    return () => clearInterval(id);
  }, [end]);
  useEffect(() => { if (here.current && box.current) box.current.scrollTop = here.current.offsetTop - box.current.offsetTop - 34; }, [typed.length]);

  const onType = (v) => {
    if (over) return;
    if (!end && v.trim()) setEnd(Date.now() + secs * 1000);
    if (/\s$/.test(v)) {
      if (v.trim()) { setTyped((w) => [...w, v.trim()]); }
      setCur('');
    } else setCur(v);
  };
  // Only words that are right count, each with its space. A word is five characters, the usual measure.
  const good = typed.reduce((n, w, i) => n + (w === words[i] ? w.length + 1 : 0), 0);
  const all = typed.reduce((n, w) => n + w.length + 1, 0);
  const passed = over ? +secs : Math.max(1, secs - left);
  const wpm = Math.round((good / 5) / (passed / 60));
  const accuracy = all ? Math.round((good / all) * 100) : 100;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Choice label={t('Language of the words', 'Taal van de woorden')} value={lang} onChange={(l) => { setLang(l); reset(l); }} options={[['nl', 'Nederlands'], ['en', 'English']]} />
        <Choice label={t('Duration', 'Duur')} value={secs} onChange={(s) => { setSecs(s); reset(lang, s); }} options={[['30', '30 s'], ['60', '60 s'], ['120', '2 min']]} />
      </div>
      {over ? (
        <div className="grid sm:grid-cols-3 gap-3" aria-live="polite">
          <Stat big label={t('Words per minute', 'Woorden per minuut')} value={wpm} testid="type-wpm" />
          <Stat big label={t('Accuracy', 'Nauwkeurigheid')} value={`${accuracy}%`} />
          <Stat big label={t('Keystrokes per minute', 'Aanslagen per minuut')} value={Math.round(good / (secs / 60))} />
        </div>
      ) : (
        <>
          <div ref={box} onClick={() => input.current?.focus()} className="rounded-xl p-5 text-lg overflow-hidden cursor-text" style={{ ...sub, height: 146, lineHeight: '34px' }} data-testid="type-words">
            {words.map((w, i) => {
              const mine = i < typed.length ? typed[i] : i === typed.length ? cur : null;
              const state = mine === null ? 'rgba(255,255,255,.6)' : i < typed.length ? (mine === w ? '#4ade80' : '#fca5a5') : w.startsWith(mine) ? '#fff' : '#fca5a5';
              return <span key={i} ref={i === typed.length ? here : null} style={{ color: state, textDecoration: i === typed.length ? 'underline' : 'none', textDecorationColor: '#ffb224', textUnderlineOffset: 6 }}>{w}</span>;
            }).flatMap((x) => [x, ' '])}
          </div>
          <input ref={input} value={cur} onChange={(e) => onType(e.target.value)} data-testid="type-input" aria-label={t('Type the words here', 'Typ hier de woorden')} placeholder={t('Type the words here. The clock starts with your first letter.', 'Typ hier de woorden. De klok start bij je eerste letter.')}
            autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} className="w-full rounded-full px-5 py-3 text-white outline-none focus:ring-2 focus:ring-[#8ab4f8]" style={sub} />
          <div className="grid grid-cols-3 gap-3"><Stat label={t('Seconds left', 'Seconden over')} value={left} testid="type-left" /><Stat label={t('Words per minute', 'Woorden per minuut')} value={typed.length ? wpm : '–'} /><Stat label={t('Accuracy', 'Nauwkeurigheid')} value={`${accuracy}%`} /></div>
        </>
      )}
      <Btn variant={over ? 'primary' : 'secondary'} onClick={() => reset()} testid="type-reset">{t('Try again', 'Opnieuw')}</Btn>
    </div>
  );
};

/* ================= Secret Santa ================= */
const Reveal = ({ draw, onClose }) => {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <div className="py-6 text-center space-y-5" data-testid="santa-reveal">
      <p className="text-2xl sm:text-3xl font-semibold text-white">{t(`Hi ${draw.from}!`, `Dag ${draw.from}!`)}</p>
      <p className="text-white text-opacity-80">{draw.event ? t(`The names for ${draw.event} are drawn.`, `De lootjes voor ${draw.event} zijn getrokken.`) : t('The names are drawn.', 'De lootjes zijn getrokken.')}</p>
      {open ? (
        <div className="rounded-xl p-6 mx-auto" style={{ background: '#ffb224', color: '#0b0f19', maxWidth: 420 }}>
          <p className="text-sm font-medium">{t('You buy a present for', 'Jij koopt een cadeau voor')}</p>
          <p className="text-3xl font-semibold break-words mt-1" data-testid="santa-to">{draw.to}</p>
          {draw.budget && <p className="mt-2 text-sm font-medium">{t('Budget:', 'Budget:')} {draw.budget}</p>}
        </div>
      ) : <Btn onClick={() => setOpen(true)} testid="santa-open">{t('Show who I drew', 'Toon wie ik trok')}</Btn>}
      <div><button type="button" onClick={onClose} className="text-sm text-white text-opacity-70 underline">{t('Make your own draw', 'Zelf lootjes trekken')}</button></div>
    </div>
  );
};

const readDraw = () => {
  const d = readLink('draw');
  return Array.isArray(d) && d.length >= 2 ? { from: String(d[0]).slice(0, 80), to: String(d[1]).slice(0, 80), event: String(d[2] || '').slice(0, 80), budget: String(d[3] || '').slice(0, 40) } : null;
};

export const SecretSanta = () => {
  const t = useT();
  const [mine, setMine] = useState(readDraw);
  const [text, setText] = useState('');
  const [rules, setRules] = useState('');
  const [event, setEvent] = useState('');
  const [budget, setBudget] = useState('');
  const [pairs, setPairs] = useState(null);
  const [error, setError] = useState('');
  useFinished(pairs);
  useEffect(() => {
    const onHash = () => setMine(readDraw());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  if (mine) return <Reveal key={mine.from} draw={mine} onClose={() => { window.history.replaceState(null, '', window.location.pathname); setMine(null); }} />;

  const names = readNames(text);
  const draw = () => {
    const known = new Map(names.map((n) => [n.toLowerCase(), n]));
    const couples = [];
    for (const line of rules.split('\n').filter((l) => l.trim())) {
      const two = line.split(/\s*[,&+]\s*|\s+-\s+/).map((s) => known.get(s.trim().toLowerCase()));
      if (two.length !== 2 || !two[0] || !two[1]) { setError(t(`We can't read this line: "${line.trim()}". Write two names from the list with a comma between them.`, `Deze regel begrijpen we niet: "${line.trim()}". Zet twee namen uit de lijst met een komma ertussen.`)); return; }
      couples.push(two);
    }
    const result = drawNames(names, (a, b) => couples.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), shuffle);
    setError(result ? '' : t('With these exceptions no draw is possible. Remove one or add more people.', 'Met deze uitzonderingen lukt het niet. Haal er een weg of voeg meer mensen toe.'));
    setPairs(result);
  };
  const linkOf = ([a, b]) => linkWith('draw', [a, b, event.trim(), budget.trim()]);
  const message = (p) => t(`Hi ${p[0]}! Open this link to see who you drew: `, `Dag ${p[0]}! Open deze link om te zien wie je trok: `) + linkOf(p);
  return (
    <div className="space-y-5">
      {!pairs ? (
        <>
          <Labeled label={t('Everyone who takes part, one name per line', 'Iedereen die meedoet, één naam per regel')} hint={names.length ? `${names.length} ${t('people', 'mensen')}` : null}><TextArea value={text} onChange={setText} rows={7} placeholder={'An\nBob\nCas'} testid="santa-names" /></Labeled>
          <Labeled label={t('Who must not draw each other? One pair per line (optional)', 'Wie mag elkaar niet trekken? Eén koppel per regel (mag leeg)')}><TextArea value={rules} onChange={setRules} rows={2} placeholder="An, Bob" testid="santa-rules" /></Labeled>
          <div className="grid sm:grid-cols-2 gap-4">
            <Labeled label={t('Occasion (optional)', 'Gelegenheid (mag leeg)')}><Input value={event} onChange={setEvent} placeholder={t('Christmas', 'Kerstmis')} testid="santa-event" /></Labeled>
            <Labeled label={t('Budget (optional)', 'Budget (mag leeg)')}><Input value={budget} onChange={setBudget} placeholder="€ 20" testid="santa-budget" /></Labeled>
          </div>
          {error && <p className="text-red-300 text-sm" role="alert" data-testid="santa-error">{error}</p>}
          <Btn onClick={draw} disabled={names.length < 3} testid="santa-draw">{t('Draw names', 'Trek de lootjes')}</Btn>
          {names.length < 3 && <Note>{t('You need at least three names.', 'Je hebt minstens drie namen nodig.')}</Note>}
        </>
      ) : (
        <>
          <Note>{t('Done! Send everyone their own link. It shows only who that person drew. Close this page and the draw is gone, so copy the links first.', 'Klaar! Stuur iedereen zijn eigen link. Die toont alleen wie die persoon trok. Als je deze pagina sluit is de trekking weg, dus kopieer eerst de links.')}</Note>
          <LinkLife />
          <ul className="space-y-2" data-testid="santa-links">
            {pairs.map((p) => (
              <li key={p[0]} className="rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3" style={sub}>
                <span className="text-white font-medium break-words min-w-0">{p[0]}</span>
                <span className="flex flex-wrap items-center gap-2">
                  <CopyBtn text={message(p)} label={t('Copy message', 'Kopieer bericht')} testid="santa-copy" />
                  <a className="px-3 py-1.5 rounded-full text-xs text-white" style={sub} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(message(p))}`}>WhatsApp</a>
                </span>
              </li>
            ))}
          </ul>
          <Btn variant="secondary" onClick={() => setPairs(null)}>{t('Change or draw again', 'Aanpassen of opnieuw trekken')}</Btn>
        </>
      )}
    </div>
  );
};

/* ================= Teams ================= */
export const TeamMaker = () => {
  const t = useT();
  const [text, setText] = useState('');
  const [by, setBy] = useState('teams');
  const [n, setN] = useState('2');
  const [teams, setTeams] = useState(null);
  useFinished(teams, true);
  const names = readNames(text);
  const num = Math.floor(Number(n));
  const count = by === 'teams' ? num : Math.ceil(names.length / num);
  const ok = names.length >= 2 && num >= 1 && count >= 1 && count <= names.length;
  const title = (i) => `${t('Team', 'Team')} ${i + 1}`;
  return (
    <div className="space-y-5">
      <Labeled label={t('Names, one per line', 'Namen, één per regel')} hint={names.length ? `${names.length} ${t('names', 'namen')}` : null}><TextArea value={text} onChange={setText} rows={7} placeholder={'An\nBob\nCas\nDirk'} testid="team-names" /></Labeled>
      <div className="flex flex-wrap items-end gap-4">
        <Choice label={t('Split by', 'Verdelen op')} value={by} onChange={setBy} options={[['teams', t('Number of teams', 'Aantal teams')], ['size', t('People per team', 'Mensen per team')]]} />
        <div className="w-28"><Input value={n} onChange={setN} type="number" testid="team-n" label={by === 'teams' ? t('Number of teams', 'Aantal teams') : t('People per team', 'Mensen per team')} /></div>
      </div>
      <Btn onClick={() => setTeams(makeTeams(shuffle(names), count))} disabled={!ok} testid="team-make">{teams ? t('Shuffle again', 'Opnieuw schudden') : t('Make teams', 'Maak teams')}</Btn>
      {teams && (
        <div aria-live="polite" className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3" data-testid="team-out">
            {teams.map((team, i) => (
              <div key={i} className="rounded-xl p-4" style={sub}>
                <p className="font-semibold mb-2" style={{ color: '#ffb224' }}>{title(i)}</p>
                <ul className="text-white text-sm space-y-1">{team.map((x) => <li key={x} className="break-words">{x}</li>)}</ul>
              </div>
            ))}
          </div>
          <CopyBtn text={teams.map((team, i) => `${title(i)}: ${team.join(', ')}`).join('\n')} />
        </div>
      )}
    </div>
  );
};
