import { addDays, isoWeek } from './dates.js';

/** The Monday of an ISO week. */
export const mondayOf = (year, week) => {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  return addDays(jan4, (week - 1) * 7 - ((jan4.getUTCDay() + 6) % 7));
};
export const weeksIn = (year) => isoWeek(new Date(Date.UTC(year, 11, 28)));

/** Minutes a time zone is ahead of UTC at a moment. */
export const zoneOffset = (zone, ms) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    .formatToParts(ms).map((x) => [x.type, +x.value]));
  return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 60000) * 60000) / 60000;
};
/** The moment at which the clocks in a zone show this ("2026-12-21T20:00"). NaN when it is not a date. */
export const momentIn = (zone, local) => {
  const wall = Date.parse(`${local}Z`);
  if (Number.isNaN(wall)) return NaN;
  const guess = wall - zoneOffset(zone, wall) * 60000;
  return wall - zoneOffset(zone, guess) * 60000;
};

const FRACTIONS = { '½': 1 / 2, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 1 / 4, '¾': 3 / 4, '⅛': 1 / 8 };
const NUMBER = '(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+\\s*[½⅓⅔¼¾⅛]|[½⅓⅔¼¾⅛]|\\d+(?:[.,]\\d+)?)';
const amount = (s) => {
  let n = 0;
  let rest = s;
  for (const [c, v] of Object.entries(FRACTIONS)) if (rest.includes(c)) { n += v; rest = rest.replace(c, ' '); }
  for (const part of rest.trim().split(/\s+/).filter(Boolean)) {
    const [a, b] = part.split('/');
    n += b ? a / b : Number(a.replace(',', '.'));
  }
  return n;
};
/** Multiplies the first amount of every line, so "1 tin (400 g)" becomes "2 tins of 400 g" and not two of 800. */
export const scaleRecipe = (text, factor, show) => text.split('\n').map((line) => {
  const m = new RegExp(`^([^\\d½⅓⅔¼¾⅛]*)(${NUMBER})(?:(\\s*[-–]\\s*)(${NUMBER}))?`).exec(line);
  if (!m) return line;
  return m[1] + show(amount(m[2]) * factor) + (m[4] ? m[3] + show(amount(m[4]) * factor) : '') + line.slice(m[0].length);
}).join('\n');

/** Bedtimes or wake-up times, in minutes after midnight, for whole sleep cycles. */
export const SLEEP = { cycle: 90, fallAsleep: 15 };
export const sleepTimes = (mode, minutes) => [6, 5, 4, 3].map((n) => {
  const total = n * SLEEP.cycle + SLEEP.fallAsleep;
  const at = mode === 'wake' ? minutes - total : minutes + total;
  return { cycles: n, hours: (n * SLEEP.cycle) / 60, at: ((at % 1440) + 1440) % 1440 };
});

/** Page numbers (from 0) in "1-3, 5, 8-". Null when it can not be read or a page does not exist. */
export const pageList = (text, count) => {
  const pages = [];
  for (const part of text.split(/[,;]/).map((s) => s.trim()).filter(Boolean)) {
    const m = /^(\d+)?\s*(-)?\s*(\d+)?$/.exec(part);
    if (!m || (!m[1] && !m[3])) return null;
    const from = Number(m[1] || 1);
    const to = m[2] ? Number(m[3] || count) : from;
    if (from < 1 || to > count || from > to) return null;
    for (let i = from; i <= to; i += 1) pages.push(i - 1);
  }
  return pages.length ? pages : null;
};
