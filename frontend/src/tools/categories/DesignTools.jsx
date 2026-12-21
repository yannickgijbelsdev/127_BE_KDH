import React, { useState } from 'react';
import { Field, Input, Output, CopyBtn, Label, sub } from '../ui';
import { useT } from '../../lib/i18n';

const hslToHex = (h, s, l) => {
  l /= 100; const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n) => { const k = (n + h / 30) % 12; const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1); return Math.round(255 * c).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
};
export const ColorPalette = () => {
  const [base, setBase] = useState('#8ab4f8');
  const hexToHsl = (hex) => { const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h, s, l = (mx + mn) / 2; if (mx === mn) { h = s = 0; } else { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100, l * 100]; };
  let hsl; try { hsl = hexToHsl(base); } catch (e) { hsl = [210, 90, 75]; }
  const shades = [90, 80, 65, 50, 35, 25, 15].map((l) => hslToHex(hsl[0], hsl[1], l));
  const comp = hslToHex((hsl[0] + 180) % 360, hsl[1], hsl[2]);
  return (
    <div className="space-y-4">
      <Field label="Base color"><input type="color" value={base} onChange={(e) => setBase(e.target.value)} data-testid="palette-input" className="w-full h-12 rounded-xl bg-transparent cursor-pointer" /></Field>
      <Label>Shades</Label>
      <div className="grid grid-cols-7 gap-2">{shades.map((c, i) => <div key={i} className="rounded-lg h-16 flex items-end p-1" style={{ background: c }} data-testid={`shade-${i}`}><span className="text-[9px] text-black bg-white bg-opacity-70 px-1 rounded">{c}</span></div>)}</div>
      <Label>Complementary</Label>
      <div className="rounded-lg h-16 flex items-end p-1" style={{ background: comp }}><span className="text-[10px] text-black bg-white bg-opacity-70 px-1 rounded">{comp}</span></div>
    </div>
  );
};

export const CssGradient = () => {
  const t = useT();
  const [c1, setC1] = useState('#8ab4f8'); const [c2, setC2] = useState('#764ba2'); const [angle, setAngle] = useState(135); const [type, setType] = useState('linear');
  const css = type === 'linear' ? `linear-gradient(${angle}deg, ${c1}, ${c2})` : `radial-gradient(circle, ${c1}, ${c2})`;
  return (
    <div className="space-y-4">
      <div className="rounded-xl h-40" style={{ background: css }} data-testid="gradient-preview" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Color 1"><input type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="w-full h-10 rounded-lg cursor-pointer" data-testid="grad-c1" /></Field>
        <Field label="Color 2"><input type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="w-full h-10 rounded-lg cursor-pointer" data-testid="grad-c2" /></Field>
      </div>
      <div className="flex gap-3">{['linear', 'radial'].map((k) => <button key={k} onClick={() => setType(k)} className="px-4 py-2 rounded-full text-sm text-white" style={{ ...sub, opacity: type === k ? 1 : 0.5 }}>{t(k, k === 'linear' ? 'lineair' : 'radiaal')}</button>)}</div>
      {type === 'linear' && <Field label={`${t('Angle', 'Hoek')}: ${angle}°`}><input type="range" min="0" max="360" value={angle} onChange={(e) => setAngle(+e.target.value)} className="w-full" data-testid="grad-angle" /></Field>}
      <div className="flex items-center gap-3"><Output value={`background: ${css};`} testid="gradient-css" /><CopyBtn text={`background: ${css};`} /></div>
    </div>
  );
};

export const BoxShadow = () => {
  const t = useT();
  const [x, setX] = useState(0), [y, setY] = useState(10), [blur, setBlur] = useState(25), [spread, setSpread] = useState(-5), [color, setColor] = useState('#000000'), [op, setOp] = useState(55);
  const rgba = `rgba(0,0,0,${(op / 100).toFixed(2)})`;
  const css = `${x}px ${y}px ${blur}px ${spread}px ${rgba}`;
  const sliders = [['X', x, setX, -50, 50], ['Y', y, setY, -50, 50], [t('Blur', 'Vervaging'), blur, setBlur, 0, 100], [t('Spread', 'Spreiding'), spread, setSpread, -50, 50], [t('Opacity', 'Dekking'), op, setOp, 0, 100]];
  return (
    <div className="space-y-4">
      <div className="rounded-xl h-40 flex items-center justify-center" style={{ background: '#1b2130' }}><div className="w-28 h-28 rounded-2xl bg-white" style={{ boxShadow: css }} data-testid="shadow-preview" /></div>
      {sliders.map(([l, v, set, mn, mx]) => <Field key={l} label={`${l}: ${v}`}><input type="range" min={mn} max={mx} value={v} onChange={(e) => set(+e.target.value)} className="w-full" /></Field>)}
      <div className="flex items-center gap-3"><Output value={`box-shadow: ${css};`} testid="shadow-css" /><CopyBtn text={`box-shadow: ${css};`} /></div>
    </div>
  );
};

export const BorderRadius = () => {
  const t = useT();
  const [tl, setTl] = useState(20), [tr, setTr] = useState(20), [br, setBr] = useState(20), [bl, setBl] = useState(20);
  const css = `${tl}px ${tr}px ${br}px ${bl}px`;
  const s = [[t('Top-left', 'Linksboven'), tl, setTl], [t('Top-right', 'Rechtsboven'), tr, setTr], [t('Bottom-right', 'Rechtsonder'), br, setBr], [t('Bottom-left', 'Linksonder'), bl, setBl]];
  return (
    <div className="space-y-4">
      <div className="rounded-xl h-40 flex items-center justify-center" style={{ background: '#1b2130' }}><div className="w-28 h-28 bg-[#8ab4f8]" style={{ borderRadius: css }} data-testid="radius-preview" /></div>
      {s.map(([l, v, set]) => <Field key={l} label={`${l}: ${v}px`}><input type="range" min="0" max="80" value={v} onChange={(e) => set(+e.target.value)} className="w-full" /></Field>)}
      <div className="flex items-center gap-3"><Output value={`border-radius: ${css};`} testid="radius-css" /><CopyBtn text={`border-radius: ${css};`} /></div>
    </div>
  );
};
