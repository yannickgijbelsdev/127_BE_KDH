import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export const card = {
  background: 'rgba(0, 0, 0, 0.5)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
};

export const sub = {
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
};

export const Label = ({ children }) => (
  <label className="block text-sm text-white text-opacity-70 mb-2">{children}</label>
);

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

export const Input = ({ value, onChange, placeholder, testid, type = 'text' }) => (
  <input
    data-testid={testid}
    type={type}
    value={value}
    onChange={onChange ? (e) => onChange(e.target.value) : undefined}
    placeholder={placeholder}
    className="w-full rounded-full px-5 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-[#8ab4f8]"
    style={sub}
  />
);

export const Btn = ({ children, onClick, variant = 'primary', testid, type = 'button' }) => {
  const styles =
    variant === 'primary'
      ? { background: 'rgba(150, 180, 255, 0.25)', border: '1px solid rgba(150, 180, 255, 0.15)', color: '#cfe1ff' }
      : { background: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.05)', color: '#fff' };
  return (
    <button
      type={type}
      data-testid={testid}
      onClick={onClick}
      className="px-6 py-3 rounded-full font-medium text-sm transition-all"
      style={styles}
      onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.2)')}
      onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
    >
      {children}
    </button>
  );
};

export const CopyBtn = ({ text, testid }) => {
  const [done, setDone] = useState(false);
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
      data-testid={testid}
      onClick={copy}
      className="px-3 py-1.5 rounded-full text-xs text-white flex items-center gap-1.5 transition-all"
      style={sub}
    >
      {done ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
      {done ? 'Copied' : 'Copy'}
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
