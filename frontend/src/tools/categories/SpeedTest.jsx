import React, { useEffect, useRef, useState } from 'react';
import Engine from '@cloudflare/speedtest';
import { Btn, Note, Stat, Verdict } from '../ui';
import { useLang, useT } from '../../lib/i18n';

const locale = (lang) => (lang === 'nl' ? 'nl-BE' : 'en-GB');

// The usual steps of Cloudflare's own test, without the largest files. A fast line stops earlier.
const STEPS = [
  { type: 'latency', numPackets: 1 },
  { type: 'download', bytes: 1e5, count: 1, bypassMinDuration: true },
  { type: 'latency', numPackets: 20 },
  { type: 'download', bytes: 1e5, count: 9 },
  { type: 'download', bytes: 1e6, count: 8 },
  { type: 'upload', bytes: 1e5, count: 8 },
  { type: 'upload', bytes: 1e6, count: 6 },
  { type: 'download', bytes: 1e7, count: 6 },
  { type: 'upload', bytes: 1e7, count: 4 },
  { type: 'download', bytes: 2.5e7, count: 4 },
  { type: 'upload', bytes: 2.5e7, count: 4 },
  { type: 'download', bytes: 1e8, count: 2 },
];

const SpeedTest = () => {
  const t = useT();
  const lang = useLang();
  const engine = useRef(null);
  const [state, setState] = useState('ready');
  const [r, setR] = useState({});
  useEffect(() => () => engine.current?.pause(), []);

  const start = () => {
    engine.current?.pause();
    setR({}); setState('running');
    const e = new Engine({ autoStart: false, measurements: STEPS, abortTestDuration: 60000 });
    engine.current = e;
    const read = () => setR({ down: e.results.getDownloadBandwidth(), up: e.results.getUploadBandwidth(), ping: e.results.getUnloadedLatency(), jitter: e.results.getUnloadedJitter(), busy: e.results.getDownLoadedLatency() });
    e.onResultsChange = () => engine.current === e && read();
    e.onFinish = () => { if (engine.current === e) { read(); setState(e.results.getDownloadBandwidth() ? 'done' : 'failed'); } };
    // One failed request is no problem, but without an answer at the start there is no connection to measure.
    let errors = 0;
    e.onError = () => { errors += 1; if (errors === 5 && !e.results.getDownloadBandwidth() && engine.current === e) { engine.current = null; e.pause(); setState('failed'); } };
    e.play();
  };
  const stop = () => { engine.current?.pause(); engine.current = null; setState('ready'); };

  const mbps = (bps) => (bps ? `${(bps / 1e6).toLocaleString(locale(lang), { maximumFractionDigits: bps < 1e7 ? 1 : 0 })} Mbps` : '–');
  const ms = (x) => (x === undefined ? '–' : `${Math.round(x)} ms`);
  const down = (r.down || 0) / 1e6;
  const fit = down >= 100 ? t('Plenty for a whole household: 4K films, large downloads and calls at the same time.', 'Ruim genoeg voor een heel gezin: 4K-films, grote downloads en videobellen tegelijk.')
    : down >= 25 ? t('Good for 4K films and calls, with a few people online.', 'Goed voor 4K-films en videobellen, met een paar mensen tegelijk online.')
      : down >= 5 ? t('Enough for HD films and calls, but not for many people at once.', 'Genoeg voor HD-films en videobellen, maar niet met veel mensen tegelijk.')
        : t('Fine for mail and websites. Films and calls may stutter.', 'Prima voor mail en websites. Films en videobellen kunnen haperen.');
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-3" aria-live={state === 'done' ? 'polite' : 'off'}>
        <Stat big label="Download" value={mbps(r.down)} testid="speed-down" />
        <Stat big label="Upload" value={mbps(r.up)} testid="speed-up" />
        <Stat label={t('Response time (ping)', 'Reactietijd (ping)')} value={ms(r.ping)} testid="speed-ping" />
        <Stat label={t('Variation (jitter)', 'Schommeling (jitter)')} value={ms(r.jitter)} testid="speed-jitter" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {state === 'running' ? <Btn variant="secondary" onClick={stop} testid="speed-stop">Stop</Btn> : <Btn onClick={start} testid="speed-start">{state === 'ready' ? t('Start the speed test', 'Start de speedtest') : t('Test again', 'Test opnieuw')}</Btn>}
        {state === 'running' && <span role="status" className="text-sm text-white">{t('Measuring, this takes up to a minute…', 'Bezig met meten, dit duurt hooguit een minuut…')}</span>}
      </div>
      {state === 'done' && (
        <Verdict state={down >= 25 ? 'ok' : 'warn'} title={fit} testid="speed-verdict">
          {r.busy > 200 && <p>{t(`While downloading, the response time rises to ${Math.round(r.busy)} ms. Games and calls can stutter then.`, `Tijdens het downloaden loopt de reactietijd op tot ${Math.round(r.busy)} ms. Games en gesprekken kunnen dan haperen.`)}</p>}
        </Verdict>
      )}
      {state === 'failed' && <Verdict state="bad" title={t('The test could not reach the measuring server.', 'De test kon de meetserver niet bereiken.')} testid="speed-verdict"><p>{t('Check your connection, or switch off your ad blocker or VPN for this page.', 'Controleer je verbinding of zet je adblocker of VPN uit voor deze pagina.')}</p></Verdict>}
      <Note>{t('The test sends and receives data with Cloudflare, which sees your IP address and keeps the results for its internet statistics. On a fast line it can use a few hundred MB, so do not run it on a small mobile plan.', 'De test wisselt gegevens uit met Cloudflare. Dat bedrijf ziet je IP-adres en bewaart de resultaten voor zijn internetstatistieken. Op een snelle lijn kan de test een paar honderd MB gebruiken, dus doe hem niet met een klein mobiel abonnement.')}</Note>
    </div>
  );
};

export default SpeedTest;
