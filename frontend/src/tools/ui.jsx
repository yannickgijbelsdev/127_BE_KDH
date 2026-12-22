import React, { useEffect, useState } from 'react';
import { Copy, Check, Clock, Infinity as Forever } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { word } from './labels';
import { timeLeft } from './logic/timeLeft';

export const card = {
  background: 'rgba(0, 0, 0, 0.5)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
};

export const sub = {
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
};

export const Label = ({ children }) => {
  const lang = useLang();
  return <label className="block text-sm text-white text-opacity-70 mb-2">{word(children, lang)}</label>;
};

export const TextArea = ({ value, onChange, placeholder, rows = 8, testid, readOnly }) => (
  <textarea
    data-testid={testid}
    value={value}
    onChange={onChange ? (e) => onChange(e.target.value) : undefined}
    placeholder={placeholder}
    rows={rows}
    readOnly={readOnly}
    spellCheck={false}
    className="w-full rounded-xl p-4 text-sm text-white font-mono outline-none resize-y focus:ring-2 focus:ring-[#8ab4f8]"
    style={sub}
  />
);

export const Input = ({ value, onChange, placeholder, testid, type = 'text', label, maxLength }) => (
  <input
    aria-label={label}
    data-testid={testid}
    type={type}
    maxLength={maxLength}
    readOnly={!onChange}
    value={value}
    onChange={onChange ? (e) => onChange(e.target.value) : undefined}
    placeholder={placeholder}
    className="w-full rounded-full px-5 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-[#8ab4f8]"
    style={{ ...sub, colorScheme: 'dark' }}
  />
);

export const Btn = ({ children, onClick, variant = 'primary', testid, type = 'button', disabled }) => {
  const lang = useLang();
  const styles =
    variant === 'primary'
      ? { background: 'rgba(150, 180, 255, 0.25)', border: '1px solid rgba(150, 180, 255, 0.15)', color: '#cfe1ff' }
      : { background: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.05)', color: '#fff' };
  return (
    <button
      type={type}
      data-testid={testid}
      onClick={onClick}
      disabled={disabled}
      className="px-6 py-3 rounded-full font-medium text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      style={styles}
      onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.2)')}
      onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
    >
      {word(children, lang)}
    </button>
  );
};

export const CopyBtn = ({ text, testid, label }) => {
  const [done, setDone] = useState(false);
  const t = useT();
  const copy = async () => {
    const value = text || '';
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement('textarea');
        ta.value = value; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
      }
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = value; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
      } catch (e2) {}
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <button
      type="button"
      data-copy
      data-testid={testid}
      onClick={copy}
      className="px-3 py-1.5 rounded-full text-xs text-white flex items-center gap-1.5 transition-all"
      style={sub}
    >
      {done ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
      {done ? t('Copied', 'Gekopieerd') : label || t('Copy', 'Kopieer')}
    </button>
  );
};

export const Output = ({ value, testid, error }) => (
  <div className="relative">
    {value && !error && (
      <div className="absolute top-2 right-2 z-10">
        <CopyBtn text={value} testid={testid ? `${testid}-copy` : undefined} />
      </div>
    )}
    <pre
      data-testid={testid}
      className={`w-full rounded-xl p-4 text-sm font-mono overflow-auto whitespace-pre-wrap break-words ${
        error ? 'text-red-300' : 'text-[#cfe1ff]'
      }`}
      style={{ ...sub, minHeight: '120px', maxHeight: '440px' }}
    >
      {value}
    </pre>
  </div>
);

export const Field = ({ label, children }) => (
  <div>
    {label && <Label>{label}</Label>}
    {children}
  </div>
);

/** A label that belongs to the one input inside it, so clicking it and screen readers find that input. */
export const Labeled = ({ label, hint, children }) => (
  <label className="block">
    <span className="block text-sm text-white text-opacity-70 mb-2">{label}</span>
    {children}
    {hint && <span className="block text-xs text-white text-opacity-60 mt-2">{hint}</span>}
  </label>
);

/** A few choices next to each other, one of which is on. options: [[value, label], ...] */
export const Choice = ({ value, onChange, options, label, testid }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2" data-testid={testid}>
    {options.map(([v, l]) => (
      <button
        key={v}
        type="button"
        aria-pressed={v === value}
        onClick={() => onChange(v)}
        className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
        style={v === value ? { background: '#ffb224', color: '#0b0f19', border: '1px solid #ffb224' } : { ...sub, color: '#fff' }}
      >
        {l}
      </button>
    ))}
  </div>
);

export const Stat = ({ label, value, big, testid }) => (
  <div className="rounded-xl p-4" style={sub}>
    <p className="text-xs text-white text-opacity-60 mb-1">{label}</p>
    <p className={`${big ? 'text-2xl sm:text-3xl' : 'text-base'} font-semibold text-white break-words`} style={{ fontVariantNumeric: 'tabular-nums' }} data-testid={testid}>{value}</p>
  </div>
);

export const Note = ({ children }) => <p className="text-sm text-white text-opacity-70">{children}</p>;

/** Next to every link to share: how long it works. With `until` it counts down, without it the link never expires. */
export const LinkLife = ({ until, children }) => {
  const t = useT();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!until) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [until]);
  const Icon = until ? Clock : Forever;
  const [d, h, m, s] = timeLeft(until ? new Date(until).getTime() - now : 0);
  const two = (n) => String(n).padStart(2, '0');
  return (
    <div className="flex gap-2 text-sm text-white text-opacity-70" data-nosave data-testid="link-life">
      <Icon className="flex-none w-4 h-4 mt-0.5" style={{ color: '#ffb224' }} aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        {until ? (
          <p>{t('This link works for another', 'Deze link werkt nog')}{' '}
            <strong className="text-white" style={{ fontVariantNumeric: 'tabular-nums' }} role="timer" data-testid="link-life-left">{d} {d === 1 ? t('day', 'dag') : t('days', 'dagen')}, {two(h)}:{two(m)}:{two(s)}</strong>
          </p>
        ) : <p>{t('This link never expires, with or without an account.', 'Deze link vervalt nooit, met of zonder account.')}</p>}
        {children}
      </div>
    </div>
  );
};

/** The answer of a check: right, wrong or worth a look. */
export const Verdict = ({ state, title, children, testid }) => {
  const color = { ok: '#4ade80', warn: '#ffb224', bad: '#fca5a5', info: '#8ab4f8' }[state];
  const mark = { ok: '✓', warn: '!', bad: '✕', info: 'i' }[state];
  return (
    <div className="rounded-xl p-4 flex gap-3" style={sub} data-testid={testid} data-state={state}>
      <span aria-hidden="true" className="flex-none w-6 h-6 rounded-full grid place-items-center text-sm font-bold" style={{ background: color, color: '#0b0f19' }}>{mark}</span>
      <div className="min-w-0 flex-1">
        <p className="text-white font-semibold">{title}</p>
        {children && <div className="text-sm text-white text-opacity-70 mt-1 space-y-1 break-words">{children}</div>}
      </div>
    </div>
  );
};
