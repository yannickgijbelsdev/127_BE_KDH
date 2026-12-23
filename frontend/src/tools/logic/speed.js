/** The dial gives slow lines as much room as fast ones: every step takes an equal part. */
export const MARKS = [0, 5, 10, 25, 50, 100, 250, 500, 1000];

/** Where a speed in Mbps sits on the dial, from 0 (left) to 1 (right). */
export const place = (mbps) => {
  if (!(mbps > 0)) return 0;
  const i = MARKS.findIndex((m) => mbps < m);
  if (i < 0) return 1;
  return (i - 1 + (mbps - MARKS[i - 1]) / (MARKS[i] - MARKS[i - 1])) / (MARKS.length - 1);
};

/** The middle value. Undefined without values. */
export const median = (values) => {
  const list = [...values].sort((a, b) => a - b);
  const half = list.length / 2;
  return list.length ? (list[Math.floor(half)] + list[Math.ceil(half) - 1]) / 2 : undefined;
};

/** How much the response time changes from one message to the next. */
export const jitterOf = (values) => (values.length > 1 ? values.slice(1).reduce((sum, v, i) => sum + Math.abs(v - values[i]), 0) / (values.length - 1) : undefined);

const SLOT = 100; // ms

/** Counts bytes that moved between two moments (in ms), spread over slots of a tenth of a second. */
export const addSpan = (slots, from, to, bytes) => {
  const a = Math.max(0, from);
  const b = Math.max(a, to);
  const first = Math.floor(a / SLOT);
  const last = Math.floor(b / SLOT);
  while (slots.length <= last) slots.push(0);
  if (first === last) { slots[first] += bytes; return; }
  for (let i = first; i <= last; i += 1) slots[i] += (bytes * (Math.min(b, (i + 1) * SLOT) - Math.max(a, i * SLOT))) / (b - a);
};

/** Bytes that moved between two moments. */
export const amount = (slots, from, to) => {
  let sum = 0;
  for (let i = Math.max(0, Math.floor(from / SLOT)); i < slots.length && i * SLOT < to; i += 1) sum += (slots[i] * (Math.min(to, (i + 1) * SLOT) - Math.max(from, i * SLOT))) / SLOT;
  return sum;
};

/** The speed in Mbps over the last second. Starts at a whole slot, since the bytes of the last slot all came before now. */
export const recent = (slots, now) => {
  const first = Math.max(0, Math.floor(now / SLOT) - 9);
  return (slots.slice(first).reduce((a, b) => a + b, 0) * 8) / 1e3 / Math.max(SLOT, now - first * SLOT);
};

/**
 * The speed in Mbps out of what moved in ms. Leaves out the start, where a connection is still picking up speed,
 * then the slowest quarter and the fastest tenth, so that one hiccup or one burst does not decide the result.
 */
export const steady = (slots, ms) => {
  if (!(ms > 0)) return 0;
  const from = ms > 3000 ? 1500 : ms * 0.3;
  const step = Math.min(500, ms - from);
  const speeds = [];
  for (let t = from; t + step <= ms + 1; t += step) speeds.push((amount(slots, t, t + step) * 8) / 1e3 / step);
  speeds.sort((a, b) => a - b);
  const kept = speeds.slice(Math.floor(speeds.length * 0.25), speeds.length - Math.floor(speeds.length * 0.1));
  return kept.length ? kept.reduce((a, b) => a + b, 0) / kept.length : 0;
};

/** What the line is good for. down and up in Mbps, response times in ms. 2 = smooth, 1 = just works, 0 = too slow. */
export const uses = ({ down = 0, up = 0, ping = Infinity, busy = ping }) => {
  const grade = (good, ok) => (good ? 2 : ok ? 1 : 0);
  return {
    hd: grade(down >= 10, down >= 5),
    uhd: grade(down >= 40, down >= 25),
    call: grade(down >= 5 && up >= 5 && busy < 200, down >= 2 && up >= 2 && busy < 400),
    game: grade(down >= 5 && ping < 50 && busy < 100, down >= 3 && ping < 100 && busy < 250),
    files: grade(up >= 20, up >= 5),
    family: grade(down >= 100 && up >= 10, down >= 50 && up >= 5),
  };
};

/** Seconds to move a number of gigabytes. */
export const seconds = (gigabytes, mbps) => (mbps > 0 ? (gigabytes * 8000) / mbps : null);

/** A duration in the two largest units that matter: [[1, 'h'], [7, 'min']]. */
export const spell = (s) => {
  if (s < 60) return [[Math.max(1, Math.round(s)), 's']];
  const minutes = Math.round(s / 60);
  if (minutes < 60) return [[minutes, 'min']];
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return [[hours, 'h'], [minutes % 60, 'min']].filter(([n]) => n);
  return [[Math.floor(hours / 24), 'd'], [hours % 24, 'h']].filter(([n]) => n);
};
