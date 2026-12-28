import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanTenant, findTenant, m365Records, spfWithMicrosoft } from './m365.js';
import { NO_CHANGES, audioArgs, cutProblem, readTime } from './audio.js';
import { checkIban, formatIban, makeOgm, paymentQrText, readOgm } from './banking.js';
import { csvCell, parseCsv } from './csv.js';
import { checkCompany } from './company.js';
import { addDays, daysBetween, isoWeek, parseDate, span, toInput, weekdaysBetween } from './dates.js';
import { cleanDomain, inspectDomain, joinTxt } from './domain.js';
import { drawNames, makeTeams, readNames } from './draw.js';
import { parseNumber } from './numbers.js';
import { EN } from '../guides/en.js';
import { NL } from '../guides/nl.js';
import { cleanLink, inOrder, readHash, setRank, topMissing } from './wishlist.js';
import { TOOLS, getTool } from '../registry.js';
import { EN as LEARN_EN } from '../../learn/en.js';
import { NL as LEARN_NL } from '../../learn/nl.js';
import { GROUPS, LESSONS, getLesson, relatedLessons, searchLessons } from '../../learn/registry.js';
import { convert } from './units.js';
import { bridgeDay, holidays } from './holidays.js';
import { momentIn, mondayOf, pageList, scaleRecipe, sleepTimes, weeksIn } from './daily.js';
import { execFileSync } from 'node:child_process';
import * as yaml from 'js-yaml';
import { CLOUD_IMAGES, dockerInstall, homeAssistantVm, isIpWithMask, isSshKey, isUserName, isTimeZone, proxmoxCloudVm, proxmoxLxc, proxmoxOnDebian, proxmoxPostInstall, serverSetup, sh, windowsApps } from './scripts.js';
import { CHECKS, isTenantId, officeConfig, officeInstall, officeRemove, oneDriveInstall, oneDriveRemove, ps, windowsCheck } from './windows.js';
import { PROJECTS, arePlayerNames, composeFile, isMinecraftVersion, minecraftFile, portProblems } from './compose.js';
import { age, inUse, mailProvider, nameProvider, ownerPage, readDate, reverseName, statusText } from './whois.js';
import { MARKS, addSpan, amount, jitterOf, median, place, recent, seconds, spell, steady, uses } from './speed.js';
import { EMPTY, addEvent, grade, parts, readEvents } from './siteTest.js';
import { timeLeft } from './timeLeft.js';
import { codeOf, hostOf } from './securityScan.js';
import { energyCost, loan, loanLeft, settle } from './household.js';

test('numbers as people type them', () => {
  for (const [s, n] of [['1234.5', 1234.5], ['1234,5', 1234.5], ['1.234,50', 1234.5], ['1,234.50', 1234.5], ['€ 12', 12], ['-3', -3], ['1.234.567,8', 1234567.8]]) assert.equal(parseNumber(s), n, s);
  for (const s of ['', 'abc', '.', '1,2,3', '--1']) assert.ok(Number.isNaN(parseNumber(s)), s);
});

test('audio settings', () => {
  for (const [s, n] of [['', null], ['90', 90], ['1:30', 90], ['0:01:30', 90], ['1:02:03,5', 3723.5]]) assert.equal(readTime(s), n, s);
  for (const s of ['abc', '1:', '1:75', '1:2:3:4', '-5']) assert.ok(Number.isNaN(readTime(s)), s);
  assert.equal(cutProblem({ start: '1:00', end: '0:30' }), 'order');
  assert.equal(cutProblem({ start: '', end: '0' }), 'order');
  assert.equal(cutProblem({ start: 'x', end: '' }), 'time');
  assert.equal(cutProblem({ start: '0:30', end: '' }), null);
  const args = (format, s) => audioArgs('in', 'out', format, { ...NO_CHANGES, ...s }).join(' ');
  assert.equal(args('mp3', {}), '-i in -vn -c:a libmp3lame out');
  assert.equal(args('wav', { start: '1', end: '1:00', codec: 'pcm_s24le', channels: '1', rate: '44100', volume: '150' }), '-i in -vn -ss 1 -to 60 -c:a pcm_s24le -ar 44100 -af aresample=ochl=mono:rematrix_maxval=1,volume=1.5 out');
  assert.equal(args('mp3', { codec: 'pcm_s24le', rate: '96000' }), '-i in -vn -c:a libmp3lame out');
  assert.equal(args('flac', { bitrate: '128k' }), '-i in -vn -c:a flac out');
  assert.equal(args('ogg', { bitrate: '128k' }), '-i in -vn -c:a libvorbis -q:a 4 out');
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
  const without = (status, spf) => async (n, t) => (n.includes('_domainkey') ? { status, data: [] } : n === 'x.be' && t === 'TXT' && spf ? { status: 0, data: [spf] } : spf ? { status: 0, data: [] } : query(n, t));
  const dkimState = async (q) => (await inspectDomain('x.be', '', q, async () => true)).dkimState;
  assert.equal(r.dkimState, 'found');
  assert.equal(await dkimState(without(3)), 'missing');
  assert.equal(await dkimState(without(0)), 'unknown');
  assert.equal(await dkimState(without(3, 'v=spf1 -all')), 'no-mail');
  assert.equal(await dkimState(without(3, 'v=spf1 include:y.be -all')), 'missing');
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

const inBoth = [(en) => en, (en, nl) => nl];
const KEY = `ssh-ed25519 ${'A'.repeat(68)} o'neil@pc`;

test('install scripts', () => {
  assert.equal(execFileSync('bash', ['-c', `printf %s ${sh("a'b $(id) `id`")}`]).toString(), "a'b $(id) `id`");
  assert.ok(isSshKey(KEY));
  for (const s of ['', 'ssh-ed25519 AAAA', `${KEY}\nrm -rf /`, '-----BEGIN OPENSSH PRIVATE KEY-----']) assert.ok(!isSshKey(s), s);
  for (const s of ['root', 'Jan', 'a b', '-x', 'a;b']) assert.ok(!isUserName(s), s);
  assert.ok(isIpWithMask('192.168.1.5/24') && !isIpWithMask('192.168.1.5') && !isIpWithMask('192.168.1.500/24') && !isIpWithMask('1.1.1.1/24/x'));
  assert.ok(isTimeZone('Europe/Brussels') && !isTimeZone('Europe/Brussels; id') && !isTimeZone('Mars/One'));
  const vm = { id: '', name: 'project', cores: '2', memory: '1024', disk: '20', storage: 'local-lvm', bridge: 'vmbr0', user: 'beheer', key: KEY };
  for (const t of inBoth) {
    const all = [
      proxmoxPostInstall({}, t), proxmoxPostInstall({ enterpriseOff: false, freeRepo: true, update: false }, t), proxmoxOnDebian({}, t), dockerInstall({ group: true }, t), homeAssistantVm(vm, t),
      proxmoxLxc({ ...vm, system: 'alpine-3', ip: '', docker: true }, t), proxmoxLxc({ ...vm, id: '120', system: 'debian-13-standard', ip: '10.0.0.2/24', gateway: '10.0.0.1' }, t),
      ...Object.keys(CLOUD_IMAGES).flatMap((image) => [true, false].map((template) => proxmoxCloudVm({ ...vm, image, template }, t))),
      serverSetup({ user: 'beheer', key: KEY, timeZone: 'Europe/Brussels', firewall: true, updates: true, fail2ban: true, onlyKeys: true }, t), serverSetup({ user: 'beheer', key: KEY, timeZone: 'UTC' }, t),
    ];
    for (const s of all) {
      execFileSync('bash', ['-n'], { input: s });
      assert.doesNotMatch(s, /undefined|null\b(?<!\/dev\/null)|false|NaN/);
    }
  }
});

test('Windows scripts', () => {
  assert.equal(ps("programma’s 'x'"), "'programma’’s ''x'''");
  assert.ok(isTenantId('11111111-2222-3333-4444-555555555555') && !isTenantId("1' ; x"));
  const office = { plan: 'O365BusinessRetail', apps: ['Word', 'OneDrive'], language: 'nl-nl', channel: 'Current', bits: '64', visio: true, removeOld: true };
  const xml = officeConfig(office);
  assert.match(xml, /<ExcludeApp ID="Excel" \/>/);
  assert.doesNotMatch(xml, /ExcludeApp ID="(Word|OneDrive)"/);
  for (const t of inBoth) {
    for (const on of [true, false]) {
      const remove = oneDriveRemove({ cleanup: on, block: on }, t);
      const all = [officeInstall(office, t), officeRemove({ version: 'All', cleanup: on }, t), oneDriveInstall({ silent: on, folders: on, unblock: on, tenant: '11111111-2222-3333-4444-555555555555' }, t), remove, windowsCheck({ checks: CHECKS.map(([c]) => c), repair: on }, t), windowsApps({ apps: ['a.b'], upgrade: on }, t)];
      for (const s of all) assert.doesNotMatch(s, /undefined|NaN|\bnull\b/);
      assert.doesNotMatch(remove, /Remove-Folder.*\$env:OneDrive/); // the files of the user stay
      assert.ok(all[1].indexOf('Read-Host') < all[1].indexOf('Get-Download \'https'));
    }
  }
});

test('Compose files', () => {
  const all = PROJECTS.map((p) => p.id);
  assert.deepEqual(portProblems(PROJECTS, {}), { wrong: [], double: [] });
  assert.deepEqual(portProblems(PROJECTS, { jellyfin: '3000', n8n: 'x' }).double, [{ port: '3000', names: ['Jellyfin', 'Homepage'] }]);
  assert.deepEqual(portProblems(PROJECTS, { n8n: 'x' }).wrong, ['n8n']);
  for (const t of inBoth) {
    const d = yaml.load(composeFile({ ids: all, host: '10.0.0.5', timeZone: 'Europe/Brussels', ports: { homepage: '3010' } }, t));
    assert.equal(Object.keys(d.services).length, PROJECTS.length + 1);
    assert.deepEqual(d.services.homepage.environment, { HOMEPAGE_ALLOWED_HOSTS: '10.0.0.5:3010' });
    assert.deepEqual(d.services.vaultwarden.ports, ['127.0.0.1:8082:80']);
    for (const s of Object.values(d.services)) for (const v of s.volumes || []) if (!/^[./]/.test(v)) assert.ok(v.split(':')[0] in d.volumes, v);
    const m = yaml.load(minecraftFile({ type: 'PAPER', version: '', memory: '2', port: '25570', motd: 'a "b" $c: é', players: '5', difficulty: 'hard', mode: 'survival', whitelist: 'Jan, Piet', ops: '' }, t));
    assert.equal(m.services.minecraft.environment.MOTD, 'a "b" $$c: é');
    assert.equal(m.services.minecraft.environment.WHITELIST, 'Jan,Piet');
  }
  assert.ok(isMinecraftVersion('1.21.4') && isMinecraftVersion('') && !isMinecraftVersion('latest;'));
  assert.ok(arePlayerNames('Jan, Piet_1') && !arePlayerNames('a"b'));
});

test('WHOIS', async () => {
  for (const s of ['2012-06-13T10:00:00Z', 'Wed Jun 13 2012', '13-Jun-2012', '20120613', '13.06.2012', '13/06/2012', '2012. 06. 13.'.replace(/\. /g, '.'), 'June 13 2012', '13 June 2012', 'Wed Jun 13 10:00:00 2012']) assert.equal(readDate(s)?.toISOString().slice(0, 10), '2012-06-13', s);
  for (const s of ['', null, 'before Aug-1996', 'unknown', '2012-13-45']) assert.equal(readDate(s), null, s);
  assert.deepEqual(age(new Date('2012-06-13'), new Date('2026-06-12')).years, 13);
  assert.equal(mailProvider(['x-be.mail.protection.outlook.com']), 'Microsoft 365');
  assert.equal(nameProvider(['ada.ns.cloudflare.com']), 'Cloudflare');
  assert.equal(statusText('client transfer prohibited'), statusText('clientTransferProhibited'));
  assert.ok(statusText('NOT AVAILABLE') && !statusText('strange'));
  assert.equal(reverseName('1.2.3.4'), '4.3.2.1.in-addr.arpa');
  const answers = { 'x.be A': ['1.2.3.4'], 'x.be MX': ['20 b.', '10 aspmx.l.google.com.'], 'x.be NS': ['ns1.x.be.'], '4.3.2.1.in-addr.arpa PTR': ['web.host.be.'] };
  assert.deepEqual(await inUse('x.be', async (n, k) => ({ data: answers[`${n} ${k}`] || [], signed: false })), { ips: ['1.2.3.4'], reverse: 'web.host.be', mail: ['aspmx.l.google.com', 'b'], ns: ['ns1.x.be'], signed: false });
});

test('every tool has a page in both languages', () => {
  for (const { id, nl, related = [] } of TOOLS) {
    assert.ok(nl && EN[id] && NL[id], id);
    for (const r of related) assert.ok(getTool(r), `${id}: ${r}`);
  }
});

test('wishlist', () => {
  assert.deepEqual(setRank([], 'a', 0), ['a']);
  assert.deepEqual(setRank(['a', 'b', 'c'], 'd', 0), ['d', 'a', 'b']);
  assert.deepEqual(setRank(['a', 'b', 'c'], 'c', 0), ['c', 'a', 'b']);
  assert.deepEqual(setRank(['a', 'b', 'c'], 'b', 1), ['a', 'c']);
  const list = { items: ['a', 'b', 'c', 'd'].map((id) => ({ id })), top: ['d', 'b'] };
  assert.deepEqual(inOrder(list).map((x) => x.id), ['d', 'b', 'a', 'c']);
  assert.equal(topMissing(list), 1);
  assert.equal(topMissing({ items: [{ id: 'a' }], top: ['a'] }), 0);
  assert.equal(cleanLink(' shop.be/lego?a=1 '), 'https://shop.be/lego?a=1');
  assert.equal(cleanLink('shop.be:8080/x'), 'https://shop.be:8080/x');
  assert.equal(cleanLink(''), '');
  for (const s of ['javascript:alert(1)', 'data:text/html,x', 'lego', 'ftp://shop.be/a', 'https://']) assert.equal(cleanLink(s), null, s);
  assert.deepEqual(readHash('#list=abcdefgh12345678'), { id: 'abcdefgh12345678', key: null });
  assert.deepEqual(readHash('#edit=abcdefgh12345678.abcdefgh12345678'), { id: 'abcdefgh12345678', key: 'abcdefgh12345678' });
  for (const s of ['', '#list=', '#edit=abcdefgh12345678', '#list=../../account']) assert.equal(readHash(s), null, s);
});

test('speed test', () => {
  assert.deepEqual([0, -1, undefined, NaN].map(place), [0, 0, 0, 0]);
  MARKS.forEach((m, i) => assert.equal(place(m), i / (MARKS.length - 1)));
  assert.equal(place(5000), 1);
  assert.ok(place(75) > place(50) && place(75) < place(100));
  assert.deepEqual([median([]), median([3, 1, 2]), median([4, 1, 2, 3])], [undefined, 2, 2.5]);
  assert.deepEqual([jitterOf([5]), jitterOf([10, 12, 9])], [undefined, 2.5]);
  // 10 Mbps is 1250 bytes per ms. One file over the whole time and many small ones give the same.
  const one = [];
  addSpan(one, 0, 10000, 1.25e7);
  assert.ok(Math.abs(steady(one, 10000) - 10) < 0.01 && Math.abs(amount(one, 250, 750) - 625000) < 1);
  assert.ok(Math.abs(recent(one.slice(0, 50), 5000) - 10) < 0.01);
  const many = [];
  for (let i = 0; i < 10000; i += 7) addSpan(many, i, i + 7, 1250 * 7);
  assert.ok(Math.abs(steady(many, 10000) - 10) < 0.2);
  // Two seconds without data do not pull the result down.
  const hiccup = [];
  for (let i = 0; i < 10000; i += 100) if (i < 4000 || i >= 6000) addSpan(hiccup, i, i + 100, 125000);
  assert.ok(steady(hiccup, 10000) > 9.5);
  assert.equal(steady([], 0), 0);
  const fast = uses({ down: 500, up: 50, ping: 10, busy: 30 });
  assert.ok(Object.values(fast).every((x) => x === 2));
  assert.ok(Object.values(uses({})).every((x) => x === 0));
  assert.equal(uses({ down: 500, up: 50, ping: 10, busy: 500 }).game, 0);
  assert.equal(seconds(1, 8), 1000);
  assert.equal(seconds(1, 0), null);
  assert.deepEqual([0.2, 45, 3599, 3600, 4020, 90000].map(spell), [[[1, 's']], [[45, 's']], [[1, 'h']], [[1, 'h']], [[1, 'h'], [7, 'min']], [[1, 'd'], [1, 'h']]]);
});

test('website test', async () => {
  const bytes = new TextEncoder().encode('{"type":"plan","steps":[{"id":"open","label":"Één"}]}\n{"type":"step","id":"open","state":"done"}\n{"type":"result","score":80}');
  // In small pieces, so lines and letters are cut in half.
  const body = new ReadableStream({ start(c) { for (let i = 0; i < bytes.length; i += 5) c.enqueue(bytes.slice(i, i + 5)); c.close(); } });
  let state = EMPTY;
  await readEvents(body, (e) => { state = addEvent(state, e); });
  assert.deepEqual(state.steps, [{ id: 'open', label: 'Één', state: 'done', detail: undefined }]);
  assert.equal(state.result.score, 80);
  // Every round of downloading starts the list again.
  state = [1, 2, 1].reduce((t, done) => addEvent(t, { type: 'file', name: `f${done}`, done, total: 2 }), EMPTY);
  assert.deepEqual([state.files.length, state.total], [1, 2]);
  assert.deepEqual([100, 90, 89, 50, 49].map(grade), ['ok', 'ok', 'warn', 'warn', 'bad']);
  assert.deepEqual(parts('Use `a` now'), [['Use ', false], ['a', true], [' now', false]]);
});

test('security scan: the code and the name of the website', async () => {
  assert.equal(await codeOf('a'.repeat(48)), '127-97daac0ee9998dfcad6c9c0970da5ca411c86233'); // the same as in backend/tests/test_security_scan.py
  for (const s of ['https://www.Example.com/contact?a=1', 'www.example.com', ' www.example.com:443/ ']) assert.equal(hostOf(s), 'www.example.com');
});

test('where the owner of a domain is shown', () => {
  assert.equal(ownerPage('vrt.be', 'nl').url, 'https://www.dnsbelgium.be/nl/whois/info/vrt.be/details');
  assert.equal(ownerPage('vrt.be', 'en').url, 'https://www.dnsbelgium.be/en/whois/info/vrt.be/details');
  assert.equal(ownerPage('europa.eu', 'nl').url, 'https://whois.eurid.eu/en/search/?domain=europa.eu');
  assert.equal(ownerPage('koodh.com', 'nl'), null);
});

test('time left', () => {
  assert.deepEqual(timeLeft(((((365 * 24) + 3) * 60 + 4) * 60 + 5) * 1000 + 999), [365, 3, 4, 5]);
  assert.deepEqual(timeLeft(-5000), [0, 0, 0, 0]);
});

test('Microsoft 365: tenant names', async () => {
  for (const s of ['Koodh', 'koodh.onmicrosoft.com', 'https://koodh.onmicrosoft.com/x', 'info@koodh.onmicrosoft.com']) assert.equal(cleanTenant(s), 'koodh', s);
  for (const s of ['', 'koodh.com', 'a b', '-a', 'a/b']) assert.equal(cleanTenant(s), '', s);
  const id = '31537af4-6d77-4bb9-a681-d2394888ea26';
  const answer = (ok, body) => async () => ({ ok, json: async () => body });
  assert.equal(await findTenant('x', answer(true, { token_endpoint: `https://login.microsoftonline.com/${id}/oauth2/v2.0/token` })), id);
  assert.equal(await findTenant('x', answer(false, { error_description: "AADSTS90002: Tenant 'x' not found." })), null);
  await assert.rejects(findTenant('x', answer(false, { error_description: 'AADSTS90033: busy' })));
});

test('Microsoft 365: SPF keeps the other senders', () => {
  assert.equal(spfWithMicrosoft([]), 'v=spf1 include:spf.protection.outlook.com -all');
  assert.equal(spfWithMicrosoft(['v=spf1 include:_spf.x.be a ~all']), 'v=spf1 include:spf.protection.outlook.com include:_spf.x.be a ~all');
  assert.equal(spfWithMicrosoft(['v=spf1 mx ~all', 'v=spf1 include:spf.protection.outlook.com mx -all']), 'v=spf1 include:spf.protection.outlook.com mx ~all');
  assert.equal(spfWithMicrosoft(['v=spf1 redirect=_spf.x.be']), 'v=spf1 include:spf.protection.outlook.com redirect=_spf.x.be');
});

test('Microsoft 365: records', async () => {
  const ask = async (zone, form) => {
    const r = await m365Records({ domain: 'x.be', ...form }, async (n, t) => ({ status: 0, data: zone[`${n} ${t}`] || [] }));
    return Object.fromEntries(r.rows.map((x) => [x.id, x]));
  };
  // Nothing known: what only Microsoft can tell is not made up.
  let r = await ask({}, { tenant: 'xx', policy: 'reject', report: 'a@x.be', devices: true });
  for (const id of ['verify', 'mx', 'dkim1', 'dkim2']) assert.deepEqual([r[id].state, r[id].value], ['copy', ''], id);
  assert.equal(r.dmarc.value, 'v=DMARC1; p=reject; rua=mailto:a@x.be');
  assert.equal(r.autodiscover.state, 'set');
  assert.ok(r.teams && r.registration && r.enrollment);
  // The old addresses.
  r = await ask({ 'x-be.mail.protection.outlook.com A': ['1.1.1.1'], 'selector1-x-be._domainkey.xx.onmicrosoft.com TXT': ['v=DKIM1; k=rsa; p=abc;'], 'x.be MX': ['10 mail.x.be.'] }, { tenant: 'xx', teams: false });
  assert.deepEqual([r.mx.state, r.mx.value, r.mx.others], ['set', 'x-be.mail.protection.outlook.com', true]);
  assert.equal(r.dkim2.value, 'selector2-x-be._domainkey.xx.onmicrosoft.com');
  assert.equal(r.teams, undefined);
  // The new ones, with a letter from Microsoft.
  const fresh = { 'x-be.o-v1.mx.microsoft A': ['1.1.1.1'], 'selector1-x-be._domainkey.xx.n-v1.dkim.mail.microsoft TXT': ['v=DKIM1; p=abc'] };
  r = await ask(fresh, { tenant: 'xx' });
  assert.equal(r.mx.value, 'x-be.o-v1.mx.microsoft');
  assert.equal(r.dkim2.value, 'selector2-x-be._domainkey.xx.n-v1.dkim.mail.microsoft');
  // Two answers are no answer.
  assert.equal((await ask({ ...fresh, 'x-be.p-v1.mx.microsoft A': ['1.1.1.1'] }, {})).mx.state, 'copy');
  // Already set, but the DKIM of an old tenant does not count.
  const done = {
    'x.be MX': ['0 x-be.mail.protection.outlook.com.'], 'x.be TXT': ['v=spf1 include:spf.protection.outlook.com ~all', 'MS=ms123'], '_dmarc.x.be TXT': ['v=DMARC1; p=quarantine'],
    'autodiscover.x.be CNAME': ['autodiscover.outlook.com.'], '_sipfederationtls._tcp.x.be SRV': ['100 1 5061 sipfed.online.lync.com.'],
    'selector1._domainkey.x.be CNAME': ['selector1-x-be._domainkey.xx.onmicrosoft.com.'], 'selector2._domainkey.x.be CNAME': ['selector2-x-be._domainkey.xx.onmicrosoft.com.'],
  };
  r = await ask(done, { tenant: 'xx' });
  assert.ok(Object.values(r).every((x) => x.state === 'ok'));
  assert.equal(r.dmarc.value, 'v=DMARC1; p=quarantine');
  assert.equal((await ask(done, { tenant: 'yy' })).dkim1.state, 'copy');
  await assert.rejects(m365Records({ domain: 'x.be' }, async () => ({ status: 2, data: [] })));
});

test('127 Learn: every tutorial is complete in both languages', () => {
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
  for (const texts of [LEARN_NL, LEARN_EN]) assert.deepEqual(Object.keys(texts).sort(), LESSONS.map((l) => l.id).sort());
  for (const l of LESSONS) {
    assert.ok(GROUPS.some((g) => g.id === l.group), l.id);
    assert.ok(l.tools.every(getTool), l.id);
    assert.match(l.checked, /^\d{4}-\d\d-\d\d$/);
    assert.ok(l.sources.length && l.sources.every((s) => s.nl.startsWith('https://') && s.en.startsWith('https://')), l.id);
    const [nl, en] = [LEARN_NL[l.id], LEARN_EN[l.id]];
    // The same steps in both languages, so neither falls behind.
    assert.deepEqual(nl.parts.map((p) => p.steps.length), en.parts.map((p) => p.steps.length), l.id);
    assert.deepEqual([nl.need.length, nl.faq.length, !!nl.warn], [en.need.length, en.faq.length, !!en.warn], l.id);
    for (const text of [nl, en]) {
      assert.ok(text.parts.length === 1 || text.parts.every((p) => p.title), l.id);
      for (const [, kind, to] of JSON.stringify(text).matchAll(/\]\(\/(learn|tools)\/([^)]+)\)/g)) assert.ok((kind === 'learn' ? getLesson : getTool)(to), `${l.id}: ${to}`);
    }
    assert.equal(relatedLessons(l).length, 3);
  }
});

test('127 Learn: searching', () => {
  assert.equal(searchLessons('handtekening gmail', 'nl')[0].id, 'gmail-signature');
  assert.equal(searchLessons('back-up', 'nl')[0].id, 'onedrive-backup');
  assert.equal(searchLessons('printer', 'en')[0].id, 'windows-printer');
  assert.equal(searchLessons('xyzzy', 'nl').length, 0);
});

test('it snows from 7 December up to and including 4 January, Belgian time', async () => {
  const { inSnowSeason } = await import('../../site/snowSeason.js');
  const at = (iso) => inSnowSeason(new Date(iso));
  assert.equal(at('2026-12-06T23:59:00+01:00'), false);
  assert.equal(at('2026-12-07T00:00:00+01:00'), true);
  assert.equal(at('2027-01-04T23:59:00+01:00'), true);
  assert.equal(at('2027-01-05T00:00:00+01:00'), false);
  assert.equal(at('2027-07-01T12:00:00+02:00'), false);
  assert.equal(at('2027-12-31T12:00:00+01:00'), true);
});
