import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Btn, Note, Stat, sub } from '../ui';
import { useT } from '../../lib/i18n';
import { useFinished } from '../../account/finished';

/* ================= Keyboard ================= */
// Keys by position (KeyboardEvent.code), so the test works for every layout. [code, label, width]
const ROWS = [
  [['Escape', 'Esc'], ['', '', 0.6], ...[1, 2, 3, 4].map((n) => [`F${n}`]), ['', '', 0.4], ...[5, 6, 7, 8].map((n) => [`F${n}`]), ['', '', 0.4], ...[9, 10, 11, 12].map((n) => [`F${n}`])],
  [['Backquote', '`'], ...[...'1234567890'].map((d) => [`Digit${d}`, d]), ['Minus', '-'], ['Equal', '='], ['Backspace', '⌫', 2]],
  [['Tab', 'Tab', 1.5], ...[...'QWERTYUIOP'].map((c) => [`Key${c}`, c]), ['BracketLeft', '['], ['BracketRight', ']'], ['Enter', 'Enter', 1.5]],
  [['CapsLock', 'Caps', 1.75], ...[...'ASDFGHJKL'].map((c) => [`Key${c}`, c]), ['Semicolon', ';'], ['Quote', "'"], ['Backslash', '\\', 1.25]],
  [['ShiftLeft', 'Shift', 1.25], ['IntlBackslash', '<'], ...[...'ZXCVBNM'].map((c) => [`Key${c}`, c]), ['Comma', ','], ['Period', '.'], ['Slash', '/'], ['ShiftRight', 'Shift', 2.75]],
  [['ControlLeft', 'Ctrl', 1.25], ['MetaLeft', '⊞', 1.25], ['AltLeft', 'Alt', 1.25], ['Space', '', 6], ['AltRight', 'Alt Gr', 1.25], ['ContextMenu', '☰', 1.25], ['ControlRight', 'Ctrl', 1.25]],
];
const SIDE = [
  [['Insert', 'Ins'], ['Home', 'Home'], ['PageUp', 'PgUp']], [['Delete', 'Del'], ['End', 'End'], ['PageDown', 'PgDn']],
  [['', ''], ['ArrowUp', '↑'], ['', '']], [['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']],
];
const PAD = [
  [['NumLock', 'Num'], ['NumpadDivide', '/'], ['NumpadMultiply', '*'], ['NumpadSubtract', '-']],
  [['Numpad7', '7'], ['Numpad8', '8'], ['Numpad9', '9'], ['NumpadAdd', '+']],
  [['Numpad4', '4'], ['Numpad5', '5'], ['Numpad6', '6'], ['', '']],
  [['Numpad1', '1'], ['Numpad2', '2'], ['Numpad3', '3'], ['NumpadEnter', '⏎']],
  [['Numpad0', '0', 2], ['NumpadDecimal', '.'], ['', '']],
];

export const KeyboardTest = () => {
  const t = useT();
  const [down, setDown] = useState(() => new Set());
  const [seen, setSeen] = useState(() => new Set());
  const [names, setNames] = useState({}); // what a key types on this keyboard, learned as keys are pressed
  const [last, setLast] = useState(null);
  const [most, setMost] = useState(0);
  const [active, setActive] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    // Chrome and Edge know the layout beforehand, so an AZERTY keyboard shows AZERTY.
    navigator.keyboard?.getLayoutMap?.().then((m) => setNames(Object.fromEntries([...m].map(([c, k]) => [c, k.toUpperCase()])))).catch(() => {});
    box.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => { setMost((m) => Math.max(m, down.size)); }, [down]);

  const onDown = (e) => {
    if (e.key === 'Tab' && e.shiftKey) return; // the way out for people without a mouse
    e.preventDefault();
    const code = e.code || e.key;
    setLast({ key: e.key, code });
    if (e.repeat) return;
    if (e.key.length === 1 && e.key !== ' ' && !e.shiftKey && !e.altKey) setNames((n) => (/^(Numpad|F\d)/.test(code) ? n : { ...n, [code]: e.key.toUpperCase() }));
    setDown((s) => new Set(s).add(code));
    setSeen((s) => new Set(s).add(code));
  };
  const onUp = (e) => {
    const code = e.code || e.key;
    // PrintScreen only reports that it was let go. macOS doesn't report letters let go while Cmd is held.
    setSeen((s) => new Set(s).add(code));
    setDown((s) => { if (e.key === 'Meta') return new Set(); const n = new Set(s); n.delete(code); return n; });
  };
  const Key = ([code, label = code, w = 1], i) => {
    if (!code) return <span key={i} style={{ flex: `${w} 1 0` }} />;
    const on = down.has(code); const ok = seen.has(code);
    return (
      <span key={code} data-key={code} data-state={on ? 'down' : ok ? 'ok' : ''} className="grid place-items-center rounded-md font-medium" style={{ flex: `${w} 1 0`, minWidth: 0, height: 38, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', background: on ? '#ffb224' : ok ? '#1d5b3a' : 'rgba(255,255,255,.07)', color: on ? '#0b0f19' : '#fff', border: '1px solid rgba(255,255,255,.14)' }}>
        {names[code] || label}
      </span>
    );
  };
  const block = (rows) => rows.map((r, i) => <div key={i} className="flex gap-1">{r.map(Key)}</div>);
  return (
    <div className="space-y-4">
      <Note>{t('Press every key. It lights up amber while it is down and stays green once it has worked.', 'Druk op elke toets. Die wordt oranje zolang je hem indrukt en blijft groen als hij heeft gewerkt.')}</Note>
      <div ref={box} tabIndex={0} role="application" aria-label={t('Keyboard test area', 'Testvlak voor het toetsenbord')} data-testid="kbd-area"
        onKeyDown={onDown} onKeyUp={onUp} onFocus={() => setActive(true)} onBlur={() => { setActive(false); setDown(new Set()); }}
        className="rounded-xl p-3 outline-none overflow-x-auto" style={{ ...sub, borderColor: active ? '#ffb224' : 'rgba(255,255,255,.1)' }}>
        <div className="flex gap-3" style={{ minWidth: 820 }}>
          <div className="space-y-1" style={{ flex: '15 1 0' }}>{block(ROWS)}</div>
          <div className="space-y-1 self-end" style={{ flex: '3 1 0' }}>{block(SIDE)}</div>
          <div className="space-y-1 self-end" style={{ flex: '4 1 0' }}>{block(PAD)}</div>
        </div>
      </div>
      {!active && <Btn onClick={() => box.current?.focus()} testid="kbd-start">{t('Click here to start', 'Klik hier om te starten')}</Btn>}
      <div className="grid sm:grid-cols-3 gap-3">
        <Stat label={t('Keys that worked', 'Toetsen die werkten')} value={seen.size} testid="kbd-count" />
        <Stat label={t('Most at the same time', 'Meeste tegelijk')} value={most} testid="kbd-most" />
        <Stat label={t('Last key', 'Laatste toets')} value={last ? `${last.key === ' ' ? t('Space', 'Spatie') : last.key} (${last.code})` : '–'} testid="kbd-last" />
      </div>
      <Btn variant="secondary" onClick={() => { setSeen(new Set()); setDown(new Set()); setMost(0); setLast(null); box.current?.focus(); }} testid="kbd-reset">{t('Start over', 'Opnieuw')}</Btn>
    </div>
  );
};

/* ================= Refresh rate ================= */
const COMMON = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 160, 165, 170, 175, 180, 200, 240, 280, 300, 360, 480, 500, 540];
export const RefreshRate = () => {
  const t = useT();
  const [hz, setHz] = useState(null);
  const [pct, setPct] = useState(0);
  const [run, setRun] = useState(0);
  useFinished(hz);
  const track = useRef(null);
  useEffect(() => {
    let id; let prev = 0; let x = 0; let shown = false;
    const gaps = [];
    setHz(null);
    const tick = (now) => {
      const gap = now - prev;
      if (prev && gap < 200) {
        if (!shown) gaps.push(gap);
        x = (x + (gap / 1000) * 480) % 2000;
        if (track.current) { const w = track.current.parentElement.clientWidth + 60; track.current.style.transform = `translateX(${(x % w) - 60}px)`; }
      }
      prev = now;
      const sum = gaps.reduce((a, b) => a + b, 0);
      if (!shown) setPct(Math.min(100, Math.round(sum / 25)));
      if (!shown && sum > 2500) {
        shown = true;
        const mid = [...gaps].sort((a, b) => a - b).slice(Math.floor(gaps.length * 0.25), Math.ceil(gaps.length * 0.75));
        setHz(1000 / (mid.reduce((a, b) => a + b, 0) / mid.length));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [run]);
  const near = hz && COMMON.reduce((a, b) => (Math.abs(b - hz) < Math.abs(a - hz) ? b : a));
  const show = near && Math.abs(near - hz) / hz < 0.03 ? near : hz && Math.round(hz);
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-8 text-center" style={sub} aria-live="polite">
        <p className="font-semibold text-white leading-none" style={{ fontSize: 'clamp(48px, 11vw, 96px)', fontVariantNumeric: 'tabular-nums' }} data-testid="hz-out">{hz ? `${show} Hz` : `${pct}%`}</p>
        <p className="mt-4 text-sm text-white text-opacity-70">{hz ? `${t('Measured', 'Gemeten')}: ${hz.toFixed(2)} ${t('frames per second', 'beelden per seconde')}, ${(1000 / hz).toFixed(2)} ms ${t('per frame', 'per beeld')}` : t('Measuring, leave this page open…', 'Bezig met meten, laat deze pagina open…')}</p>
      </div>
      <div className="rounded-xl overflow-hidden" style={{ ...sub, height: 60 }} aria-hidden="true"><div ref={track} style={{ width: 60, height: 60, background: '#ffb224', clipPath: 'polygon(46% 0, 100% 0, 54% 100%, 0 100%)' }} /></div>
      <Note>{t('Follow the amber shape with your eyes. The higher the refresh rate, the sharper it stays.', 'Volg de oranje vorm met je ogen. Hoe hoger de verversingssnelheid, hoe scherper hij blijft.')}</Note>
      <Btn onClick={() => setRun((r) => r + 1)} testid="hz-again">{t('Measure again', 'Opnieuw meten')}</Btn>
    </div>
  );
};

/* ================= Speakers ================= */
export const SpeakerTest = () => {
  const t = useT();
  const ctx = useRef(null);
  const playing = useRef(null);
  const [on, setOn] = useState(null);
  const [freq, setFreq] = useState(0);
  const stop = useCallback(() => {
    if (playing.current) { playing.current.stop(); playing.current = null; }
    setOn(null); setFreq(0);
  }, []);
  useEffect(() => () => { playing.current?.stop(); ctx.current?.close(); }, []);

  const play = (id, pan) => {
    stop();
    const c = ctx.current = ctx.current || new (window.AudioContext || window.webkitAudioContext)();
    c.resume();
    const o = c.createOscillator(); const g = c.createGain();
    // One channel is wired by itself: a panner would leave some sound on the other side in some browsers.
    const merge = c.createChannelMerger(2);
    o.connect(g);
    if (pan <= 0) g.connect(merge, 0, 0);
    if (pan >= 0) g.connect(merge, 0, 1);
    merge.connect(c.destination);
    const now = c.currentTime;
    g.gain.setValueAtTime(0, now);
    let secs;
    let clear;
    if (id === 'sweep') {
      secs = 12;
      o.frequency.setValueAtTime(20, now); o.frequency.exponentialRampToValueAtTime(20000, now + secs);
      g.gain.linearRampToValueAtTime(0.18, now + 0.1);
      const timer = setInterval(() => setFreq(Math.round(20 * 1000 ** Math.min(1, (c.currentTime - now) / secs))), 80);
      clear = () => clearInterval(timer);
    } else {
      secs = 1.8;
      o.frequency.value = pan < 0 ? 440 : pan > 0 ? 660 : 550;
      [0, 0.6, 1.2].forEach((s) => { g.gain.setValueAtTime(0, now + s); g.gain.linearRampToValueAtTime(0.25, now + s + 0.03); g.gain.setValueAtTime(0.25, now + s + 0.35); g.gain.linearRampToValueAtTime(0, now + s + 0.4); });
    }
    g.gain.setValueAtTime(id === 'sweep' ? 0.18 : 0, now + secs - 0.05);
    g.gain.linearRampToValueAtTime(0, now + secs);
    o.start(now); o.stop(now + secs);
    const mine = { stop: () => { clear?.(); o.onended = null; o.stop(); g.disconnect(); } };
    o.onended = () => { clear?.(); if (playing.current === mine) { playing.current = null; setOn(null); setFreq(0); } };
    playing.current = mine;
    setOn(id);
  };
  const Side = ({ id, pan, label }) => (
    <button type="button" onClick={() => play(id, pan)} data-testid={`spk-${id}`} aria-pressed={on === id} className="rounded-xl py-10 text-lg font-semibold transition-colors" style={on === id || (on === 'both' && id !== 'both') ? { background: '#ffb224', color: '#0b0f19' } : { ...sub, color: '#fff' }}>{label}</button>
  );
  return (
    <div className="space-y-4">
      <Note>{t('Start with your volume low. Click a side: the sound should come from that side only.', 'Zet je volume eerst laag. Klik op een kant: het geluid mag alleen van die kant komen.')}</Note>
      <div className="grid grid-cols-2 gap-3">
        {Side({ id: 'left', pan: -1, label: t('Left', 'Links') })}
        {Side({ id: 'right', pan: 1, label: t('Right', 'Rechts') })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={() => play('both', 0)} testid="spk-both">{t('Both sides', 'Beide kanten')}</Btn>
        <Btn variant="secondary" onClick={() => play('sweep', 0)} testid="spk-sweep">{t('From low to high', 'Van laag naar hoog')}</Btn>
        {on && <Btn variant="secondary" onClick={stop} testid="spk-stop">Stop</Btn>}
        {freq > 0 && <span className="text-white font-semibold ml-2" style={{ fontVariantNumeric: 'tabular-nums' }}>{freq.toLocaleString()} Hz</span>}
      </div>
      <Note>{t('The rising tone runs from 20 to 20,000 Hz. Most adults no longer hear the last part, and small speakers miss the first part.', 'De oplopende toon gaat van 20 tot 20.000 Hz. De meeste volwassenen horen het laatste stuk niet meer, en kleine luidsprekers laten het begin weg.')}</Note>
    </div>
  );
};
