import React, { useState, useMemo } from 'react';
import { Field, TextArea, Input, Btn, Output, CopyBtn, Label, sub } from '../ui';
import { useT } from '../../lib/i18n';

export const RegexTester = () => {
  const t = useT();
  const [pattern, setPattern] = useState('\\b\\w+@\\w+\\.\\w+\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Contact ada@127.be or alan@dev.io today.');
  const { matches, error } = useMemo(() => {
    try { const re = new RegExp(pattern, flags); const m = [...text.matchAll(new RegExp(pattern, flags.includes('g') ? flags : flags + 'g'))].map((x) => x[0]); return { matches: m, error: null }; }
    catch (e) { return { matches: [], error: e.message }; }
  }, [pattern, flags, text]);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2"><Field label="Pattern"><Input value={pattern} onChange={setPattern} testid="regex-pattern" /></Field></div>
        <Field label="Flags"><Input value={flags} onChange={setFlags} testid="regex-flags" /></Field>
      </div>
      <Field label="Test string"><TextArea value={text} onChange={setText} testid="regex-text" /></Field>
      <div className="rounded-xl p-4 flex items-start justify-between gap-3" style={sub}>
        {error ? <p className="text-red-300 text-sm">{error}</p> : <p className="text-sm text-white" data-testid="regex-count">{t(`${matches.length} match(es): `, `${matches.length} gevonden: `)}<span className="text-[#cfe1ff]">{matches.join(', ')}</span></p>}
        {!error && matches.length > 0 && <CopyBtn text={matches.join('\n')} testid="regex-copy" />}
      </div>
    </div>
  );
};

export const UnixTimestamp = () => {
  const [ts, setTs] = useState(Math.floor(Date.now() / 1000).toString());
  const [dt, setDt] = useState(new Date().toISOString().slice(0, 19));
  const fromTs = useMemo(() => { const n = parseInt(ts, 10); return isNaN(n) ? '—' : new Date(n * 1000).toUTCString(); }, [ts]);
  const toTs = useMemo(() => { const d = new Date(/(Z|[+-]\d\d:?\d\d)$/.test(dt) ? dt : `${dt}Z`); return isNaN(d.getTime()) ? '—' : Math.floor(d.getTime() / 1000); }, [dt]);
  return (
    <div className="space-y-4">
      <Field label="Unix timestamp (seconds)"><Input value={ts} onChange={setTs} testid="ts-input" /></Field>
      <div className="rounded-xl p-4 flex justify-between items-center gap-3" style={sub}><p className="text-sm text-[#cfe1ff]" data-testid="ts-date">{fromTs}</p><CopyBtn text={String(fromTs)} testid="ts-date-copy" /></div>
      <Field label="Date/time (ISO, UTC)"><Input value={dt} onChange={setDt} testid="date-input" /></Field>
      <div className="rounded-xl p-4 flex justify-between items-center gap-3" style={sub}><p className="text-sm text-[#cfe1ff]" data-testid="date-ts">{toTs}</p><div className="flex gap-2"><CopyBtn text={String(toTs)} testid="date-ts-copy" /><Btn variant="secondary" onClick={() => setTs(Math.floor(Date.now() / 1000).toString())}>Now</Btn></div></div>
    </div>
  );
};

const cronExplainNl = (expr) => {
  const p = expr.trim().split(/\s+/);
  if (p.length !== 5) return 'Vul 5 velden in: minuut, uur, dag van de maand, maand, dag van de week';
  const f = (v, all, one) => (v === '*' ? all : `${one} ${v}`);
  return `Loopt: ${f(p[0], 'elke minuut', 'minuut')}, ${f(p[1], 'elk uur', 'uur')}, ${f(p[2], 'elke dag', 'dag')}, ${f(p[3], 'elke maand', 'maand')}, ${f(p[4], 'elke weekdag', 'weekdag')}.`;
};
const CRON_NL = { 'Every minute': 'Elke minuut', 'Every 5 min': 'Elke 5 minuten', Hourly: 'Elk uur', 'Daily midnight': 'Elke dag om middernacht', 'Weekly Mon 9am': 'Elke maandag om 9 uur' };
const cronExplain = (expr) => {
  const p = expr.trim().split(/\s+/);
  if (p.length !== 5) return 'Enter 5 fields: minute hour day-of-month month day-of-week';
  const [m, h, dom, mon, dow] = p;
  const f = (v, name) => v === '*' ? `every ${name}` : `at ${name} ${v}`;
  return `Runs ${f(m, 'minute')}, ${f(h, 'hour')}, ${dom === '*' ? 'every day' : 'day ' + dom}, ${mon === '*' ? 'every month' : 'month ' + mon}, ${dow === '*' ? 'every weekday' : 'weekday ' + dow}.`;
};
export const CronGenerator = () => {
  const t = useT();
  const [expr, setExpr] = useState('*/5 * * * *');
  const presets = { 'Every minute': '* * * * *', 'Every 5 min': '*/5 * * * *', 'Hourly': '0 * * * *', 'Daily midnight': '0 0 * * *', 'Weekly Mon 9am': '0 9 * * 1' };
  return (
    <div className="space-y-4">
      <Field label="Cron expression"><Input value={expr} onChange={setExpr} testid="cron-input" /></Field>
      <div className="rounded-xl p-4 flex items-center justify-between gap-3" style={sub}><p className="text-sm text-[#cfe1ff]" data-testid="cron-explain">{t(cronExplain(expr), cronExplainNl(expr))}</p><CopyBtn text={expr} testid="cron-copy" /></div>
      <div className="flex flex-wrap gap-2">{Object.entries(presets).map(([k, v]) => <button key={k} onClick={() => setExpr(v)} className="px-3 py-2 rounded-full text-xs text-white" style={sub}>{t(k, CRON_NL[k])}</button>)}</div>
    </div>
  );
};
