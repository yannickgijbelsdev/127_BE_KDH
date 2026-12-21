const DAY = 86400000;
// Dates are handled as UTC midnights, so summer time never adds or drops a day.
export const parseDate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCDate() === +m[3] ? d : null;
};
export const toInput = (d) => d.toISOString().slice(0, 10);
export const today = () => {
  const n = new Date();
  return toInput(new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())));
};
export const addDays = (d, n) => new Date(d.getTime() + n * DAY);
export const daysBetween = (a, b) => Math.round((b - a) / DAY);

const addMonths = (d, n) => {
  const day = d.getUTCDate();
  const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const last = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate();
  r.setUTCDate(Math.min(day, last));
  return r;
};

/** Whole years, months and days from a to b (a must not be after b). */
export const span = (a, b) => {
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (addMonths(a, months) > b) months -= 1;
  return { years: Math.floor(months / 12), months: months % 12, days: daysBetween(addMonths(a, months), b) };
};

/** Monday to Friday, counting the first day and not the last. */
export const weekdaysBetween = (a, b) => {
  const days = daysBetween(a, b);
  let n = Math.floor(days / 7) * 5;
  for (let i = 0; i < days % 7; i += 1) {
    const wd = addDays(a, i).getUTCDay();
    if (wd !== 0 && wd !== 6) n += 1;
  }
  return n;
};

/** ISO week number, as used in Belgium and the Netherlands: week 1 holds the first Thursday of the year. */
export const isoWeek = (d) => {
  const thursday = addDays(d, 3 - ((d.getUTCDay() + 6) % 7));
  const jan1 = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return Math.floor((thursday - jan1) / DAY / 7) + 1;
};
