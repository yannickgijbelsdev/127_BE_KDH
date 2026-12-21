/** Reads a number the way people type it: 1234.5, 1234,5, 1.234,50 and 1,234.50 all work. NaN when it is not a number. */
export const parseNumber = (input) => {
  let s = String(input).replace(/[\s\u00a0'€%]/g, '');
  if (!/^[+-]?[\d.,]*\d[\d.,]*$/.test(s)) return NaN;
  const dot = s.lastIndexOf('.');
  const comma = s.lastIndexOf(',');
  if (dot >= 0 && comma >= 0) {
    const thousands = dot > comma ? ',' : '.';
    s = s.split(thousands).join('');
  }
  s = s.replace(',', '.');
  return /^[+-]?\d*\.?\d*$/.test(s) ? Number(s) : NaN;
};

/** Remainder of a long number, given as digits, divided by m. */
export const mod = (digits, m) => [...digits].reduce((r, d) => (r * 10 + Number(d)) % m, 0);
