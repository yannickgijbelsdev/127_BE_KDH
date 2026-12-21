import React, { useState, useMemo } from 'react';
import { Field, TextArea, Btn, Output, CopyBtn, sub } from '../ui';
import { useT } from '../../lib/i18n';

const Wrap = ({ children }) => <div className="space-y-4">{children}</div>;

export const CaseConverter = () => {
  const [t, setT] = useState('Hello World Example');
  const words = t.trim().split(/[\s_-]+/).filter(Boolean);
  const cases = {
    'camelCase': words.map((w, i) => i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''),
    'PascalCase': words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''),
    'snake_case': words.map((w) => w.toLowerCase()).join('_'),
    'kebab-case': words.map((w) => w.toLowerCase()).join('-'),
    'CONSTANT_CASE': words.map((w) => w.toUpperCase()).join('_'),
    'Title Case': words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' '),
    'lower case': t.toLowerCase(), 'UPPER CASE': t.toUpperCase(),
  };
  return (
    <Wrap>
      <Field label="Text"><TextArea value={t} onChange={setT} rows={4} testid="case-input" /></Field>
      {Object.entries(cases).map(([k, v]) => (
        <div key={k} className="rounded-xl p-3 flex items-center justify-between gap-3" style={sub}>
          <div className="min-w-0"><p className="text-xs text-white text-opacity-60">{k}</p><p className="text-sm text-[#cfe1ff] break-all" data-testid={`case-${k}`}>{v}</p></div><CopyBtn text={v} />
        </div>
      ))}
    </Wrap>
  );
};

export const RemoveDuplicateLines = () => {
  const [t, setT] = useState('a\nb\na\nc\nb');
  const [out, setOut] = useState('');
  const run = () => setOut([...new Set(t.split(/\r?\n/))].join('\n'));
  return (
    <Wrap>
      <Field label="Input"><TextArea value={t} onChange={setT} testid="dup-input" /></Field>
      <div className="flex gap-3"><Btn onClick={run} testid="dup-run">Remove duplicates</Btn>{out && <CopyBtn text={out} />}</div>
      <Field label="Output"><Output value={out} testid="dup-output" /></Field>
    </Wrap>
  );
};

export const SortLines = () => {
  const [t, setT] = useState('banana\napple\ncherry');
  const [out, setOut] = useState('');
  const sort = (dir, num) => {
    let lines = t.split(/\r?\n/);
    lines.sort((a, b) => num ? parseFloat(a) - parseFloat(b) : a.localeCompare(b));
    if (dir === 'desc') lines.reverse();
    setOut(lines.join('\n'));
  };
  return (
    <Wrap>
      <Field label="Input"><TextArea value={t} onChange={setT} testid="sort-input" /></Field>
      <div className="flex flex-wrap gap-3"><Btn onClick={() => sort('asc')} testid="sort-asc">A → Z</Btn><Btn onClick={() => sort('desc')} variant="secondary">Z → A</Btn><Btn onClick={() => sort('asc', true)} variant="secondary">Numeric</Btn>{out && <CopyBtn text={out} />}</div>
      <Field label="Output"><Output value={out} testid="sort-output" /></Field>
    </Wrap>
  );
};

const WC_NL = { Words: 'Woorden', Characters: 'Tekens', 'Characters (no spaces)': 'Tekens zonder spaties', Lines: 'Regels', 'Reading time': 'Leestijd' };

export const WordCounter = () => {
  const tr = useT();
  const [t, setT] = useState('');
  const stats = useMemo(() => {
    const words = (t.trim().match(/\S+/g) || []).length;
    return { Words: words, Characters: t.length, 'Characters (no spaces)': t.replace(/\s/g, '').length, Lines: t ? t.split(/\r?\n/).length : 0, 'Reading time': `${Math.max(1, Math.ceil(words / 200))} min` };
  }, [t]);
  return (
    <Wrap>
      <Field label="Text"><TextArea value={t} onChange={setT} placeholder={tr('Start typing or paste text...', 'Begin te typen of plak tekst...')} testid="wc-input" /></Field>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {Object.entries(stats).map(([k, v]) => <div key={k} className="rounded-xl p-4" style={sub}><p className="text-2xl font-bold text-[#cfe1ff]" data-testid={`wc-${k}`}>{v}</p><p className="text-xs text-white text-opacity-60">{tr(k, WC_NL[k])}</p></div>)}
      </div>
    </Wrap>
  );
};
