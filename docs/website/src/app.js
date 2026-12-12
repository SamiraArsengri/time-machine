/* =====================================================================
   TIME MACHINE — site script
   Renders the page from window.TM (data.js) and runs the interactions.
   Sections: helpers · chapters & dates · dial · rendering · navigation ·
   chapter pages · menus · passport · gallery · forms · start-up.
   ===================================================================== */
(() => {
  'use strict';

  const D = window.TM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrolly = document.documentElement.classList.contains('scrolly');
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---------------------------------------------------------------
     Images. An entry is { id, alt }. The id is an Unsplash photo id
     or a local path such as "assets/images/dishes/sakura.webp".
     --------------------------------------------------------------- */
  const isLocal = (id) => !/^photo-/.test(id);
  // Local photographs are embedded by build.mjs (window.TMIMG); without the
  // build they load from their path next to index.html.
  const IMGS = window.TMIMG || {};
  const src = (img, w, fit = 'crop') => isLocal(img.id) ? (IMGS[img.id] || img.id) : `https://images.unsplash.com/${img.id}?auto=format&fit=${fit}&w=${w}&q=72`;
  const srcset = (img) => isLocal(img.id) ? '' : [480, 800, 1200, 1800].map((w) => `${src(img, w)} ${w}w`).join(', ');
  const imgTag = (img, sizes = '100vw', eager = false) =>
    `<img src="${esc(src(img, 1200))}"${srcset(img) ? ` srcset="${esc(srcset(img))}" sizes="${esc(sizes)}"` : ''} alt="${esc(img.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
  const ph = (img, cls = '', sizes = '100vw') => `<div class="ph ${cls}" data-alt="${esc(img.alt)}">${imgTag(img, sizes)}</div>`;

  // A photo that fails to load becomes a captioned panel instead of a broken icon.
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG') {
      const box = t.closest('.ph');
      if (box) box.classList.add('missing');
      else t.style.visibility = 'hidden';
    }
  }, true);

  /* ---------------------------------------------------------------
     Chapters and dates
     --------------------------------------------------------------- */
  const CH = D.chapters;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const byMonth = (m) => CH.find((c) => c.months.includes(m));
  const CUR = (() => {
    const s = D.settings.activeChapter;
    const n = Number(s);
    return (s !== 'auto' && CH[n - 1]) ? CH[n - 1] : byMonth(today.getMonth());
  })();
  const monthsLabel = (c) => `${MONTHS[c.months[0]]}–${MONTHS[c.months[1]]}`;
  const fmtDay = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const fmtLong = (d) => `${DAYS[d.getDay()]} ${fmtDay(d)}`;
  const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parseLocal = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

  // The served window of a chapter that contains today, or the next one.
  function windowOf(c, ref = today) {
    let y = ref.getFullYear();
    let start = new Date(y, c.months[0], 1);
    let end = new Date(y, c.months[1] + 1, 0);
    if (end < ref) { y += 1; start = new Date(y, c.months[0], 1); end = new Date(y, c.months[1] + 1, 0); }
    return { start, end };
  }
  const rangeLabel = (c) => {
    const { start, end } = windowOf(c);
    return `${start.getDate()} ${MONTHS[start.getMonth()]} – ${fmtDay(end)}`;
  };
  // Ink colour for a stamp on paper: the chapter accent, darkened.
  const ink = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const k = 0.66;
    const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
    return `rgb(${r},${g},${b})`;
  };
  const price = (n) => `${n.toLocaleString('en-US')} TRY`;

  /* ---------------------------------------------------------------
     The dial: twelve months on the outer ring, six chapters inside,
     and a hand that points at today's date.
     --------------------------------------------------------------- */
  const yearAngle = () => {
    const y = today.getFullYear();
    const start = new Date(y, 0, 1);
    const days = (new Date(y + 1, 0, 1) - start) / 864e5;
    return ((today - start) / 864e5 + 0.5) / days * 360;
  };
  const P = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [500 + r * Math.cos(a), 500 + r * Math.sin(a)]; };
  const f = (n) => n.toFixed(2);
  function arcPath(r, a0, a1, reverse) {
    const [x0, y0] = P(r, reverse ? a1 : a0);
    const [x1, y1] = P(r, reverse ? a0 : a1);
    return `M${f(x0)} ${f(y0)} A${r} ${r} 0 0 ${reverse ? 0 : 1} ${f(x1)} ${f(y1)}`;
  }
  function sectorPath(r0, r1, a0, a1) {
    const [ax, ay] = P(r1, a0), [bx, by] = P(r1, a1), [cx, cy] = P(r0, a1), [dx, dy] = P(r0, a0);
    return `M${f(ax)} ${f(ay)} A${r1} ${r1} 0 0 1 ${f(bx)} ${f(by)} L${f(cx)} ${f(cy)} A${r0} ${r0} 0 0 0 ${f(dx)} ${f(dy)} Z`;
  }
  const lower = (mid) => mid > 90 && mid < 270;

  /* The spoon: the hand of every dial on the site, as in the logo.
     Drawn along the -y axis with the pivot at the origin. T tip, N neck,
     W bowl half-width, s stem half-width, E handle end, R handle half-width. */
  function spoonPath({ T, N, W, s, E, R }) {
    const L = N - T;
    const segs = [
      { c1: [0.56 * W, T], c2: [W, T + 0.13 * L], p: [W, T + 0.4 * L] },
      { c1: [W, T + 0.72 * L], c2: [0.62 * W, N - 0.1 * L], p: [0.32 * W, N - 0.04 * L] },
      { c1: [0.18 * W, N + 0.01 * L], c2: [s, N + 0.02 * L], p: [s, N + 0.1 * L] },
      { p: [s, 0] },
      { c1: [s, 0.5 * E], c2: [R * 0.92, E - 2.3 * R], p: [R, E - 1.05 * R] },
      { c1: [R * 1.04, E - 0.35 * R], c2: [0.56 * R, E], p: [0, E] }
    ];
    const pt = ([x, y]) => `${f(x)} ${f(y)}`;
    let d = `M0 ${f(T)}`;
    segs.forEach((g) => { d += g.c1 ? `C${pt(g.c1)} ${pt(g.c2)} ${pt(g.p)}` : `L${pt(g.p)}`; });
    const starts = [[0, T], ...segs.map((g) => g.p)];
    const m = ([x, y]) => [-x, y];
    for (let i = segs.length - 1; i >= 0; i--) {
      const g = segs[i];
      d += g.c1 ? `C${pt(m(g.c2))} ${pt(m(g.c1))} ${pt(m(starts[i]))}` : `L${pt(m(starts[i]))}`;
    }
    return `${d}Z`;
  }
  // Proportions of the logo's spoon (on a 100-unit mark)
  const SPOON = { T: -38.5, N: -15.5, W: 7.6, s: 1.1, E: 30, R: 3.2 };
  window.TMspoon = spoonPath;

  function dial({ id, interactive = false, short = false }) {
    const parts = [];
    const defs = [];
    // rings
    [[492, 1.4], [452, .7], [412, 1.1], [300, .8], [236, .5]].forEach(([r, w]) => parts.push(`<circle class="ln" cx="500" cy="500" r="${r}" stroke-width="${w}"/>`));
    // ticks: one every 5 degrees, month boundaries run across the ring
    for (let i = 0; i < 72; i++) {
      const a = i * 5;
      const major = a % 30 === 0;
      const [x0, y0] = P(major ? 412 : 440, a), [x1, y1] = P(major ? 492 : 452, a);
      parts.push(`<line class="ln" x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke-width="${major ? 1.1 : .6}"/>`);
    }
    // month names
    MON3.forEach((m, i) => {
      const a0 = i * 30, a1 = a0 + 30, mid = a0 + 15, rev = lower(mid);
      defs.push(`<path id="${id}-m${i}" d="${arcPath(rev ? 477 : 465, a0, a1, rev)}"/>`);
      parts.push(`<text font-size="17" letter-spacing="3"><textPath href="#${id}-m${i}" startOffset="50%" text-anchor="middle">${m.toUpperCase()}</textPath></text>`);
    });
    // chapter sectors
    CH.forEach((c, i) => {
      const a0 = i * 60, a1 = a0 + 60, mid = a0 + 30, rev = lower(mid);
      const [nx, ny] = P(366, mid);
      defs.push(`<path id="${id}-c${i}" d="${arcPath(rev ? 334 : 318, a0 + 4, a1 - 4, rev)}"/>`);
      defs.push(`<path id="${id}-p${i}" d="${arcPath(rev ? 270 : 256, a0 + 3, a1 - 3, rev)}"/>`);
      const inner = `
        <path class="sector${c === CUR ? ' cur' : ''}" d="${sectorPath(236, 412, a0, a1)}"/>
        <line class="ln" x1="${f(P(236, a0)[0])}" y1="${f(P(236, a0)[1])}" x2="${f(P(412, a0)[0])}" y2="${f(P(412, a0)[1])}" stroke-width=".8"/>
        <text class="num" x="${f(nx)}" y="${f(ny)}" font-size="44" text-anchor="middle" dominant-baseline="central" style="fill:${c.accent}">${c.numeral}</text>
        <text font-size="18" letter-spacing="1.2" style="fill:var(--ivory)"><textPath href="#${id}-c${i}" startOffset="50%" text-anchor="middle">${esc(c.title)}</textPath></text>
        <text font-size="13.5" letter-spacing=".6" opacity=".8"><textPath href="#${id}-p${i}" startOffset="50%" text-anchor="middle">${esc(c.period)}</textPath></text>`;
      parts.push(interactive
        ? `<a href="#chapter-${c.n}" data-ch="${c.n}" aria-label="Chapter ${c.numeral}, ${esc(c.title)}, served ${monthsLabel(c)}">${inner}</a>`
        : `<g>${inner}</g>`);
    });
    const hand = `
      <g class="hand" style="transform:rotate(${interactive ? yearAngle() : 0}deg)">
        <path transform="translate(500 500)" d="${spoonPath(short ? { T: -228, N: -142, W: 25, s: 3.6, E: 78, R: 10.5 } : { T: -450, N: -350, W: 27, s: 3.4, E: 132, R: 13 })}" fill="var(--champagne)"/>
        <circle cx="500" cy="500" r="13" fill="var(--obsidian)" stroke="var(--champagne)" stroke-width="4.5"/>
        <circle cx="500" cy="500" r="4.5" fill="var(--champagne)"/>
      </g>`;
    return `<svg class="dial" viewBox="0 0 1000 1000" ${interactive ? 'role="group" aria-label="Annual calendar of the six chapters"' : 'aria-hidden="true" focusable="false"'}>
      <defs>${defs.join('')}</defs>
      <g class="spin">${parts.join('')}</g>
      ${hand}
    </svg>`;
  }

  // Small dial for the philosophy section: hand at a given angle.
  const miniDial = (deg) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="none" stroke="#B49A67" stroke-width="1.2"/>${[0, 60, 120, 180, 240, 300].map((a) => { const r = (a - 90) * Math.PI / 180; return `<line x1="${f(32 + 25 * Math.cos(r))}" y1="${f(32 + 25 * Math.sin(r))}" x2="${f(32 + 30 * Math.cos(r))}" y2="${f(32 + 30 * Math.sin(r))}" stroke="#B49A67" stroke-width="1.2"/>`; }).join('')}<path transform="translate(32 32) rotate(${deg})" d="${spoonPath({ T: -25, N: -14, W: 5.2, s: .85, E: 9, R: 2.3 })}" fill="#CBB994"/><circle cx="32" cy="32" r="2.4" fill="#171717" stroke="#CBB994" stroke-width="1.1"/></svg>`;

  /* ---------------------------------------------------------------
     Our mark, drawn large for the section that explains it. Each part
     is its own group so the scroll story can light them one by one.
     --------------------------------------------------------------- */
  const handAngle = () => { const a = yearAngle(); return a < 30 ? a + 360 : a; };
  function bigMark() {
    const mid = 44.8;
    const Q = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; };
    const dia = (deg) => `M${[Q(mid - 1.9, deg), Q(mid, deg + 2.3), Q(mid + 1.9, deg), Q(mid, deg - 2.3)].map((q) => q.map(f).join(' ')).join('L')}Z`;
    const ci = CH.indexOf(CUR);
    const [ax, ay] = Q(mid, ci * 60 + 5), [bx, by] = Q(mid, ci * 60 + 55);
    return `<svg viewBox="-9 -9 118 118" aria-hidden="true" focusable="false">
      <g class="part p-ring"><circle class="draw" cx="50" cy="50" r="47" stroke-width="1.7" pathLength="1" transform="rotate(-90 50 50)"/><circle class="draw" cx="50" cy="50" r="42.6" stroke-width=".6" pathLength="1" transform="rotate(-90 50 50)"/></g>
      <g class="part p-arc"><path d="M${f(ax)} ${f(ay)}A${mid} ${mid} 0 0 1 ${f(bx)} ${f(by)}" pathLength="1" stroke="${CUR.accent}"/></g>
      <g class="part p-marks">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="${dia(i * 60)}" style="--i:${i}"/>`).join('')}</g>
      <g class="part p-nums">${CH.map((c, i) => { const [x, y] = Q(54.6, i * 60 + 30); return `<text x="${f(x)}" y="${f(y)}" style="--i:${i}${c === CUR ? `;fill:${c.accent}` : ''}"${c === CUR ? ' class="cur"' : ''}>${c.numeral}</text>`; }).join('')}</g>
      <g class="part p-spoon"><g class="rot"><path transform="translate(50 50)" d="${spoonPath(SPOON)}"/></g></g>
      <g class="part p-pivot"><circle class="pulse" cx="50" cy="50" r="3.2"/><circle class="ring" cx="50" cy="50" r="3.2"/><circle class="dot" cx="50" cy="50" r="1.05"/></g>
    </svg>`;
  }
  /* The film: a poster with a play button; the YouTube player loads only
     when asked for. Opened as a local file, YouTube refuses to play inside
     the page, so the button opens the film on YouTube instead. */
  function renderFilm() {
    const F = D.film;
    if (!F) return;
    $('#filmLabel').textContent = F.label;
    $('#filmTitle').textContent = F.title;
    $('#filmText').textContent = F.text;
    const box = $('#filmBox');
    const local = location.protocol === 'file:';
    box.innerHTML = `
      <button class="film-poster" type="button" aria-label="${local ? 'Watch the film on YouTube' : 'Play the film'}: ${esc(F.title)}, ${esc(F.length)}">
        <img src="${esc(src(F.poster, 1600))}" alt="" decoding="async">
        <span class="film-cta">
          <span class="film-ring" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M19.5 15.5 33 24l-13.5 8.5z" fill="currentColor"/></svg></span>
          <span class="film-txt"><b>Watch the film</b><span>${esc(F.length)}, with sound</span></span>
        </span>
      </button>`;
    $('#filmAlt').innerHTML = `Not playing? <a href="${esc(F.url)}" target="_blank" rel="noopener">Watch it on YouTube</a>`;
    box.querySelector('button').addEventListener('click', () => {
      if (local) { window.open(F.url, '_blank', 'noopener'); return; }
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(F.youtubeId)}?autoplay=1&rel=0&playsinline=1" title="${esc(F.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      box.classList.add('playing');
      box.querySelector('iframe').focus();
    });
  }

  function renderMark() {
    const M = D.mark;
    $('#markLabel').textContent = M.label;
    $('#markTitle').textContent = M.title;
    $('#markLead').textContent = M.lead;
    const mk = $('#mk');
    mk.innerHTML = bigMark();
    mk.style.setProperty('--today', `${handAngle()}deg`);
    $('#markParts').innerHTML = M.parts.map((p, i) => `
      <li class="mp" data-i="${i}" data-part="${esc(p.key)}">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.text)}${p.key === 'today' ? ` Today it points to Chapter ${CUR.numeral}, ${esc(CUR.title)}.` : ''}</p>
      </li>`).join('');
    // The logo everywhere on the site follows the calendar too.
    const hand = $('#tm-mark .tm-hand');
    if (hand) hand.setAttribute('transform', `translate(50 50) rotate(${f(yearAngle())})`);
  }

  /* ---------------------------------------------------------------
     Passport stamps — six symbols in one family
     --------------------------------------------------------------- */
  const SYMBOLS = [
    // I: an Ionic column
    '<path d="M-16 -18h32M-14 -18c-5 0-6 6-1 6.5M14 -18c5 0 6 6 1 6.5M-10 -12h20M-7 -12v24M-2.4 -12v24M2.4 -12v24M7 -12v24M-12 12h24M-16 17h32"/>',
    // II: a banquet chalice
    '<path d="M-13 -19h26c0 13-5 20-13 20s-13-7-13-20zM0 1v11M-11 17h22M-7 12.5h14M-9 -12h18"/>',
    // III: a pomegranate
    '<circle cx="0" cy="5" r="14"/><path d="M-6.5 -8l1.6-7.5 3.2 4.3 1.7-5.6 1.7 5.6 3.2-4.3 1.6 7.5"/><path d="M-4 9c2 2 6 2 8 0"/>',
    // IV: an ensō brush circle
    '<path d="M13.5 -11.5A17 17 0 1 0 16.4 4.2" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="0" r="2.2" fill="currentColor" stroke="none"/>',
    // V: a cloche, the sign of classical service
    '<path d="M-17 9A17 17 0 0 1 17 9ZM-22 13.5h44M0 -8v-4M-3 -12.5h6"/>',
    // VI: a seedling inside an orbit
    '<ellipse rx="21" ry="7.5" transform="rotate(-16)"/><path d="M0 15V-1M0 -1c-9 0-12-7-11-12c6 0 11 4 11 12zM0 4c7 0 10-5 9-9c-5 0-9 3-9 9z"/>'
  ];
  function stamp(c) {
    const col = ink(c.accent);
    const words = `CHAPTER ${c.numeral} · ${c.title.toUpperCase()} · `;
    return `<svg class="stamp" viewBox="-60 -60 120 120" aria-hidden="true" style="color:${col}">
      <defs><path id="stp-${c.n}" d="M-39 0A39 39 0 1 1 39 0A39 39 0 1 1 -39 0"/></defs>
      <g fill="none" stroke="currentColor"><circle r="55" stroke-width="3"/><circle r="49" stroke-width="1"/><circle r="29.5" stroke-width="1"/></g>
      <text font-size="9.6" font-weight="600" fill="currentColor" font-family="Jost, sans-serif"><textPath href="#stp-${c.n}" textLength="238" lengthAdjust="spacing">${esc(words)}</textPath></text>
      <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${SYMBOLS[c.n - 1]}</g>
    </svg>`;
  }
  const masterSeal = () => `<svg viewBox="-100 -100 200 200" aria-hidden="true" style="color:#7A5E33">
    <defs><path id="mst" d="M-77 0A77 77 0 1 1 77 0A77 77 0 1 1 -77 0"/></defs>
    <circle r="96" fill="#F2EDE3" opacity=".94"/>
    <g fill="none" stroke="currentColor"><circle r="94" stroke-width="3.5"/><circle r="88" stroke-width="1"/><circle r="64" stroke-width="1"/></g>
    <text font-size="12.5" font-weight="600" fill="currentColor" font-family="Jost, sans-serif"><textPath href="#mst" textLength="476" lengthAdjust="spacing">TIME MACHINE · THE GASTRONOMIC JOURNEY · </textPath></text>
    ${CH.map((c, i) => { const a = (i * 60 - 90) * Math.PI / 180; return `<text x="${f(52 * Math.cos(a))}" y="${f(52 * Math.sin(a))}" font-size="13" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-family="EB Garamond, Garamond, serif">${c.numeral}</text>`; }).join('')}
    <text y="-8" font-size="20" text-anchor="middle" fill="currentColor" font-family="EB Garamond, Garamond, serif" font-style="italic">Master</text>
    <text y="16" font-size="11" letter-spacing="1.8" text-anchor="middle" fill="currentColor" font-family="Jost, sans-serif" font-weight="600">TIME TRAVELER</text>
  </svg>`;

  /* ---------------------------------------------------------------
     Allergens and courses
     --------------------------------------------------------------- */
  function allergenHTML(course) {
    const has = course.allergens.filter((x) => !x.if);
    const may = course.allergens.filter((x) => x.if);
    if (!has.length && !may.length) {
      return '<p class="al-none">No major allergens in the draft recipe. Cross-contact is possible, so please ask our team.</p>';
    }
    let h = '';
    if (has.length) {
      h += `<div class="al"><span class="k">Contains</span>${has.map((x) => `<span class="tag" title="${esc(D.allergens[x.a])}">${esc(D.allergenShort[x.a])}</span>`).join('')}</div>`;
    }
    if (may.length) {
      const groups = new Map();
      may.forEach((x) => { if (!groups.has(x.if)) groups.set(x.if, []); groups.get(x.if).push(x.a); });
      h += `<p class="al-may"><span class="k">May contain, depending on the final recipe:</span> ${Array.from(groups, ([cond, keys]) => `${keys.map((k) => `<span class="tag" title="${esc(D.allergens[k])}">${esc(D.allergenShort[k])}</span>`).join('')} ${esc(cond)}.`).join(' ')}</p>`;
    }
    return h;
  }
  const courseHTML = (c, i) => `
    <li class="course${c.photo ? ' has-photo' : ''}" data-i="${i}">
      <span class="cn">${i + 1}</span>
      <div>
        <p class="ct">${esc(D.courseTypes[i])}</p>
        <h4>${esc(c.name)}</h4>
        ${c.photo ? ph(c.photo, 'thumb', '90vw') : ''}
        <p class="cd">${esc(c.desc)}</p>
        ${allergenHTML(c)}
      </div>
    </li>`;

  /* ---------------------------------------------------------------
     Rendering
     --------------------------------------------------------------- */
  function renderStatic() {
    // Photographs placed directly in the HTML
    const sizes = { intro: '(max-width: 900px) 100vw, 42vw', pour: '(max-width: 900px) 100vw, 40vw', chef: '(max-width: 900px) 100vw, 40vw', interior: '(max-width: 900px) 100vw, 50vw', dining: '(max-width: 900px) 50vw, 25vw', table: '(max-width: 900px) 50vw, 25vw' };
    $$('[data-img]').forEach((el) => {
      const img = D.images[el.dataset.img];
      if (!img) return;
      el.dataset.alt = img.alt;
      el.innerHTML = imgTag(img, sizes[el.dataset.img] || '100vw');
    });

    // Hero: the photograph, the large dial and the chapter now serving
    const heroPic = D.images.hero;
    const hero = $('#heroImg');
    hero.alt = heroPic.alt;
    hero.sizes = '100vw';
    if (!isLocal(heroPic.id)) hero.srcset = [800, 1400, 2000, 2600].map((w) => `${src(heroPic, w)} ${w}w`).join(', ');
    hero.src = src(heroPic, 2000);
    $('#heroDial').innerHTML = dial({ id: 'hd', short: true });
    const hn = $('#heroNow');
    hn.href = `#chapter-${CUR.n}`;
    hn.innerHTML = `<span class="num" style="color:${CUR.accent}">${CUR.numeral}</span><strong>Now serving: ${esc(CUR.title)}</strong><span>Chapter ${CUR.numeral}, ${esc(CUR.era)}</span><span class="tnum">${esc(rangeLabel(CUR))}</span>`;
    $('#ghostDial').innerHTML = dial({ id: 'gd' });
    $('#ghostDial .hand').style.transform = `rotate(${yearAngle()}deg)`;

    renderFilm();
    renderMark();

    // Current chapter
    const feat = CUR.courses[CUR.featured] || CUR.courses.find((c) => c.photo);
    $('#nowBox').innerHTML = `
      <figure class="fig" style="--accent:${CUR.accent}">
        ${ph(CUR.images.cover, 'r43 rv', '(max-width: 900px) 100vw, 58vw')}
        <span class="big-num" aria-hidden="true">${CUR.numeral}</span>
      </figure>
      <div class="txt">
        <p class="label">Now in the dining room</p>
        <p class="quiet" style="margin:0">Chapter ${CUR.numeral}, ${esc(CUR.era)}</p>
        <h2 class="h2" id="nowTitle">${esc(CUR.title)}</h2>
        <p class="meta">${esc(CUR.focus)}</p>
        <p class="dates tnum"><span>Served</span> <b>${esc(rangeLabel(CUR))}</b></p>
        <p>${esc(CUR.description[0])}</p>
        ${feat && feat.photo ? `<div class="feat">${ph(feat.photo, '', '92px')}<div><small>Featured course</small><strong>${esc(feat.name)}</strong></div></div>` : ''}
        <div class="btns">
          <a class="btn" href="#chapter-${CUR.n}">Discover this journey</a>
          <a class="btn solid" href="#menu" data-tab="${CUR.n}">View tasting menu</a>
        </div>
      </div>`;

    // Philosophy
    const triad = [
      [miniDial(300), 'The past inspires us.', 'History gives us ingredients, techniques and stories worth retelling. Every menu starts with research.'],
      [miniDial(0), 'The present allows us to create.', 'Today’s produce, techniques and craft let us turn that research into dishes that belong to now.'],
      [miniDial(60), 'The future challenges us to innovate.', 'We keep asking what food could become, and we test new ideas with care for people and the planet.']
    ];
    $('#triad').innerHTML = triad.map(([svg, t, d]) => `<article>${svg}<h3>${t}</h3><p class="quiet">${d}</p></article>`).join('');
    $('#values').innerHTML = D.values.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join('');

    // Six journeys: rail of chapter cards
    $('#rail').innerHTML = CH.map((c) => `
      <a class="card" href="#chapter-${c.n}" style="--c:${c.accent}" aria-label="Chapter ${c.numeral}: ${esc(c.title)}, ${esc(c.era)}. Served ${monthsLabel(c)}.">
        <div class="ph" data-alt="${esc(c.images.cover.alt)}">${imgTag(c.images.cover, '(max-width: 900px) 80vw, 30vw')}${c === CUR ? '<span class="badge">Now serving</span>' : ''}</div>
        <div class="row"><span class="num">${c.numeral}</span><span class="when">${monthsLabel(c)}</span></div>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.era)}. ${esc(c.focus)}.</p>
        <span class="tlink">Open the chapter</span>
      </a>`).join('');

    // Year calendar
    $('#yearDial').innerHTML = dial({ id: 'yd', interactive: true }) + `<p class="cap" style="text-align:center">The hand points to today, ${today.getDate()} ${MONTHS[today.getMonth()]}.</p>`;
    $('#calList').innerHTML = CH.map((c) => `
      <li class="${c === CUR ? 'cur' : ''}"><a href="#chapter-${c.n}" data-ch="${c.n}" style="--c:${c.accent}">
        <span class="m">${monthsLabel(c)}</span><span class="n">${c.numeral}</span>
        <span class="t">${esc(c.title)}<small>${esc(c.era)}</small></span>
      </a></li>`).join('');

    // Prices and allergen guide
    $('#prices').innerHTML = D.pricing.map((p) => `<li><span class="lbl">${esc(p.label)}</span><span class="lead-dots" aria-hidden="true"></span><span class="p">${price(p.price)}</span></li>`).join('');
    $('#priceNote').textContent = `${D.pricingNote} Prices are per person.`;
    $('#resPrices').innerHTML = D.pricing.map((p) => `<li><span>${esc(p.label)}</span><span>${price(p.price)}</span></li>`).join('');
    $('#alList').innerHTML = Object.values(D.allergens).map((a) => `<li>${esc(a)}</li>`).join('');

    // Experience
    $('#highlights').innerHTML = D.highlights.map(([t, d]) => `<article><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('');
    $('#eveStack').innerHTML = D.stepImages.map((k, i) => { const img = D.images[k]; return `<div class="ph layer${i ? '' : ' on'}" data-alt="${esc(img.alt)}">${imgTag(img, '(max-width: 900px) 100vw, 40vw')}</div>`; }).join('');
    $('#steps').innerHTML = D.steps.map(([t, time, d]) => {
      const [h, m] = time.split(':').map(Number);
      return `<li><time datetime="PT${h ? h + 'H' : ''}${m}M">${time}</time><div><h4>${esc(t)}</h4><p>${esc(d)}</p></div></li>`;
    }).join('');

    // Restaurant
    const R = D.restaurant;
    const spec = [
      ['Location', R.location], ['Restaurant type', 'Luxury fine dining'], ['Interior area', R.area], ['Capacity', `Up to ${R.capacity} guests`],
      ['Seating', `${R.seating.twoTops} tables for two, ${R.seating.fourTops} tables for four`], ['Team', `${R.team.kitchen + R.team.service + R.team.management} people: ${R.team.kitchen} in the kitchen, ${R.team.service} in the dining room, ${R.team.management} in management`], ['Guests per day', R.dailyGuests], ['Opening hours', `${R.days}, ${R.hours}. Closed on ${R.closed}s.`],
      ['Dining experience', R.duration], ['Reservations', 'Recommended']
    ];
    $('#spec').innerHTML = spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('#floorPlan').innerHTML = floorPlan();
    const seats2 = R.seating.twoTops * 2, seats4 = R.seating.fourTops * 4;
    $('#planKey').innerHTML = `
      <li><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="12" y="12" width="16" height="16" fill="#1f1c18" stroke="#B49A67"/><circle cx="20" cy="6" r="3.5" fill="#806B4F"/><circle cx="20" cy="34" r="3.5" fill="#806B4F"/></svg><span>${R.seating.twoTops} tables for two <span class="quiet">(${seats2} seats)</span></span></li>
      <li><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="10" y="10" width="20" height="20" fill="#1f1c18" stroke="#CBB994"/><circle cx="20" cy="4" r="3.5" fill="#806B4F"/><circle cx="20" cy="36" r="3.5" fill="#806B4F"/><circle cx="4" cy="20" r="3.5" fill="#806B4F"/><circle cx="36" cy="20" r="3.5" fill="#806B4F"/></svg><span>${R.seating.fourTops} tables for four <span class="quiet">(${seats4} seats)</span></span></li>
      <li><span class="total">${seats2 + seats4} seats in total</span></li>`;
    $('#swatches').innerHTML = CH.map((c) => `<span style="--c:${c.accent}" title="Chapter ${c.numeral}"></span>`).join('');

    // Policy, contact details, footer
    $('#policy').innerHTML = D.policy.map(([t, d]) => `<li><strong>${esc(t)}</strong>${esc(d)}<br><span class="assume">Project assumption</span></li>`).join('');
    $('#contactInfo').innerHTML = `
      <div><dt>Location</dt><dd>${esc(R.location)}<span class="ph-note">Exact address to be announced.</span></dd></div>
      <div><dt>Opening hours</dt><dd>${esc(R.days)}, ${esc(R.hours)}<span class="ph-note">Closed on Mondays</span></dd></div>
      <div><dt>Email</dt><dd>${esc(R.email)}<span class="ph-note">Placeholder for the university project, not an active address.</span></dd></div>
      <div><dt>Phone</dt><dd class="tnum">${esc(R.phone)}<span class="ph-note">Placeholder for the university project, not an active number.</span></dd></div>
      <div><dt>Social media</dt><dd><div class="socials"><span>Instagram</span><span>Facebook</span><span>TikTok</span></div><span class="ph-note">Accounts will be announced before opening.</span></dd></div>`;
    const map = R.map;
    const frame = document.createElement('iframe');
    frame.title = 'Map of Konyaaltı, Antalya';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer';
    frame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(map.bbox)}&layer=mapnik`;
    $('#map').append(frame);
    $('#map').insertAdjacentHTML('beforeend', '<div class="pin" aria-hidden="true"><span>Konyaaltı, Antalya</span><i></i></div>');
    $('#osmLink').href = `https://www.openstreetmap.org/#map=13/${map.lat}/${map.lon}`;

    const navLinks = $$('.nav a');
    const items = navLinks.map((a) => `<li><a href="${a.getAttribute('href')}">${a.textContent}</a></li>`).join('');
    $('#idxList').innerHTML = items;
    $('#ftrNav').innerHTML = items;
    $('#soon').innerHTML = D.future.map((x) => `<li>${esc(x)}<small>planned</small></li>`).join('');
    $('#yr').textContent = String(today.getFullYear());
  }

  /* Floor plan: 10 tables for two (T1–T10), 8 tables for four in the
     main room (T11–T18) and 2 in the private dining room (T19–T20). */
  function floorPlan() {
    const two = (x, y, n) => `<g class="t"><title>Table T${n}, 2 seats</title><circle class="ch" cx="${x}" cy="${y - 27}" r="6"/><circle class="ch" cx="${x}" cy="${y + 27}" r="6"/><rect class="tb" x="${x - 17}" y="${y - 17}" width="34" height="34"/><text x="${x}" y="${y + 4}" font-size="11" text-anchor="middle">T${n}</text></g>`;
    const four = (x, y, n) => `<g class="t"><title>Table T${n}, 4 seats</title><circle class="ch" cx="${x}" cy="${y - 37}" r="6.5"/><circle class="ch" cx="${x}" cy="${y + 37}" r="6.5"/><circle class="ch" cx="${x - 37}" cy="${y}" r="6.5"/><circle class="ch" cx="${x + 37}" cy="${y}" r="6.5"/><rect class="tb2" x="${x - 25}" y="${y - 25}" width="50" height="50"/><text x="${x}" y="${y + 4}" font-size="12" text-anchor="middle">T${n}</text></g>`;
    let t = '';
    for (let i = 0; i < 10; i++) t += two(300 + i * 72, 562, i + 1);
    [[370, 300], [530, 300], [690, 300], [850, 300], [370, 440], [530, 440], [690, 440], [850, 440]].forEach(([x, y], i) => { t += four(x, y, i + 11); });
    t += four(735, 125, 19) + four(895, 125, 20);
    return `<svg viewBox="0 0 1000 640" role="img" aria-label="Concept floor plan: 10 tables for two along the window wall, 8 tables for four in the main dining room and 2 tables for four in the private dining room. 60 seats in total.">
      <rect class="zone" x="20" y="20" width="600" height="130"/>
      <line x1="420" y1="20" x2="420" y2="150" stroke="rgba(180,154,103,.3)" stroke-dasharray="4 5"/>
      <rect class="zone" x="620" y="20" width="360" height="200"/>
      <rect class="zone" x="20" y="150" width="130" height="320"/>
      <rect class="zone" x="20" y="470" width="220" height="150"/>
      <path class="wall" d="M20 20H980V620H190M90 620H20V20"/>
      <text x="220" y="90" font-size="16" text-anchor="middle" letter-spacing="1">Kitchen</text>
      <text x="520" y="90" font-size="16" text-anchor="middle" letter-spacing="1">Service area</text>
      <text x="800" y="200" font-size="15" text-anchor="middle" letter-spacing="1">Private dining</text>
      <text x="85" y="300" font-size="16" text-anchor="middle" letter-spacing="1" transform="rotate(-90 85 300)">Bar</text>
      <rect x="128" y="190" width="14" height="250" fill="#2a2621" stroke="#806B4F"/>
      <text x="130" y="540" font-size="16" text-anchor="middle" letter-spacing="1">Reception</text>
      <text x="140" y="606" font-size="13" text-anchor="middle">Entrance</text>
      <path d="M90 620 A100 100 0 0 1 190 620" fill="none" stroke="rgba(203,185,148,.4)" stroke-dasharray="3 4"/>
      <text x="610" y="615" font-size="12" text-anchor="middle" opacity=".7">Window wall</text>
      ${t}
    </svg>`;
  }

  /* ---------------------------------------------------------------
     Header, index overlay, active section, reveal
     --------------------------------------------------------------- */
  const hdr = $('#hdr');
  let lastY = window.scrollY;
  function onScroll() {
    const y = window.scrollY;
    hdr.classList.toggle('solid', y > 40);
    const idxOpen = !$('#idx').hidden;
    if (!idxOpen) hdr.classList.toggle('away', y > 480 && y > lastY + 2);
    if (y < lastY - 2) hdr.classList.remove('away');
    lastY = y;
  }

  // Keep keyboard focus inside an open dialog.
  function trap(container, e) {
    if (e.key !== 'Tab') return;
    const items = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', container).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  let locks = 0;
  const lock = () => { locks += 1; document.body.classList.add('locked'); emit('tm:lock'); };
  const unlock = () => { locks = Math.max(0, locks - 1); if (!locks) { document.body.classList.remove('locked'); emit('tm:unlock'); } };
  const after = (ms, fn) => setTimeout(fn, reduced ? 0 : ms);

  function setupIndex() {
    const idx = $('#idx'), btn = $('#menuBtn');
    const open = () => {
      idx.hidden = false; lock();
      requestAnimationFrame(() => requestAnimationFrame(() => idx.classList.add('in')));
      btn.setAttribute('aria-expanded', 'true');
      $('#idxClose').focus();
    };
    const close = (restore = true) => {
      if (idx.hidden) return;
      idx.classList.remove('in');
      btn.setAttribute('aria-expanded', 'false');
      unlock();
      after(700, () => { idx.hidden = true; });
      if (restore) btn.focus();
    };
    btn.addEventListener('click', open);
    $('#idxClose').addEventListener('click', () => close());
    idx.addEventListener('click', (e) => { if (e.target.closest('a')) close(false); });
    idx.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); trap(idx, e); });
  }

  function setupActiveNav() {
    if (!('IntersectionObserver' in window)) return;
    const links = $$('.nav a');
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id === 'pass' ? 'experience' : (en.target.id === 'intro' || en.target.id === 'now') ? 'top' : en.target.id;
        links.forEach((a) => a.removeAttribute('aria-current'));
        const a = map.get(id);
        if (a) a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => io.observe(s));
  }

  let revealIO = null;
  function reveal(root = document) {
    const els = $$('.rv:not(.on)', root);
    if (reduced || scrolly || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('on')); return; }
    // A clipped element has no visible area, so the observer watches its
    // unclipped parent and reveals the photo when that comes into view.
    if (!revealIO) {
      revealIO = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          $$('.rv', en.target).forEach((el) => el.classList.add('on'));
          revealIO.unobserve(en.target);
        });
      }, { threshold: 0.1 });
    }
    els.forEach((el) => revealIO.observe(el.parentElement));
  }

  /* ---------------------------------------------------------------
     Hero: one orchestrated arrival. The dial turns into place and
     the hand sweeps once round the year to today's date.
     --------------------------------------------------------------- */
  function startHero() {
    const hero = $('.hero');
    const hand = $('#heroDial .hand');
    const angle = yearAngle();
    if (reduced) { hero.classList.add('go'); hand.style.transform = `rotate(${angle}deg)`; return; }
    requestAnimationFrame(() => {
      hero.classList.add('go');
      setTimeout(() => { hand.style.transform = `rotate(${angle + 360}deg)`; }, 450);
    });
  }

  /* ---------------------------------------------------------------
     Six journeys: rail controls and calendar highlighting
     --------------------------------------------------------------- */
  function setupJourneys() {
    const rail = $('#rail');
    const step = () => { const card = $('.card', rail); return card ? card.getBoundingClientRect().width + 24 : 320; };
    const go = (dir) => rail.scrollBy({ left: dir * step(), behavior: reduced ? 'auto' : 'smooth' });
    $('#railPrev').addEventListener('click', () => go(-1));
    $('#railNext').addEventListener('click', () => go(1));
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    // Link the calendar list and the dial.
    const mark = (n, on) => {
      $$(`#yearDial a[data-ch="${n}"] .sector`).forEach((s) => s.style.fill = on ? 'rgba(180,154,103,.18)' : '');
      $$(`#calList a[data-ch="${n}"]`).forEach((a) => a.classList.toggle('hl', on));
    };
    $$('#calList a, #yearDial a').forEach((a) => {
      const n = a.dataset.ch;
      ['mouseenter', 'focus'].forEach((ev) => a.addEventListener(ev, () => mark(n, true)));
      ['mouseleave', 'blur'].forEach((ev) => a.addEventListener(ev, () => mark(n, false)));
    });
  }

  /* ---------------------------------------------------------------
     Tasting menus
     --------------------------------------------------------------- */
  let menuN = CUR.n;
  function renderTabs() {
    $('#tabs').innerHTML = CH.map((c) => `
      <button class="tab" type="button" role="tab" id="tab-${c.n}" aria-controls="menuPanel" aria-selected="${c.n === menuN}" tabindex="${c.n === menuN ? 0 : -1}">
        <b>${c.numeral}</b><span>${esc(c.title)}${c === CUR ? '<span class="dot" title="Now serving"></span><span class="sr"> (now serving)</span>' : ''}</span>
      </button>`).join('');
  }
  function renderMenu() {
    const c = CH[menuN - 1];
    const first = c.courses.find((x) => x.photo);
    const lead = first ? first.photo : c.images.cover;
    const panel = $('#menuPanel');
    panel.setAttribute('aria-labelledby', `tab-${c.n}`);
    panel.innerHTML = `
      <div class="grid menu-panel" style="--accent:${c.accent}">
        <figure class="fig">
          ${ph(lead, '', '(max-width: 900px) 100vw, 40vw')}
          <figcaption id="menuCap">${esc(first ? first.name : c.title)}</figcaption>
        </figure>
        <div class="list">
          <p class="label">Chapter ${c.numeral}, ${esc(c.era)}. Served ${monthsLabel(c)}${c === CUR ? ', now serving' : ''}.</p>
          <h3 class="h3 menu-title">${esc(c.title)}</h3>
          <p class="quiet">${esc(c.focus)}</p>
          <ol class="courses">${c.courses.map(courseHTML).join('')}</ol>
          <div class="btns" style="margin-top:32px">
            <a class="btn" href="#chapter-${c.n}">Read the chapter</a>
            <a class="btn solid" href="#reservations" data-reserve="${c.n}">Reserve for this chapter</a>
          </div>
        </div>
      </div>`;
    emit('tm:layout', 'menu');
    const figImg = $('.fig .ph', panel);
    const cap = $('#menuCap');
    $$('.course', panel).forEach((li) => {
      li.addEventListener('mouseenter', () => {
        const course = c.courses[Number(li.dataset.i)];
        $$('.course', panel).forEach((x) => x.classList.toggle('on', x === li));
        if (!course.photo) return;
        const img = $('img', figImg);
        if (img.dataset.id === course.photo.id) return;
        figImg.classList.remove('missing');
        img.style.opacity = '0';
        after(220, () => {
          img.dataset.id = course.photo.id;
          img.srcset = srcset(course.photo);
          img.src = src(course.photo, 1200);
          img.alt = course.photo.alt;
          figImg.dataset.alt = course.photo.alt;
          cap.textContent = course.name;
          img.onload = () => { img.style.opacity = '1'; };
          if (img.complete) img.style.opacity = '1';
        });
      });
    });
  }
  function selectTab(n, focus = false) {
    menuN = n;
    renderTabs();
    renderMenu();
    if (focus) $(`#tab-${n}`).focus();
  }
  function setupMenu() {
    renderTabs();
    renderMenu();
    $('#tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.tab');
      if (b) selectTab(Number(b.id.split('-')[1]));
    });
    $('#tabs').addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' };
      if (!(e.key in keys)) return;
      e.preventDefault();
      let n = keys[e.key] === 'first' ? 1 : keys[e.key] === 'last' ? 6 : menuN + keys[e.key];
      if (n < 1) n = 6;
      if (n > 6) n = 1;
      selectTab(n, true);
    });
  }

  /* ---------------------------------------------------------------
     Chapter pages (opened with #chapter-1 … #chapter-6)
     --------------------------------------------------------------- */
  const cv = $('#cv');
  let cvOpen = 0, cvReturn = null;
  const baseTitle = document.title;
  function chapterHTML(c) {
    const prev = CH[(c.n + 4) % 6], next = CH[c.n % 6];
    const photos = c.courses.map((x, i) => x.photo ? `<figure>${ph(x.photo, '', '(max-width: 640px) 50vw, 20vw')}<figcaption>${i + 1}. ${esc(x.name)}</figcaption></figure>` : '').join('');
    return `
      <div class="cv-bar">
        <button class="lb-x" type="button" id="cvClose"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg> Close chapter</button>
        <span class="where">Chapter ${c.numeral} of VI</span>
        <div class="nb">
          <a class="arrow" href="#chapter-${prev.n}" aria-label="Previous chapter: ${esc(prev.title)}"><svg class="icon" aria-hidden="true"><use href="#i-left"/></svg></a>
          <a class="arrow" href="#chapter-${next.n}" aria-label="Next chapter: ${esc(next.title)}"><svg class="icon" aria-hidden="true"><use href="#i-right"/></svg></a>
        </div>
      </div>
      <header class="cv-cover" style="--accent:${c.accent}">
        ${ph(c.images.cover, '', '100vw').replace('loading="lazy"', 'loading="eager"')}
        <div class="wrap">
          <span class="cv-num" aria-hidden="true">${c.numeral}</span>
          <p class="label">Chapter ${c.numeral}, ${esc(c.era)}</p>
          <h2 class="cv-h" id="cvTitle">${esc(c.title)}</h2>
          <div class="cv-meta"><span><b>${esc(c.focus)}</b></span><span>${esc(c.period)}</span><span>Served ${monthsLabel(c)}</span>${c === CUR ? `<span><b>Now serving until ${fmtDay(windowOf(c).end)}</b></span>` : ''}</div>
        </div>
      </header>
      <div class="cv-body" style="--accent:${c.accent}">
        <div class="wrap">
          <div class="grid"><div class="cv-intro">${c.description.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>
          <div class="grid hx">
            <section class="from">
              <h3>From history</h3>
              <p class="sub">Historical background</p>
              <ul>${c.history.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
            </section>
            <section class="ours">
              <h3>At our table</h3>
              <p class="sub">Our creative interpretation</p>
              <dl>
                <div><dt>Culinary inspiration</dt><dd>${esc(c.inspiration)}</dd></div>
                <div><dt>The modern interpretation</dt><dd>${esc(c.interpretation)}</dd></div>
                <div><dt>In the dining room</dt><dd>${esc(c.atmosphere)}</dd></div>
              </dl>
            </section>
          </div>
          <div class="grid strip">
            ${ph(c.images.atmosphere, '', '(max-width: 900px) 100vw, 58vw')}
            ${ph(c.images.ingredients, '', '(max-width: 900px) 100vw, 40vw')}
          </div>
          <div class="grid cv-menu">
            <div class="side">
              <p class="label">Tasting menu</p>
              <h2>Six courses</h2>
              <p class="quiet">${price(D.pricing[0].price)} per person. Beverage pairing ${price(D.pricing[1].price)}.</p>
            </div>
            <div class="list dark-list">
              <ol class="courses">${c.courses.map(courseHTML).join('')}</ol>
              <p class="note" style="margin-top:18px">Allergen information is preliminary and will be verified against final recipes. Please tell our team about any allergy before your visit. <a href="#allergens">About allergens</a></p>
            </div>
          </div>
          ${photos ? `<div class="dishes">${photos}</div>` : ''}
          <div class="cv-cta">
            <h3>Reserve a table for ${esc(c.title)}</h3>
            <a class="btn solid" href="#reservations" data-reserve="${c.n}">Make a reservation</a>
          </div>
          <nav class="cv-next" aria-label="Other chapters">
            <a href="#chapter-${prev.n}"><small>Previous chapter</small><strong>${prev.numeral}. ${esc(prev.title)}</strong></a>
            <a href="#chapter-${next.n}"><small>Next chapter</small><strong>${next.numeral}. ${esc(next.title)}</strong></a>
          </nav>
        </div>
      </div>`;
  }
  function openChapter(n) {
    const c = CH[n - 1];
    if (!c) return;
    if (!cvOpen) { cvReturn = document.activeElement; lock(); }
    cv.innerHTML = chapterHTML(c);
    cv.hidden = false;
    cv.scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => cv.classList.add('in')));
    cvOpen = n;
    document.title = `${c.title}, Chapter ${c.numeral} | TIME MACHINE`;
    $('#cvClose').addEventListener('click', () => closeChapter(true));
    $('#cvClose').focus({ preventScroll: true });
  }
  function closeChapter(clearHash) {
    if (!cvOpen) return;
    cvOpen = 0;
    cv.classList.remove('in');
    unlock();
    document.title = baseTitle;
    after(850, () => { if (!cvOpen) { cv.hidden = true; cv.innerHTML = ''; } });
    if (clearHash && /^#chapter-\d$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    if (cvReturn && document.contains(cvReturn)) cvReturn.focus({ preventScroll: true });
  }
  cv.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChapter(true); trap(cv, e); });

  function route() {
    const m = location.hash.match(/^#chapter-(\d)$/);
    if (m) { openChapter(Number(m[1])); return; }
    if (cvOpen) {
      closeChapter(false);
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) after(60, () => target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }));
    }
  }

  /* ---------------------------------------------------------------
     Time Traveler Pass
     --------------------------------------------------------------- */
  const stamped = new Set();
  function setupPass() {
    const tilt = [-8, 6, -4, 9, -10, 5];
    const slot = (c) => `<div class="slot" data-n="${c.n}"><div class="ring">${c.numeral}${stamp(c)}</div><div class="nm">${esc(c.title)}<small>${monthsLabel(c)}</small></div></div>`;
    $('#book').innerHTML = `
      <div class="book-in">
        <div class="page right">
          <div class="pg-h"><span>Chapters IV to VI</span><span>2</span></div>
          <div class="slots">${CH.slice(3).map(slot).join('')}</div>
          <div class="pg-f">Collect all six stamps to become a Master Time Traveler.</div>
        </div>
        <div class="cover">
          <div class="face front">
            <svg aria-hidden="true"><use href="#tm-mark"/></svg>
            <b>TIME TRAVELER<br>PASS</b>
            <i>TIME MACHINE</i>
          </div>
          <div class="face back page">
            <div class="pg-h"><span>Chapters I to III</span><span>1</span></div>
            <div class="slots">${CH.slice(0, 3).map(slot).join('')}</div>
            <div class="pg-f">Issued at TIME MACHINE, Konyaaltı</div>
          </div>
        </div>
        <div class="master">${masterSeal()}</div>
      </div>`;
    $$('#book .slot').forEach((s) => s.style.setProperty('--r', `${tilt[Number(s.dataset.n) - 1]}deg`));
    $('#stampBtns').innerHTML = CH.map((c) => `<button class="sbtn" type="button" data-n="${c.n}" aria-pressed="false" style="--c:${c.accent}"><b>${c.numeral}</b>${esc(c.title)}</button>`).join('');

    const book = $('#book'), toggle = $('#bookToggle'), status = $('#passStatus');
    const setOpen = (open) => {
      book.classList.toggle('open', open);
      toggle.textContent = open ? 'Close the pass' : 'Open the pass';
      toggle.setAttribute('aria-expanded', String(open));
      update();
    };
    const update = () => {
      $$('#book .slot').forEach((s) => s.classList.toggle('stamped', stamped.has(Number(s.dataset.n))));
      $$('#stampBtns .sbtn').forEach((b) => b.setAttribute('aria-pressed', String(stamped.has(Number(b.dataset.n)))));
      const all = stamped.size === 6;
      book.classList.toggle('master-on', all && book.classList.contains('open'));
      status.innerHTML = all
        ? '<strong>Master Time Traveler.</strong> All six chapters collected. An invitation to an exclusive private tasting awaits.'
        : stamped.size ? `${stamped.size} of 6 stamps collected.` : 'No stamps yet. Each chapter you visit adds one.';
    };
    toggle.addEventListener('click', () => setOpen(!book.classList.contains('open')));
    $('#stampBtns').addEventListener('click', (e) => {
      const b = e.target.closest('.sbtn');
      if (!b) return;
      const n = Number(b.dataset.n);
      if (stamped.has(n)) stamped.delete(n); else stamped.add(n);
      if (!book.classList.contains('open')) setOpen(true); else update();
    });
    $('#stampClear').addEventListener('click', () => { stamped.clear(); update(); });
    document.addEventListener('tm:pass-reset', () => { stamped.clear(); setOpen(false); });
    update();
  }

  /* ---------------------------------------------------------------
     Gallery with filters and a lightbox
     --------------------------------------------------------------- */
  function setupGallery() {
    const G = D.gallery;
    const cats = ['All', ...new Set(G.map((g) => g.cat))];
    const shapes = ['4 / 5', '1 / 1', '3 / 2', '3 / 4', '4 / 3', '4 / 5', '3 / 2', '1 / 1'];
    $('#filters').innerHTML = cats.map((c, i) => `<button class="filter" type="button" aria-pressed="${i === 0}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
    $('#masonry').innerHTML = G.map((g, i) => `
      <button class="tile" type="button" data-i="${i}" data-cat="${esc(g.cat)}" aria-label="View larger: ${esc(g.alt)}">
        <div class="ph" data-alt="${esc(g.alt)}" style="aspect-ratio:${shapes[i % shapes.length]}">${imgTag(g, '(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw')}</div>
        <span class="cap"><span>${esc(g.alt)}</span><span>${esc(g.cat)}</span></span>
      </button>`).join('');
    $('#filters').addEventListener('click', (e) => {
      const b = e.target.closest('.filter');
      if (!b) return;
      $$('#filters .filter').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const cat = b.dataset.cat;
      $$('#masonry .tile').forEach((t) => { t.hidden = cat !== 'All' && t.dataset.cat !== cat; });
      emit('tm:layout', 'gallery');
    });

    const lb = $('#lb'), img = $('#lbImg');
    let list = [], pos = 0, opener = null;
    const show = () => {
      const g = G[list[pos]];
      img.style.visibility = '';
      img.src = src(g, 2000, 'max');
      img.alt = g.alt;
      $('#lbCap').textContent = `${g.alt}. ${g.cat}.`;
      $('#lbCount').textContent = `${pos + 1} of ${list.length}`;
    };
    const open = (i) => {
      list = $$('#masonry .tile').filter((t) => !t.hidden).map((t) => Number(t.dataset.i));
      pos = Math.max(0, list.indexOf(i));
      opener = document.activeElement;
      lb.hidden = false; lock();
      requestAnimationFrame(() => lb.classList.add('in'));
      show();
      $('#lbClose').focus();
    };
    const close = () => {
      lb.classList.remove('in'); unlock();
      after(400, () => { lb.hidden = true; img.removeAttribute('src'); });
      if (opener) opener.focus();
    };
    const move = (d) => { pos = (pos + d + list.length) % list.length; show(); };
    $('#masonry').addEventListener('click', (e) => { const t = e.target.closest('.tile'); if (t) open(Number(t.dataset.i)); });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', () => move(-1));
    $('#lbNext').addEventListener('click', () => move(1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('figure') && e.target.tagName !== 'IMG') close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
      trap(lb, e);
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------------------------------------------------------------
     Forms
     --------------------------------------------------------------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneOk = (v) => /^\+?[\d\s().-]+$/.test(v) && (v.match(/\d/g) || []).length >= 10 && (v.match(/\d/g) || []).length <= 15;

  function setError(input, msg) {
    const err = document.getElementById(`${input.id}Err`);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) err.textContent = msg || '';
    return !msg;
  }

  function setupReservations() {
    const form = $('#resForm');
    const date = $('#rDate'), time = $('#rTime'), guests = $('#rGuests'), chapter = $('#rChapter');
    const max = new Date(today); max.setFullYear(max.getFullYear() + 1);
    date.min = isoLocal(today);
    date.max = isoLocal(max);
    guests.innerHTML = Array.from({ length: 4 }, (_, i) => `<option value="${i + 1}"${i === 1 ? ' selected' : ''}>${i + 1} ${i ? 'guests' : 'guest'}</option>`).join('');
    time.innerHTML = '<option value="">Choose a time</option>' + D.restaurant.seatings.map((t) => `<option>${t}</option>`).join('');

    const chapterFor = (v) => v ? byMonth(parseLocal(v).getMonth()) : null;
    const showChapter = () => {
      const c = chapterFor(date.value);
      chapter.value = c ? `Chapter ${c.numeral}: ${c.title} (${c.era})` : '';
    };

    const rules = {
      rName: (v) => v.trim().length >= 2 ? '' : 'Please enter your full name.',
      rEmail: (v) => !v.trim() ? 'Please enter your email address.' : EMAIL.test(v.trim()) ? '' : 'Please enter a valid email address, for example name@example.com.',
      rPhone: (v) => !v.trim() ? 'Please enter a phone number.' : phoneOk(v.trim()) ? '' : 'Please enter a valid phone number with 10 to 15 digits.',
      rGuests: (v) => v ? '' : 'Please choose the number of guests.',
      rDate: (v) => {
        if (!v) return 'Please choose a date.';
        const d = parseLocal(v);
        if (d < today) return 'Please choose a date from today onwards.';
        if (d > max) return 'We take requests up to one year ahead.';
        if (d.getDay() === 1) return 'We are closed on Mondays. Please choose Tuesday to Sunday.';
        return '';
      },
      rTime: (v) => v ? '' : 'Please choose a time.',
      rConsent: (_, el) => el.checked ? '' : 'Please confirm that we may use your details to answer your request.'
    };
    const check = (id) => { const el = document.getElementById(id); return setError(el, rules[id](el.value, el)); };
    Object.keys(rules).forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('blur', () => { if (el.value && el.type !== 'checkbox') check(id); });
      el.addEventListener('change', () => { if (el.getAttribute('aria-invalid') === 'true' || id === 'rDate') check(id); });
      el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(id); });
    });
    date.addEventListener('change', showChapter);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).filter((id) => !check(id));
      $('#resSum').textContent = bad.length ? `Please check ${bad.length === 1 ? 'one field' : `${bad.length} fields`} before sending.` : '';
      if (bad.length) { document.getElementById(bad[0]).focus(); return; }

      const btn = $('#resSubmit');
      btn.disabled = true;
      btn.innerHTML = '<span class="loading-ring" aria-hidden="true"></span> Sending request';
      const c = chapterFor(date.value);
      const req = {
        ref: `TM-${Date.now().toString(36).slice(-6).toUpperCase()}`,
        createdAt: new Date().toString(),
        name: $('#rName').value.trim(), email: $('#rEmail').value.trim(), phone: $('#rPhone').value.trim(),
        date: date.value, time: time.value, guests: Number(guests.value), chapter: c.n,
        diet: $('#rDiet').value.trim(), occasion: $('#rOccasion').value, message: $('#rMsg').value.trim(),
        status: 'pending'
      };
      const cfg = D.settings.reservations;
      let failed = false;
      try {
        if (cfg.endpoint) {
          const res = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req) });
          if (!res.ok) throw new Error(String(res.status));
        } else {
          await new Promise((r) => setTimeout(r, 900));
          if (cfg.storeLocally) {
            try {
              const all = JSON.parse(localStorage.getItem(cfg.storageKey) || '[]');
              all.push(req);
              localStorage.setItem(cfg.storageKey, JSON.stringify(all));
            } catch (_) { /* storage unavailable: the request is still shown below */ }
          }
        }
      } catch (_) { failed = true; }

      btn.disabled = false;
      btn.textContent = 'Send reservation request';
      if (failed) { $('#resSum').textContent = 'Your request could not be sent. Please check your connection and try again.'; return; }

      const first = req.name.split(/\s+/)[0];
      const box = $('#resBox');
      form.hidden = true;
      box.insertAdjacentHTML('beforeend', `
        <div class="done" id="resDone" tabindex="-1">
          <p class="label">Request submitted</p>
          <h3 class="h3">Thank you, ${esc(first)}. Your reservation request has been submitted.</h3>
          <p>It is <strong>not a confirmed booking yet</strong>. Our team will check availability for your date and contact you by email or phone to confirm your table.</p>
          <dl>
            <dt>Reference</dt><dd class="tnum">${esc(req.ref)}</dd>
            <dt>Date and time</dt><dd>${esc(fmtLong(parseLocal(req.date)))}, ${esc(req.time)}</dd>
            <dt>Guests</dt><dd>${req.guests}</dd>
            <dt>Chapter</dt><dd>${c.numeral}. ${esc(c.title)}</dd>
            ${req.occasion ? `<dt>Occasion</dt><dd>${esc(req.occasion)}</dd>` : ''}
            ${req.diet ? `<dt>Dietary notes</dt><dd>${esc(req.diet)}</dd>` : ''}
          </dl>
          <p class="note">Prototype: this website is not yet connected to a booking system. In the live version, the request goes directly to our reservations team.</p>
          <p style="margin-top:22px"><button class="btn" type="button" id="resAgain">Make another request</button></p>
        </div>`);
      const done = $('#resDone');
      done.focus();
      $('#resAgain').addEventListener('click', () => {
        done.remove();
        form.reset();
        $$('[aria-invalid]', form).forEach((el) => el.setAttribute('aria-invalid', 'false'));
        $$('.err', form).forEach((el) => { el.textContent = ''; });
        guests.value = '2';
        chapter.value = '';
        form.hidden = false;
        $('#rName').focus();
      });
    });

    // "Reserve for this chapter": suggest the first open day of that chapter.
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-reserve]');
      if (!a) return;
      const c = CH[Number(a.dataset.reserve) - 1];
      if (!c) return;
      let d = new Date(today);
      if (!c.months.includes(d.getMonth())) d = windowOf(c).start;
      while (d.getDay() === 1) d.setDate(d.getDate() + 1);
      date.value = isoLocal(d);
      showChapter();
      setError(date, '');
    });
  }

  function setupContact() {
    const form = $('#msgForm');
    const rules = {
      mName: (v) => v.trim().length >= 2 ? '' : 'Please enter your name.',
      mEmail: (v) => !v.trim() ? 'Please enter your email address.' : EMAIL.test(v.trim()) ? '' : 'Please enter a valid email address.',
      mMsg: (v) => v.trim().length >= 10 ? '' : 'Please write a message of at least 10 characters.'
    };
    const check = (id) => { const el = document.getElementById(id); return setError(el, rules[id](el.value)); };
    Object.keys(rules).forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('blur', () => { if (el.value) check(id); });
      el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(id); });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).filter((id) => !check(id));
      $('#msgSum').textContent = bad.length ? `Please check ${bad.length === 1 ? 'one field' : `${bad.length} fields`} before sending.` : '';
      if (bad.length) { document.getElementById(bad[0]).focus(); return; }
      form.hidden = true;
      $('#msgBox').insertAdjacentHTML('beforeend', `
        <div class="done" id="msgDone" tabindex="-1">
          <p class="label">Message checked</p>
          <h3 class="h3">Your message is complete, but it has not been sent.</h3>
          <p>Sending messages requires the restaurant's mail service, which is not connected in this prototype. Nothing has left your browser.</p>
          <p style="margin-top:22px"><button class="btn" type="button" id="msgAgain">Write another message</button></p>
        </div>`);
      $('#msgDone').focus();
      $('#msgAgain').addEventListener('click', () => { $('#msgDone').remove(); form.reset(); form.hidden = false; $('#mName').focus(); });
    });
  }

  /* ---------------------------------------------------------------
     Start-up
     --------------------------------------------------------------- */
  renderStatic();
  setupIndex();
  setupJourneys();
  setupMenu();
  setupPass();
  setupGallery();
  setupReservations();
  setupContact();
  setupActiveNav();
  reveal();

  // Buttons that open a specific tab of the menu
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-tab], [data-menu-current]');
    if (!a) return;
    selectTab(a.dataset.tab ? Number(a.dataset.tab) : CUR.n);
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('hashchange', route);
  onScroll();
  route();

  const heroImg = $('#heroImg');
  let started = false;
  const go = () => { if (!started) { started = true; startHero(); } };
  if (heroImg.complete) go(); else { heroImg.addEventListener('load', go, { once: true }); heroImg.addEventListener('error', go, { once: true }); setTimeout(go, 900); }
})();
