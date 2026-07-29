import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Btn, sub } from '../ui';

/* ---------------- Dead Pixel Detector ---------------- */
const COLORS = [
  { name: 'White', v: '#ffffff' }, { name: 'Black', v: '#000000' }, { name: 'Red', v: '#ff0000' },
  { name: 'Green', v: '#00ff00' }, { name: 'Blue', v: '#0000ff' }, { name: 'Cyan', v: '#00ffff' },
  { name: 'Magenta', v: '#ff00ff' }, { name: 'Yellow', v: '#ffff00' }, { name: 'Gray', v: '#808080' },
];

export const DeadPixelDetector = () => {
  const [active, setActive] = useState(false);
  const [idx, setIdx] = useState(0);
  const next = useCallback(() => setIdx((i) => (i + 1) % COLORS.length), []);
  const prev = useCallback(() => setIdx((i) => (i - 1 + COLORS.length) % COLORS.length), []);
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

  const launch = (i) => { setIdx(i); setActive(true); document.documentElement.requestFullscreen().catch(() => {}); };

  return (
    <div className="space-y-4">
      <p className="text-white text-opacity-70 text-sm">Cycle through full-screen solid colors and look closely for pixels that stay dark (dead) or a fixed color (stuck). Click or press → to change color, Esc to exit.</p>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {COLORS.map((c, i) => (
          <button key={c.name} onClick={() => launch(i)} data-testid={`dpd-color-${c.name.toLowerCase()}`} title={c.name}
            className="rounded-lg h-12 transition-transform hover:scale-105" style={{ background: c.v, border: '1px solid rgba(255,255,255,0.15)' }} />
        ))}
      </div>
      <Btn onClick={() => launch(0)} testid="dpd-start">Start fullscreen test</Btn>

      {active && (
        <div onClick={next} data-testid="dpd-fullscreen" className="fixed inset-0 z-[100] cursor-pointer" style={{ background: COLORS[idx].v }}>
          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <span className="px-3 py-1.5 rounded-full text-xs" style={{ background: 'rgba(0,0,0,0.55)', color: '#fff' }}>{COLORS[idx].name} · {idx + 1}/{COLORS.length} · click / → next · Esc exit</span>
            <button onClick={exit} data-testid="dpd-exit" className="px-3 py-1.5 rounded-full text-xs" style={{ background: 'rgba(0,0,0,0.7)', color: '#fff' }}>Exit</button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- Printer Tester ---------------- */
const PATTERNS = { 'color-bars': 'Color bars (RGB/CMY)', cmyk: 'CMYK blocks', grayscale: 'Grayscale steps', alignment: 'Alignment grid', text: 'Text sharpness' };

const patternSvg = (type) => {
  const W = 800, H = 1131; // A4 ratio
  if (type === 'color-bars') {
    const cols = ['#ff0000', '#00ff00', '#0000ff', '#00ffff', '#ff00ff', '#ffff00', '#000000'];
    const bw = W / cols.length;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${cols.map((c, i) => `<rect x="${i * bw}" y="0" width="${bw}" height="${H}" fill="${c}"/>`).join('')}</svg>`;
  }
  if (type === 'cmyk') {
    const c = [['#00ffff', 0, 0], ['#ff00ff', W / 2, 0], ['#ffff00', 0, H / 2], ['#000000', W / 2, H / 2]];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${c.map(([col, x, y]) => `<rect x="${x}" y="${y}" width="${W / 2}" height="${H / 2}" fill="${col}"/>`).join('')}</svg>`;
  }
  if (type === 'grayscale') {
    const steps = 11; const bh = H / steps;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${Array.from({ length: steps }, (_, i) => { const g = Math.round((i / (steps - 1)) * 255); return `<rect x="0" y="${i * bh}" width="${W}" height="${bh}" fill="rgb(${g},${g},${g})"/>`; }).join('')}</svg>`;
  }
  if (type === 'alignment') {
    let lines = ''; for (let x = 0; x <= W; x += 40) lines += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#000" stroke-width="1"/>`;
    for (let y = 0; y <= H; y += 40) lines += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#000" stroke-width="1"/>`;
    lines += `<line x1="${W / 2}" y1="0" x2="${W / 2}" y2="${H}" stroke="#f00" stroke-width="2"/><line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" stroke="#f00" stroke-width="2"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${lines}</svg>`;
  }
  const sizes = [8, 10, 12, 16, 20, 28, 40];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${sizes.map((s, i) => `<text x="30" y="${80 + i * 70}" font-family="Arial" font-size="${s * 2}" fill="#000">${s}pt — The quick brown fox jumps 1234567890</text>`).join('')}</svg>`;
};

export const PrinterTester = () => {
  const [type, setType] = useState('color-bars');
  const svg = patternSvg(type);
  const print = () => {
    const w = window.open('', '_blank');
    if (!w) { alert('Please allow pop-ups to print the test page.'); return; }
    w.document.write(`<html><head><title>127 Printer Test</title><style>@page{margin:8mm}html,body{margin:0;padding:0}svg{width:100%;height:auto;display:block}</style></head><body>${svg}<script>window.onload=function(){setTimeout(function(){window.print();},250);}<\/script></body></html>`);
    w.document.close();
  };
  return (
    <div className="space-y-4">
      <p className="text-white text-opacity-70 text-sm">Pick a test pattern and print it to check colours, alignment, nozzles and text sharpness.</p>
      <select value={type} onChange={(e) => setType(e.target.value)} data-testid="printer-pattern" className="w-full rounded-full px-5 py-3 text-sm text-white outline-none" style={sub}>
        {Object.entries(PATTERNS).map(([v, l]) => <option key={v} value={v} className="bg-[#11151f]">{l}</option>)}
      </select>
      <div className="rounded-xl overflow-hidden bg-white mx-auto" data-testid="printer-preview" style={{ aspectRatio: '210 / 297', maxWidth: 360 }} dangerouslySetInnerHTML={{ __html: svg }} />
      <Btn onClick={print} testid="printer-print">Print test page</Btn>
    </div>
  );
};

/* ---------------- Webcam & Audio Tester ---------------- */
export const WebcamAudioTester = () => {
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
    } catch (e) { setErr('Could not access camera/microphone. Please allow permission in your browser.'); }
  };

  return (
    <div className="space-y-4">
      <p className="text-white text-opacity-70 text-sm">Preview your webcam and check your microphone level. Nothing is recorded or uploaded — it all stays in your browser.</p>
      {err && <p className="text-red-300 text-sm" data-testid="wea-error">{err}</p>}
      <div className="rounded-xl overflow-hidden bg-black flex items-center justify-center" style={{ aspectRatio: '16 / 9' }}>
        <video ref={videoRef} autoPlay playsInline muted data-testid="wea-video" className="w-full h-full object-cover" />
      </div>
      <div>
        <p className="text-white text-opacity-60 text-sm mb-2">Microphone level</p>
        <div className="w-full h-3 rounded-full overflow-hidden" style={sub}>
          <div data-testid="wea-mic-level" style={{ width: `${level}%`, height: '100%', background: '#8ab4f8', transition: 'width .1s' }} />
        </div>
      </div>
      {running
        ? <Btn variant="secondary" onClick={stop} testid="wea-stop">Stop</Btn>
        : <Btn onClick={start} testid="wea-start">Start camera & microphone</Btn>}
    </div>
  );
};
