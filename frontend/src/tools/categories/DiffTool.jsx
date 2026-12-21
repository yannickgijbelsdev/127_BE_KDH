import React, { useMemo, useState } from 'react';
import { diffLines, diffWordsWithSpace } from 'diff';
import { Labeled, Note, TextArea, sub } from '../ui';
import { useT } from '../../lib/i18n';

const ADD = { background: '#14532d', color: '#fff' };
const DEL = { background: '#7a1f1f', color: '#fff', textDecoration: 'line-through' };

export const TextDiff = () => {
  const t = useT();
  const [a, setA] = useState(t('The quick brown fox\njumps over the dog.', 'De snelle bruine vos\nspringt over de hond.'));
  const [b, setB] = useState(t('The quick red fox\njumps over the lazy dog.', 'De snelle rode vos\nspringt over de luie hond.'));
  // Word by word for ordinary texts; per line for long ones, which stays fast.
  const parts = useMemo(() => {
    const opts = { timeout: 1500 };
    return (a.length + b.length < 40000 && diffWordsWithSpace(a, b, opts)) || diffLines(a, b, opts);
  }, [a, b]);
  const added = parts?.filter((p) => p.added).length; const removed = parts?.filter((p) => p.removed).length;
  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <Labeled label={t('First text', 'Eerste tekst')}><TextArea value={a} onChange={setA} testid="diff-a" /></Labeled>
        <Labeled label={t('Second text', 'Tweede tekst')}><TextArea value={b} onChange={setB} testid="diff-b" /></Labeled>
      </div>
      {!parts ? <Note>{t('These texts differ too much to compare quickly.', 'Deze teksten verschillen te veel om snel te vergelijken.')}</Note> : (
        <>
          <p className="text-sm text-white" data-testid="diff-count">{a === b ? t('The texts are the same.', 'De teksten zijn gelijk.') : `${added} ${t('added', 'toegevoegd')}, ${removed} ${t('removed', 'verwijderd')}`}</p>
          <pre className="rounded-xl p-4 text-sm font-mono text-white whitespace-pre-wrap break-words overflow-auto" style={{ ...sub, maxHeight: 480 }} data-testid="diff-out">
            {parts.map((p, i) => (p.added ? <ins key={i} style={{ ...ADD, textDecoration: 'none' }}>{p.value}</ins> : p.removed ? <del key={i} style={DEL}>{p.value}</del> : <span key={i}>{p.value}</span>))}
          </pre>
        </>
      )}
    </div>
  );
};
