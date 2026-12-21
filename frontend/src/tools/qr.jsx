import React from 'react';
import qrcode from 'qrcode-generator';
import { Btn } from './ui';
import { downloadBlob } from './fileui';
import { useT } from '../lib/i18n';

qrcode.stringToBytes = (s) => [...new TextEncoder().encode(s)];
const QUIET = 4; // empty modules around the code, which scanners need

/** The code as a square of booleans, or null when the text does not fit. */
export const makeQr = (text, level = 'M') => {
  try {
    const qr = qrcode(0, level);
    qr.addData(text, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (__, x) => qr.isDark(y, x)));
  } catch { return null; }
};

const pathOf = (qr) => qr.map((row, y) => row.map((on, x) => (on ? `M${x + QUIET} ${y + QUIET}h1v1h-1z` : '')).join('')).join('');
const svgOf = (qr, color) => {
  const n = qr.length + QUIET * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#ffffff"/><path fill="${color}" d="${pathOf(qr)}"/></svg>`;
};
const pngOf = (qr, color) => {
  const n = qr.length + QUIET * 2;
  const k = Math.ceil(1200 / n);
  const c = document.createElement('canvas');
  c.width = n * k; c.height = n * k;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = color;
  qr.forEach((row, y) => row.forEach((on, x) => on && g.fillRect((x + QUIET) * k, (y + QUIET) * k, k, k)));
  return new Promise((res) => { c.toBlob(res, 'image/png'); });
};

export const QrResult = ({ qr, color = '#000000', name, alt }) => {
  const t = useT();
  if (!qr) return null;
  const n = qr.length + QUIET * 2;
  return (
    <div className="flex flex-col items-center gap-4">
      <svg role="img" aria-label={alt} data-testid="qr-image" viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" className="w-full rounded-xl" style={{ maxWidth: 280, background: '#fff' }}>
        <path fill={color} d={pathOf(qr)} />
      </svg>
      <div className="flex flex-wrap justify-center gap-2">
        <Btn testid="qr-png" onClick={async () => downloadBlob(await pngOf(qr, color), `${name}.png`)}>{t('Download PNG', 'Download PNG')}</Btn>
        <Btn testid="qr-svg" variant="secondary" onClick={() => downloadBlob(new Blob([svgOf(qr, color)], { type: 'image/svg+xml' }), `${name}.svg`)}>{t('Download SVG', 'Download SVG')}</Btn>
      </div>
    </div>
  );
};
