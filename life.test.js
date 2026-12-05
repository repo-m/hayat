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

test('formatDateInput while typing', () => {
  const f = L.formatDateInput;
  assert.strictEqual(f('1'), '1');
  assert.strictEqual(f('14'), '14.');
  assert.strictEqual(f('140'), '14.0');
  assert.strictEqual(f('1403'), '14.03.');
  assert.strictEqual(f('14031962'), '14.03.1962');
  assert.strictEqual(f('14.03.19'), '14.03.19');
  assert.strictEqual(f('abc14x03y1962999'), '14.03.1962');
  // deleting: no trailing dot comes back
  assert.strictEqual(f('14', true), '14');
  assert.strictEqual(f('14.03', true), '14.03');
  assert.strictEqual(f('14.03.', true), '14.03');
});

test('formatDateInput paste variants', () => {
  for (const p of ['14/03/1962', '14-03-1962', '1962-03-14', '14.03.1962', ' 1962/3/14 ', '14.3.1962'])
    assert.strictEqual(L.formatDateInput(p), '14.03.1962', p);
});

test('formatTimeInput', () => {
  assert.strictEqual(L.formatTimeInput('0'), '0');
  assert.strictEqual(L.formatTimeInput('08'), '08:');
  assert.strictEqual(L.formatTimeInput('0845'), '08:45');
  assert.strictEqual(L.formatTimeInput('08', true), '08');
  assert.strictEqual(L.formatTimeInput('8:45'), '08:45');
});

test('validateDateInput', () => {
  const now = D(2026, 12, 5);
  const v = (s) => L.validateDateInput(s, now);
  assert.strictEqual(v('29.02.2023').ok, false);
  assert.match(v('29.02.2023').error, /Geçerli bir tarih gir/);
  assert.deepStrictEqual([v('29.02.2024').ok, v('29.02.2024').iso], [true, '2024-02-29']);
  assert.strictEqual(v('29.02.1900').ok, false);       // 1900 not leap
  assert.strictEqual(v('31.12.1899').ok, false);       // < 1900
  assert.strictEqual(v('01.01.1900').ok, true);
  assert.strictEqual(v('06.12.2026').ok, false);       // future
  assert.strictEqual(v('05.12.2026').ok, true);        // today
  assert.strictEqual(v('14.03.').ok, false);
  assert.strictEqual(v('').ok, false);
  assert.strictEqual(v('1962-03-14').iso, '1962-03-14');
});

test('validateTimeInput', () => {
  assert.strictEqual(L.validateTimeInput('').ok, true);
  assert.strictEqual(L.validateTimeInput('08:45').value, '08:45');
  assert.strictEqual(L.validateTimeInput('24:00').ok, false);
  assert.strictEqual(L.validateTimeInput('12:60').ok, false);
  assert.strictEqual(L.validateTimeInput('08:').ok, false);
});

test('life in weeks math', () => {
  assert.strictEqual(L.totalWeeks(), 4680);
  assert.strictEqual(L.totalWeeks(90), 4680);
  assert.strictEqual(L.weeksLived(0), 0);
  assert.strictEqual(L.weeksLived(6), 0);
  assert.strictEqual(L.weeksLived(7), 1);
  assert.strictEqual(L.weeksLived(10000), 1428);
  assert.deepStrictEqual(L.weekPos(0), { row: 0, col: 0 });
  assert.deepStrictEqual(L.weekPos(51), { row: 0, col: 51 });
  assert.deepStrictEqual(L.weekPos(52), { row: 1, col: 0 });
  assert.deepStrictEqual(L.weekPos(4679), { row: 89, col: 51 });
  assert.strictEqual(L.weekRows(1428), 90);
  assert.strictEqual(L.weekRows(4679), 90);
  assert.strictEqual(L.weekRows(4680), 91); // current week is in row 90
  assert.strictEqual(L.weekRows(5300), 102);
});

test('Fenerbahce Super Lig titles since birth', () => {
  assert.strictEqual(L.FENER_TITLES.length, 19);
  assert.strictEqual(L.fenerTitles(D(1950, 1, 1)).length, 19);
  assert.strictEqual(L.fenerTitles(D(1985, 6, 15)).length, 8); // 1988-89 .. 2013-14
  assert.strictEqual(L.fenerTitles(D(1985, 6, 15))[7].season, '1988–89');
  assert.strictEqual(L.fenerTitles(D(2005, 1, 1)).length, 4);  // 2004-05, 2006-07, 2010-11, 2013-14
  assert.strictEqual(L.fenerTitles(D(2015, 1, 1)).length, 0);
  assert.strictEqual(L.fenerTitles(D(2005, 1, 1))[0].season, '2013–14'); // most recent first
});

test('Fenerbahce title: birth in May of the title year vs after season end', () => {
  assert.strictEqual(L.fenerTitles(D(2014, 5, 10)).length, 1);  // born before the 2013-14 title was clinched
  assert.strictEqual(L.fenerTitles(D(2014, 5, 31)).length, 1);  // end date itself counts
  assert.strictEqual(L.fenerTitles(D(2014, 6, 1)).length, 0);   // after season end
  assert.strictEqual(L.fenerTitles(D(1959, 3, 1)).length, 19);
  assert.strictEqual(L.fenerTitles(D(1959, 6, 1)).length, 18);
});

test('years since last title', () => {
  assert.strictEqual(L.yearsSince(2014, D(2026, 12, 5)), 12);
  assert.strictEqual(L.yearsSince(2014, D(2026, 5, 1)), 11);
});
