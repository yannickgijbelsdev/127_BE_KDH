import { addSpan, amount, jitterOf, median, recent, steady } from './speed.js';

/**
 * Measures ping, download and upload against Cloudflare's measuring server, and reports several times a second.
 *
 * The speed is counted while the bytes move, not once a whole file is in: a file can take many seconds, and the
 * dial would stand still for as long. The server refuses files of 100 MB, and too many requests in a short time,
 * so this uses few requests, a limit on the data, and never keeps asking after a refusal.
 */
const SERVER = 'https://speed.cloudflare.com';
const LANES = 2;
const DOWN = { ms: 10000, bytes: 3.5e8, file: 2.5e7 };
const UP = { ms: 9000, bytes: 1.5e8, first: 6.4e4, file: 1.6e7, piece: 700 };
const PING_MS = 2500;
const STALL = 4000; // without a byte for this long, a request is given up and asked again
const SILENCE = 9000; // without any byte at all for this long, there is nothing to measure
const TICK = 150;

const url = (path, params) => `${SERVER}${path}?${new URLSearchParams({ ...params, r: Math.random().toString(36).slice(2) })}`;
const sleep = (ms) => new Promise((done) => { setTimeout(done, ms); });
const refused = (status) => status === 429 || status === 403;

/** One small message there and back, in ms. Null when it fails. */
const ping = async (signal) => {
  const address = url('/__down', { bytes: 0 });
  const stop = new AbortController();
  const quit = () => stop.abort();
  signal.addEventListener('abort', quit);
  const timer = setTimeout(quit, STALL);
  try {
    const begin = performance.now();
    const res = await fetch(address, { cache: 'no-store', signal: stop.signal });
    const wall = performance.now() - begin;
    await res.arrayBuffer();
    if (!res.ok) return { refused: refused(res.status) };
    // The browser's own timing leaves out the setting up of the connection. The server says how long it worked itself.
    const entry = performance.getEntriesByName(address)[0];
    const exact = entry && entry.requestStart > 0 && entry.responseStart > entry.requestStart;
    const server = Number(/cfReq(?:uest)?Dur(?:ation)?;\s*dur=([0-9.]+)/i.exec(res.headers.get('server-timing') || '')?.[1]) || 0;
    const ms = exact ? entry.responseStart - entry.requestStart : wall;
    return { ms: ms - server > 1 ? ms - server : ms, exact };
  } catch { return null; } finally { clearTimeout(timer); signal.removeEventListener('abort', quit); }
};

const pings = async (signal, tell) => {
  const list = [];
  const end = performance.now() + PING_MS;
  let failed = 0;
  let stopped = false;
  for (let i = 0; i < 16 && performance.now() < end && failed < 3 && !stopped && !signal.aborted; i += 1) {
    const p = await ping(signal);
    if (!p) { failed += 1; await sleep(150); } else if (p.refused) stopped = true;
    // The first one can include the setting up of the connection.
    else if (i > 0 || p.exact) { list.push(p.ms); tell(list); }
  }
  return { list, refused: stopped, failed: !list.length && !stopped };
};

/** Runs one direction for a fixed time. lane(run) sends or receives until run.over(), and counts bytes with run.add(). */
const direction = async (plan, lane, signal, tell) => {
  const stop = new AbortController();
  const quit = () => stop.abort();
  signal.addEventListener('abort', quit);
  const opened = performance.now();
  const run = {
    signal: stop.signal, slots: [], busy: [], total: 0, asked: 0, begin: null, last: opened, refused: false,
    over: () => stop.signal.aborted || run.refused || run.total >= plan.bytes || run.asked >= plan.bytes,
    now: () => performance.now() - run.begin,
    // Bytes that moved between two moments. The clock starts at the first one, so a slow start does not count.
    add: (from, to, bytes) => {
      if (run.begin === null) run.begin = from;
      run.last = to;
      run.total += bytes;
      addSpan(run.slots, from - run.begin, to - run.begin, bytes);
    },
  };
  let live = () => 0;
  const lanes = Promise.all(Array.from({ length: LANES }, async (_, i) => {
    let failed = 0;
    while (!run.over() && failed < 4) {
      const ok = await lane(run, i, (f) => { live = f; });
      failed = ok ? 0 : failed + 1;
      if (!ok && !run.over()) await sleep(250 * failed);
    }
  }));
  const timer = setInterval(() => {
    const at = performance.now();
    const since = run.begin === null ? 0 : at - run.begin;
    if (since >= plan.ms || at - run.last > SILENCE) { quit(); return; }
    tell({ live: run.begin === null ? 0 : live(at), slots: run.slots, ms: since, part: Math.max(since / plan.ms, run.total / plan.bytes) });
  }, TICK);
  // How the line answers while it is busy.
  const busy = (async () => {
    await sleep(1200);
    while (!stop.signal.aborted && !run.refused && run.busy.length < 12) {
      const p = await ping(stop.signal);
      if (p?.refused) return;
      if (p?.ms !== undefined && !stop.signal.aborted) run.busy.push(p.ms);
      await sleep(700);
    }
  })();
  await lanes;
  clearInterval(timer);
  const ms = run.begin === null ? 0 : Math.min(plan.ms, run.last - run.begin);
  quit();
  signal.removeEventListener('abort', quit);
  await busy.catch(() => {});
  return { slots: run.slots, ms, mbps: steady(run.slots, ms), busy: median(run.busy), refused: run.refused };
};

/** Calls stop when there has been no progress for STALL ms. */
const watchdog = (stop) => {
  let timer = setTimeout(stop, STALL);
  return { feed: () => { clearTimeout(timer); timer = setTimeout(stop, STALL); }, end: () => clearTimeout(timer) };
};

const downloadLane = async (run, i, setLive) => {
  setLive((at) => recent(run.slots, at - run.begin));
  const own = new AbortController();
  const quit = () => own.abort();
  run.signal.addEventListener('abort', quit);
  const dog = watchdog(quit);
  let got = 0;
  try {
    const res = await fetch(url('/__down', { bytes: DOWN.file }), { cache: 'no-store', signal: own.signal });
    if (!res.ok) { if (refused(res.status)) run.refused = true; return false; }
    run.asked += DOWN.file;
    let from = performance.now();
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return got > 0;
      const to = performance.now();
      got += value.length;
      run.add(from, to, value.length);
      from = to;
      dog.feed();
      if (run.total >= DOWN.bytes) { quit(); return true; }
    }
  } catch { return got > 0; } finally { dog.end(); run.signal.removeEventListener('abort', quit); }
};

// A browser cannot say how much of an upload is out. So the pieces are small enough to take under a second each,
// and while one is under way its age says how fast it can be at most.
const uploadLane = () => {
  const zeros = new Blob([new Uint8Array(UP.file)]);
  const now = Array.from({ length: LANES }, () => ({ rate: 0, size: UP.first, sent: null }));
  const speed = (at) => now.reduce((sum, l) => sum + (l.sent && l.rate ? Math.min(l.rate, l.size / Math.max(1, at - l.sent)) : l.rate), 0) * 8 / 1e3;
  return async (run, i, setLive) => {
    setLive(speed);
    const mine = now[i];
    const own = new AbortController();
    const quit = () => own.abort();
    run.signal.addEventListener('abort', quit);
    const timer = setTimeout(quit, STALL * 2);
    try {
      mine.sent = performance.now();
      run.asked += mine.size;
      const res = await fetch(url('/__up', {}), { method: 'POST', body: zeros.slice(0, mine.size, 'text/plain'), signal: own.signal });
      const to = performance.now();
      if (!res.ok) { if (refused(res.status)) run.refused = true; return false; }
      run.add(mine.sent, to, mine.size);
      mine.rate = mine.size / Math.max(1, to - mine.sent);
      mine.size = Math.round(Math.min(UP.file, mine.size * 6, Math.max(3.2e4, mine.rate * UP.piece)));
      return true;
    } catch { mine.rate = 0; mine.size = Math.max(3.2e4, Math.round(mine.size / 4)); return false; } finally { mine.sent = null; clearTimeout(timer); run.signal.removeEventListener('abort', quit); }
  };
};

/**
 * tell({ phase, live, part, ... }) is called while it runs. part is how far the whole test is, from 0 to 1.
 * The answer has why: 'refused' or 'offline' when there is no result.
 */
export const runSpeedTest = async (tell, signal) => {
  // A full list of timings makes the browser drop the new ones.
  performance.clearResourceTimings?.();
  let r = { downs: [], ups: [] };
  const say = (phase, live, part, more) => { r = { ...r, ...more }; if (!signal.aborted) tell({ ...r, phase, live, part }); };
  const speeds = (d) => ({ list: Array.from({ length: Math.floor(d.ms / 500) }, (_, i) => (amount(d.slots, i * 500, (i + 1) * 500) * 8) / 5e5), now: steady(d.slots, d.ms) });
  say('ping', 0, 0);

  const idle = await pings(signal, (list) => say('ping', 0, 0.1 * Math.min(1, list.length / 16), { ping: median(list), jitter: jitterOf(list) }));
  if (idle.refused || idle.failed) return { why: idle.refused ? 'refused' : 'offline' };

  say('down', 0, 0.1);
  const down = await direction(DOWN, downloadLane, signal, (d) => { const s = speeds(d); say('down', d.live, 0.1 + 0.47 * Math.min(1, d.part), { downs: s.list, down: s.now }); });
  if (!down.mbps) return { why: down.refused ? 'refused' : 'offline' };
  say('up', 0, 0.57, { downs: speeds(down).list, down: down.mbps, busyDown: down.busy });

  const up = await direction(UP, uploadLane(), signal, (d) => { const s = speeds(d); say('up', d.live, 0.57 + 0.43 * Math.min(1, d.part), { ups: s.list, up: s.now }); });
  return { ...r, ups: speeds(up).list, up: up.mbps, busyUp: up.busy };
};
