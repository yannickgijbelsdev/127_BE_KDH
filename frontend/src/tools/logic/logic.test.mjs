import assert from 'node:assert/strict';
import test from 'node:test';
import { checkIban, formatIban, makeOgm, paymentQrText, readOgm } from './banking.js';
import { csvCell, parseCsv } from './csv.js';
import { checkCompany } from './company.js';
import { addDays, daysBetween, isoWeek, parseDate, span, toInput, weekdaysBetween } from './dates.js';
import { cleanDomain, inspectDomain, joinTxt } from './domain.js';
import { drawNames, makeTeams, readNames } from './draw.js';
import { parseNumber } from './numbers.js';

test('numbers as people type them', () => {
  for (const [s, n] of [['1234.5', 1234.5], ['1234,5', 1234.5], ['1.234,50', 1234.5], ['1,234.50', 1234.5], ['€ 12', 12], ['-3', -3], ['1.234.567,8', 1234567.8]]) assert.equal(parseNumber(s), n, s);
  for (const s of ['', 'abc', '.', '1,2,3', '--1']) assert.ok(Number.isNaN(parseNumber(s)), s);
});

test('IBAN', () => {
  for (const s of ['BE68 5390 0754 7034', 'nl91abna0417164300', 'DE89370400440532013000', 'GB82 WEST 1234 5698 7654 32', 'FR1420041010050500013M02606']) assert.ok(checkIban(s).ok, s);
  assert.equal(checkIban('BE68 5390 0754 7035').reason, 'checksum');
  assert.equal(checkIban('BE68 5390 0754 703').reason, 'length');
  assert.equal(checkIban('ZZ68 5390 0754 7034').reason, 'country');
  assert.equal(checkIban('hello').reason, 'format');
  assert.equal(formatIban('be68539007547034'), 'BE68 5390 0754 7034');
});

test('Belgian structured communication', () => {
  assert.equal(makeOgm('1'), '+++000/0000/00101+++');
  assert.equal(makeOgm('97'), '+++000/0000/09797+++'); // remainder 0 is written as 97
  assert.equal(readOgm('+++090/9337/55493+++'), '090933755493');
  assert.equal(readOgm('090933755494'), null);
  assert.equal(readOgm('order 090933755493'), null);
  assert.equal(makeOgm('12345678901'), null);
});

test('payment QR text', () => {
  const base = { name: 'Red Cross', iban: 'BE72 0000 0000 1616' };
  assert.equal(paymentQrText({ ...base, amount: 1, message: 'Urgency fund' }), 'BCD\n002\n1\nSCT\n\nRed Cross\nBE72000000001616\nEUR1.00\n\n\nUrgency fund');
  assert.equal(paymentQrText({ ...base, amount: 12.5, message: '090/9337/55493' }), 'BCD\n002\n1\nSCT\n\nRed Cross\nBE72000000001616\nEUR12.50\n\n+++090/9337/55493+++');
  assert.equal(paymentQrText(base), 'BCD\n002\n1\nSCT\n\nRed Cross\nBE72000000001616');
});

test('company numbers', () => {
  assert.deepEqual(checkCompany('0422.928.512'), { ok: true, country: 'BE', full: 'BE 0422.928.512', checked: 'digits' });
  assert.ok(checkCompany('BE 422 928 512').ok);
  assert.equal(checkCompany('BE0422928513').ok, false);
  assert.ok(checkCompany('NL004495445B01').ok);
  assert.ok(checkCompany('NL000099998B57').ok); // sole trader, example of the Dutch tax office
  assert.equal(checkCompany('NL123456789B01').ok, false);
  assert.equal(checkCompany('DE123456789').checked, 'shape');
  assert.equal(checkCompany('hello'), null);
});

test('dates', () => {
  const d = parseDate;
  assert.equal(daysBetween(d('2026-03-28'), d('2026-03-30')), 2);
  assert.deepEqual(span(d('2000-02-29'), d('2026-02-28')), { years: 26, months: 0, days: 0 });
  assert.deepEqual(span(d('2026-01-31'), d('2026-03-01')), { years: 0, months: 1, days: 1 });
  assert.equal(weekdaysBetween(d('2026-12-21'), d('2026-12-28')), 5);
  assert.equal(weekdaysBetween(d('2026-12-26'), d('2026-12-28')), 0);
  assert.equal(toInput(addDays(d('2026-12-31'), 1)), '2027-01-01');
  for (const [s, w] of [['2026-01-01', 1], ['2026-12-31', 53], ['2027-01-03', 53], ['2027-01-04', 1], ['2024-12-30', 1]]) assert.equal(isoWeek(d(s)), w, s);
  assert.equal(d('2026-02-30'), null);
});

test('drawing names', () => {
  const same = (x) => x;
  const names = ['An', 'Bob', 'Cas', 'Dirk', 'Els', 'Fons'];
  const couple = (a, b) => [a, b].sort().join() === 'An,Bob';
  for (let i = 0; i < 200; i += 1) {
    const pairs = drawNames(names, couple, (l) => [...l].sort(() => Math.random() - 0.5));
    assert.equal(new Set(pairs.map((p) => p[1])).size, 6);
    assert.ok(pairs.every(([a, b]) => a !== b && b && !couple(a, b)));
  }
  assert.equal(drawNames(['An', 'Bob', 'Cas'], couple, same)?.length ?? null, null);
  assert.deepEqual(readNames('An\nBob, an\n\n Cas '), ['An', 'Bob', 'Cas']);
  assert.deepEqual(makeTeams([1, 2, 3, 4, 5], 2), [[1, 3, 5], [2, 4]]);
});

test('domain names and records', async () => {
  for (const s of ['https://www.Koodh.com/en?x=1', 'info@koodh.com', 'koodh.com.', 'koodh.com:443']) assert.equal(cleanDomain(s), 'koodh.com', s);
  for (const s of ['', 'koodh', '1.2.3.4', 'a b.com']) assert.equal(cleanDomain(s), '', s);
  assert.equal(joinTxt('"v=DKIM1; p=ab" "cd"'), 'v=DKIM1; p=abcd');
  const zone = {
    'x.be A': ['1.2.3.4'], 'x.be MX': ['10 mail.x.be.'], 'x.be TXT': ['v=spf1 include:_spf.y.be a -all', 'other'],
    '_spf.y.be TXT': ['v=spf1 include:_spf.y.be mx ip4:1.1.1.1 ~all'], '_dmarc.x.be TXT': ['v=DMARC1; p=none'], 'k1._domainkey.x.be TXT': ['v=DKIM1; p=abc'],
  };
  const query = async (n, t) => ({ status: 0, signed: false, data: zone[`${n} ${t}`] || [] });
  const r = await inspectDomain('x.be', '', query, async () => true);
  assert.equal(r.lookups, 4);
  assert.deepEqual(r.dkim, ['k1']);
  assert.deepEqual(r.mx, [{ prio: 10, host: 'mail.x.be' }]);
  assert.equal(r.dmarc.records.length, 1);
  assert.equal((await inspectDomain('sub.x.be', '', query, async () => true)).dmarc.at, 'x.be');
  assert.equal(await inspectDomain('x.be', '', async () => ({ status: 3, data: [] })), null);
});

test('CSV', () => {
  assert.deepEqual(parseCsv('a,b\r\n1,"x, ""y""\nz"\n'), [['a', 'b'], ['1', 'x, "y"\nz']]);
  assert.deepEqual(parseCsv('a;b\n1,5;2'), [['a', 'b'], ['1,5', '2']]);
  assert.equal(csvCell('x, "y"'), '"x, ""y"""');
  assert.equal(csvCell(3), '3');
});
