const test = require('node:test');
const assert = require('node:assert');
const L = require('./life.js');
const D = (y, m, d, h = 0, mi = 0) => new Date(y, m - 1, d, h, mi);

test('calendar days across leap years', () => {
  assert.strictEqual(L.calendarDays(D(2000, 1, 1), D(2001, 1, 1)), 366); // 2000 leap
  assert.strictEqual(L.calendarDays(D(1900, 1, 1), D(1901, 1, 1)), 365); // 1900 not leap
  assert.strictEqual(L.calendarDays(D(2023, 3, 1), D(2024, 3, 1)), 366);
  assert.strictEqual(L.calendarDays(D(2000, 1, 1), D(2026, 12, 5)), 9835);
  assert.strictEqual(L.calendarDays(D(2024, 2, 28), D(2024, 3, 1)), 2);
});

test('parseBirth validates', () => {
  assert.strictEqual(L.parseBirth('2001-02-30'), null);
  assert.strictEqual(L.parseBirth(''), null);
  assert.strictEqual(L.parseBirth('1990-05-17', '13:45').getHours(), 13);
});

test('lived', () => {
  const l = L.lived(D(2026, 12, 4), D(2026, 12, 5));
  assert.strictEqual(l.wholeDays, 1);
  assert.strictEqual(l.hours, 24);
  assert.strictEqual(l.minutes, 1440);
  assert.strictEqual(L.lived(D(2027, 1, 1), D(2026, 1, 1)).ms, 0);
});

test('moons', () => {
  assert.strictEqual(L.fullMoons(29.530589), 1);
  assert.strictEqual(L.fullMoons(29.5), 0);
  assert.strictEqual(L.fullMoons(365.25 * 30), 371); // 10957.5/29.530589 = 371.07
});

test('sun km, heartbeats, sleep', () => {
  assert.strictEqual(L.sunKm(1), 2568000);
  assert.strictEqual(L.heartbeats(1), 100800);
  assert.strictEqual(L.breaths(1), 21600);
  assert.ok(Math.abs(L.sleepYears(365.25 * 30) - 10) < 1e-9);
});

test('planet ages', () => {
  const a = L.planetAges(365.25 * 30);
  const get = (id) => a.find((p) => p.id === id).age;
  assert.ok(Math.abs(get('merkur') - 30 / 0.2408467) < 1e-9);
  assert.ok(Math.abs(get('jupiter') - 30 / 11.862615) < 1e-9);
  assert.ok(Math.abs(get('saturn') - 30 / 29.447498) < 1e-9);
  assert.strictEqual(a.length, 5);
});

test('World Cups since birth', () => {
  assert.strictEqual(L.worldCups(D(1960, 1, 1)), 17); // 1962..2026
  assert.strictEqual(L.worldCups(D(1985, 1, 1)), 11); // 1986..2026
  assert.strictEqual(L.worldCups(D(2000, 1, 1)), 7);  // 2002..2026
  assert.strictEqual(L.worldCups(D(2022, 11, 1)), 2);  // 2022 (Qatar) + 2026
});

test('Olympics since birth', () => {
  assert.strictEqual(L.olympics(D(1960, 1, 1)), 17); // 1960 incl.
  assert.strictEqual(L.olympics(D(1985, 1, 1)), 10);
  assert.strictEqual(L.olympics(D(2000, 1, 1)), 7);  // 2000,04,08,12,16,2021,24
  assert.strictEqual(L.olympics(D(2000, 12, 1)), 6);
  assert.strictEqual(L.olympics(D(1938, 1, 1)), 20); // 1948 .. 2024 (no 1940/44)
  assert.ok(!L.OLYMPICS.some(([y]) => y === 1940 || y === 1944 || y === 2020));
  assert.ok(L.OLYMPICS.some(([y]) => y === 2021));
});

test('weekday', () => {
  assert.strictEqual(L.weekday(D(2000, 1, 1)), 'Cumartesi');
  assert.strictEqual(L.weekday(D(2026, 12, 5)), 'Cumartesi');
  assert.strictEqual(L.weekday(D(1969, 7, 20)), 'Pazar');
});

test('next birthday', () => {
  const n = L.nextBirthday(D(1990, 12, 25), D(2026, 12, 5, 15));
  assert.strictEqual(n.inDays, 20);
  assert.strictEqual(n.weekday, 'Cuma'); // 25 Dec 2026
  assert.strictEqual(n.turns, 36);
  assert.strictEqual(L.nextBirthday(D(1990, 12, 5), D(2026, 12, 5, 15)).inDays, 0);
  assert.strictEqual(L.nextBirthday(D(1990, 12, 4), D(2026, 12, 5)).date.getFullYear(), 2027);
  assert.strictEqual(L.nextBirthday(D(2000, 2, 29), D(2026, 12, 5)).date.getMonth(), 2); // 1 Mar 2027
});

test('10,000th day and billion seconds', () => {
  const d = L.dayMilestone(D(2000, 1, 1), 10000);
  assert.deepStrictEqual([d.getFullYear(), d.getMonth() + 1, d.getDate()], [2027, 5, 19]);
  const b = new Date(Date.UTC(2000, 0, 1));
  assert.strictEqual(L.secondsMilestone(b, 1e9).getTime(), Date.UTC(2031, 8, 9, 1, 46, 40));
  const ms = L.milestones(D(2000, 1, 1), D(2026, 12, 5));
  assert.strictEqual(ms.length, 4);
  assert.strictEqual(ms[0].past, false); // 2027-05-19 is upcoming
  assert.ok(ms[0].inDays > 0);
});

test('population', () => {
  assert.strictEqual(L.popAt(2000), 6.15);
  assert.ok(Math.abs(L.popAt(1995) - 5.735) < 1e-9);
  assert.ok(L.popAt(1850) === 1.65);
  assert.strictEqual(L.population(D(1990, 1, 1)).atBirth, 5.32);
});

test('format', () => {
  assert.strictEqual(L.fmt(1234567), '1.234.567');
  assert.strictEqual(L.fmt(999), '999');
  assert.strictEqual(L.fmtDec(1.5, 1), '1,5');
  assert.strictEqual(L.fmtDate(D(2027, 5, 19)), '19 Mayıs 2027');
});
