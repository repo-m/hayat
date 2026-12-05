/* Hayatın Sayılarla: pure functions (no DOM). Works in browser (window.Life) and node (require). */
(function (root) {
  'use strict';

  const DAY = 86400000;
  const SYNODIC = 29.530589;          // days, new moon to new moon
  const EARTH_KMH = 107000;           // mean orbital speed
  const YEAR = 365.25;                // days
  const BPM = 70, BREATHS = 15;       // rough averages (estimates)

  const PLANETS = [
    { id: 'merkur', name: 'Merkür', years: 0.2408467 },
    { id: 'venus', name: 'Venüs', years: 0.61519726 },
    { id: 'mars', name: 'Mars', years: 1.8808158 },
    { id: 'jupiter', name: 'Jüpiter', years: 11.862615 },
    { id: 'saturn', name: 'Satürn', years: 29.447498 },
  ];

  // [year, month of the final / closing ceremony (1-12)]
  const WORLD_CUPS = [[1930, 7], [1934, 6], [1938, 6], [1950, 7], [1954, 7], [1958, 6], [1962, 6], [1966, 7],
    [1970, 6], [1974, 7], [1978, 6], [1982, 7], [1986, 6], [1990, 7], [1994, 7], [1998, 7], [2002, 6], [2006, 7],
    [2010, 7], [2014, 7], [2018, 7], [2022, 12], [2026, 7]];
  // Summer Olympics actually held (1916, 1940, 1944 cancelled; Tokyo 2020 held in 2021)
  const OLYMPICS = [[1896, 4], [1900, 10], [1904, 11], [1908, 10], [1912, 7], [1920, 9], [1924, 7], [1928, 8],
    [1932, 8], [1936, 8], [1948, 8], [1952, 8], [1956, 12], [1960, 9], [1964, 10], [1968, 10], [1972, 9],
    [1976, 8], [1980, 8], [1984, 8], [1988, 10], [1992, 8], [1996, 8], [2000, 10], [2004, 8], [2008, 8],
    [2012, 8], [2016, 8], [2021, 8], [2024, 8]];

  // Fenerbahce Super Lig (1. Lig since 1959) champion seasons: [label, year the season ended].
  // Source: https://en.wikipedia.org/wiki/Fenerbah%C3%A7e_S.K._(football) (Honours, 19 titles) and
  // https://en.wikipedia.org/wiki/List_of_Turkish_football_champions ("Performance since 1959": 19 times); checked 2026-12-05.
  // 2025-26 champion: Galatasaray (26th title, per https://en.wikipedia.org/wiki/S%C3%BCper_Lig), so no new title.
  // Only the Super Lig era; the 9 earlier national titles (1933-1950 etc.) are not included. Season counts as seen if
  // birth <= 31 May of the end year. (The 1959 season was played in the calendar year 1959.)
  const FENER_TITLES = [['1959', 1959], ['1960–61', 1961], ['1963–64', 1964], ['1964–65', 1965], ['1967–68', 1968],
    ['1969–70', 1970], ['1973–74', 1974], ['1974–75', 1975], ['1977–78', 1978], ['1982–83', 1983], ['1984–85', 1985],
    ['1988–89', 1989], ['1995–96', 1996], ['2000–01', 2001], ['2003–04', 2004], ['2004–05', 2005], ['2006–07', 2007],
    ['2010–11', 2011], ['2013–14', 2014]];

  // World population, billions (approx., UN estimates)
  const POP = [[1900, 1.65], [1910, 1.75], [1920, 1.86], [1930, 2.07], [1940, 2.30], [1950, 2.53], [1960, 3.03],
    [1970, 3.70], [1980, 4.46], [1990, 5.32], [2000, 6.15], [2010, 6.99], [2020, 7.84], [2026, 8.2]];
  const POP_NOW = 8.2;

  const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  // Whole calendar days between two dates, DST-proof (uses the calendar fields only).
  function calendarDays(a, b) {
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
      Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
  }

  // Birth Date from form values. date 'YYYY-MM-DD', time 'HH:MM' optional (default 00:00).
  function parseBirth(date, time) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
    if (!m) return null;
    const t = /^(\d{2}):(\d{2})$/.exec(time || '');
    const d = new Date(+m[1], +m[2] - 1, +m[3], t ? +t[1] : 0, t ? +t[2] : 0, 0, 0);
    if (d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3]) return null;
    return d;
  }

  // ---------- typed input: GG.AA.YYYY and SS:DD (pure) ----------
  // Normalise pasted/typed text to day, month, year chunks. "1962-03-14", "14/03/1962", "14-3-1962" all work.
  function splitDateParts(text) {
    const t = String(text == null ? '' : text).trim();
    let m = /^(\d{4})\D+(\d{1,2})\D+(\d{1,2})$/.exec(t);          // ISO order
    if (m) return [m[3].padStart(2, '0'), m[2].padStart(2, '0'), m[1]];
    m = /^(\d{1,2})\D+(\d{1,2})\D+(\d{1,4})$/.exec(t);            // D/M/Y with separators
    if (m) return [m[1].padStart(2, '0'), m[2].padStart(2, '0'), m[3]];
    const d = t.replace(/\D/g, '').slice(0, 8);
    return [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)];
  }
  // Format while typing. deleting=true: never add a trailing dot (so Backspace does not bring it back).
  function formatDateInput(text, deleting) {
    const [d, m, y] = splitDateParts(text);
    let out = d;
    if (m) out += '.' + m; else if (d.length === 2 && !deleting) out += '.';
    if (y) out += '.' + y; else if (m.length === 2 && !deleting) out += '.';
    return out;
  }
  function formatTimeInput(text, deleting) {
    const t = String(text == null ? '' : text).trim();
    let h, mi;
    const m = /^(\d{1,2})\D+(\d{1,2})$/.exec(t);
    if (m) { h = m[1].padStart(2, '0'); mi = m[2]; } else { const d = t.replace(/\D/g, '').slice(0, 4); h = d.slice(0, 2); mi = d.slice(2, 4); }
    let out = h;
    if (mi) out += ':' + mi; else if (h.length === 2 && !deleting) out += ':';
    return out;
  }
  const DATE_ERR = 'Geçerli bir tarih gir, ör. 14.03.1962';
  const TIME_ERR = 'Geçerli bir saat gir, ör. 08:45';
  // -> { ok, iso, error }. Real calendar date, year >= 1900, not in the future.
  function validateDateInput(text, now) {
    const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(formatDateInput(text, true));
    if (!m) return { ok: false, error: DATE_ERR };
    const day = +m[1], mon = +m[2], year = +m[3];
    const d = new Date(year, mon - 1, day);
    if (year < 1900 || d.getFullYear() !== year || d.getMonth() !== mon - 1 || d.getDate() !== day) return { ok: false, error: DATE_ERR };
    if (d > (now || new Date())) return { ok: false, error: 'Bu tarih gelecekte. Gelecekten mi geldin?' };
    return { ok: true, iso: m[3] + '-' + m[2] + '-' + m[1], error: '' };
  }
  // Empty is fine (optional). -> { ok, value: 'HH:MM' | '', error }
  function validateTimeInput(text) {
    if (!String(text || '').trim()) return { ok: true, value: '', error: '' };
    const m = /^(\d{2}):(\d{2})$/.exec(formatTimeInput(text, true));
    if (!m || +m[1] > 23 || +m[2] > 59) return { ok: false, value: '', error: TIME_ERR };
    return { ok: true, value: m[0], error: '' };
  }

  function lived(birth, now) {
    const ms = Math.max(0, now - birth);
    const days = ms / DAY;
    return {
      ms, days,
      wholeDays: Math.floor(days),
      hours: Math.floor(ms / 3600000),
      minutes: Math.floor(ms / 60000),
      seconds: Math.floor(ms / 1000),
      years: days / YEAR,
    };
  }

  function fullMoons(days) { return Math.floor(days / SYNODIC); }
  function sunKm(days) { return Math.round(days * 24 * EARTH_KMH); }
  function heartbeats(days) { return Math.round(days * 1440 * BPM); }
  function breaths(days) { return Math.round(days * 1440 * BREATHS); }
  function sleepYears(days) { return days / YEAR / 3; }

  function planetAges(days) {
    const earth = days / YEAR;
    return PLANETS.map((p) => ({ id: p.id, name: p.name, age: earth / p.years }));
  }

  // Tournaments held since birth (final month >= birth month of the same year).
  function countEvents(list, birth) {
    const by = birth.getFullYear(), bm = birth.getMonth() + 1;
    return list.filter(([y, m]) => y > by || (y === by && m >= bm)).length;
  }
  function worldCups(birth) { return countEvents(WORLD_CUPS, birth); }
  function olympics(birth) { return countEvents(OLYMPICS, birth); }

  // Titles clinched on/after the birth date, most recent first: [{season, year}]
  function fenerTitles(birth) {
    return FENER_TITLES.filter(([, y]) => birth.getTime() <= new Date(y, 4, 31, 23, 59, 59).getTime())
      .map(([season, year]) => ({ season, year })).reverse();
  }
  // Whole years from the end of the given season (31 May) to now.
  function yearsSince(year, now) {
    const end = new Date(year, 4, 31);
    let y = now.getFullYear() - year;
    if (now < new Date(now.getFullYear(), 4, 31)) y -= 1;
    return Math.max(0, y);
  }

  function weekday(date) { return WEEKDAYS[date.getDay()]; }

  // Next birthday strictly from today on (today counts as 0). Feb 29 -> Mar 1 in non-leap years.
  function nextBirthday(birth, now) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (let y = today.getFullYear(); y <= today.getFullYear() + 1; y++) {
      let d = new Date(y, birth.getMonth(), birth.getDate());
      if (d.getMonth() !== birth.getMonth()) d = new Date(y, 2, 1); // Feb 29 in a non-leap year
      if (d >= today) return { date: d, inDays: calendarDays(today, d), weekday: weekday(d), turns: y - birth.getFullYear() };
    }
    return null;
  }

  // The Nth day of life: birth + N days (same wall-clock time).
  function dayMilestone(birth, n) {
    const d = new Date(birth.getTime());
    d.setDate(d.getDate() + n);
    return d;
  }
  function secondsMilestone(birth, n) { return new Date(birth.getTime() + n * 1000); }

  function milestones(birth, now) {
    const list = [];
    [10000, 20000, 30000].forEach((n) => list.push({ label: n, kind: 'day', date: dayMilestone(birth, n) }));
    list.push({ label: 1e9, kind: 'sec', date: secondsMilestone(birth, 1e9) });
    list.forEach((m) => { m.past = m.date <= now; m.inDays = calendarDays(now, m.date); });
    return list;
  }

  function popAt(year) {
    if (year <= POP[0][0]) return POP[0][1];
    for (let i = 1; i < POP.length; i++) {
      if (year <= POP[i][0]) {
        const [y0, p0] = POP[i - 1], [y1, p1] = POP[i];
        return p0 + (p1 - p0) * (year - y0) / (y1 - y0);
      }
    }
    return POP[POP.length - 1][1];
  }
  function population(birth) {
    const y = birth.getFullYear() + birth.getMonth() / 12;
    return { atBirth: popAt(y), now: POP_NOW, before1900: y < 1900 };
  }

  // 1234567 -> "1.234.567" (Turkish grouping, independent of ICU data)
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function fmtDec(n, digits) { return n.toFixed(digits).replace('.', ','); }
  function fmtDate(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }

  // ---- life in weeks: 52 columns per row (year), 90 rows by default ----
  const WEEK_COLS = 52, WEEK_YEARS = 90;
  function weeksLived(days) { return Math.max(0, Math.floor(days / 7)); }
  function totalWeeks(years) { return (years == null ? WEEK_YEARS : years) * WEEK_COLS; }
  function weekPos(i) { return { row: Math.floor(i / WEEK_COLS), col: i % WEEK_COLS }; }
  // rows to draw: 90, or more when the person is older so the grid never overflows
  function weekRows(lived) { return Math.max(WEEK_YEARS, Math.floor(Math.max(0, lived) / WEEK_COLS) + 1); }

  const api = {
    WEEK_COLS, WEEK_YEARS, weeksLived, totalWeeks, weekPos, weekRows,
    DAY, SYNODIC, PLANETS, WORLD_CUPS, OLYMPICS, FENER_TITLES, WEEKDAYS, MONTHS,
    calendarDays, parseBirth, formatDateInput, formatTimeInput, validateDateInput, validateTimeInput, lived, fullMoons, sunKm, heartbeats, breaths, sleepYears, planetAges,
    worldCups, olympics, fenerTitles, yearsSince, weekday, nextBirthday, dayMilestone, secondsMilestone, milestones,
    popAt, population, fmt, fmtDec, fmtDate,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Life = api;
})(typeof self !== 'undefined' ? self : this);
