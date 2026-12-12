/* =====================================================================
   TIME MACHINE — Service Management
   Sections: helpers · storage & demo data · table status · views
   (floor, service, reservations, staff, statistics) · dialogs ·
   actions · start-up.
   ===================================================================== */
(() => {
  'use strict';

  const C = window.TMS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MIN = 60000;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const hm = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const mins = (from, to = Date.now()) => Math.max(0, Math.round((to - from) / MIN));
  const dur = (m) => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${pad(m % 60)} min`;
  const money = (n) => `${Math.round(n).toLocaleString('en-US')} ${C.restaurant.currency}`;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const today = () => iso(new Date());
  const fmtDate = (s) => { const d = parseISO(s); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
  const shortDate = (s) => { const d = parseISO(s); return `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()}`; };
  const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
  const toMinutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const TABLES = C.tables;
  const T = Object.fromEntries(TABLES.map((t) => [t.id, t]));
  const CAT = Object.fromEntries(C.catalogue.map((c) => [c.id, c]));
  const CHAPTER = C.chapters.find((c) => c.months.includes(new Date().getMonth()));
  const STATES = ['free', 'reserved', 'seated', 'bill', 'cleaning'];
  const LABEL = { free: 'Free', reserved: 'Reserved', seated: 'Seated', bill: 'Bill requested', cleaning: 'Being reset' };
  const RES_LABEL = { booked: 'Booked', seated: 'Seated', noshow: 'No-show', cancelled: 'Cancelled' };

  /* ---------------------------------------------------------------
     Storage. Everything lives in this browser's localStorage. If it
     is unavailable, the program still works for the current visit.
     --------------------------------------------------------------- */
  let S;
  function load() {
    try {
      const raw = localStorage.getItem(C.storageKey);
      if (!raw) return null;
      const s = JSON.parse(raw);
      return s && s.v === 1 ? s : null;
    } catch (_) { return null; }
  }
  function save() { try { localStorage.setItem(C.storageKey, JSON.stringify(S)); } catch (_) { /* not available */ } }

  /* Demo data: a service already under way, relative to the moment the
     program is opened, plus six earlier days of history. */
  function seed() {
    const now = Date.now();
    const at = (m) => now - m * MIN;
    const item = (id, qty, status, when) => ({ id: uid(), cat: id, name: CAT[id].name, price: CAT[id].price, qty, status, at: when });
    const served = (seatedMin, list) => list.map((m) => at(m));
    const s = { v: 1, sessions: [], reservations: [], staff: JSON.parse(JSON.stringify(C.staff)), cleaning: ['T9'], history: [] };

    const add = (o) => { s.sessions.push(Object.assign({ id: uid(), closedAt: null, bill: false, paid: null, resId: null }, o)); return s.sessions[s.sessions.length - 1]; };
    const tasting = (g, st, m) => [item('menu', g, st, at(m))];

    // Earlier turns that are already closed
    [
      ['T1', 2, 's3', 330, 138, ['pairing'], 'card'], ['T3', 2, 's3', 315, 131, ['wine', 'water'], 'card'],
      ['T4', 2, 's3', 300, 142, [], 'cash'], ['T6', 2, 's4', 320, 126, ['cocktail', 'water'], 'card'],
      ['T8', 2, 's4', 290, 134, ['pairing'], 'card'], ['T12', 4, 's4', 335, 147, ['pairing', 'bottle'], 'card'],
      ['T14', 3, 's5', 305, 139, ['water', 'coffee'], 'card'], ['T17', 4, 's5', 280, 144, ['pairing', 'water'], 'card'],
      ['T18', 2, 's5', 260, 128, ['na-pair'], 'cash'], ['T20', 4, 's2', 340, 151, ['pairing', 'bottle', 'coffee'], 'card'],
      ['T2', 2, 's3', 290, 129, ['wine'], 'card'], ['T5', 2, 's3', 250, 133, ['pairing'], 'card']
    ].forEach(([t, g, w, start, len, extra, pay]) => {
      const items = tasting(g, 'served', start - 5).concat(extra.map((x) => item(x, CAT[x].perGuest ? g : (x === 'bottle' ? 1 : g), 'served', at(start - 8))));
      add({ table: t, guests: g, waiter: w, seatedAt: at(start), closedAt: at(start - len), served: [0, 1, 2, 3, 4, 5].map((i) => at(start - 10 - i * 20)), items, paid: pay });
    });

    // Tables in service now
    add({ table: 'T2', guests: 2, waiter: 's3', seatedAt: at(96), served: served(96, [88, 70, 52, 34, 16]), items: [item('menu', 2, 'served', at(92)), item('pairing', 2, 'served', at(90)), item('water', 1, 'served', at(90))] });
    add({ table: 'T5', guests: 2, waiter: 's3', seatedAt: at(38), served: served(38, [30, 14]), items: [item('menu', 2, 'sent', at(34)), item('wine', 2, 'served', at(33))] });
    add({ table: 'T7', guests: 2, waiter: 's4', seatedAt: at(12), served: [], items: [item('menu', 2, 'sent', at(9)), item('cocktail', 2, 'new', at(6))] });
    const t11 = add({ table: 'T11', guests: 4, waiter: 's3', seatedAt: at(74), served: served(74, [66, 50, 33, 15]), items: [item('menu', 4, 'served', at(70)), item('pairing', 3, 'served', at(69)), item('na-pair', 1, 'served', at(69)), item('water', 2, 'sent', at(8))] });
    add({ table: 'T13', guests: 3, waiter: 's5', seatedAt: at(52), served: served(52, [44, 38, 29]), items: [item('menu', 3, 'served', at(48)), item('wine', 3, 'served', at(47))] });
    add({ table: 'T16', guests: 4, waiter: 's4', seatedAt: at(24), served: served(24, [15]), items: [item('menu', 4, 'sent', at(20)), item('pairing', 4, 'sent', at(20))] });
    add({ table: 'T19', guests: 4, waiter: 's2', seatedAt: at(118), served: served(118, [110, 92, 74, 56, 38, 20]), bill: true, items: [item('menu', 4, 'served', at(114)), item('pairing', 4, 'served', at(113)), item('bottle', 1, 'served', at(80)), item('coffee', 4, 'served', at(12))] });

    // Reservations
    const slot = (m) => { const d = new Date(now + m * MIN); d.setMinutes(Math.round(d.getMinutes() / 15) * 15, 0, 0); return hm(d.getTime()); };
    const r = (o) => { const x = Object.assign({ id: uid(), date: today(), table: null, status: 'booked', notes: '', phone: '+90 5' + Math.floor(10000000 + Math.random() * 89999999) }, o); s.reservations.push(x); return x; };
    const rz = r({ name: 'Özdemir', guests: 4, time: slot(-75), table: 'T11', status: 'seated', notes: 'Birthday' });
    rz.sessionId = t11.id; t11.resId = rz.id;
    r({ name: 'S. Ahmed', guests: 2, time: slot(-200), table: 'T3', status: 'seated' });
    r({ name: 'H. Kılıç', guests: 2, time: slot(-120), table: null, status: 'noshow' });
    r({ name: 'J. Becker', guests: 2, time: slot(35), table: 'T3', notes: 'Anniversary' });
    r({ name: 'A. Petrova', guests: 4, time: slot(50), table: 'T12', notes: 'One guest has a nut allergy' });
    r({ name: 'L. Rossi', guests: 4, time: slot(65), table: 'T20', notes: 'Business dinner, private room requested' });
    r({ name: 'K. Tanaka', guests: 2, time: slot(80), notes: 'Vegetarian' });
    r({ name: 'M. Yılmaz', guests: 3, time: slot(95), table: 'T14' });
    r({ name: 'D. Novak', guests: 2, time: slot(110) });
    const tomorrow = addDays(today(), 1);
    r({ name: 'R. Martin', guests: 2, date: tomorrow, time: '18:30', table: 'T4' });
    r({ name: 'Aksoy', guests: 4, date: tomorrow, time: '19:00', table: 'T15', notes: 'Engagement' });
    r({ name: 'P. Ivanova', guests: 2, date: tomorrow, time: '20:00' });

    // History for the six previous days (closed on Mondays)
    const profile = [[31, 74, 135], [34, 82, 138], [38, 92, 141], [36, 88, 137], [0, 0, 0], [29, 66, 132]];
    for (let i = 6; i >= 1; i--) {
      const date = addDays(today(), -i);
      const closedDay = parseISO(date).getDay() === 1;
      const [turns, covers, minutes] = closedDay ? [0, 0, 0] : profile[(i + 2) % 6].map((v, k) => k === 2 ? v : v + ((i * 3) % 5) - 2);
      s.history.push({ date, closed: closedDay, turns: closedDay ? 0 : Math.max(0, turns), covers: closedDay ? 0 : Math.max(0, covers), minutes, revenue: closedDay ? 0 : covers * 3900 + Math.round(covers * 0.55) * 1400 + covers * 260 });
    }
    s.seededFor = today();
    return s;
  }

  /* When the date changes, yesterday's closed tables are summarised
     into the history and removed from the live list. */
  function rollover() {
    const t = today();
    const old = S.sessions.filter((s) => s.closedAt && iso(new Date(s.seatedAt)) < t);
    if (!old.length) return;
    const byDay = {};
    old.forEach((s) => { const d = iso(new Date(s.seatedAt)); (byDay[d] = byDay[d] || []).push(s); });
    Object.entries(byDay).forEach(([date, list]) => {
      if (S.history.some((h) => h.date === date)) return;
      S.history.push({ date, closed: false, turns: list.length, covers: list.reduce((a, s) => a + s.guests, 0), minutes: Math.round(list.reduce((a, s) => a + mins(s.seatedAt, s.closedAt), 0) / list.length), revenue: list.reduce((a, s) => a + total(s), 0) });
    });
    S.history.sort((a, b) => a.date.localeCompare(b.date));
    S.history = S.history.slice(-30);
    S.sessions = S.sessions.filter((s) => !old.includes(s));
  }

  /* ---------------------------------------------------------------
     Table status and helpers
     --------------------------------------------------------------- */
  const total = (s) => s.items.reduce((a, i) => a + i.price * i.qty, 0);
  const active = (id) => S.sessions.find((s) => s.table === id && !s.closedAt);
  const lastClosed = (id) => S.sessions.filter((s) => s.table === id && s.closedAt).sort((a, b) => b.closedAt - a.closedAt)[0];
  const nextBooking = (id) => S.reservations.filter((r) => r.table === id && r.date === today() && r.status === 'booked').sort((a, b) => a.time.localeCompare(b.time))[0];
  function status(id) {
    if (S.cleaning.includes(id)) return 'cleaning';
    const s = active(id);
    if (s) return s.bill ? 'bill' : 'seated';
    return nextBooking(id) ? 'reserved' : 'free';
  }
  const lastCourseAt = (s) => s.served.length ? s.served[s.served.length - 1] : s.seatedAt;
  const late = (s) => !s.bill && s.served.length < 6 && mins(lastCourseAt(s)) > C.restaurant.pacingMinutes;
  const staff = (id) => S.staff.find((x) => x.id === id);
  const staffName = (id) => (staff(id) || { name: 'Unassigned' }).name;
  const servers = () => S.staff.filter((x) => x.onShift && ['Waiter', 'Head waiter', "Maître d'"].includes(x.role));
  const sectionOwner = (id) => S.staff.find((x) => x.onShift && x.section.includes(id));
  const waiterFor = (id) => (sectionOwner(id) || servers()[0] || {}).id || null;
  const minutesUntil = (time) => toMinutes(time) - (new Date().getHours() * 60 + new Date().getMinutes());

  /* ---------------------------------------------------------------
     UI state (not stored)
     --------------------------------------------------------------- */
  const ui = { view: 'floor', sel: null, guests: 2, resDate: today(), period: 'today', adding: false };
  const VIEWS = { floor: 'Floor plan', service: 'Service', reservations: 'Reservations', staff: 'Staff', stats: 'Statistics' };

  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 3200);
  }

  /* ---------------------------------------------------------------
     Shell: navigation, counts, clock
     --------------------------------------------------------------- */
  function shell() {
    const seated = TABLES.filter((t) => ['seated', 'bill'].includes(status(t.id))).length;
    const covers = S.sessions.filter((s) => !s.closedAt).reduce((a, s) => a + s.guests, 0);
    const lateN = S.sessions.filter((s) => !s.closedAt && late(s)).length;
    const left = S.reservations.filter((r) => r.date === today() && r.status === 'booked').length;
    $('#cFloor').textContent = `${seated}/${TABLES.length}`;
    $('#cService').textContent = lateN ? `${lateN} late` : '';
    $('#cRes').textContent = left ? String(left) : '';
    $('#cStaff').textContent = `${S.staff.filter((x) => x.onShift).length} on`;
    $('#sideSum').textContent = `${covers} guests in the room`;
    $('#chapterNow').innerHTML = `Chapter ${CHAPTER.numeral}: <b>${esc(CHAPTER.title)}</b>`;
    $$('#nav button').forEach((b) => { if (b.dataset.view === ui.view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  }
  function tick() {
    const d = new Date();
    $('#clock').textContent = `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}, ${hm(d.getTime())}`;
    $$('[data-since]').forEach((el) => {
      const m = mins(Number(el.dataset.since));
      el.textContent = el.dataset.fmt === 'short' ? `${m} min` : dur(m);
    });
  }

  /* ---------------------------------------------------------------
     View: floor plan
     --------------------------------------------------------------- */
  function planSVG() {
    const out = [];
    for (const t of TABLES) {
      const st = status(t.id);
      const s = active(t.id);
      const w = t.seats === 2 ? 62 : 88;
      const x = t.x - w / 2, y = t.y - w / 2;
      const chairs = t.seats === 2
        ? `<rect class="chair" x="${t.x - 13}" y="${y - 12}" width="26" height="8" rx="3"/><rect class="chair" x="${t.x - 13}" y="${y + w + 4}" width="26" height="8" rx="3"/>`
        : `<rect class="chair" x="${t.x - 14}" y="${y - 13}" width="28" height="8" rx="3"/><rect class="chair" x="${t.x - 14}" y="${y + w + 5}" width="28" height="8" rx="3"/><rect class="chair" x="${x - 13}" y="${t.y - 14}" width="8" height="28" rx="3"/><rect class="chair" x="${x + w + 5}" y="${t.y - 14}" width="8" height="28" rx="3"/>`;
      let info = `${t.seats} seats`, since = '';
      if (st === 'reserved') info = nextBooking(t.id).time;
      if (st === 'cleaning') info = 'Reset';
      if (s) { info = `${mins(s.seatedAt)} min`; since = ` data-since="${s.seatedAt}" data-fmt="short"`; }
      const flag = s && late(s) ? `<circle class="flag" cx="${x + w}" cy="${y}" r="13"/><text class="flag-t" x="${x + w}" y="${y + 6}" text-anchor="middle">!</text>` : '';
      const desc = s ? `${s.guests} guests, ${mins(s.seatedAt)} minutes, ${s.served.length} of 6 courses served${late(s) ? ', waiting for next course' : ''}` : st === 'reserved' ? `reserved at ${nextBooking(t.id).time}` : `${t.seats} seats`;
      out.push(`<g class="tb ${st}${ui.sel === t.id ? ' sel' : ''}" data-t="${t.id}" role="button" tabindex="0" aria-pressed="${ui.sel === t.id}" aria-label="Table ${t.id}, ${LABEL[st]}, ${desc}">
        ${chairs}<rect class="ring" x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${w + 10}" rx="5"/>
        <rect class="top" x="${x}" y="${y}" width="${w}" height="${w}" rx="3"/>
        <text class="id" x="${t.x}" y="${t.y - 1}" text-anchor="middle">${t.id}</text>
        <text class="info" x="${t.x}" y="${t.y + 19}" text-anchor="middle"${since}>${esc(info)}</text>${flag}</g>`);
    }
    return `<svg viewBox="0 0 1000 680" role="group" aria-label="Floor plan of the dining room with 20 tables">
      <defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#24221f"/><line x1="0" y1="0" x2="0" y2="7" stroke="#6E6A64" stroke-width="2.5"/></pattern></defs>
      <rect class="zone" x="20" y="20" width="600" height="130"/><line x1="420" y1="20" x2="420" y2="150" stroke="rgba(180,154,103,.22)" stroke-dasharray="4 5"/>
      <rect class="zone" x="620" y="20" width="360" height="215"/><rect class="zone" x="20" y="150" width="130" height="350"/><rect class="zone" x="20" y="500" width="160" height="160"/>
      <path class="wall" d="M20 20H980V660H170M80 660H20V20"/>
      <text class="zl" x="220" y="92" text-anchor="middle">Kitchen</text><text class="zl" x="520" y="92" text-anchor="middle">Service area</text>
      <text class="zl" x="800" y="222" text-anchor="middle">Private dining</text><text class="zl" x="70" y="330" text-anchor="middle" transform="rotate(-90 70 330)">Bar</text>
      <rect x="128" y="190" width="12" height="270" fill="#2a2621" stroke="#806B4F"/>
      <text class="zl" x="100" y="585" text-anchor="middle">Reception</text><text class="zl" x="125" y="652" text-anchor="middle" font-size="13">Entrance</text>
      <text class="zl" x="590" y="654" text-anchor="middle" font-size="12">Window wall</text>
      ${out.join('')}
    </svg>`;
  }

  function waiterSelect(selected) {
    return `<select class="inp" id="pWaiter">${servers().map((x) => `<option value="${x.id}"${x.id === selected ? ' selected' : ''}>${esc(x.name)} (${esc(x.role)})</option>`).join('')}</select>`;
  }
  function walkInForm(t, heading) {
    ui.guests = Math.min(Math.max(1, ui.guests), t.seats);
    return `<h3>${heading}</h3>
      <div class="f" style="margin-bottom:12px">Guests
        <div class="stepper"><button type="button" data-act="g-" aria-label="Fewer guests">−</button><output id="pGuests" aria-live="polite">${ui.guests}</output><button type="button" data-act="g+" aria-label="More guests">+</button></div>
      </div>
      <label class="f">Waiter ${waiterSelect(waiterFor(t.id))}</label>
      <div class="actions"><button class="btn solid" type="button" data-act="seat">Seat guests</button></div>
      <p class="faint" style="font-size:13px;margin-top:10px">Seating adds the six-course tasting menu for each guest. Pairings and drinks can be added afterwards.</p>`;
  }

  function panelHTML() {
    if (!ui.sel) {
      return `<h2>Select a table</h2><p class="empty">Choose a table on the plan to seat guests, take an order, follow the courses or close the bill.</p>
        <hr><dl class="kv">${STATES.map((st) => `<dt><span class="pill ${st}"><i></i>${LABEL[st]}</span></dt><dd class="soft" style="align-self:center">${{ free: 'Ready for guests', reserved: 'Booking assigned for today', seated: 'Guests at the table', bill: 'Waiting for payment', cleaning: 'Being cleared and reset' }[st]}</dd>`).join('')}</dl>`;
    }
    const t = T[ui.sel];
    const st = status(t.id);
    const owner = sectionOwner(t.id);
    const head = `<span class="pill ${st}"><i></i>${LABEL[st]}</span>
      <h2 style="margin-top:12px">Table ${t.id}</h2>
      <div class="meta"><span>${t.seats} seats</span><span>${esc(t.zone)}</span><span>Section: ${owner ? esc(owner.name) : 'no waiter on shift'}</span></div>`;

    if (st === 'cleaning') {
      const s = lastClosed(t.id);
      return `${head}<hr>${s ? `<dl class="kv"><dt>Last guests</dt><dd>${s.guests}, ${hm(s.seatedAt)}–${hm(s.closedAt)}</dd><dt>Turn time</dt><dd>${dur(mins(s.seatedAt, s.closedAt))}</dd><dt>Bill</dt><dd>${money(total(s))}</dd></dl>` : ''}
        <div class="actions"><button class="btn solid" type="button" data-act="clean">Table is ready</button></div>`;
    }
    if (st === 'free' || st === 'reserved') {
      const r = nextBooking(t.id);
      let html = head;
      if (r) {
        const until = minutesUntil(r.time);
        html += `<h3>Booking</h3><dl class="kv"><dt>Guest</dt><dd>${esc(r.name)}</dd><dt>Time</dt><dd>${r.time}${until < -15 ? ' <span class="alert">late</span>' : ''}</dd><dt>Guests</dt><dd>${r.guests}</dd><dt>Phone</dt><dd class="tnum">${esc(r.phone)}</dd>${r.notes ? `<dt>Notes</dt><dd>${esc(r.notes)}</dd>` : ''}</dl>
          <div class="actions"><button class="btn solid" type="button" data-act="seat-res" data-r="${r.id}">Seat ${esc(r.name)}, ${r.guests} guests</button>
          <div class="row"><button class="btn quiet sm" type="button" data-act="noshow" data-r="${r.id}">Mark as no-show</button><button class="btn quiet sm" type="button" data-act="release" data-r="${r.id}">Release table</button></div></div>`;
        if (until > 150) html += `<hr>${walkInForm(t, `Seat walk-in guests before ${r.time}`)}`;
        return html;
      }
      return html + walkInForm(t, 'Seat walk-in guests');
    }

    // seated or bill requested
    const s = active(t.id);
    const ch = CHAPTER;
    const n = s.served.length;
    const next = n < 6 ? `${C.courseTypes[n]}: ${ch.courses[n]}` : '';
    const nb = nextBooking(t.id);
    const newItems = s.items.filter((i) => i.status === 'new');
    const groups = [...new Set(C.catalogue.map((c) => c.group))];
    return `${head}
      <dl class="kv" style="margin-top:12px"><dt>Guests</dt><dd>${s.guests}</dd><dt>Waiter</dt><dd>${esc(staffName(s.waiter))}</dd><dt>Seated</dt><dd>${hm(s.seatedAt)}, <span data-since="${s.seatedAt}">${dur(mins(s.seatedAt))}</span> ago</dd>
      ${s.resId ? `<dt>Booking</dt><dd>${esc((S.reservations.find((r) => r.id === s.resId) || {}).name || '')}</dd>` : ''}</dl>
      ${nb ? `<p class="alert" style="margin-top:10px">Next booking at ${nb.time}: ${esc(nb.name)}</p>` : ''}
      <h3>Courses, chapter ${ch.numeral}</h3>
      <div class="courses" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>
      <p class="course-now">Served <b>${n} of 6</b>${n ? `, last at ${hm(lastCourseAt(s))}` : ''}.${next ? ` Next: <b>${esc(next)}</b>` : ' The tasting menu is complete.'}</p>
      ${late(s) ? `<p class="alert" style="margin-bottom:10px"><span>No course for <span data-since="${lastCourseAt(s)}">${dur(mins(lastCourseAt(s)))}</span>. Check with the kitchen.</span></p>` : ''}
      ${n < 6 && !s.bill ? `<button class="btn full" type="button" data-act="course">Serve course ${n + 1}: ${esc(ch.courses[n])}</button>` : ''}
      <h3>Order</h3>
      <ul class="items">${s.items.map((i) => `<li><span class="q tnum">${i.qty}×</span><span>${esc(i.name)}<br><span class="st ${i.status}">${{ new: 'Not sent yet', sent: `Sent to the ${CAT[i.cat] ? CAT[i.cat].to : 'kitchen'}`, served: 'Served' }[i.status]}</span></span><span class="tnum">${money(i.price * i.qty)}</span>${i.status === 'new' ? `<button class="x" type="button" data-act="rm-item" data-i="${i.id}" aria-label="Remove ${esc(i.name)}">×</button>` : '<span></span>'}</li>`).join('')}</ul>
      <div class="total"><span>Total</span><span class="tnum">${money(total(s))}</span></div>
      <div class="actions">
        ${newItems.length ? `<button class="btn solid" type="button" data-act="send">Send ${newItems.length} new ${newItems.length === 1 ? 'item' : 'items'} to the kitchen and bar</button>` : ''}
        ${s.bill ? '' : `<button class="btn quiet" type="button" data-act="toggle-add" aria-expanded="${ui.adding}">${ui.adding ? 'Close the menu list' : 'Add to the order'}</button>`}
      </div>
      ${ui.adding && !s.bill ? `<div class="cat">${groups.map((g) => `<p class="g">${esc(g)}</p>${C.catalogue.filter((c) => c.group === g).map((c) => `<button type="button" data-act="add" data-c="${c.id}"><span>${esc(c.name)}${c.perGuest ? '<br><small>per guest, adds one for each guest</small>' : ''}</span><span class="tnum">${money(c.price)}</span></button>`).join('')}`).join('')}</div><p class="faint" style="font-size:12.5px">Drink prices are project assumptions.</p>` : ''}
      <h3>Bill</h3>
      ${s.bill
        ? `<p class="soft" style="font-size:14px;margin-bottom:10px">The guests have asked for the bill. Record the payment to close the table.</p>
           <div class="row"><button class="btn solid" type="button" data-act="pay" data-m="card">Paid by card</button><button class="btn" type="button" data-act="pay" data-m="cash">Paid in cash</button></div>
           <p style="margin-top:10px"><button class="linkbtn" type="button" data-act="unbill">Back to service</button></p>`
        : `<button class="btn quiet full" type="button" data-act="bill">Guests asked for the bill</button>`}`;
  }

  function viewFloor() {
    const counts = Object.fromEntries(STATES.map((st) => [st, TABLES.filter((t) => status(t.id) === st).length]));
    return `<div class="legend">${STATES.map((st) => `<span class="pill ${st}"><i></i>${LABEL[st]} <b class="tnum">${counts[st]}</b></span>`).join('')}</div>
      <div class="floor">
        <div><div class="plan" id="plan">${planSVG()}</div>
          <p class="plan-note">Select a table to manage it. A table marked ! has waited more than ${C.restaurant.pacingMinutes} minutes for its next course.</p>
          <div class="tlist" role="group" aria-label="Tables">${TABLES.map((t) => { const st = status(t.id); return `<button type="button" class="pill ${st}${ui.sel === t.id ? ' on' : ''}" data-tsel="${t.id}"><i></i>${t.id}<span class="sr"> ${LABEL[st]}</span></button>`; }).join('')}</div></div>
        <aside class="panel" id="panel" aria-label="Table details">${panelHTML()}</aside>
      </div>`;
  }

  /* ---------------------------------------------------------------
     View: service board
     --------------------------------------------------------------- */
  function viewService() {
    const live = S.sessions.filter((s) => !s.closedAt).sort((a, b) => Number(late(b)) - Number(late(a)) || a.seatedAt - b.seatedAt);
    const rows = live.map((s) => {
      const n = s.served.length;
      return `<tr>
        <td class="tid" data-l="Table">${s.table}</td>
        <td class="n" data-l="Guests">${s.guests}</td>
        <td data-l="Waiter">${esc(staffName(s.waiter))}</td>
        <td class="n" data-l="Seated">${hm(s.seatedAt)}<br><small class="soft" data-since="${s.seatedAt}">${dur(mins(s.seatedAt))}</small></td>
        <td class="mini" data-l="Courses"><div class="courses" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div><small>${s.bill ? 'Bill requested' : n < 6 ? `${n} of 6 served` : 'Menu complete'}</small></td>
        <td data-l="Since last course">${s.bill || n === 6 ? '<span class="soft">–</span>' : late(s) ? `<span class="alert" data-since="${lastCourseAt(s)}">${dur(mins(lastCourseAt(s)))}</span>` : `<span data-since="${lastCourseAt(s)}">${dur(mins(lastCourseAt(s)))}</span>`}</td>
        <td class="n" data-l="Total">${money(total(s))}</td>
        <td class="wide" data-l=""><div class="row">${n < 6 && !s.bill ? `<button class="btn sm" type="button" data-act="course" data-t="${s.table}">Serve course ${n + 1}</button>` : ''}<button class="btn quiet sm" type="button" data-act="open" data-t="${s.table}">Open table</button></div></td>
      </tr>`;
    }).join('');
    const toServe = (s) => s.items.filter((i) => i.status === 'sent' && !(CAT[i.cat] && CAT[i.cat].perGuest));
    const queue = live.filter((s) => toServe(s).length);
    const bills = live.filter((s) => s.bill);
    return `<div class="grid2">
      <section class="box">
        <h2>Tables in service</h2>
        <p class="lede">Course pacing for every seated table. Tables waiting longer than ${C.restaurant.pacingMinutes} minutes for a course are listed first.</p>
        ${live.length ? `<table class="dt stack"><thead><tr><th>Table</th><th class="n">Guests</th><th>Waiter</th><th class="n">Seated</th><th>Courses</th><th>Since last course</th><th class="n">Total</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="empty">No tables are seated. Seat guests from the floor plan.</p>'}
      </section>
      <div style="display:grid;gap:24px">
        <section class="box">
          <h2>To serve</h2>
          <p class="lede">Drinks and extras sent to the bar or kitchen and not yet at the table. Tasting menus and pairings follow the courses.</p>
          ${queue.length ? `<ul class="queue">${queue.map((s) => `<li><div class="qh"><b>${s.table}</b><span class="soft" style="font-size:13px">${esc(staffName(s.waiter))}</span></div>
            ${toServe(s).map((i) => `<div class="qi"><span>${i.qty}× ${esc(i.name)}</span><button class="btn quiet sm" type="button" data-act="served-item" data-t="${s.table}" data-i="${i.id}">Served</button></div>`).join('')}</li>`).join('')}</ul>` : '<p class="empty">Nothing waiting.</p>'}
        </section>
        <section class="box">
          <h2>Bills</h2>
          <p class="lede">Tables waiting to pay.</p>
          ${bills.length ? `<ul class="queue">${bills.map((s) => `<li><div class="qi"><span><b>${s.table}</b>, ${s.guests} guests, ${money(total(s))}</span><button class="btn sm" type="button" data-act="open" data-t="${s.table}">Take payment</button></div></li>`).join('')}</ul>` : '<p class="empty">No bills requested.</p>'}
        </section>
        <section class="box">
          <h2>Being reset</h2>
          <p class="lede">Cleared tables to prepare for the next guests.</p>
          ${S.cleaning.length ? `<ul class="queue">${S.cleaning.map((id) => `<li><div class="qi"><span><b>${id}</b>, ${T[id].seats} seats</span><button class="btn sm" type="button" data-act="clean" data-t="${id}">Table is ready</button></div></li>`).join('')}</ul>` : '<p class="empty">All cleared tables are ready.</p>'}
        </section>
      </div>
    </div>`;
  }

  /* ---------------------------------------------------------------
     View: reservations
     --------------------------------------------------------------- */
  function busyTables(r, date = r.date, time = r.time) {
    const t0 = toMinutes(time);
    return S.reservations.filter((x) => x.id !== r.id && x.date === date && x.table && ['booked', 'seated'].includes(x.status) && Math.abs(toMinutes(x.time) - t0) < 150).map((x) => x.table);
  }
  function viewReservations() {
    const d = ui.resDate;
    const list = S.reservations.filter((r) => r.date === d).sort((a, b) => a.time.localeCompare(b.time));
    const open = list.filter((r) => ['booked', 'seated'].includes(r.status));
    const unassigned = list.filter((r) => r.status === 'booked' && !r.table).length;
    const isToday = d === today();
    const closedDay = parseISO(d).getDay() === 1;
    const rows = list.map((r) => {
      const busy = busyTables(r);
      const opts = TABLES.filter((t) => t.seats >= r.guests).map((t) => `<option value="${t.id}"${r.table === t.id ? ' selected' : ''}${busy.includes(t.id) && r.table !== t.id ? ' disabled' : ''}>${t.id}, ${t.seats} seats${busy.includes(t.id) && r.table !== t.id ? ' (booked)' : ''}</option>`).join('');
      const editable = r.status === 'booked';
      let acts = '';
      if (r.status === 'booked') {
        acts = `${isToday ? `<button class="btn sm" type="button" data-act="seat-res" data-r="${r.id}"${r.table ? '' : ' disabled title="Assign a table first"'}>Seat</button>` : ''}
          <button class="btn quiet sm" type="button" data-act="edit-res" data-r="${r.id}">Edit</button>
          ${isToday ? `<button class="btn quiet sm" type="button" data-act="noshow" data-r="${r.id}">No-show</button>` : ''}
          <button class="btn quiet sm" type="button" data-act="cancel-res" data-r="${r.id}">Cancel</button>`;
      } else if (r.status === 'seated') {
        const s = S.sessions.find((x) => x.resId === r.id && !x.closedAt);
        acts = s ? `<button class="btn quiet sm" type="button" data-act="open" data-t="${s.table}">Open table</button>` : '<span class="soft" style="font-size:13px">Visit completed</span>';
      } else {
        acts = `<button class="btn quiet sm" type="button" data-act="restore-res" data-r="${r.id}">Restore</button>`;
      }
      return `<tr>
        <td class="n tid" data-l="Time">${r.time}</td>
        <td data-l="Guest">${esc(r.name)}<br><small class="soft tnum">${esc(r.phone)}</small></td>
        <td class="n" data-l="Guests">${r.guests}</td>
        <td data-l="Table">${editable ? `<select class="inp" data-act-change="assign" data-r="${r.id}" aria-label="Table for ${esc(r.name)}" style="min-width:150px"><option value="">Not assigned</option>${opts}</select>` : (r.table || '–')}</td>
        <td data-l="Status"><span class="pill ${r.status}"><i></i>${RES_LABEL[r.status]}</span></td>
        <td class="notes" data-l="Notes">${esc(r.notes) || '<span class="faint">–</span>'}</td>
        <td class="wide" data-l=""><div class="row">${acts}</div></td>
      </tr>`;
    }).join('');
    return `<div class="toolbar">
        <div class="datebar">
          <button class="btn quiet sm" type="button" data-act="day" data-d="-1" aria-label="Previous day">‹</button>
          <input class="inp" type="date" id="resDate" value="${d}" aria-label="Date">
          <button class="btn quiet sm" type="button" data-act="day" data-d="1" aria-label="Next day">›</button>
          ${isToday ? '' : '<button class="btn quiet sm" type="button" data-act="day" data-d="0">Today</button>'}
        </div>
        <button class="btn solid" type="button" data-act="new-res">New reservation</button>
      </div>
      <p class="sumline" style="margin-bottom:16px"><b>${fmtDate(d)}</b>${closedDay ? ', closed on Mondays' : ''}. <b class="tnum">${open.length}</b> ${open.length === 1 ? 'booking' : 'bookings'}, <b class="tnum">${open.reduce((a, r) => a + r.guests, 0)}</b> guests${unassigned ? `, <b class="tnum">${unassigned}</b> without a table` : ''}.</p>
      <section class="box">
        ${list.length ? `<table class="dt stack"><thead><tr><th class="n">Time</th><th>Guest</th><th class="n">Guests</th><th>Table</th><th>Status</th><th>Notes</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${rows}</tbody></table>` : `<p class="empty">No reservations for this date. ${closedDay ? 'The restaurant is closed on Mondays.' : 'Use New reservation to add one.'}</p>`}
      </section>
      <p class="chart-note">Online requests from the website arrive by email in this prototype and are entered here by the host.</p>`;
  }

  /* ---------------------------------------------------------------
     View: staff
     --------------------------------------------------------------- */
  function staffStats(id) {
    const t = today();
    const mine = S.sessions.filter((s) => s.waiter === id && iso(new Date(s.seatedAt)) === t);
    const closed = mine.filter((s) => s.closedAt);
    return {
      now: mine.filter((s) => !s.closedAt).length,
      tables: mine.length,
      covers: mine.reduce((a, s) => a + s.guests, 0),
      sales: closed.reduce((a, s) => a + total(s), 0),
      avg: closed.length ? Math.round(closed.reduce((a, s) => a + mins(s.seatedAt, s.closedAt), 0) / closed.length) : 0
    };
  }
  function viewStaff() {
    const uncovered = TABLES.filter((t) => !sectionOwner(t.id)).map((t) => t.id);
    const rows = S.staff.map((x) => {
      const st = staffStats(x.id);
      return `<tr>
        <td data-l="Name"><b style="font-weight:500">${esc(x.name)}</b><br><small class="soft">${esc(x.role)}</small></td>
        <td data-l="On shift"><button class="switch" type="button" role="switch" aria-checked="${x.onShift}" data-act="shift" data-s="${x.id}" aria-label="${esc(x.name)} on shift"></button></td>
        <td class="wide" data-l="Section"><div class="chips">${x.section.length ? x.section.map((t) => `<span class="chip">${t}</span>`).join('') : '<span class="faint" style="font-size:13px">No tables</span>'}</div></td>
        <td class="n" data-l="Tables now">${st.now}</td>
        <td class="n" data-l="Tables today">${st.tables}</td>
        <td class="n" data-l="Guests today">${st.covers}</td>
        <td class="n" data-l="Sales today">${money(st.sales)}</td>
        <td class="n" data-l="Avg turn time">${st.avg ? `${st.avg} min` : '–'}</td>
        <td class="wide" data-l=""><div class="row"><button class="btn quiet sm" type="button" data-act="edit-staff" data-s="${x.id}">Edit</button><button class="btn quiet sm" type="button" data-act="rm-staff" data-s="${x.id}">Remove</button></div></td>
      </tr>`;
    }).join('');
    return `<div class="toolbar">
        <p class="sumline"><b class="tnum">${S.staff.filter((x) => x.onShift).length}</b> of ${S.staff.length} on shift. ${uncovered.length ? `<span class="alert">No waiter on shift for ${uncovered.join(', ')}</span>` : 'Every table has a waiter on shift.'}</p>
        <button class="btn solid" type="button" data-act="new-staff">Add a team member</button>
      </div>
      <section class="box"><table class="dt stack"><thead><tr><th>Name</th><th>On shift</th><th>Section</th><th class="n">Tables now</th><th class="n">Tables today</th><th class="n">Guests today</th><th class="n">Sales today</th><th class="n">Avg turn time</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${rows}</tbody></table></section>
      <p class="chart-note">Team members are fictional and created for the university project. Sales count closed bills only.</p>`;
  }

  /* ---------------------------------------------------------------
     View: statistics
     --------------------------------------------------------------- */
  function todayStats() {
    const t = today();
    const list = S.sessions.filter((s) => iso(new Date(s.seatedAt)) === t);
    const closed = list.filter((s) => s.closedAt);
    const covers = list.reduce((a, s) => a + s.guests, 0);
    const closedCovers = closed.reduce((a, s) => a + s.guests, 0);
    const revenue = closed.reduce((a, s) => a + total(s), 0);
    return {
      date: t, list, closed, turns: closed.length, parties: list.length, covers, revenue,
      minutes: closed.length ? Math.round(closed.reduce((a, s) => a + mins(s.seatedAt, s.closedAt), 0) / closed.length) : 0,
      perCover: closedCovers ? revenue / closedCovers : 0
    };
  }
  function columns(data, opts = {}) {
    const max = Math.max(1, ...data.map((d) => d.value));
    const showValues = data.length <= 8;
    return `<div class="cols" style="height:${opts.h || 220}px">${data.map((d) => {
      const pct = (d.value / max) * 100;
      return `<div class="c${d.value ? '' : ' zero'}" tabindex="0" data-tip="${esc(d.tipLabel || d.label)}" data-val="${esc(d.display)}" aria-label="${esc((d.tipLabel || d.label) + ': ' + d.display)}"><i style="height:${pct.toFixed(1)}%"></i>${showValues ? `<span class="v" style="bottom:calc(${pct.toFixed(1)}% + 4px)">${esc(d.short ?? d.display)}</span>` : ''}</div>`;
    }).join('')}</div><div class="xl" aria-hidden="true">${data.map((d) => `<span>${esc(d.label)}</span>`).join('')}</div>`;
  }
  function tableView(head, rows) {
    return `<details class="tbl"><summary>Show as a table</summary><table class="dt"><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`;
  }
  function viewStats() {
    const td = todayStats();
    const inUse = TABLES.filter((t) => ['seated', 'bill'].includes(status(t.id))).length;
    const seatsUsed = S.sessions.filter((s) => !s.closedAt).reduce((a, s) => a + s.guests, 0);
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = addDays(today(), -i);
      if (i === 0) { days.push({ date, closed: false, turns: td.turns, covers: td.covers, minutes: td.minutes, revenue: td.revenue, live: true }); continue; }
      const h = S.history.find((x) => x.date === date);
      days.push(h ? Object.assign({}, h) : { date, closed: parseISO(date).getDay() === 1, turns: 0, covers: 0, minutes: 0, revenue: 0, missing: true });
    }
    const openDays = days.filter((d) => !d.closed && !d.missing);
    const week = {
      turns: openDays.reduce((a, d) => a + d.turns, 0),
      covers: openDays.reduce((a, d) => a + d.covers, 0),
      revenue: openDays.reduce((a, d) => a + d.revenue, 0),
      minutes: openDays.reduce((a, d) => a + d.minutes * d.turns, 0) / Math.max(1, openDays.reduce((a, d) => a + d.turns, 0))
    };
    const rate = (turns) => (turns / TABLES.length).toFixed(2);
    const isToday = ui.period === 'today';
    const k = isToday
      ? [
        ['Table turns', String(td.turns), `${td.parties} parties seated so far`],
        ['Turnover rate', rate(td.turns), 'Completed turns per table'],
        ['Average turn time', td.minutes ? `${td.minutes} min` : '–', 'From seating to payment'],
        ['Tables in use now', `${inUse}/${TABLES.length}`, `${seatsUsed} of ${TABLES.reduce((a, t) => a + t.seats, 0)} seats occupied`],
        ['Guests today', String(td.covers), 'Including tables still seated'],
        ['Revenue today', money(td.revenue), 'Closed bills only'],
        ['Average per guest', td.perCover ? money(td.perCover) : '–', 'Closed bills only'],
        ['Late courses now', String(S.sessions.filter((s) => !s.closedAt && late(s)).length), `Over ${C.restaurant.pacingMinutes} min since the last course`]
      ]
      : [
        ['Table turns', String(week.turns), `${openDays.length} service days`],
        ['Turnover rate', (week.turns / TABLES.length / Math.max(1, openDays.length)).toFixed(2), 'Average turns per table per day'],
        ['Average turn time', `${Math.round(week.minutes)} min`, 'From seating to payment'],
        ['Guests', String(week.covers), 'Last 7 days'],
        ['Revenue', money(week.revenue), 'Last 7 days'],
        ['Average per guest', week.covers ? money(week.revenue / week.covers) : '–', 'Last 7 days'],
        ['Busiest day', (() => { const b = openDays.slice().sort((a, b) => b.covers - a.covers)[0]; return b ? DAYS[parseISO(b.date).getDay()] : '–'; })(), 'By number of guests'],
        ['Closed days', String(days.filter((d) => d.closed).length), 'Mondays']
      ];

    const perTable = TABLES.map((t) => {
      const list = td.list.filter((s) => s.table === t.id);
      const closed = list.filter((s) => s.closedAt);
      return { t: t.id, parties: list.length, turns: closed.length, avg: closed.length ? Math.round(closed.reduce((a, s) => a + mins(s.seatedAt, s.closedAt), 0) / closed.length) : 0 };
    });
    const waiters = servers().concat(S.staff.filter((x) => !x.onShift && ['Waiter', 'Head waiter'].includes(x.role))).map((x) => ({ x, st: staffStats(x.id) })).filter((w) => w.st.tables);
    const maxSales = Math.max(1, ...waiters.map((w) => w.st.sales));

    return `<div class="toolbar">
        <div class="seg" role="group" aria-label="Period"><button type="button" data-act="period" data-p="today" aria-pressed="${isToday}">Today</button><button type="button" data-act="period" data-p="week" aria-pressed="${!isToday}">Last 7 days</button></div>
        <p class="sumline">${isToday ? `<b>${fmtDate(today())}</b>, live` : `<b>${fmtDate(days[0].date)}</b> to <b>${fmtDate(today())}</b>`}</p>
      </div>
      <div class="kpis">${k.map(([a, b, c]) => `<div class="kpi"><span>${a}</span><b class="tnum">${b}</b><small>${c}</small></div>`).join('')}</div>
      <div class="charts">
        <section class="box wide">
          <h2>Parties seated per table, today</h2>
          <p class="lede">How many times each table has been used today, including tables still seated. Hover over or focus a column for its value.</p>
          ${columns(perTable.map((p) => ({ label: p.t, value: p.parties, display: `${p.parties} ${p.parties === 1 ? 'party' : 'parties'}${p.avg ? `, average ${p.avg} min` : ''}` })), { h: 200 })}
          ${tableView(['Table', 'Parties seated', 'Completed turns', 'Average turn time (min)'], perTable.map((p) => [p.t, String(p.parties), String(p.turns), p.avg ? String(p.avg) : '–']))}
        </section>
        <section class="box">
          <h2>Turnover rate by day</h2>
          <p class="lede">Completed turns per table.</p>
          ${columns(days.map((d) => ({ label: shortDate(d.date), tipLabel: fmtDate(d.date), value: d.turns, display: d.closed ? 'Closed' : d.missing ? 'No data' : `${rate(d.turns)} turns per table`, short: d.closed ? 'Closed' : rate(d.turns) })))}
          ${tableView(['Day', 'Turns', 'Turns per table'], days.map((d) => [fmtDate(d.date), d.closed ? 'Closed' : String(d.turns), d.closed ? '–' : rate(d.turns)]))}
        </section>
        <section class="box">
          <h2>Average turn time by day</h2>
          <p class="lede">Minutes from seating to payment.</p>
          ${columns(days.map((d) => ({ label: shortDate(d.date), tipLabel: fmtDate(d.date), value: d.minutes, display: d.closed ? 'Closed' : d.minutes ? `${d.minutes} min` : 'No closed tables yet', short: d.closed ? 'Closed' : d.minutes ? String(d.minutes) : '–' })))}
          ${tableView(['Day', 'Average turn time (min)'], days.map((d) => [fmtDate(d.date), d.closed ? 'Closed' : d.minutes ? String(d.minutes) : '–']))}
        </section>
        <section class="box wide">
          <h2>Sales by waiter, today</h2>
          <p class="lede">Closed bills for the tables each waiter served.</p>
          ${waiters.length ? `<div class="hbars">${waiters.map((w) => `<div class="hb" tabindex="0" data-tip="${esc(w.x.name)}" data-val="${esc(`${money(w.st.sales)}, ${w.st.tables} tables, ${w.st.covers} guests`)}"><span>${esc(w.x.name)}</span><span class="track"><i style="width:${(w.st.sales / maxSales * 100).toFixed(1)}%"></i></span><span class="val">${money(w.st.sales)}</span></div>`).join('')}</div>` : '<p class="empty">No tables served yet today.</p>'}
        </section>
      </div>
      <p class="chart-note">Days before today come from the demo history. Today's figures update as tables are seated and closed.</p>`;
  }

  /* ---------------------------------------------------------------
     Rendering
     --------------------------------------------------------------- */
  const subtitles = {
    floor: () => `${fmtDate(today())}. ${TABLES.filter((t) => ['seated', 'bill'].includes(status(t.id))).length} of ${TABLES.length} tables seated.`,
    service: () => 'Course pacing, items to serve, bills and table resets.',
    reservations: () => 'Bookings, table assignments and arrivals.',
    staff: () => 'The service team, shifts and sections.',
    stats: () => 'Table turnover, turn times and sales.'
  };
  function render(keepScroll = true) {
    const y = window.scrollY;
    $('#title').textContent = VIEWS[ui.view];
    $('#subtitle').textContent = subtitles[ui.view]();
    $('#view').innerHTML = { floor: viewFloor, service: viewService, reservations: viewReservations, staff: viewStaff, stats: viewStats }[ui.view]();
    shell();
    tick();
    if (keepScroll) window.scrollTo(0, y);
  }
  function renderPanel() {
    const panel = $('#panel');
    if (!panel) { render(); return; }
    $('#plan').innerHTML = planSVG();
    panel.innerHTML = panelHTML();
    $$('.tlist [data-tsel]').forEach((b) => { const st = status(b.dataset.tsel); b.className = `pill ${st}${ui.sel === b.dataset.tsel ? ' on' : ''}`; $('.sr', b).textContent = ` ${LABEL[st]}`; });
    const counts = Object.fromEntries(STATES.map((st) => [st, TABLES.filter((t) => status(t.id) === st).length]));
    $$('.legend .pill b').forEach((b, i) => { b.textContent = counts[STATES[i]]; });
    $('#subtitle').textContent = subtitles.floor();
    shell();
    tick();
  }
  function commit(msg, panelOnly = false) {
    save();
    if (panelOnly && ui.view === 'floor') renderPanel(); else render();
    if (msg) toast(msg);
  }
  function go(view, sel) {
    if (sel !== undefined) { ui.sel = sel; ui.adding = false; }
    if (location.hash !== `#${view}`) location.hash = view;
    else { ui.view = view; render(false); }
  }

  /* ---------------------------------------------------------------
     Actions
     --------------------------------------------------------------- */
  function seat(table, guests, waiter, res) {
    const s = { id: uid(), table, guests, waiter, seatedAt: Date.now(), closedAt: null, served: [], bill: false, paid: null, resId: res ? res.id : null,
      items: [{ id: uid(), cat: 'menu', name: CAT.menu.name, price: CAT.menu.price, qty: guests, status: 'new', at: Date.now() }] };
    S.sessions.push(s);
    if (res) { res.status = 'seated'; res.sessionId = s.id; }
    S.cleaning = S.cleaning.filter((t) => t !== table);
    return s;
  }
  const findRes = (id) => S.reservations.find((r) => r.id === id);

  const actions = {
    'g-'() { ui.guests = Math.max(1, ui.guests - 1); $('#pGuests').textContent = ui.guests; },
    'g+'() { ui.guests = Math.min(T[ui.sel].seats, ui.guests + 1); $('#pGuests').textContent = ui.guests; },
    seat() {
      const w = $('#pWaiter') ? $('#pWaiter').value : waiterFor(ui.sel);
      seat(ui.sel, ui.guests, w, null);
      commit(`Table ${ui.sel}: ${ui.guests} ${ui.guests === 1 ? 'guest' : 'guests'} seated with ${staffName(w)}.`, true);
    },
    'seat-res'(el) {
      const r = findRes(el.dataset.r);
      if (!r.table) { toast('Assign a table to this booking first.'); return; }
      const st = status(r.table);
      if (['seated', 'bill', 'cleaning'].includes(st)) { toast(`Table ${r.table} is not ready yet (${LABEL[st].toLowerCase()}).`); return; }
      if (r.guests > T[r.table].seats) { toast(`Table ${r.table} has only ${T[r.table].seats} seats.`); return; }
      seat(r.table, r.guests, waiterFor(r.table), r);
      ui.sel = r.table;
      commit(`${r.name} seated at ${r.table}.`, true);
    },
    noshow(el) { const r = findRes(el.dataset.r); r.status = 'noshow'; commit(`${r.name} marked as a no-show. Table ${r.table || ''} released.`.replace(' Table  released.', ''), true); },
    release(el) { const r = findRes(el.dataset.r); const t = r.table; r.table = null; commit(`Table ${t} released. ${r.name} now needs a table.`, true); },
    'cancel-res'(el) { const r = findRes(el.dataset.r); r.status = 'cancelled'; commit(`Booking for ${r.name} cancelled.`); },
    'restore-res'(el) { const r = findRes(el.dataset.r); r.status = 'booked'; if (r.table && busyTables(r).includes(r.table)) r.table = null; commit(`Booking for ${r.name} restored.`); },
    clean(el) { const id = el.dataset.t || ui.sel; S.cleaning = S.cleaning.filter((t) => t !== id); commit(`Table ${id} is ready for guests.`, true); },
    course(el) {
      const id = el.dataset.t || ui.sel;
      const s = active(id);
      if (!s || s.served.length >= 6) return;
      const n = s.served.length;
      s.served.push(Date.now());
      // Tasting menus and pairings are followed course by course.
      s.items.forEach((i) => { if (CAT[i.cat] && CAT[i.cat].perGuest) i.status = n + 1 === 6 ? 'served' : (i.status === 'new' ? 'sent' : i.status); });
      commit(n + 1 === 6 ? `${id}: dessert served. The tasting menu is complete.` : `${id}: course ${n + 1}, ${CHAPTER.courses[n]}, served.`, true);
    },
    'toggle-add'() { ui.adding = !ui.adding; renderPanel(); const b = $('[data-act="toggle-add"]'); if (b) b.focus(); },
    add(el) {
      const s = active(ui.sel), c = CAT[el.dataset.c];
      const existing = s.items.find((i) => i.cat === c.id && i.status === 'new');
      const qty = c.perGuest && !existing ? s.guests : 1;
      if (existing) existing.qty += qty;
      else s.items.push({ id: uid(), cat: c.id, name: c.name, price: c.price, qty, status: 'new', at: Date.now() });
      commit(`${qty}× ${c.name} added to ${ui.sel}.`, true);
    },
    'rm-item'(el) { const s = active(ui.sel); s.items = s.items.filter((i) => i.id !== el.dataset.i); commit('Item removed.', true); },
    send() {
      const s = active(ui.sel);
      const n = s.items.filter((i) => i.status === 'new');
      n.forEach((i) => { i.status = 'sent'; i.at = Date.now(); });
      commit(`${n.length} ${n.length === 1 ? 'item' : 'items'} sent from ${ui.sel}.`, true);
    },
    'served-item'(el) { const s = active(el.dataset.t); const i = s.items.find((x) => x.id === el.dataset.i); i.status = 'served'; commit(`${el.dataset.t}: ${i.name} served.`); },
    bill() { const s = active(ui.sel); s.bill = true; ui.adding = false; commit(`${ui.sel} asked for the bill: ${money(total(s))}.`, true); },
    unbill() { active(ui.sel).bill = false; commit(`${ui.sel} is back in service.`, true); },
    pay(el) {
      const s = active(ui.sel);
      s.closedAt = Date.now(); s.paid = el.dataset.m; s.bill = false;
      s.items.forEach((i) => { i.status = 'served'; });
      S.cleaning.push(s.table);
      commit(`${s.table} closed: ${money(total(s))} paid ${s.paid === 'card' ? 'by card' : 'in cash'} after ${dur(mins(s.seatedAt, s.closedAt))}.`, true);
    },
    open(el) { go('floor', el.dataset.t); },
    day(el) { const d = Number(el.dataset.d); ui.resDate = d === 0 ? today() : addDays(ui.resDate, d); render(); },
    period(el) { ui.period = el.dataset.p; render(); },
    shift(el) { const x = staff(el.dataset.s); x.onShift = !x.onShift; commit(`${x.name} is ${x.onShift ? 'on' : 'off'} shift.`); },
    'new-res'() { resDialog(null); },
    'edit-res'(el) { resDialog(findRes(el.dataset.r)); },
    'new-staff'() { staffDialog(null); },
    'edit-staff'(el) { staffDialog(staff(el.dataset.s)); },
    'rm-staff'(el) {
      const x = staff(el.dataset.s);
      const busy = S.sessions.some((s) => !s.closedAt && s.waiter === x.id);
      if (busy) { toast(`${x.name} still has seated tables. Move them first or wait until they close.`); return; }
      confirmDialog(`Remove ${x.name}?`, 'Their past tables stay in the statistics.', 'Remove', () => { S.staff = S.staff.filter((y) => y.id !== x.id); commit(`${x.name} removed from the team.`); });
    }
  };

  document.addEventListener('click', (e) => {
    const nav = e.target.closest('#nav button');
    if (nav) { go(nav.dataset.view); return; }
    const tb = e.target.closest('.tb, [data-tsel]');
    if (tb) { selectTable(tb.dataset.t || tb.dataset.tsel); return; }
    const a = e.target.closest('[data-act]');
    if (a && actions[a.dataset.act] && !a.disabled) actions[a.dataset.act](a);
  });
  document.addEventListener('keydown', (e) => {
    const tb = e.target.closest && e.target.closest('.tb');
    if (tb && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectTable(tb.dataset.t); }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.actChange === 'assign') {
      const r = findRes(el.dataset.r);
      r.table = el.value || null;
      commit(r.table ? `${r.name} assigned to ${r.table}.` : `${r.name} has no table now.`);
    }
    if (el.id === 'resDate' && el.value) { ui.resDate = el.value; render(); }
  });
  function selectTable(id) {
    ui.sel = ui.sel === id ? null : id;
    ui.adding = false;
    const t = ui.sel && T[ui.sel];
    if (t) ui.guests = Math.min(t.seats, 2);
    renderPanel();
    const g = $(`.tb[data-t="${id}"]`);
    if (g) g.focus({ preventScroll: true });
    if (ui.sel && window.innerWidth < 1180) $('#panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------------------------------------------------------
     Dialogs
     --------------------------------------------------------------- */
  const dlg = $('#dlg');
  function openDialog(html, onSubmit) {
    dlg.innerHTML = html;
    const form = $('form', dlg);
    if (form) form.addEventListener('submit', (e) => { e.preventDefault(); if (onSubmit(form) !== false) dlg.close(); });
    if (form) form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') { e.target.setAttribute('aria-invalid', 'false'); const er = $(`#e-${e.target.name}`, form); if (er) er.textContent = ''; } });
    $$('[data-close]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.showModal();
    const first = $('input, select, textarea, button', dlg);
    if (first) first.focus();
  }
  function confirmDialog(title, text, label, fn) {
    openDialog(`<form method="dialog"><h2 id="dlgTitle">${esc(title)}</h2><p class="soft">${esc(text)}</p>
      <div class="dfoot"><button class="btn quiet" type="button" data-close>Keep</button><button class="btn danger" type="submit">${esc(label)}</button></div></form>`, () => { fn(); });
  }
  const fieldErr = (form, name, msg) => { const el = form.elements[name]; el.setAttribute('aria-invalid', msg ? 'true' : 'false'); $(`#e-${name}`, form).textContent = msg || ''; return !msg; };

  function resDialog(r) {
    const isNew = !r;
    const d = r || { name: '', phone: '', guests: 2, date: ui.resDate < today() ? today() : ui.resDate, time: '19:00', table: '', notes: '' };
    const times = [...new Set(C.restaurant.seatings.concat(d.time))].sort();
    openDialog(`<form novalidate>
      <h2 id="dlgTitle">${isNew ? 'New reservation' : `Edit booking for ${esc(r.name)}`}</h2>
      <div class="fgrid">
        <label class="f wide">Guest name<input class="inp" name="name" value="${esc(d.name)}" autocomplete="off" aria-describedby="e-name"><span class="err" id="e-name"></span></label>
        <label class="f">Phone<input class="inp" name="phone" type="tel" value="${esc(d.phone)}" aria-describedby="e-phone"><span class="err" id="e-phone"></span></label>
        <label class="f">Guests<select class="inp" name="guests">${[1, 2, 3, 4].map((n) => `<option${n === d.guests ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="f">Date<input class="inp" name="date" type="date" value="${d.date}" min="${today()}" aria-describedby="e-date"><span class="err" id="e-date"></span></label>
        <label class="f">Time<select class="inp" name="time">${times.map((t) => `<option${t === d.time ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="f wide">Table<select class="inp" name="table" aria-describedby="e-table"></select><span class="err" id="e-table"></span></label>
        <label class="f wide">Notes, allergies or occasion<textarea class="inp" name="notes">${esc(d.notes)}</textarea></label>
      </div>
      <p class="faint" style="font-size:13px;margin-top:12px">Tables seat up to four guests. Groups of five or more are arranged directly with the maître d'.</p>
      <div class="dfoot"><button class="btn quiet" type="button" data-close>Cancel</button><button class="btn solid" type="submit">${isNew ? 'Add reservation' : 'Save changes'}</button></div>
    </form>`, (form) => {
      const v = Object.fromEntries(new FormData(form));
      const digits = (v.phone.match(/\d/g) || []).length;
      const ok = [
        fieldErr(form, 'name', v.name.trim().length < 2 ? 'Enter the guest name.' : ''),
        fieldErr(form, 'phone', !/^\+?[\d\s().-]+$/.test(v.phone.trim()) || digits < 10 || digits > 15 ? 'Enter a phone number with 10 to 15 digits.' : ''),
        fieldErr(form, 'date', !v.date ? 'Choose a date.' : v.date < today() ? 'Choose today or a later date.' : parseISO(v.date).getDay() === 1 ? 'The restaurant is closed on Mondays.' : '')
      ].every(Boolean);
      if (!ok) { $('[aria-invalid="true"]', form).focus(); return false; }
      const rec = r || { id: uid(), status: 'booked' };
      Object.assign(rec, { name: v.name.trim(), phone: v.phone.trim(), guests: Number(v.guests), date: v.date, time: v.time, table: v.table || null, notes: v.notes.trim() });
      if (isNew) S.reservations.push(rec);
      ui.resDate = rec.date;
      commit(isNew ? `Booking added: ${rec.name}, ${rec.guests} guests, ${fmtDate(rec.date)} at ${rec.time}.` : `Booking for ${rec.name} updated.`);
    });
    const form = $('form', dlg);
    const fillTables = () => {
      const g = Number(form.elements.guests.value);
      const probe = { id: r ? r.id : '_new' };
      const busy = busyTables(probe, form.elements.date.value, form.elements.time.value);
      const cur = form.elements.table.value || d.table || '';
      form.elements.table.innerHTML = `<option value="">Assign later</option>${TABLES.filter((t) => t.seats >= g).map((t) => `<option value="${t.id}"${busy.includes(t.id) ? ' disabled' : ''}${t.id === cur && !busy.includes(t.id) ? ' selected' : ''}>${t.id}, ${t.seats} seats, ${esc(t.zone)}${busy.includes(t.id) ? ' (booked)' : ''}</option>`).join('')}`;
    };
    fillTables();
    ['guests', 'date', 'time'].forEach((n) => form.elements[n].addEventListener('change', fillTables));
  }

  function staffDialog(x) {
    const isNew = !x;
    const d = x || { name: '', role: 'Waiter', onShift: true, section: [] };
    const sec = new Set(d.section);
    openDialog(`<form novalidate>
      <h2 id="dlgTitle">${isNew ? 'Add a team member' : `Edit ${esc(x.name)}`}</h2>
      <div class="fgrid">
        <label class="f wide">Name<input class="inp" name="name" value="${esc(d.name)}" autocomplete="off" aria-describedby="e-name"><span class="err" id="e-name"></span></label>
        <label class="f">Role<select class="inp" name="role">${C.roles.map((r) => `<option${r === d.role ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
        <label class="f" style="align-content:end"><span><input type="checkbox" name="onShift"${d.onShift ? ' checked' : ''} style="width:18px;height:18px;vertical-align:-3px;margin-right:8px;accent-color:#B49A67">On shift now</span></label>
        <div class="f wide"><span id="secLbl">Section: the tables this person serves</span><div class="toggles" role="group" aria-labelledby="secLbl">${TABLES.map((t) => `<button type="button" data-sec="${t.id}" aria-pressed="${sec.has(t.id)}">${t.id}</button>`).join('')}</div></div>
      </div>
      <div class="dfoot"><button class="btn quiet" type="button" data-close>Cancel</button><button class="btn solid" type="submit">${isNew ? 'Add to the team' : 'Save changes'}</button></div>
    </form>`, (form) => {
      const name = form.elements.name.value.trim();
      if (!fieldErr(form, 'name', name.length < 2 ? 'Enter a name.' : '')) { form.elements.name.focus(); return false; }
      const section = $$('[data-sec][aria-pressed="true"]', form).map((b) => b.dataset.sec);
      // A table belongs to one section: remove it from anyone else.
      S.staff.forEach((y) => { if (!x || y.id !== x.id) y.section = y.section.filter((t) => !section.includes(t)); });
      const rec = x || { id: uid() };
      Object.assign(rec, { name, role: form.elements.role.value, onShift: form.elements.onShift.checked, section });
      if (isNew) S.staff.push(rec);
      commit(isNew ? `${name} added to the team.` : `${name} updated.`);
    });
    $$('[data-sec]', dlg).forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));
  }

  /* ---------------------------------------------------------------
     Chart tooltips (hover and keyboard focus)
     --------------------------------------------------------------- */
  const tip = $('#tip');
  function showTip(el, x, y) {
    tip.innerHTML = '';
    const b = document.createElement('b'); b.textContent = el.dataset.val;
    const s = document.createElement('span'); s.textContent = el.dataset.tip;
    tip.append(b, s);
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = `${Math.min(window.innerWidth - r.width - 8, Math.max(8, x - r.width / 2))}px`;
    tip.style.top = `${Math.max(8, y - r.height - 12)}px`;
  }
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el) showTip(el, e.clientX, e.clientY); else tip.hidden = true;
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top + 20); } else tip.hidden = true;
  });

  /* ---------------------------------------------------------------
     Start-up
     --------------------------------------------------------------- */
  $('#resetBtn').addEventListener('click', () => confirmDialog('Reset the demo data?', 'All tables, orders, bookings and staff changes on this device return to the starting demo service.', 'Reset', () => { S = seed(); ui.sel = null; commit('Demo data reset.'); }));

  function route() {
    const v = location.hash.slice(1);
    ui.view = VIEWS[v] ? v : 'floor';
    render(false);
    if (VIEWS[v]) $('#main').focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);

  S = load() || seed();
  rollover();
  save();
  route();
  setInterval(tick, 20000);
  setInterval(() => { if (!dlg.open && !document.activeElement.closest('#view input, #view select, #view textarea, .panel, .plan')) { shell(); if (ui.view !== 'floor') render(); else { $('#plan').innerHTML = planSVG(); } } }, 60000);
})();
