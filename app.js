(function () {
  'use strict';
  const L = window.Life;
  const $ = (id) => document.getElementById(id);
  const hint = $('hint');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SITE = 'https://repo-m.github.io/hayat/';
  const TEASER = 'Hayatını rakamlarla gör: kaç gün yaşadın, kaç dolunay gördün, Güneş etrafında kaç km yol aldın?';
  const state = { birth: null, name: '', now: null, headline: [], weeks: null };

  // ---------- icons (stroke SVG, currentColor) ----------
  const svg = (inner) => '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  const ICON = {
    days: svg('<rect x="10" y="14" width="44" height="40" rx="8"/><path d="M10 26h44M22 8v10M42 8v10"/><circle cx="32" cy="40" r="4" fill="currentColor"/>'),
    moon: svg('<circle cx="32" cy="32" r="22"/><path d="M32 10a22 22 0 0 0 0 44 15 22 0 0 1 0-44z" fill="currentColor" fill-opacity=".35"/>'),
    orbit: svg('<circle cx="32" cy="32" r="7" fill="currentColor"/><ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(-25 32 32)"/><circle cx="53" cy="23" r="3.4" fill="currentColor"/>'),
    heart: svg('<path d="M32 54S10 40 10 25a12 12 0 0 1 22-6 12 12 0 0 1 22 6c0 15-22 29-22 29z"/><path d="M14 32h10l4-8 6 14 4-6h12" stroke-width="2.2"/>'),
    wind: svg('<path d="M8 24h30a7 7 0 1 0-7-7M8 34h40a7 7 0 1 1-7 7M8 44h20"/>'),
    sleep: svg('<path d="M46 40A20 20 0 1 1 28 12a16 16 0 0 0 18 28z"/><path d="M44 10h9l-9 10h9" stroke-width="2.2"/>'),
    cup: svg('<path d="M20 10h24v14a12 12 0 0 1-24 0zM20 14H9c0 9 5 13 11 13M44 14h11c0 9-5 13-11 13M32 36v10M22 54h20M26 46h12v8H26z"/>'),
    rings: svg('<circle cx="16" cy="28" r="11"/><circle cx="32" cy="28" r="11"/><circle cx="48" cy="28" r="11"/><circle cx="24" cy="40" r="11"/><circle cx="40" cy="40" r="11"/>'),
    fener: svg('<path d="M8 46l8-22 10 14 6-20 6 20 10-14 8 22z"/><path d="M10 54h44"/>'),
    planets: svg('<circle cx="26" cy="38" r="14" fill="currentColor" fill-opacity=".25"/><ellipse cx="26" cy="38" rx="24" ry="6" transform="rotate(-18 26 38)"/><circle cx="50" cy="14" r="5"/>'),
    cake: svg('<path d="M10 54h44M14 54V36h36v18M14 44c6 5 10-5 18 0s12-5 18 0M32 36V24M32 10c4 4 4 8 0 10-4-2-4-6 0-10z"/>'),
    flag: svg('<path d="M14 58V8M14 10h32l-8 10 8 10H14"/>'),
    globe: svg('<circle cx="32" cy="32" r="22"/><path d="M10 32h44M32 10c-12 12-12 32 0 44 12-12 12-32 0-44z"/>'),
    star: svg('<path d="M32 6l7 17 18 2-14 12 5 18-16-10-16 10 5-18L7 25l18-2z"/>'),
  };

  // ---------- helpers ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function num(v, opts) { // count-up span
    opts = opts || {};
    return '<span class="num" data-to="' + v + '"' + (opts.dec ? ' data-dec="' + opts.dec + '"' : '') + '>' + (reduce ? fmtN(v, opts.dec) : '0') + '</span>';
  }
  function fmtN(v, dec) { return dec ? L.fmtDec(v, dec) : L.fmt(v); }
  function card(icon, kicker, big, unit, note, extra, cls) {
    return '<section class="card ' + (cls || '') + '"><div class="ico" aria-hidden="true">' + ICON[icon] + '</div>' +
      '<p class="kicker">' + kicker + '</p>' +
      (big !== null ? '<div class="big">' + big + '</div>' : '') +
      (unit ? '<p class="unit">' + unit + '</p>' : '') +
      (note ? '<p class="note">' + note + '</p>' : '') + (extra || '') + '</section>';
  }
  
  // ---------- build story ----------
  function build() {
    const { birth, now, name } = state;
    const lv = L.lived(birth, now);
    const d = lv.days;
    const who = name ? esc(name) + ', ' : '';
    const moons = L.fullMoons(d), km = L.sunKm(d), beats = L.heartbeats(d), br = L.breaths(d), sl = L.sleepYears(d);
    const wc = L.worldCups(birth), ol = L.olympics(birth);
    const nb = L.nextBirthday(birth, now);
    const ms = L.milestones(birth, now);
    const pop = L.population(birth);
    const planets = L.planetAges(d);
    const cards = [];
    const wl = L.weeksLived(d), rows = L.weekRows(wl);
    state.weeks = { lived: wl, left: Math.max(0, L.totalWeeks() - wl), rows: rows, marks: ms.filter((m) => m.kind === 'day').map((m) => Math.floor(m.label / 7)) };

    cards.push(card('days', who + 'şu ana kadar', num(lv.wholeDays), 'gün yaşadın',
      'Bu <b>' + num(lv.hours) + '</b> saat ve <b>' + num(lv.minutes) + '</b> dakika demek.',
      '<div class="mini"><div><b id="tickS">' + L.fmt(lv.seconds) + '</b><small>saniye (canlı)</small></div>' +
      '<div><b>' + L.fmtDec(lv.years, 1) + '</b><small>yıl</small></div>' +
      '<div><b>' + L.fmt(Math.floor(d / 7)) + '</b><small>hafta</small></div></div>'));
    cards.push(card('moon', 'Gökyüzünde', num(moons), 'dolunay gördün', 'Ay, bir dolunaydan ötekine ortalama 29,53 günde döner.'));
    cards.push(card('orbit', 'Güneş etrafında', num(km), 'km yol kat ettin',
      'Dünya saatte yaklaşık 107.000 km hızla Güneş\'in çevresinde koşuyor. Sen de binerek.'));
    cards.push(card('heart', 'Kalbin (yaklaşık)', num(beats), 'kez attı', 'Dakikada ortalama 70 atış varsayımıyla. Hiç durmadan.'));
    cards.push(card('wind', 'Nefesin (yaklaşık)', num(br), 'nefes aldın', 'Dakikada ortalama 15 nefes varsayımıyla.'));
    cards.push(card('sleep', 'Uykun (yaklaşık)', num(sl, { dec: 1 }), 'yıl uyudun', 'Hayatının yaklaşık üçte biri. Güzel rüyalar.'));
    cards.push(card('cup', 'Doğduğundan beri', num(wc), 'Dünya Kupası',
      'FIFA Erkekler Dünya Kupası, 2026 dahil. Bir sonraki: 2030.'));
    cards.push(card('rings', 'Doğduğundan beri', num(ol), 'Yaz Olimpiyatı',
      'Tokyo 2020 oyunları 2021\'de yapıldı; 1940 ve 1944 oyunları savaş yüzünden iptal edildi. Bir sonraki: Los Angeles 2028.'));
    const ft = L.fenerTitles(birth);
    cards.push(card('fener', 'Fenerbahçe Şampiyonlukları', num(ft.length), 'Süper Lig şampiyonluğu gördün',
      ft.length ? 'Son şampiyonluk: <b>' + ft[0].season + '</b> (' + L.yearsSince(ft[0].year, now) + ' yıl önce)' :
        'Sen doğduğundan beri sarı-lacivertliler henüz şampiyon olmadı; kupa seni bekliyor.',
      (ft.length ? '<div class="chips">' + ft.map((t, i) => '<span class="chip' + (i === 0 ? ' hot' : '') + '">' + t.season + '</span>').join('') + '</div>' : '') +
        '<p class="note fine">1959 öncesi şampiyonluklar hariç</p>', 'fener'));
    cards.push(card('planets', 'Diğer gezegenlerde yaşın', null, '', '',
      '<div class="rows">' + planets.map((p) => '<div><span>' + p.name + '</span><b>' + num(p.age, { dec: 1 }) + '</b></div>').join('') +
      '<div><span>Dünya</span><b>' + num(lv.years, { dec: 1 }) + '</b></div></div>'));
    cards.push(card('cake', 'Doğduğun gün', '<span style="font-size:.6em">' + L.weekday(birth) + '</span>', 'günüydü',
      nb.inDays === 0 ? 'Bugün doğum günün. İyi ki doğdun!' :
        'Bir sonraki doğum gününe <b>' + num(nb.inDays) + '</b> gün var. ' + L.fmtDate(nb.date) + ', ' + nb.weekday + ' günü; ' + nb.turns + ' yaşına basacaksın.'));
    cards.push(card('flag', 'Kilometre taşların', null, '', '',
      '<div class="rows">' + ms.map((m) => '<div><span>' + (m.kind === 'day' ? L.fmt(m.label) + '. gün' : '1 milyar saniye') + '</span><b style="font-size:16px">' +
        L.fmtDate(m.date) + '<em>' + (m.past ? 'geçti' : (m.inDays === 0 ? 'bugün' : L.fmt(m.inDays) + ' gün sonra')) + '</em></b></div>').join('') + '</div>'));
    cards.push(card('globe', 'Dünya nüfusu', null, '', '',
      '<div class="rows"><div><span>Doğduğunda (yaklaşık)</span><b>' + (pop.before1900 ? '&lt; ' : '') + L.fmtDec(pop.atBirth, 2) + ' milyar</b></div>' +
      '<div><span>Şimdi (yaklaşık)</span><b>' + L.fmtDec(pop.now, 1) + ' milyar</b></div></div>' +
      '<p class="note">Sen doğduğundan beri dünyaya yaklaşık <b>' + L.fmtDec(pop.now - pop.atBirth, 1) + ' milyar</b> kişi eklendi.</p>'));

    cards.push('<section class="card weeks"><p class="kicker">' + who + 'Hayatın Haftalarla</p>' +
      '<div class="wk-wrap"><canvas id="wkCanvas" role="img" aria-label="Hayatın haftalarla: her kare bir hafta"></canvas></div>' +
      '<p class="wk-cap">' + '<b>' + L.fmt(state.weeks.lived) + '</b> hafta yaşadın · <b>' + L.fmt(state.weeks.left) + '</b> hafta 90 yaşına kadar' + '</p>' +
      '<p class="note wk-sub">Her kare bir hafta.</p>' +
      '<button class="btn" id="shareWeeks" type="button">Haftalarımı paylaş</button></section>');

    state.headline = [
      ['Gün', L.fmt(lv.wholeDays)], ['Dolunay', L.fmt(moons)], ['Güneş etrafında (km)', L.fmt(km)],
      ['Kalp atışı (yaklaşık)', L.fmt(beats)], ['Dünya Kupası', String(wc)], ['Yaz Olimpiyatı', String(ol)], ['Fenerbahçe şampiyonluğu', String(ft.length)],
    ];
    cards.push('<section class="card final"><div class="ico" aria-hidden="true">' + ICON.star + '</div>' +
      '<p class="kicker">' + (name ? esc(name) : 'Hayatın') + ' sayılarla</p>' +
      '<ul class="summary">' + state.headline.map((h) => '<li><span>' + h[0] + '</span><b>' + h[1] + '</b></li>').join('') + '</ul>' +
      '<div class="actions"><button class="btn primary" id="shareImg" type="button">Görsel olarak paylaş</button>' +
      '<button class="btn" id="shareLink" type="button">Linki paylaş</button>' +
      '<button class="btn again" id="again" type="button">Yeniden başla</button></div></section>');

    const story = $('story');
    story.innerHTML = cards.join('');
    story.querySelectorAll('.big').forEach((b) => { const n = b.querySelector('.num'); if (n && L.fmt(+n.dataset.to).length > 11) b.classList.add('long'); });
    $('shareImg').addEventListener('click', shareImage);
    $('shareWeeks').addEventListener('click', shareWeeks);
    setupWeeks();
    $('shareLink').addEventListener('click', shareLink);
    $('again').addEventListener('click', reset);
    observe(story);
    startTicker();
  }

  // ---------- reveal + count-up ----------
  function countUp(el) {
    const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0;
    if (reduce) { el.textContent = fmtN(to, dec); return; }
    const t0 = performance.now(), dur = 1500;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmtN(to * e, dec);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmtN(to, dec);
    })(t0);
  }
  let io;
  function observe(root) {
    if (io) io.disconnect();
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll('.num').forEach(countUp);
        if (e.target.classList.contains('weeks')) animateWeeks();
        io.unobserve(e.target);
      });
    }, { threshold: 0.45 });
    root.querySelectorAll('.card').forEach((c) => io.observe(c));
  }

  let tick;
  function startTicker() {
    clearInterval(tick);
    tick = setInterval(() => {
      const el = $('tickS'); if (!el || document.hidden) return;
      el.textContent = L.fmt(L.lived(state.birth, new Date()).seconds);
    }, 1000);
  }

  // ---------- flow ----------
  // Validate both typed fields; showErr=true also shows the message. Enables/disables "Göster".
  function check(showErr) {
    const d = L.validateDateInput($('date').value, new Date()), t = L.validateTimeInput($('time').value);
    const ok = d.ok && t.ok;
    const dMsg = !d.ok && (showErr || $('date').value.length >= 10) ? d.error : '';
    const tMsg = !t.ok && (showErr || $('time').value.length >= 5) ? t.error : '';
    $('go').disabled = !ok;
    $('err').textContent = dMsg || tMsg;
    $('err').hidden = !$('err').textContent;
    return { ok, iso: d.iso, time: t.value };
  }
  function typed(id, fmt) {
    const el = $(id); let prev = '';
    el.addEventListener('input', (e) => {
      const deleting = (e.inputType || '').indexOf('delete') === 0 || el.value.length < prev.length;
      el.value = fmt(el.value, deleting); prev = el.value;
      check(false);
    });
  }
  $('form').addEventListener('keydown', (e) => { if (e.key === 'Enter' && $('go').disabled) { e.preventDefault(); check(true); } });
  typed('date', L.formatDateInput); typed('time', L.formatTimeInput);

  function show() {
    const err = $('err'), v = check(true);
    if (!v.ok) return;
    const birth = L.parseBirth(v.iso, v.time), now = new Date();
    err.hidden = true;
    state.birth = birth; state.now = now; state.name = $('name').value.trim();
    build();
    $('start').hidden = true; $('story').hidden = false;
    hint.hidden = false; hint.classList.remove('off');
    document.documentElement.classList.add('snapOn');
    window.scrollTo(0, 0);
  }
  function reset() {
    clearInterval(tick); cancelAnimationFrame(wkAnim.raf);
    state.birth = null; state.weeks = null; state.headline = [];
    $('story').innerHTML = ''; $('story').hidden = true; $('start').hidden = false;
    hint.hidden = true; hint.classList.remove('off');
    $('date').value = ''; $('time').value = ''; check(false);
    document.documentElement.classList.remove('snapOn');
    window.scrollTo(0, 0);
  }

  // ---------- share ----------
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2400);
  }
  async function shareLink() {
    // Only the site URL + teaser. Never the birth date.
    try {
      if (navigator.share) { await navigator.share({ title: 'Hayatın Sayılarla', text: TEASER, url: SITE }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(TEASER + ' ' + SITE); toast('Link kopyalandı'); }
    catch (e) { window.prompt('Linki kopyala', TEASER + ' ' + SITE); }
  }

  function drawStarsOn(ctx, W, H) {
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 160; i++) {
      ctx.globalAlpha = 0.25 + rnd() * 0.65; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, 0.8 + rnd() * 2.2, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function fitText(ctx, text, maxW, size, weight) {
    const f = (sz) => (ctx.font = weight + ' ' + sz + 'px ' + getComputedStyle(document.body).fontFamily);
    f(size); while (ctx.measureText(text).width > maxW && size > 20) f(--size);
    return size;
  }
  function drawCanvas() {
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(W / 2, 0, 100, W / 2, 300, H * 0.9);
    g.addColorStop(0, '#1a1650'); g.addColorStop(0.45, '#0b1233'); g.addColorStop(1, '#050818');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    drawStarsOn(x, W, H);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const ff = getComputedStyle(document.body).fontFamily;
    x.fillStyle = '#ffb454'; x.font = '800 40px ' + ff;
    x.fillText('HAYATIN SAYILARLA', W / 2, 190);
    // glow orb
    const og = x.createRadialGradient(W / 2, 330, 4, W / 2, 330, 90);
    og.addColorStop(0, '#ffd38a'); og.addColorStop(1, 'rgba(255,180,84,0)');
    x.fillStyle = og; x.beginPath(); x.arc(W / 2, 330, 90, 0, 7); x.fill();
    if (state.name) {
      x.fillStyle = '#f1f3ff'; fitText(x, state.name, 900, 92, 800); x.fillText(state.name, W / 2, 520);
    }
    const top = state.name ? 640 : 560, n = state.headline.length;
    const step = Math.min(180, Math.floor((H - 170 - top) / n)), vf = step < 170 ? 72 : 84;
    state.headline.forEach((h, i) => {
      const y = top + i * step;
      x.fillStyle = 'rgba(255,255,255,.06)'; roundRect(x, 90, y - 20, W - 180, step - 24, 28); x.fill();
      x.fillStyle = '#9aa3cf'; x.font = '500 30px ' + ff; x.fillText(h[0], W / 2, y + 28);
      x.fillStyle = '#ffd38a'; fitText(x, h[1], W - 260, vf, 800); x.fillText(h[1], W / 2, y + step - 64);
    });
    x.fillStyle = '#9aa3cf'; x.font = '500 30px ' + ff; x.fillText('repo-m.github.io/hayat', W / 2, H - 100);
    x.fillStyle = '#66709f'; x.font = '400 24px ' + ff; x.fillText('Made by m · built with Claude', W / 2, H - 56);
    return c;
  }
  function roundRect(x, px, py, w, h, r) {
    x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
  }

  // ---------- life in weeks (canvas grid: 52 columns x 90+ rows) ----------
  // Draws the grid into ctx at (ox,oy) with total width w. fill = rows revealed (fractional), pulse = 0..1 glow.
  function drawWeeks(ctx, ox, oy, w, opts) {
    const W = state.weeks, cols = L.WEEK_COLS, rows = W.rows, lw = opts.label ? w * 0.07 : 0;
    const gw = w - lw, cell = gw / cols, sq = cell * 0.72, off = (cell - sq) / 2, r = sq * 0.22;
    const fill = opts.fill == null ? rows : opts.fill, pulse = opts.pulse || 0;
    const sq2 = (x, y, s) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, s, s, r); else ctx.rect(x, y, s, s); };
    for (let row = 0; row < rows; row++) {
      if (row >= fill) break;
      const rowA = Math.min(1, fill - row);
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col, x = ox + lw + col * cell + off, y = oy + row * cell + off;
        if (i < W.lived) { ctx.globalAlpha = rowA; ctx.fillStyle = '#ffb454'; sq2(x, y, sq); ctx.fill(); }
        else if (i === W.lived) {
          ctx.globalAlpha = rowA; ctx.save();
          ctx.shadowColor = '#ffd38a'; ctx.shadowBlur = sq * (1.5 + 3 * pulse);
          ctx.fillStyle = '#fff1d0'; sq2(x - sq * 0.15 * pulse, y - sq * 0.15 * pulse, sq * (1 + 0.3 * pulse)); ctx.fill(); ctx.restore();
        } else {
          ctx.globalAlpha = rowA; ctx.strokeStyle = 'rgba(154,163,207,.30)'; ctx.lineWidth = Math.max(0.5, cell * 0.07);
          sq2(x + 0.3, y + 0.3, sq - 0.6); ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    // decade lines + labels
    const fs = Math.max(8, cell * 1.9);
    ctx.font = '600 ' + fs + 'px ' + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let y = 10; y <= rows; y += 10) {
      if (y > fill) break;
      const ly = oy + y * cell;
      ctx.strokeStyle = 'rgba(255,211,138,.28)'; ctx.lineWidth = Math.max(0.6, cell * 0.08);
      ctx.beginPath(); ctx.moveTo(ox + lw, ly); ctx.lineTo(ox + w, ly); ctx.stroke();
      if (opts.label) { ctx.fillStyle = '#ffd38a'; ctx.fillText(String(y), ox + lw - cell * 0.8, ly); }
    }
    // milestone dots (e.g. 10.000th day) on already lived weeks
    ctx.fillStyle = '#050818';
    W.marks.forEach((wk) => {
      if (wk >= W.lived || wk < 0 || wk >= rows * cols) return;
      const p = L.weekPos(wk); if (p.row >= fill) return;
      ctx.beginPath(); ctx.arc(ox + lw + p.col * cell + cell / 2, oy + p.row * cell + cell / 2, sq * 0.2, 0, 7); ctx.fill();
    });
    return cell * rows;
  }
  let wkAnim = { fill: null, raf: 0, started: false, dpr: 1 };
  function wkHeight(cssW) { return (cssW - cssW * 0.07) / L.WEEK_COLS * state.weeks.rows; }
  function wkRender() {
    const cv = $('wkCanvas'); if (!cv || !state.weeks) return;
    const cssW = cv.parentNode.clientWidth; if (!cssW) return;
    const dpr = window.devicePixelRatio || 1, h = wkHeight(cssW);
    cv.style.height = h + 'px'; cv.width = Math.round(cssW * dpr); cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = performance.now() / 1000, pulse = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.6);
    drawWeeks(ctx, 0, 0, cssW, { label: true, fill: wkAnim.fill == null ? (wkAnim.started ? state.weeks.rows : 0) : wkAnim.fill, pulse: pulse });
  }
  function setupWeeks() {
    cancelAnimationFrame(wkAnim.raf);
    wkAnim = { fill: null, raf: 0, started: false };
    wkRender();
  }
  function animateWeeks() {
    if (wkAnim.started) return; wkAnim.started = true;
    const rows = state.weeks.rows, t0 = performance.now(), dur = reduce ? 0 : 1500;
    (function step(t) {
      const p = dur ? Math.min(1, (t - t0) / dur) : 1;
      wkAnim.fill = p < 1 ? rows * (1 - Math.pow(1 - p, 2)) : null;
      wkRender();
      // keep pulsing while the card is on screen (cheap: ~one grid per frame, paused when hidden)
      if (!reduce || p < 1) wkAnim.raf = requestAnimationFrame(step);
    })(t0);
  }
  addEventListener('resize', () => wkRender());

  async function shareWeeks() {
    const btn = $('shareWeeks'); btn.disabled = true;
    try {
      const blob = await new Promise((res) => drawWeeksCanvas().toBlob(res, 'image/png'));
      await shareBlob(blob, 'hayatin-haftalari.png', 'Hayatın Haftalarla');
    } finally { btn.disabled = false; }
  }
  function drawWeeksCanvas() {
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), ff = getComputedStyle(document.body).fontFamily;
    const g = x.createRadialGradient(W / 2, 0, 100, W / 2, 300, H * 0.9);
    g.addColorStop(0, '#1a1650'); g.addColorStop(0.45, '#0b1233'); g.addColorStop(1, '#050818');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    drawStarsOn(x, W, H);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#ffb454'; x.font = '800 44px ' + ff; x.fillText('HAYATIN HAFTALARLA', W / 2, 150);
    let y = 215;
    if (state.name) { x.fillStyle = '#f1f3ff'; fitText(x, state.name, 900, 76, 800); x.fillText(state.name, W / 2, y + 40); y += 70; }
    // grid: width 960, height follows rows; scale down if tall
    let gw = 960; const rows = state.weeks.rows, avail = 1330 - (y + 40);
    const gh = (w) => (w - w * 0.07) / L.WEEK_COLS * rows;
    while (gh(gw) > avail && gw > 300) gw -= 10;
    const gx = (W - gw) / 2, gy = y + 40;
    drawWeeks(x, gx, gy, gw, { label: true, fill: rows, pulse: 0.6 });
    const by = gy + gh(gw) + 90;
    x.textAlign = 'center'; x.fillStyle = '#f1f3ff'; x.font = '700 40px ' + ff;
    x.fillText(L.fmt(state.weeks.lived) + ' hafta yaşadın', W / 2, by);
    x.fillStyle = '#ffd38a'; x.font = '600 34px ' + ff;
    x.fillText(L.fmt(state.weeks.left) + ' hafta 90 yaşına kadar', W / 2, by + 56);
    x.fillStyle = '#9aa3cf'; x.font = '500 30px ' + ff; x.fillText('Her kare bir hafta.', W / 2, by + 110);
    x.fillStyle = '#9aa3cf'; x.font = '500 30px ' + ff; x.fillText('repo-m.github.io/hayat', W / 2, H - 100);
    x.fillStyle = '#66709f'; x.font = '400 24px ' + ff; x.fillText('Made by m · built with Claude', W / 2, H - 56);
    return c;
  }
  async function shareBlob(blob, fname, title) {
    const file = new File([blob], fname, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: title, text: title + ' ' + SITE }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = fname;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Görsel indirildi');
  }
  async function shareImage() {
    const btn = $('shareImg'); btn.disabled = true;
    try {
      const blob = await new Promise((res) => drawCanvas().toBlob(res, 'image/png'));
      const file = new File([blob], 'hayatin-sayilarla.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'Hayatın Sayılarla', text: 'Hayatın Sayılarla ' + SITE }); return; }
        catch (e) { if (e && e.name === 'AbortError') return; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'hayatin-sayilarla.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('Görsel indirildi');
    } finally { btn.disabled = false; }
  }

  // ---------- starfield (cheap: ~28fps, paused when hidden, static if reduced motion) ----------
  (function stars() {
    const cv = $('stars'), cx = cv.getContext('2d'); let W, H, list = [];
    function size() {
      const r = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = innerWidth * r; H = cv.height = innerHeight * r;
      list = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (0.4 + Math.random() * 1.3) * r, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5 }));
      draw(0);
    }
    function draw(t) {
      cx.clearRect(0, 0, W, H); cx.fillStyle = '#fff';
      list.forEach((s) => { cx.globalAlpha = reduce ? 0.6 : 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(s.p + t * s.s)); cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill(); });
    }
    let last = 0;
    function loop(ts) {
      if (!document.hidden && ts - last > 36) { last = ts; draw(ts / 1000); }
      requestAnimationFrame(loop);
    }
    addEventListener('resize', size); size();
    if (!reduce) requestAnimationFrame(loop);
  })();

  $('form').addEventListener('submit', (e) => { e.preventDefault(); show(); });

  // ---------- scroll hint (results view only) ----------
  // Tap: scroll to the next card. Fades for good once the user scrolls, or reaches the final card.
  hint.addEventListener('click', () => {
    const next = Array.from($('story').querySelectorAll('.card')).find((c) => c.getBoundingClientRect().top > 8);
    if (next) window.scrollTo({ top: window.scrollY + next.getBoundingClientRect().top, behavior: reduce ? 'auto' : 'smooth' });
  });
  addEventListener('scroll', () => {
    if (hint.hidden || hint.classList.contains('off')) return;
    const cards = $('story').querySelectorAll('.card'), last = cards[cards.length - 1];
    if (window.scrollY > 40 || (last && last.getBoundingClientRect().top < innerHeight * 0.5)) hint.classList.add('off');
  }, { passive: true });
})();
