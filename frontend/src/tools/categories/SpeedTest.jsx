import React, { useEffect, useRef, useState } from 'react';
import Engine from '@cloudflare/speedtest';
import { Activity, ArrowDown, ArrowUp, ShieldCheck, Smartphone } from 'lucide-react';
import { Btn, CopyBtn, Verdict, sub } from '../ui';
import { useLang, useT } from '../../lib/i18n';
import { useFinished } from '../../account/finished';
import { MARKS, place, recent, seconds, spell, uses } from '../logic/speed';

const locale = (lang) => (lang === 'nl' ? 'nl-BE' : 'en-GB');
const DOWN = '#ffb224';
const UP = '#8ab4f8';
const IDLE = 'rgba(255,255,255,.45)';

// The steps of Cloudflare's own test, without the largest files. A fast line goes on to larger files.
// Download and upload each get their own time, so that a slow line still gets to the upload.
const LIMIT = 25000;
const PARTS = {
  down: [
    { type: 'latency', numPackets: 1 },
    { type: 'download', bytes: 1e5, count: 1, bypassMinDuration: true },
    { type: 'latency', numPackets: 20 },
    { type: 'download', bytes: 1e5, count: 9 },
    { type: 'download', bytes: 1e6, count: 8 },
    { type: 'download', bytes: 1e7, count: 6 },
    { type: 'download', bytes: 2.5e7, count: 4 },
    { type: 'download', bytes: 1e8, count: 2 },
  ],
  up: [
    { type: 'upload', bytes: 1e5, count: 8 },
    { type: 'upload', bytes: 1e6, count: 6 },
    { type: 'upload', bytes: 1e7, count: 4 },
    { type: 'upload', bytes: 2.5e7, count: 4 },
  ],
};

/** Moves a number to its new value in half a second, or at once for people who prefer less movement. */
const useGlide = (target) => {
  const [shown, setShown] = useState(target);
  const now = useRef(target);
  useEffect(() => {
    const from = now.current;
    const show = (v) => { now.current = v; setShown(v); };
    if (from === target) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { show(target); return undefined; }
    const begin = performance.now();
    let frame = requestAnimationFrame(function step(at) {
      const part = Math.min(1, Math.max(0, at - begin) / 500);
      show(from + (target - from) * (1 - (1 - part) ** 3));
      if (part < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
};

// The dial runs from 120 degrees left of the top to 120 degrees right of it.
const at = (part, r) => { const a = ((part * 240 - 120) * Math.PI) / 180; return [200 + r * Math.sin(a), 190 - r * Math.cos(a)]; };
const arc = (part, r) => { const [x, y] = at(0, r); const [x2, y2] = at(part, r); return `M${x} ${y} A${r} ${r} 0 ${part * 240 > 180 ? 1 : 0} 1 ${x2} ${y2}`; };

const Dial = ({ mbps, color, value, unit, label, children }) => {
  const speed = useGlide(mbps);
  const part = place(speed);
  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: 440 }}>
      <svg viewBox="0 0 400 320" className="block w-full h-auto" aria-hidden="true">
        <path d={arc(1, 160)} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="22" />
        {part > 0.002 && <path d={arc(part, 160)} fill="none" stroke={color} strokeWidth="22" />}
        {MARKS.map((m, i) => {
          const [x, y] = at(i / (MARKS.length - 1), 126);
          return <text key={m} x={x} y={y + 5} textAnchor="middle" fontSize="14" fill={mbps > 0 && speed >= m ? '#fff' : 'rgba(255,255,255,.6)'}>{m}</text>;
        })}
        {!children && (
          <>
            <polygon points="196,166 204,166 201.5,88 198.5,88" fill="#fff" transform={`rotate(${part * 240 - 120} 200 190)`} />
            <circle cx="200" cy="190" r="9" fill="#fff" />
            <text x="200" y="272" textAnchor="middle" fontSize="46" fontWeight="700" fill="#fff" style={{ fontVariantNumeric: 'tabular-nums' }}>{value(speed)}</text>
            <text x="200" y="294" textAnchor="middle" fontSize="15" fill="rgba(255,255,255,.7)">{unit}</text>
            <text x="200" y="316" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">{label}</text>
          </>
        )}
      </svg>
      {children && <div className="absolute inset-x-0 flex justify-center" style={{ top: '59.4%', transform: 'translateY(-50%)' }}>{children}</div>}
    </div>
  );
};

/** One direction: its speed, and a bar for every measurement so far. */
const Direction = ({ icon: Icon, name, color, active, value, points, testid }) => {
  const t = useT();
  const lang = useLang();
  const [picked, setPicked] = useState(null);
  const top = Math.max(...points, 0);
  const round = (x) => x.toLocaleString(locale(lang), { maximumFractionDigits: x < 10 ? 1 : 0 });
  const one = picked !== null && points[picked];
  return (
    <section className="rounded-xl p-4" style={{ ...sub, borderColor: active ? color : sub.border.split('solid ')[1] }} data-testid={testid}>
      <h3 className="flex items-center gap-2 text-sm text-white"><Icon className="w-4 h-4" style={{ color }} aria-hidden="true" />{name}</h3>
      <p className="mt-1 text-3xl font-semibold text-white" style={{ fontVariantNumeric: 'tabular-nums' }}>
        <span data-testid={`${testid}-value`}>{value ? round(value) : '–'}</span> <span className="text-sm font-normal text-white text-opacity-70">Mbps</span>
      </p>
      <div className="mt-3 flex items-end" style={{ height: 56, gap: 2, borderBottom: '1px solid rgba(255,255,255,.15)' }} onMouseLeave={() => setPicked(null)} aria-hidden="true">
        {points.map((p, i) => (
          <span key={i} className="flex-1 h-full flex items-end" style={{ maxWidth: 16 }} onMouseEnter={() => setPicked(i)} onClick={() => setPicked(i)}>
            <span className="block w-full" style={{ height: `${Math.max(4, (p / top) * 100)}%`, background: color, opacity: picked === null || picked === i ? 1 : 0.45, borderRadius: '3px 3px 0 0' }} />
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-white text-opacity-70" style={{ minHeight: '1rem' }}>
        {one ? t(`Measurement ${picked + 1}: ${round(one)} Mbps`, `Meting ${picked + 1}: ${round(one)} Mbps`)
          : points.length ? t(`${points.length} measurements, fastest ${round(top)} Mbps`, `${points.length} metingen, snelste ${round(top)} Mbps`) : ' '}
      </p>
    </section>
  );
};

const Uses = ({ result }) => {
  const t = useT();
  const grade = uses(result);
  const names = {
    hd: t('Films in HD', 'Films in HD'),
    uhd: t('Films in 4K', 'Films in 4K'),
    call: t('Video calls', 'Videobellen'),
    game: t('Online games', 'Online gamen'),
    files: t('Sending large files', 'Grote bestanden versturen'),
    family: t('A whole household at once', 'Een heel gezin tegelijk'),
  };
  const words = [['✕', '#fca5a5', t('Too slow', 'Te traag')], ['!', '#ffb224', t('Just works', 'Gaat net')], ['✓', '#4ade80', t('Smooth', 'Vlot')]];
  return (
    <section>
      <h3 className="text-sm font-semibold text-white mb-3">{t('What your line is good for', 'Waar je lijn goed voor is')}</h3>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3" data-testid="speed-uses">
        {Object.entries(names).map(([k, name]) => {
          const [mark, color, word] = words[grade[k]];
          return (
            <li key={k} className="rounded-xl p-3 flex items-center gap-3" style={sub}>
              <span aria-hidden="true" className="flex-none w-7 h-7 rounded-full grid place-items-center text-sm font-bold" style={{ background: color, color: '#0b0f19' }}>{mark}</span>
              <span className="min-w-0"><span className="block text-sm font-semibold text-white">{name}</span><span className="block text-xs text-white text-opacity-70">{word}</span></span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

/** Response time at rest and while the line is busy: a large difference is what makes games and calls stutter. */
const Responses = ({ r }) => {
  const t = useT();
  const rows = [[t('At rest', 'In rust'), r.ping, IDLE], [t('While downloading', 'Tijdens het downloaden'), r.busyDown, DOWN], [t('While uploading', 'Tijdens het uploaden'), r.busyUp, UP]].filter(([, ms]) => ms !== undefined);
  const top = Math.max(...rows.map(([, ms]) => ms), 100);
  const busy = Math.max(r.busyDown || 0, r.busyUp || 0);
  if (!rows.length) return null;
  return (
    <section className="rounded-xl p-4" style={sub} data-testid="speed-responses">
      <h3 className="text-sm font-semibold text-white mb-3">{t('Response time (ping)', 'Reactietijd (ping)')}</h3>
      <dl className="space-y-3">
        {rows.map(([name, ms, color]) => (
          <div key={name}>
            <div className="flex justify-between gap-3 text-sm text-white"><dt>{name}</dt><dd style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.round(ms)} ms</dd></div>
            <div className="mt-1 h-2" aria-hidden="true"><div className="h-full" style={{ width: `${Math.max(1, (ms / top) * 100)}%`, background: color, borderRadius: '0 4px 4px 0' }} /></div>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-white text-opacity-70">
        {busy > 200 ? t('It rises a lot when the line is busy. Games and calls can stutter then. A router with smart queueing (SQM) helps.', 'Die loopt sterk op als je lijn bezig is. Games en gesprekken kunnen dan haperen. Een router met slimme wachtrijen (SQM) helpt.')
          : t('Lower is better. It hardly bothers you below 50 ms.', 'Lager is beter. Onder 50 ms merk je er weinig van.')}
        {r.jitter !== undefined && ` ${t(`Variation (jitter): ${Math.round(r.jitter)} ms.`, `Schommeling (jitter): ${Math.round(r.jitter)} ms.`)}`}
      </p>
    </section>
  );
};

const Waits = ({ down, up }) => {
  const t = useT();
  const units = { s: t('s', 's'), min: t('min', 'min'), h: t('h', 'u'), d: t('d', 'd') };
  const time = (gb, mbps) => { const s = seconds(gb, mbps); return s === null ? '–' : spell(s).map(([n, u]) => `${n} ${units[u]}`).join(' '); };
  const rows = [
    [t('Download a film of 5 GB', 'Een film van 5 GB downloaden'), time(5, down)],
    [t('Download a game of 80 GB', 'Een game van 80 GB downloaden'), time(80, down)],
    [t('Send 1 GB of photos', '1 GB aan foto’s versturen'), time(1, up)],
  ];
  return (
    <section className="rounded-xl p-4" style={sub} data-testid="speed-waits">
      <h3 className="text-sm font-semibold text-white mb-2">{t('How long you wait', 'Hoelang je wacht')}</h3>
      <dl>
        {rows.map(([name, wait]) => (
          <div key={name} className="flex justify-between gap-3 py-2 text-sm text-white" style={{ borderTop: '1px solid rgba(255,255,255,.08)' }}><dt>{name}</dt><dd className="font-semibold whitespace-nowrap">{wait}</dd></div>
        ))}
      </dl>
    </section>
  );
};

const GoodToKnow = () => {
  const t = useT();
  const points = [
    [Smartphone, t('Use Wi-Fi, not mobile data', 'Test liever op wifi dan op mobiele data'), t('On fast internet, one test uses up to about 500 MB.', 'Op snel internet verbruikt één test tot ongeveer 500 MB.')],
    [ShieldCheck, t('Cloudflare does the measuring', 'Cloudflare voert de meting uit'), t('This company sees your IP address and keeps the result for its statistics on internet speed.', 'Dat bedrijf ziet je IP-adres en bewaart het resultaat voor zijn statistieken over internetsnelheid.')],
  ];
  return (
    <section className="rounded-xl p-4" style={sub} data-testid="speed-note">
      <h3 className="text-sm font-semibold text-white mb-3">{t('Good to know before you start', 'Goed om te weten voor je start')}</h3>
      <ul className="grid sm:grid-cols-2 gap-4">
        {points.map(([Icon, title, text]) => (
          <li key={title} className="flex gap-3">
            <Icon className="flex-none w-5 h-5 mt-0.5" style={{ color: '#ffb224' }} aria-hidden="true" />
            <span className="text-sm"><strong className="block font-semibold text-white">{title}</strong><span className="text-white text-opacity-70">{text}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
};

const EMPTY = { downs: [], ups: [] };

const SpeedTest = () => {
  const t = useT();
  const lang = useLang();
  const engine = useRef(null);
  const [state, setState] = useState('ready');
  const [phase, setPhase] = useState(null); // ping, down or up
  const [r, setR] = useState(EMPTY);
  const [earlier, setEarlier] = useState([]);
  useFinished(state === 'done' && earlier[0]);
  useEffect(() => () => { engine.current?.pause(); engine.current = null; }, []);

  const measure = (part, got) => {
    const e = new Engine({ autoStart: false, measurements: PARTS[part], abortTestDuration: LIMIT });
    engine.current = e;
    const down = part === 'down';
    const read = () => {
      const x = e.results;
      const points = ((down ? x.getDownloadBandwidthPoints() : x.getUploadBandwidthPoints()) || []).map((p) => p.bps / 1e6);
      const next = down
        ? { ...got, downs: points, down: (x.getDownloadBandwidth() || 0) / 1e6, ping: x.getUnloadedLatency(), jitter: x.getUnloadedJitter(), busyDown: x.getDownLoadedLatency() }
        : { ...got, ups: points, up: (x.getUploadBandwidth() || 0) / 1e6, busyUp: x.getUpLoadedLatency() };
      setR(next);
      if (down && points.length > 1) setPhase('down');
      return next;
    };
    e.onResultsChange = () => { if (engine.current === e) read(); };
    e.onFinish = () => {
      if (engine.current !== e) return;
      const next = read();
      if (down && next.down) { setPhase('up'); measure('up', next); return; }
      engine.current = null;
      setPhase(null);
      if (!next.down) { setState('failed'); return; }
      setState('done');
      setEarlier((list) => [{ at: new Date(), down: next.down, up: next.up, ping: next.ping }, ...list].slice(0, 6));
    };
    // One failed request is no problem, but without an answer at the start there is no connection to measure.
    let errors = 0;
    e.onError = () => { errors += 1; if (down && errors === 5 && !e.results.getDownloadBandwidth() && engine.current === e) { engine.current = null; e.pause(); setPhase(null); setState('failed'); } };
    e.play();
  };
  const start = () => { engine.current?.pause(); setR(EMPTY); setState('running'); setPhase('ping'); measure('down', EMPTY); };
  const stop = () => { engine.current?.pause(); engine.current = null; setR(EMPTY); setPhase(null); setState('ready'); };

  const round = (x) => x.toLocaleString(locale(lang), { minimumFractionDigits: 0, maximumFractionDigits: x < 10 ? 1 : 0 });
  const steps = { ping: t('Measuring response time', 'Reactietijd meten'), down: t('Measuring download', 'Download meten'), up: t('Measuring upload', 'Upload meten') };
  const live = phase === 'down' ? recent(r.downs) : phase === 'up' ? recent(r.ups) : 0;
  const down = r.down || 0;
  const fit = down >= 100 ? t('Fast: plenty for a whole household', 'Snel: ruim genoeg voor een heel gezin')
    : down >= 25 ? t('Good: fine for 4K films and a few people online', 'Goed: prima voor 4K-films en een paar mensen tegelijk')
      : down >= 5 ? t('Moderate: enough for HD films, not for many people at once', 'Matig: genoeg voor HD-films, niet voor veel mensen tegelijk')
        : t('Slow: fine for mail and websites', 'Traag: prima voor mail en websites');
  const summary = `${t('Speed test', 'Speedtest')} 127.be\nDownload: ${round(down)} Mbps\nUpload: ${r.up ? round(r.up) : '–'} Mbps\nPing: ${r.ping === undefined ? '–' : Math.round(r.ping)} ms`;

  return (
    <div className="space-y-5">
      {(state === 'ready' || state === 'running') && <Dial
        mbps={live}
        color={phase === 'up' ? UP : DOWN}
        value={(x) => (phase === 'ping' ? (r.ping === undefined ? '…' : Math.round(r.ping)) : round(x))}
        unit={phase === 'ping' ? 'ms' : 'Mbps'}
        label={steps[phase]}
      >
        {state === 'ready' && (
          <button type="button" onClick={start} data-testid="speed-start" aria-label={t('Start the speed test', 'Start de speedtest')} className="k-speed-go">
            Start
          </button>
        )}
      </Dial>}
      <p role="status" className="sr-only">{phase ? steps[phase] : state === 'done' ? t('Done', 'Klaar') : ''}</p>

      {state === 'running' && <div className="flex justify-center"><Btn variant="secondary" onClick={stop} testid="speed-stop">Stop</Btn></div>}
      {(state === 'done' || state === 'failed') && (
        <div className="flex justify-center">
          <button type="button" onClick={start} data-testid="speed-again" className="k-speed-go">{t('Again', 'Opnieuw')}</button>
        </div>
      )}
      {state === 'failed' && <Verdict state="bad" title={t('The test could not reach the measuring server.', 'De test kon de meetserver niet bereiken.')} testid="speed-verdict"><p>{t('Check your connection, or switch off your ad blocker or VPN for this page.', 'Controleer je verbinding of zet je adblocker of VPN uit voor deze pagina.')}</p></Verdict>}

      {(state === 'running' || state === 'done') && (
        <div className="grid sm:grid-cols-3 gap-3">
          <section className="rounded-xl p-4" style={{ ...sub, borderColor: phase === 'ping' ? '#fff' : sub.border.split('solid ')[1] }}>
            <h3 className="flex items-center gap-2 text-sm text-white"><Activity className="w-4 h-4" aria-hidden="true" />Ping</h3>
            <p className="mt-1 text-3xl font-semibold text-white" style={{ fontVariantNumeric: 'tabular-nums' }}><span data-testid="speed-ping">{r.ping === undefined ? '–' : Math.round(r.ping)}</span> <span className="text-sm font-normal text-white text-opacity-70">ms</span></p>
            <p className="mt-3 text-xs text-white text-opacity-70">{t('The time a small message needs to go there and back.', 'De tijd die een klein bericht nodig heeft om heen en terug te gaan.')}</p>
          </section>
          <Direction icon={ArrowDown} name="Download" color={DOWN} active={phase === 'down'} value={r.down} points={r.downs} testid="speed-down" />
          <Direction icon={ArrowUp} name="Upload" color={UP} active={phase === 'up'} value={r.up} points={r.ups} testid="speed-up" />
        </div>
      )}

      {state === 'done' && (
        <>
          <Verdict state={down >= 25 ? 'ok' : 'warn'} title={fit} testid="speed-verdict" />
          <Uses result={{ down: r.down, up: r.up, ping: r.ping, busy: Math.max(r.ping || 0, r.busyDown || 0, r.busyUp || 0) }} />
          <div className="grid md:grid-cols-2 gap-3">
            <Responses r={r} />
            <Waits down={r.down} up={r.up} />
          </div>
          <CopyBtn text={summary} label={t('Copy the result', 'Kopieer het resultaat')} testid="speed-copy" />
        </>
      )}

      {earlier.length > 1 && state !== 'running' && (
        <section className="rounded-xl p-4" style={sub} data-testid="speed-earlier">
          <h3 className="text-sm font-semibold text-white mb-2">{t('Your tests on this page', 'Je tests op deze pagina')}</h3>
          <table className="w-full text-sm text-white" style={{ fontVariantNumeric: 'tabular-nums' }}>
            <thead><tr className="text-left text-white text-opacity-70">{[t('Time', 'Uur'), 'Download', 'Upload', 'Ping'].map((h) => <th key={h} className="py-1 font-normal">{h}</th>)}</tr></thead>
            <tbody>
              {earlier.map((x) => (
                <tr key={x.at.getTime()} style={{ borderTop: '1px solid rgba(255,255,255,.08)' }}>
                  <td className="py-2">{x.at.toLocaleTimeString(locale(lang), { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
                  <td>{round(x.down)} Mbps</td><td>{x.up ? `${round(x.up)} Mbps` : '–'}</td><td>{x.ping === undefined ? '–' : `${Math.round(x.ping)} ms`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-white text-opacity-70">{t('Test close to your router and further away, and you see what your Wi-Fi costs. This list disappears when you leave the page.', 'Test vlak bij je router en verder weg, dan zie je wat je wifi kost. Deze lijst verdwijnt als je de pagina verlaat.')}</p>
        </section>
      )}
      {(state === 'ready' || state === 'failed') && <GoodToKnow />}
    </div>
  );
};

export default SpeedTest;
