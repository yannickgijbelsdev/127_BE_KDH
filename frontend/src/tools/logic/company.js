import { mod } from './numbers.js';

// How VAT numbers look in the other EU countries. Only the shape is checked for these.
const SHAPES = {
  AT: /^U\d{8}$/, BG: /^\d{9,10}$/, CY: /^\d{8}[A-Z]$/, CZ: /^\d{8,10}$/, DE: /^\d{9}$/, DK: /^\d{8}$/, EE: /^\d{9}$/,
  EL: /^\d{9}$/, ES: /^[A-Z0-9]\d{7}[A-Z0-9]$/, FI: /^\d{8}$/, FR: /^[A-Z0-9]{2}\d{9}$/, HR: /^\d{11}$/, HU: /^\d{8}$/,
  IE: /^\d[A-Z0-9+*]\d{5}[A-Z]{1,2}$/, IT: /^\d{11}$/, LT: /^(\d{9}|\d{12})$/, LU: /^\d{8}$/, LV: /^\d{11}$/, MT: /^\d{8}$/,
  PL: /^\d{10}$/, PT: /^\d{9}$/, RO: /^\d{2,10}$/, SE: /^\d{12}$/, SI: /^\d{8}$/, SK: /^\d{10}$/,
};

const belgian = (digits) => /^[01]\d{9}$/.test(digits) && 97 - mod(digits.slice(0, 8), 97) === Number(digits.slice(8));

// Companies: the nine digits pass the eleven test. Sole traders (since 2020): the whole number passes modulo 97.
const dutch = (body) => {
  const m = body.match(/^(\d{9})B(\d{2})$/);
  if (!m) return false;
  const sum = [...m[1]].slice(0, 8).reduce((s, d, i) => s + Number(d) * (9 - i), 0);
  if (sum % 11 === Number(m[1][8])) return true;
  return mod(`2321${m[1]}11${m[2]}`, 97) === 1;
};

/**
 * { ok, country, full, checked } where checked says whether the check digits were tested ('digits')
 * or only the shape ('shape'). Null when the country can't be recognised.
 */
export const checkCompany = (input) => {
  let s = input.toUpperCase().replace(/[^A-Z0-9+*]/g, '');
  if (/^\d{9}$/.test(s)) s = `0${s}`; // an old Belgian number without the leading zero
  if (/^\d{10}$/.test(s)) s = `BE${s}`;
  if (/^\d{9}B\d{2}$/.test(s)) s = `NL${s}`;
  if (s.startsWith('GR')) s = `EL${s.slice(2)}`;
  const country = s.slice(0, 2);
  let body = s.slice(2);
  if (country === 'BE') {
    if (body.length === 9) body = `0${body}`;
    return { ok: belgian(body), country, full: belgian(body) ? `BE ${body.slice(0, 4)}.${body.slice(4, 7)}.${body.slice(7)}` : s, checked: 'digits' };
  }
  if (country === 'NL') return { ok: dutch(body), country, full: s, checked: 'digits' };
  if (SHAPES[country]) return { ok: SHAPES[country].test(body), country, full: s, checked: 'shape' };
  return null;
};
