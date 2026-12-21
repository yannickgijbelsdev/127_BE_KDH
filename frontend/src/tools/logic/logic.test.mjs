import assert from 'node:assert/strict';
import test from 'node:test';
import { checkIban, formatIban, makeOgm, paymentQrText, readOgm } from './banking.js';
import { csvCell, parseCsv } from './csv.js';
import { checkCompany } from './company.js';
import { addDays, daysBetween, isoWeek, parseDate, span, toInput, weekdaysBetween } from './dates.js';
import { cleanDomain, inspectDomain, joinTxt } from './domain.js';
import { drawNames, makeTeams, readNames } from './draw.js';
import { parseNumber } from './numbers.js';
import { EN } from '../guides/en.js';
import { NL } from '../guides/nl.js';
import { TOOLS, getTool } from '../registry.js';
import { convert } from './units.js';
import { bridgeDay, holidays } from './holidays.js';
import { momentIn, mondayOf, pageList, scaleRecipe, sleepTimes, weeksIn } from './daily.js';
import { energyCost, loan, loanLeft, settle } from './household.js';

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

test('units', () => {
  assert.equal(convert('length', 1, 'mi', 'km'), 1.609344);
  assert.equal(convert('temperature', 100, 'c', 'f'), 212);
  assert.equal(convert('temperature', 350, 'f', 'c').toFixed(1), '176.7');
  assert.equal(convert('volume', 1, 'l', 'dl'), 10);
  assert.equal(convert('speed', 100, 'kmh', 'mph').toFixed(2), '62.14');
});

test('holidays', () => {
  const on = (c, y, name) => holidays(c, y).find((h) => h[2] === name)[0].toISOString().slice(0, 10);
  assert.equal(on('be', 2027, 'Paasmaandag'), '2027-03-29');
  assert.equal(on('be', 2026, 'Onze-Lieve-Heer-Hemelvaart'), '2026-05-14');
  assert.equal(on('nl', 2024, 'Eerste paasdag'), '2024-03-31');
  assert.equal(on('nl', 2025, 'Koningsdag'), '2025-04-26'); // the 27th was a Sunday
  assert.equal(on('nl', 2038, 'Eerste paasdag'), '2038-04-25');
  assert.equal(holidays('be', 2027).length, 10);
  assert.equal(bridgeDay(new Date('2027-05-06')).toISOString().slice(0, 10), '2027-05-07');
  assert.equal(bridgeDay(new Date('2027-03-29')), null);
});

test('weeks and time zones', () => {
  assert.equal(mondayOf(2027, 1).toISOString().slice(0, 10), '2027-01-04');
  assert.equal(mondayOf(2026, 53).toISOString().slice(0, 10), '2026-12-28');
  assert.deepEqual([2026, 2027].map(weeksIn), [53, 52]);
  assert.equal(new Date(momentIn('America/New_York', '2026-12-21T20:00')).toISOString(), '2026-12-22T01:00:00.000Z');
  assert.equal(new Date(momentIn('Asia/Kolkata', '2026-07-01T12:00')).toISOString(), '2026-07-01T06:30:00.000Z');
  assert.equal(new Date(momentIn('Europe/Brussels', '2027-03-28T03:30')).toISOString(), '2027-03-28T01:30:00.000Z');
});

test('recipe, sleep and pages', () => {
  const show = (n) => String(Math.round(n * 100) / 100);
  assert.equal(scaleRecipe('200 g flour\n1 1/2 cup milk\n½ onion\n2-3 eggs\n1 tin (400 g)\n- 0,5 l water\nsalt', 2, show), '400 g flour\n3 cup milk\n1 onion\n4-6 eggs\n2 tin (400 g)\n- 1 l water\nsalt');
  assert.equal(sleepTimes('wake', 7 * 60)[1].at, 23 * 60 + 15);
  assert.equal(sleepTimes('bed', 23 * 60)[1].at, 6 * 60 + 45);
  assert.deepEqual(pageList('1-3, 5', 6), [0, 1, 2, 4]);
  assert.deepEqual(pageList('5-', 6), [4, 5]);
  assert.equal(pageList('7', 6), null);
  assert.equal(pageList('a', 6), null);
});

test('shared costs, loan and energy', () => {
  const r = settle(['a', 'b', 'c'], [{ by: 0, cents: 10000 }, { by: 1, cents: 1 }]);
  assert.equal(r.balance.reduce((x, y) => x + y, 0), 0);
  assert.deepEqual(settle(['a', 'b'], [{ by: 0, cents: 3000 }]).payments, [{ from: 1, to: 0, cents: 1500 }]);
  assert.deepEqual(settle(['a', 'b'], []).payments, []);
  assert.equal(loan(200000, 3, 240, 'nominal').monthly.toFixed(2), '1109.20');
  assert.equal(loan(1200, 0, 12, 'nominal').monthly, 100);
  assert.ok(loan(200000, 3, 240, 'effective').monthly < 1109.2);
  assert.ok(Math.abs(loanLeft(200000, 3, 240, 'effective', 240)) < 0.01);
  assert.equal(energyCost(2000, 1, 365, 0.35).cost.toFixed(2), '255.50');
});

test('every tool has a page in both languages', () => {
  for (const { id, nl, related = [] } of TOOLS) {
    assert.ok(nl && EN[id] && NL[id], id);
    for (const r of related) assert.ok(getTool(r), `${id}: ${r}`);
  }
});
