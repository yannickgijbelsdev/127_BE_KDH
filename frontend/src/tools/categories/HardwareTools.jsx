import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Btn, sub } from '../ui';
import { useT } from '../../lib/i18n';

/* ================= Dead Pixel Detector ================= */
const COLORS = [
  { name: 'White', v: '#ffffff' }, { name: 'Black', v: '#000000' }, { name: 'Red', v: '#ff0000' },
  { name: 'Green', v: '#00ff00' }, { name: 'Blue', v: '#0000ff' }, { name: 'Cyan', v: '#00ffff' },
  { name: 'Magenta', v: '#ff00ff' }, { name: 'Yellow', v: '#ffff00' }, { name: 'Gray', v: '#808080' },
];

const getGpuInfo = () => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return { renderer: 'Unavailable', vendor: 'Unavailable' };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
    };
  } catch (e) { return { renderer: 'Unavailable', vendor: 'Unavailable' }; }
};

const InfoRow = ({ k, v, testid }) => (
  <div className="flex justify-between gap-4 py-1" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
    <span className="text-white text-opacity-50 text-sm">{k}</span>
    <span className="text-[#cfe1ff] text-sm text-right break-all" data-testid={testid}>{v}</span>
  </div>
);

export const DeadPixelDetector = () => {
  const t = useT();
  const [active, setActive] = useState(false);
  const [idx, setIdx] = useState(0);
  const gpu = useRef(getGpuInfo());

  const next = useCallback(() => { setIdx((i) => (i + 1) % COLORS.length); }, []);
  const prev = useCallback(() => { setIdx((i) => (i - 1 + COLORS.length) % COLORS.length); }, []);
  const exit = useCallback(() => { setActive(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.key === 'Escape') exit();
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, next, prev, exit]);

  useEffect(() => {
    const onFs = () => { if (!document.fullscreenElement) setActive(false); };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const launch = (i) => { setIdx(i); setActive(true); document.documentElement.requestFullscreen().catch(() => {}); };

  return (
    <div className="space-y-4">
      <p className="text-white text-opacity-70 text-sm">{t('Cycle through full-screen solid colours and look closely for pixels that stay dark (dead) or a fixed colour (stuck). Click or press → to change colour, Esc to exit.', 'Bekijk effen kleuren op het hele scherm en zoek pixels die donker blijven (dood) of één kleur houden (vastzittend). Klik of druk op → voor de volgende kleur, Esc om te stoppen.')}</p>

      <div className="rounded-xl p-4" style={sub} data-testid="dpd-gpu-info">
        <p className="text-white text-opacity-50 text-xs uppercase tracking-wide mb-2 font-semibold">{t('System / GPU info', 'Je scherm en videokaart')}</p>
        <InfoRow k={t('GPU renderer', 'Videokaart')} v={gpu.current.renderer} testid="dpd-gpu-renderer" />
        <InfoRow k={t('GPU vendor', 'Fabrikant')} v={gpu.current.vendor} testid="dpd-gpu-vendor" />
        <InfoRow k={t('Screen resolution', 'Schermresolutie')} v={`${window.screen.width} × ${window.screen.height}`} testid="dpd-screen-res" />
        <InfoRow k={t('Device pixel ratio', 'Pixelverhouding')} v={String(window.devicePixelRatio)} testid="dpd-dpr" />
        <InfoRow k={t('Colour depth', 'Kleurdiepte')} v={`${window.screen.colorDepth}-bit`} testid="dpd-color-depth" />
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {COLORS.map((c, i) => (
          <button key={c.name} onClick={() => launch(i)} data-testid={`dpd-color-${c.name.toLowerCase()}`} title={c.name}
            className="rounded-lg h-12 transition-transform hover:scale-105" style={{ background: c.v, border: '1px solid rgba(255,255,255,0.15)' }} />
        ))}
      </div>
      <Btn onClick={() => launch(0)} testid="dpd-start">{t('Start fullscreen test', 'Start test op volledig scherm')}</Btn>

      {active && createPortal(
        <div
          onClick={next}
          data-testid="dpd-fullscreen"
          className="fixed inset-0 z-[9999]"
          style={{ background: COLORS[idx].v }}
        />,
        document.body
      )}
    </div>
  );
};

/* ================= Printer Tester ================= */
const W = 800, H = 1131, HEAD = 96, PAD = 24;

const barsSvg = (x, y, w, h) => {
  const cols = ['#ff0000', '#00ff00', '#0000ff', '#00ffff', '#ff00ff', '#ffff00', '#000000', '#ffffff'];
  const bw = w / cols.length;
  return cols.map((c, i) => `<rect x="${x + i * bw}" y="${y}" width="${bw}" height="${h}" fill="${c}" stroke="#e5e5e5" stroke-width="0.5"/>`).join('');
};
const graySvg = (x, y, w, h, steps = 16) => {
  const bw = w / steps;
  return Array.from({ length: steps }, (_, i) => { const g = Math.round((i / (steps - 1)) * 255); return `<rect x="${x + i * bw}" y="${y}" width="${bw}" height="${h}" fill="rgb(${g},${g},${g})"/>`; }).join('');
};
const cmykSvg = (x, y, w, h) => {
  const cs = ['#00ffff', '#ff00ff', '#ffff00', '#000000']; const bw = w / 4;
  return cs.map((c, i) => `<rect x="${x + i * bw}" y="${y}" width="${bw}" height="${h}" fill="${c}"/>`).join('');
};
const gradSvg = (x, y, w, h) => `
  <defs><linearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000"/><stop offset="0.16" stop-color="#f00"/><stop offset="0.33" stop-color="#ff0"/><stop offset="0.5" stop-color="#0f0"/><stop offset="0.66" stop-color="#0ff"/><stop offset="0.83" stop-color="#00f"/><stop offset="1" stop-color="#f0f"/>
  </linearGradient></defs>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#grad)"/>`;
const hairSvg = (x, y, w, h) => {
  let s = ''; let cx = x + 8; const widths = [0.25, 0.5, 0.75, 1, 1.5, 2, 3];
  widths.forEach((wd) => { for (let k = 0; k < 4; k++) { s += `<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y + h - 16}" stroke="#000" stroke-width="${wd}"/>`; cx += Math.max(3, wd * 3); } s += `<text x="${cx - 6}" y="${y + h}" font-size="10" fill="#000" text-anchor="middle">${wd}</text>`; cx += 46; });
  return s;
};
const regSvg = (x, y, w, h) => {
  const mark = (cx, cy) => `<g stroke="#000" stroke-width="1" fill="none"><line x1="${cx - 12}" y1="${cy}" x2="${cx + 12}" y2="${cy}"/><line x1="${cx}" y1="${cy - 12}" x2="${cx}" y2="${cy + 12}"/><circle cx="${cx}" cy="${cy}" r="8"/></g>`;
  let grid = ''; for (let gx = x; gx <= x + w; gx += 32) grid += `<line x1="${gx}" y1="${y}" x2="${gx}" y2="${y + h}" stroke="#dddddd" stroke-width="0.5"/>`;
  for (let gy = y; gy <= y + h; gy += 32) grid += `<line x1="${x}" y1="${gy}" x2="${x + w}" y2="${gy}" stroke="#dddddd" stroke-width="0.5"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>${grid}<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#f00" stroke-width="1.5"/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#f00" stroke-width="1.5"/>${mark(x + 16, y + 16)}${mark(x + w - 16, y + 16)}${mark(x + 16, y + h - 16)}${mark(x + w - 16, y + h - 16)}${mark(x + w / 2, y + h / 2)}`;
};
const textSvg = (x, y, sizes) => sizes.map((s, i) => `<text x="${x}" y="${y + 26 + i * (s * 2 + 8)}" font-family="Arial" font-size="${s * 2}" fill="#000">${s}pt AaBbCcDdEe 0123456789 — The quick brown fox</text>`).join('');

const label = (x, y, t) => `<text x="${x}" y="${y}" font-family="Arial" font-size="14" font-weight="bold" fill="#333">${t}</text>`;

const header = (title) => `
  <image href="${window.location.origin}/img/127-on-light.svg" x="${PAD}" y="22" width="114" height="60" preserveAspectRatio="xMinYMid meet"/>
  <text x="${PAD + 136}" y="44" fill="#111111" font-family="Arial" font-size="22" font-weight="bold">127 Printer Test</text>
  <text x="${PAD + 136}" y="68" fill="#666666" font-family="Arial" font-size="13">${title} · ${new Date().toLocaleDateString()}</text>
  <line x1="${PAD}" y1="${HEAD}" x2="${W - PAD}" y2="${HEAD}" stroke="#dddddd" stroke-width="1"/>`;

const footer = () => `<text x="${W / 2}" y="${H - 12}" text-anchor="middle" fill="#999" font-family="Arial" font-size="11">Inspect this printout for banding, missing colours, misalignment and clogged nozzles — 127 Printer Test</text>`;

const PATTERNS = {
  full: 'Full comprehensive test',
  'color-bars': 'Colour bars (RGB/CMY)',
  cmyk: 'CMYK blocks',
  grayscale: 'Grayscale ramp',
  gradient: 'RGB gradient',
  alignment: 'Alignment & registration',
  resolution: 'Line resolution',
  text: 'Text sharpness',
};

const PATTERNS_NL = {
  full: 'Volledige test', 'color-bars': 'Kleurbalken (RGB/CMY)', cmyk: 'CMYK-vlakken', grayscale: 'Grijstinten',
  gradient: 'RGB-verloop', alignment: 'Uitlijning en paskruisen', resolution: 'Fijne lijnen', text: 'Scherpte van tekst',
};

const pageBody = (type) => {
  const cx = PAD, cw = W - PAD * 2, top = HEAD + 20;
  if (type === 'color-bars') return `${label(cx, top, 'Colour bars')}${barsSvg(cx, top + 12, cw, H - top - 70)}`;
  if (type === 'cmyk') return `${label(cx, top, 'CMYK blocks')}${cmykSvg(cx, top + 12, cw, H - top - 70)}`;
  if (type === 'grayscale') return `${label(cx, top, 'Grayscale ramp (16 steps)')}${graySvg(cx, top + 12, cw, H - top - 70)}`;
  if (type === 'gradient') return `${label(cx, top, 'RGB gradient — check for banding')}${gradSvg(cx, top + 12, cw, H - top - 70)}`;
  if (type === 'alignment') return `${label(cx, top, 'Alignment & registration')}${regSvg(cx, top + 12, cw, H - top - 70)}`;
  if (type === 'resolution') return `${label(cx, top, 'Line resolution (widths in px)')}<rect x="${cx}" y="${top + 12}" width="${cw}" height="${H - top - 70}" fill="#fff"/>${hairSvg(cx, top + 40, cw, 220)}${textSvg(cx, top + 300, [6, 8, 10])}`;
  if (type === 'text') return `${label(cx, top, 'Text sharpness')}<rect x="${cx}" y="${top + 12}" width="${cw}" height="${H - top - 70}" fill="#fff"/>${textSvg(cx, top + 40, [5, 6, 8, 10, 12, 16, 20])}`;
  // full comprehensive
  let y = top;
  let s = '';
  const add = (title, ch, draw) => {
    s += label(cx, y, title);
    y += 22;
    s += draw(cx, y, cw, ch);
    y += ch + 24;
  };
  add('Colour bars (RGB / CMY + black & white)', 56, barsSvg);
  add('Grayscale ramp (16 steps)', 42, graySvg);
  add('CMYK blocks', 56, cmykSvg);
  add('RGB gradient — check for banding', 46, gradSvg);
  add('Line resolution (widths in px)', 150, hairSvg);
  add('Text sharpness', 120, (x, yy, w) => textSvg(x, yy, [5, 7, 9, 12]));
  s += label(cx, y, 'Alignment & registration');
  y += 22;
  s += regSvg(cx, y, cw, H - y - 40);
  return s;
};

const pageSvg = (type) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#ffffff"/>${header(PATTERNS[type])}${pageBody(type)}${footer()}</svg>`;

export const PrinterTester = () => {
  const t = useT();
  const [type, setType] = useState('full');
  const svg = pageSvg(type);
  const print = () => {
    const w = window.open('', '_blank');
    if (!w) { alert(t('Please allow pop-ups to print the test page.', 'Sta pop-ups toe om de testpagina te printen.')); return; }
    w.document.write(`<html><head><title>127 Printer Test</title><style>@page{margin:0}html,body{margin:0;padding:0}body{padding:6mm}svg{width:100%;height:auto;display:block}</style></head><body>${svg}<script>window.onload=function(){setTimeout(function(){window.print();},300);}<\/script></body></html>`);
    w.document.close();
  };
  return (
    <div className="space-y-4">
      <p className="text-white text-opacity-70 text-sm">{t('Advanced printer test with the 127 logo, colour bars, CMYK, grayscale, gradients, line-resolution, text sharpness and registration marks. Print it to check colours, alignment and clogged nozzles.', 'Een testpagina met kleurbalken, CMYK, grijstinten, verlopen, fijne lijnen, tekst en paskruisen. Print ze om kleuren, uitlijning en verstopte spuitmonden te controleren.')}</p>
      <select value={type} onChange={(e) => setType(e.target.value)} data-testid="printer-pattern" className="w-full rounded-full px-5 py-3 text-sm text-white outline-none" style={sub}>
        {Object.entries(PATTERNS).map(([v, l]) => <option key={v} value={v} className="bg-[#11151f]">{t(l, PATTERNS_NL[v])}</option>)}
      </select>
      <div className="rounded-xl overflow-hidden bg-white mx-auto" data-testid="printer-preview" style={{ aspectRatio: '210 / 297', maxWidth: 380 }} dangerouslySetInnerHTML={{ __html: svg }} />
      <Btn onClick={print} testid="printer-print">{t('Print test page', 'Print testpagina')}</Btn>
    </div>
  );
};

/* ================= Webcam & Audio Tester ================= */
export const WebcamAudioTester = () => {
  const t = useT();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);
  const [running, setRunning] = useState(false);
  const [level, setLevel] = useState(0);
  const [err, setErr] = useState('');

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioCtxRef.current) { audioCtxRef.current.close().catch(() => {}); audioCtxRef.current = null; }
    if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    if (videoRef.current) videoRef.current.srcObject = null;
    setLevel(0); setRunning(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const start = async () => {
    setErr('');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = s; setRunning(true);
      if (videoRef.current) videoRef.current.srcObject = s;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser(); analyser.fftSize = 256;
      ctx.createMediaStreamSource(s).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => { analyser.getByteFrequencyData(data); const avg = data.reduce((a, b) => a + b, 0) / data.length; setLevel(Math.min(100, Math.round(avg * 1.6))); rafRef.current = requestAnimationFrame(tick); };
      tick();
    } catch (e) { setErr(t('Could not access camera/microphone. Please allow permission in your browser.', 'Geen toegang tot je camera of microfoon. Geef toestemming in je browser.')); }
  };

  return (
    <div className="space-y-4">
      <p className="text-white text-opacity-70 text-sm">{t('Preview your webcam and check your microphone level. Nothing is recorded or uploaded, it all stays in your browser.', 'Bekijk je webcam en test je microfoon. Er wordt niets opgenomen of verstuurd, alles blijft in je browser.')}</p>
      {err && <p className="text-red-300 text-sm" data-testid="wea-error">{err}</p>}
      <div className="rounded-xl overflow-hidden bg-black flex items-center justify-center" style={{ aspectRatio: '16 / 9' }}>
        <video ref={videoRef} autoPlay playsInline muted data-testid="wea-video" className="w-full h-full object-cover" />
      </div>
      <div>
        <p className="text-white text-opacity-60 text-sm mb-2">{t('Microphone level', 'Geluidsniveau van je microfoon')}</p>
        <div className="w-full h-3 rounded-full overflow-hidden" data-testid="wea-mic-bar" style={sub}>
          <div data-testid="wea-mic-level" style={{ width: `${level}%`, height: '100%', background: '#8ab4f8', transition: 'width .1s' }} />
        </div>
      </div>
      {running
        ? <Btn variant="secondary" onClick={stop} testid="wea-stop">Stop</Btn>
        : <Btn onClick={start} testid="wea-start">{t('Start camera & microphone', 'Start camera en microfoon')}</Btn>}
    </div>
  );
};
