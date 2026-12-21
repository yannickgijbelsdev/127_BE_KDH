import { mod } from './numbers.js';

// Length of an IBAN per country (IBAN registry, SWIFT), limited to Europe and the most used others.
const IBAN_LENGTH = {
  AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29, BY: 28, CH: 21, CY: 28, CZ: 24,
  DE: 22, DK: 18, EE: 20, EG: 29, ES: 24, FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, HR: 21,
  HU: 28, IE: 22, IL: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20, LB: 28, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27,
  MD: 24, ME: 22, MK: 19, MT: 31, NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29, RO: 24, RS: 22, SA: 24,
  SE: 24, SI: 19, SK: 24, SM: 27, TN: 24, TR: 26, UA: 29, VA: 22, XK: 20,
};

export const cleanIban = (s) => s.toUpperCase().replace(/^IBAN/, '').replace(/[^A-Z0-9]/g, '');
export const formatIban = (s) => cleanIban(s).replace(/(.{4})(?=.)/g, '$1 ');

/** { ok: true, country } or { ok: false, reason: 'format' | 'country' | 'length' | 'checksum', ... } */
export const checkIban = (input) => {
  const iban = cleanIban(input);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) return { ok: false, reason: 'format' };
  const country = iban.slice(0, 2);
  const length = IBAN_LENGTH[country];
  if (!length) return { ok: false, reason: 'country', country };
  if (iban.length !== length) return { ok: false, reason: 'length', country, length, got: iban.length };
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (c) => c.charCodeAt(0) - 55);
  return mod(digits, 97) === 1 ? { ok: true, country } : { ok: false, reason: 'checksum', country };
};

/* Belgian structured communication: ten digits and a two-digit check, the remainder after dividing by 97 (0 becomes 97). */
const ogmCheck = (ten) => String(mod(ten, 97) || 97).padStart(2, '0');
export const formatOgm = (d) => `+++${d.slice(0, 3)}/${d.slice(3, 7)}/${d.slice(7)}+++`;

export const makeOgm = (reference) => {
  const digits = String(reference).replace(/\D/g, '');
  if (!digits || digits.length > 10) return null;
  const ten = digits.padStart(10, '0');
  return formatOgm(ten + ogmCheck(ten));
};

/** The twelve digits of a valid structured communication, or null. */
export const readOgm = (input) => {
  if (!/^[\d\s+*/.-]+$/.test(input)) return null;
  const digits = input.replace(/\D/g, '');
  return digits.length === 12 && ogmCheck(digits.slice(0, 10)) === digits.slice(10) ? digits : null;
};

/**
 * The text in a payment QR code (EPC069-12, version 002). A Belgian structured communication goes in
 * the structured field, as Febelfin prescribes; anything else is free text.
 */
export const paymentQrText = ({ name, iban, amount, message = '' }) => {
  const ogm = readOgm(message.trim());
  const lines = [
    'BCD', '002', '1', 'SCT', '',
    name.trim().slice(0, 70),
    cleanIban(iban),
    amount ? `EUR${amount.toFixed(2)}` : '',
    '',
    ogm ? formatOgm(ogm) : '',
    ogm ? '' : message.trim().replace(/\s+/g, ' ').slice(0, 140),
  ];
  while (lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
};
