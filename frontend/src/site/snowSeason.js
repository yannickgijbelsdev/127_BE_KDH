/** Every year it snows from 7 December up to and including 4 January, by the Belgian calendar. */
export const inSnowSeason = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', month: 'numeric', day: 'numeric' }).formatToParts(date);
  const part = (type) => Number(parts.find((p) => p.type === type).value);
  const day = part('month') * 100 + part('day');
  return day >= 1207 || day <= 104;
};
