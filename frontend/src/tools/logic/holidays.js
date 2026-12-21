import { addDays } from './dates.js';

const day = (y, m, d) => new Date(Date.UTC(y, m - 1, d));

/** Easter Sunday in the Gregorian calendar (the Meeus/Jones/Butcher method). */
export const easter = (y) => {
  const a = y % 19; const b = Math.floor(y / 100); const c = y % 100;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return day(y, Math.floor(n / 31), (n % 31) + 1);
};

/** [date, English, Dutch, off]: off is false for days most people work. */
export const holidays = (country, y) => {
  const e = easter(y);
  const king = day(y, 4, 27).getUTCDay() === 0 ? 26 : 27;
  return country === 'be' ? [
    [day(y, 1, 1), 'New Year’s Day', 'Nieuwjaar', true],
    [addDays(e, 1), 'Easter Monday', 'Paasmaandag', true],
    [day(y, 5, 1), 'Labour Day', 'Dag van de Arbeid', true],
    [addDays(e, 39), 'Ascension Day', 'Onze-Lieve-Heer-Hemelvaart', true],
    [addDays(e, 50), 'Whit Monday', 'Pinkstermaandag', true],
    [day(y, 7, 21), 'Belgian National Day', 'Nationale feestdag', true],
    [day(y, 8, 15), 'Assumption Day', 'Onze-Lieve-Vrouw-Hemelvaart', true],
    [day(y, 11, 1), 'All Saints’ Day', 'Allerheiligen', true],
    [day(y, 11, 11), 'Armistice Day', 'Wapenstilstand', true],
    [day(y, 12, 25), 'Christmas Day', 'Kerstmis', true],
  ].sort((a, b) => a[0] - b[0]) : [
    [day(y, 1, 1), 'New Year’s Day', 'Nieuwjaarsdag', true],
    [addDays(e, -2), 'Good Friday', 'Goede Vrijdag', false],
    [e, 'Easter Sunday', 'Eerste paasdag', true],
    [addDays(e, 1), 'Easter Monday', 'Tweede paasdag', true],
    [day(y, 4, king), 'King’s Day', 'Koningsdag', true],
    [day(y, 5, 5), 'Liberation Day', 'Bevrijdingsdag', y % 5 === 0],
    [addDays(e, 39), 'Ascension Day', 'Hemelvaartsdag', true],
    [addDays(e, 49), 'Whit Sunday', 'Eerste pinksterdag', true],
    [addDays(e, 50), 'Whit Monday', 'Tweede pinksterdag', true],
    [day(y, 12, 25), 'Christmas Day', 'Eerste kerstdag', true],
    [day(y, 12, 26), 'Boxing Day', 'Tweede kerstdag', true],
  ].sort((a, b) => a[0] - b[0]);
};

/** The day off to take for a long weekend: Friday after a Thursday, Monday before a Tuesday. */
export const bridgeDay = (d) => ({ 4: addDays(d, 1), 2: addDays(d, -1) }[d.getUTCDay()] || null);
