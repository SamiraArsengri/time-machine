/* =====================================================================
   TIME MACHINE — scroll story
   Scrolling is the journey through time. GSAP ScrollTrigger drives the
   scenes and Lenis smooths the wheel. Runs after app.js has rendered
   the page; does nothing when reduced motion is requested.
   Scenes: hero · headings · introduction · current chapter · story ·
   philosophy · six journeys · year dial · menu · evening · pass ·
   chef · restaurant · gallery · closing · chrono.
   ===================================================================== */
(() => {
  'use strict';
  const html = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger || !html.classList.contains('scrolly')) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const D = window.TM;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'none' });

  /* ---------- smooth scrolling ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener('tm:lock', () => lenis && lenis.stop());
  document.addEventListener('tm:unlock', () => lenis && lenis.start());

  // In-page links glide through Lenis (chapter pages keep their own router).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !lenis || e.defaultPrevented) return;
    const id = a.getAttribute('href').slice(1);
    if (!id || /^chapter-\d$/.test(id) || !$('#cv').hidden) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(id === 'top' ? 0 : target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  });

  let refreshQueued = false;
  const refresh = () => {
    if (refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(() => { refreshQueued = false; ScrollTrigger.refresh(); });
  };
  window.addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);

  /* ---------- split text into words (once) ---------- */
  function split(el) {
    if (!el || el.dataset.split) return;
    el.dataset.split = '1';
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = p;
            w.appendChild(i); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    };
    walk(el);
  }
  const headings = $$('main .sec .h2, .closing .h2');
  headings.forEach(split);
  ['#intro .lead', '#intro .measure', '#story .opening', '.closing p'].forEach((s) => split($(s)));

  /* ---------- the hero settles after its arrival ---------- */
  setTimeout(() => { const h = $('.hero'); if (h) h.classList.add('settled'); }, 2600);

  /* ---------- philosophy dial (desktop stage) ---------- */
  function philDial() {
    const ticks = Array.from({ length: 60 }, (_, i) => {
      const a = (i * 6 - 90) * Math.PI / 180, long = i % 5 === 0;
      const r0 = long ? 168 : 176, r1 = 184;
      return `<line x1="${(200 + r0 * Math.cos(a)).toFixed(1)}" y1="${(200 + r0 * Math.sin(a)).toFixed(1)}" x2="${(200 + r1 * Math.cos(a)).toFixed(1)}" y2="${(200 + r1 * Math.sin(a)).toFixed(1)}" stroke="#B49A67" stroke-width="${long ? 1.4 : .7}" opacity="${long ? 1 : .6}"/>`;
    }).join('');
    const lbl = (deg, text, i) => { const a = (deg - 90) * Math.PI / 180; return `<text class="lbl" data-i="${i}" x="${(200 + 140 * Math.cos(a)).toFixed(1)}" y="${(200 + 140 * Math.sin(a)).toFixed(1)}" text-anchor="middle" dominant-baseline="central">${text}</text>`; };
    return `<svg viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="194" fill="none" stroke="#B49A67" stroke-width="1.2"/>
      <circle cx="200" cy="200" r="118" fill="none" stroke="#B49A67" stroke-width=".6" opacity=".6"/>
      ${ticks}${lbl(-60, 'Past', 0)}${lbl(0, 'Present', 1)}${lbl(60, 'Future', 2)}
      <g id="philHand"><path transform="translate(200 200)" d="${window.TMspoon({ T: -106, N: -70, W: 15, s: 2.3, E: 44, R: 7.4 })}" fill="#CBB994"/></g>
      <circle cx="200" cy="200" r="7" fill="#171717" stroke="#CBB994" stroke-width="2.2"/><circle cx="200" cy="200" r="2.4" fill="#CBB994"/>
    </svg>`;
  }
  const pd = $('#philDial');
  if (pd) pd.innerHTML = philDial();
  $$('#triad article').forEach((a, i) => {
    if (!$('.step-n', a)) a.insertAdjacentHTML('afterbegin', `<span class="step-n">${['The past', 'The present', 'The future'][i]}</span>`);
  });

  /* ---------- evening: change the photograph with the step ---------- */
  const layers = $$('#eveStack .layer');
  const steps = $$('#steps li');
  function setStep(i) {
    layers.forEach((l, k) => l.classList.toggle('on', k === Math.min(i, layers.length - 1)));
    steps.forEach((li, k) => { li.classList.toggle('active', k === i); li.classList.toggle('past', k < i); });
    const cap = $('#eveCap');
    if (cap && D.steps[i]) cap.textContent = `${D.steps[i][0]}. ${D.steps[i][2]}`;
  }

  /* ---------- gallery columns ---------- */
  let galleryCols = false;
  function buildCols() {
    const m = $('#masonry');
    const tiles = $$('.tile', m).sort((a, b) => a.dataset.i - b.dataset.i);
    m.innerHTML = '';
    m.classList.add('cols3');
    const cols = [0, 1, 2].map(() => { const c = document.createElement('div'); c.className = 'gcol'; m.appendChild(c); return c; });
    let k = 0;
    tiles.forEach((t) => { if (t.hidden) cols[0].appendChild(t); else cols[k++ % 3].appendChild(t); });
    galleryCols = true;
    return cols;
  }
  function unbuildCols() {
    const m = $('#masonry');
    const tiles = $$('.tile', m).sort((a, b) => a.dataset.i - b.dataset.i);
    m.innerHTML = '';
    m.classList.remove('cols3');
    tiles.forEach((t) => m.appendChild(t));
    galleryCols = false;
  }

  /* ---------- the chrono widget ---------- */
  const chrono = document.createElement('div');
  chrono.className = 'chrono';
  chrono.setAttribute('aria-hidden', 'true');
  chrono.innerHTML = `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="none" stroke="#B49A67" stroke-width="1.3"/>${[0, 60, 120, 180, 240, 300].map((d) => { const a = (d - 90) * Math.PI / 180; return `<line x1="${(32 + 23 * Math.cos(a)).toFixed(1)}" y1="${(32 + 23 * Math.sin(a)).toFixed(1)}" x2="${(32 + 29 * Math.cos(a)).toFixed(1)}" y2="${(32 + 29 * Math.sin(a)).toFixed(1)}" stroke="#B49A67" stroke-width="1.3"/>`; }).join('')}<g id="chronoHand"><path transform="translate(32 32)" d="${window.TMspoon({ T: -25, N: -14, W: 5.4, s: .9, E: 9, R: 2.4 })}" fill="#CBB994"/></g><circle cx="32" cy="32" r="2.4" fill="#151515" stroke="#CBB994" stroke-width="1.1"/></svg><span><b id="chronoName">A journey beyond time</b><span id="chronoEra"></span></span>`;
  document.body.appendChild(chrono);
  const NAMES = { top: ['Welcome', ''], intro: ['A journey beyond time', ''], now: ['Now serving', ''], film: ['The film', ''], mark: ['Our mark', ''], story: ['Our story', ''], philosophy: ['Philosophy', ''], journeys: ['The six journeys', ''], menu: ['The tasting menus', ''], experience: ['The experience', ''], pass: ['Time Traveler Pass', ''], chef: ['Our chef', ''], restaurant: ['The restaurant', ''], gallery: ['Gallery', ''], reservations: ['Reservations', ''], contact: ['Contact', ''] };
  const curCh = D.chapters.find((c) => c.months.includes(new Date().getMonth()));

  /* =================================================================
     Scenes. Desktop gets pinned scenes; phones get lighter versions.
     ================================================================= */
  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899.98px)' }, (ctx) => {
    const desk = ctx.conditions.desk;

    /* Hero: the screen holds while the dial grows and turns, the wordmark
       parts, and the view passes through the dial into the next section */
    const heroEl = $('.hero');
    const pinHero = desk && heroEl.offsetHeight <= window.innerHeight + 40;
    if (pinHero) {
      gsap.timeline({ scrollTrigger: { trigger: heroEl, start: 'top top', end: '+=120%', scrub: true, pin: true, anticipatePin: 1 } })
        // Elements that also play the arrival animation get explicit start
        // values, so the scrub never records them mid-arrival.
        .fromTo('#heroDial', { scale: 1, rotation: 0 }, { scale: 4.6, rotation: 120, duration: 1, immediateRender: false }, 0)
        .to('.wordmark span:first-child', { xPercent: -25, opacity: 0, duration: 0.6 }, 0)
        .to('.wordmark span:last-child', { xPercent: 25, opacity: 0, duration: 0.6 }, 0)
        .fromTo('.hero-left', { y: 0, opacity: 1 }, { y: -90, opacity: 0, duration: 0.5, immediateRender: false }, 0)
        .fromTo('.hero-now', { y: 0, opacity: 1 }, { y: -90, opacity: 0, duration: 0.5, immediateRender: false }, 0)
        .to('.hero-bg', { scale: 1.2, duration: 1 }, 0)
        .to('.hero-veil', { opacity: 1, duration: 0.3 }, 0.72);
    } else {
      // Tablets, phones and tall content: the hero scrolls normally and its
      // text stays readable; only the dial and the photograph drift.
      gsap.timeline({ scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true } })
        .fromTo('#heroDial', { rotation: 0 }, { rotation: 50, duration: 1, immediateRender: false }, 0)
        .to('.hero-bg', { scale: 1.12, duration: 1 }, 0);
    }

    /* The film: the frame settles to full size as it arrives */
    if (desk && $('.film')) {
      gsap.fromTo('.film', { scale: 0.9, opacity: 0.55 }, { scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: '#film', start: 'top 85%', end: 'top 15%', scrub: true, refreshPriority: -1 } });
    }

    /* Our mark: each part lights up while its explanation is read */
    const mk = $('#mk');
    const parts = $$('#markParts .mp');
    if (mk && parts.length) {
      mk.classList.remove('all');
      mk.classList.add('live');
      let cur = -2;
      const setStep = (i) => {
        if (i === cur) return;
        cur = i;
        mk.className = ['mk', 'live', ...parts.map((_, k) => (k <= i ? `r${k}` : '')), i >= 0 ? `a${i}` : ''].filter(Boolean).join(' ');
        parts.forEach((p, k) => p.classList.toggle('on', k === i));
      };
      setStep(-1);
      ScrollTrigger.create({ trigger: '#mark', start: 'top 65%', refreshPriority: -1, onEnter: () => setStep(Math.max(cur, 0)), onLeaveBack: () => setStep(-1) });
      parts.forEach((p, i) => ScrollTrigger.create({ trigger: p, start: 'top 58%', end: 'bottom 58%', refreshPriority: -1, onToggle: (self) => { if (self.isActive) setStep(i); } }));
      ctx.add(() => () => { mk.className = 'mk all'; parts.forEach((p) => p.classList.remove('on')); });
    }

    /* Section headings: every word rises out of its line */
    headings.forEach((h) => {
      gsap.fromTo($$('.wi', h), { yPercent: 115 }, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 88%', toggleActions: 'play none none reverse' } });
    });

    /* Introduction: text lights up word by word, the photograph opens */
    const introWords = $$('#intro .lead .wi, #intro .measure .wi');
    gsap.timeline({ scrollTrigger: { trigger: '#intro .intro-grid', start: desk ? 'center center' : 'top 75%', end: desk ? '+=90%' : 'bottom 55%', scrub: true, pin: desk } })
      .fromTo(introWords, { opacity: 0.12 }, { opacity: 1, stagger: 0.02, duration: 0.25 }, 0)
      .fromTo('#intro .ph', { clipPath: 'inset(18% 18% 18% 18%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, 0)
      .fromTo('#intro .ph img', { scale: 1.35 }, { scale: 1, duration: 1 }, 0);

    /* Current chapter: the cover wipes open, the numeral rises */
    const nowT = { trigger: '#now', start: 'top 85%', end: 'center 50%', scrub: true };
    gsap.fromTo('#now .ph', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', scrollTrigger: nowT });
    gsap.fromTo('#now .ph img', { scale: 1.4 }, { scale: 1, scrollTrigger: nowT });
    gsap.fromTo('#now .big-num', { yPercent: 70, opacity: 0 }, { yPercent: -10, opacity: 1, scrollTrigger: { trigger: '#now', start: 'top 70%', end: 'bottom 40%', scrub: true } });
    gsap.from('#now .txt > *', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '#now .txt', start: 'top 80%' } });

    /* Story: the opening line reads itself, the columns drift */
    gsap.fromTo('#story .opening .wi', { opacity: 0.12 }, { opacity: 1, stagger: 0.05, scrollTrigger: { trigger: '#story .opening', start: 'top 80%', end: 'bottom 45%', scrub: true } });
    gsap.fromTo('#story .cols', { y: 80 }, { y: 0, scrollTrigger: { trigger: '#story .cols', start: 'top bottom', end: 'top 45%', scrub: true } });

    /* Philosophy: one dial turns from the past to the future */
    if (desk) {
      const arts = $$('#triad article');
      const labels = $$('#philDial .lbl');
      const mark = (i) => labels.forEach((l, k) => l.classList.toggle('on', k === i));
      mark(0);
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.phil-stage', start: 'center center', end: '+=230%', pin: true, scrub: true, onUpdate: (s) => mark(Math.min(2, Math.floor(s.progress * 3))) } });
      gsap.set('#philHand', { svgOrigin: '200 200', rotation: -60 });
      tl.fromTo('#philHand', { rotation: -60, svgOrigin: '200 200' }, { rotation: 60, svgOrigin: '200 200', duration: 3 }, 0);
      tl.fromTo(arts[0], { opacity: 1, y: 0 }, { opacity: 0, y: -50, duration: 0.18 }, 0.84)
        .fromTo(arts[1], { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.18 }, 1.0)
        .to(arts[1], { opacity: 0, y: -50, duration: 0.18 }, 1.84)
        .fromTo(arts[2], { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.18 }, 2.0);
    } else {
      gsap.from('#triad article', { y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '#triad', start: 'top 80%' } });
    }
    gsap.from('#values li', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '#values', start: 'top 82%' } });

    /* Six journeys: travel sideways through the chapters */
    if (desk) {
      html.classList.add('h-rail');
      const rail = $('#rail'), wrap = $('#journeys .rail-wrap');
      const dist = () => Math.max(0, rail.scrollWidth - wrap.clientWidth);
      const bar = $('.jbar'), num = $('#jNum'), era = $('#jEra');
      const show = (p) => {
        const i = Math.min(5, Math.floor(p * 6));
        const c = D.chapters[i];
        bar.style.setProperty('--p', p.toFixed(3));
        if (num.textContent !== c.numeral) { num.textContent = c.numeral; era.textContent = `${c.era}, ${c.period}`; }
      };
      show(0);
      const ride = gsap.to(rail, { x: () => -dist(), scrollTrigger: { trigger: '.jpin', start: 'center center', end: () => `+=${dist() * 1.15}`, pin: true, scrub: true, invalidateOnRefresh: true, onUpdate: (s) => show(s.progress) } });
      $$('.card', rail).forEach((card) => {
        gsap.fromTo($('img', card), { xPercent: -9, scale: 1.22 }, { xPercent: 9, scale: 1.22, scrollTrigger: { trigger: card, containerAnimation: ride, start: 'left right', end: 'right left', scrub: true } });
      });
    } else {
      gsap.from('#rail .card', { x: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '#rail', start: 'top 85%' } });
    }

    /* The year dial turns into place; the hand sweeps to today */
    const hand = $('#yearDial .hand');
    const target = hand ? parseFloat((hand.style.transform.match(/-?[\d.]+/) || [0])[0]) : 0;
    if (hand) hand.style.transform = '';
    gsap.set('#yearDial .spin', { svgOrigin: '500 500' });
    if (hand) gsap.set(hand, { svgOrigin: '500 500', rotation: target });
    gsap.fromTo('#yearDial .spin', { rotation: -100, opacity: 0.15, svgOrigin: '500 500' }, { rotation: 0, opacity: 1, svgOrigin: '500 500', scrollTrigger: { trigger: '.year', start: 'top 90%', end: 'center 55%', scrub: true } });
    if (hand) gsap.fromTo(hand, { rotation: target - 300, svgOrigin: '500 500' }, { rotation: target, svgOrigin: '500 500', scrollTrigger: { trigger: '.year', start: 'top 80%', end: 'center 50%', scrub: true } });
    gsap.from('#calList li', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '#calList', start: 'top 85%' } });

    /* Menu: the courses come to the table one after another */
    ScrollTrigger.create({ trigger: '#menuPanel', start: 'top 80%', once: true, onEnter: () => gsap.from('#menuPanel .course, #menuPanel .menu-title, #menuPanel .label', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, clearProps: 'all' }) });
    gsap.from('.tab', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '#tabs', start: 'top 88%' } });
    gsap.from('#prices li, #alList li', { y: 18, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.03, scrollTrigger: { trigger: '.menu-below', start: 'top 82%' } });

    /* Experience: highlights, then the evening step by step */
    gsap.from('#highlights article', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '#highlights', start: 'top 82%' } });
    setStep(0);
    steps.forEach((li, i) => ScrollTrigger.create({ trigger: li, start: 'top 62%', end: 'bottom 62%', onToggle: (s) => { if (s.isActive) setStep(i); } }));
    gsap.fromTo('#steps', { '--prog': 0 }, { '--prog': 1, scrollTrigger: { trigger: '#steps', start: 'top 62%', end: 'bottom 62%', scrub: true } });

    /* Time Traveler Pass: the scroll opens it and presses each stamp */
    let passReset = null;
    if (desk) {
      const bookIn = $('#book .book-in'), cover = $('#book .cover');
      const slots = $$('#book .slot').sort((a, b) => a.dataset.n - b.dataset.n);
      const status = $('#passStatus');
      const tilt = [-8, 6, -4, 9, -10, 5];
      const say = () => {
        const n = slots.filter((s) => s.classList.contains('stamped')).length;
        status.innerHTML = n === 6 ? '<strong>Master Time Traveler.</strong> All six chapters collected. An invitation to an exclusive private tasting awaits.' : n ? `${n} of 6 stamps collected.` : 'Scroll to open the pass.';
      };
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.pass-grid', start: 'center center', end: '+=260%', pin: true, scrub: 0.6 } });
      tl.fromTo(bookIn, { x: 0, xPercent: -25 }, { x: 0, xPercent: 0, duration: 1 }, 0)
        .fromTo(cover, { rotationY: 0, z: 1 }, { rotationY: -180, z: 1, transformOrigin: 'left center', duration: 1 }, 0);
      slots.forEach((slot, i) => {
        tl.fromTo($('.stamp', slot), { opacity: 0, scale: 1.8, rotation: -30 }, {
          opacity: 0.9, scale: 1, rotation: tilt[i], duration: 0.3, ease: 'back.out(2.2)',
          onStart: () => { slot.classList.add('stamped'); say(); },
          onReverseComplete: () => { slot.classList.remove('stamped'); say(); }
        }, 1.25 + i * 0.42);
      });
      tl.fromTo('#book .master svg', { opacity: 0, scale: 1.7, rotation: -24 }, { opacity: 1, scale: 1, rotation: -6, duration: 0.45, ease: 'back.out(1.8)' }, 1.25 + 6 * 0.42)
        .to({}, { duration: 0.5 });
      say();
      passReset = () => { slots.forEach((s) => s.classList.remove('stamped')); document.dispatchEvent(new CustomEvent('tm:pass-reset')); };
    }

    /* Chef and the rooms: photographs drift slowly inside their frames */
    const drift = (sel, trig) => $$(sel).forEach((img) => gsap.fromTo(img, { yPercent: -7, scale: 1.18 }, { yPercent: 7, scale: 1.18, scrollTrigger: { trigger: trig ? $(trig) : img.closest('.ph'), start: 'top bottom', end: 'bottom top', scrub: true } }));
    drift('.chef .ph img');
    drift('.rooms .ph img');
    gsap.from('.chef .txt > *', { y: 36, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.chef .txt', start: 'top 80%' } });

    /* Restaurant: the specification fills in, the tables are set */
    gsap.from('#spec > div', { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '#spec', start: 'top 85%' } });
    const planT = { trigger: '.plan', start: 'top 80%', end: 'center 45%', scrub: true };
    gsap.from('#floorPlan g.t', { opacity: 0, scale: 0.3, transformOrigin: '50% 50%', stagger: 0.05, scrollTrigger: planT });
    const total = $('.plan .key .total');
    if (total) {
      const n = { v: 0 }, seats = D.restaurant.seating.twoTops * 2 + D.restaurant.seating.fourTops * 4;
      gsap.to(n, { v: seats, scrollTrigger: planT, onUpdate: () => { total.textContent = `${Math.round(n.v)} seats in total`; } });
    }
    gsap.from('.evolve li', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.evolve', start: 'top 82%' } });

    /* Gallery: three columns at three speeds */
    if (desk) {
      const cols = buildCols();
      const speeds = [[40, -60], [160, -160], [60, -40]];
      cols.forEach((c, i) => gsap.fromTo(c, { y: speeds[i][0] }, { y: speeds[i][1], scrollTrigger: { trigger: '#masonry', start: 'top bottom', end: 'bottom top', scrub: true } }));
    }
    gsap.from('#filters .filter', { y: 20, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: '#filters', start: 'top 88%' } });

    /* Closing: the dial turns, the invitation settles */
    gsap.fromTo('#ghostDial', { rotation: -40, scale: 0.85 }, { rotation: 60, scale: 1.1, scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.closing p .wi', { opacity: 0.12 }, { opacity: 1, stagger: 0.05, scrollTrigger: { trigger: '.closing p', start: 'top 85%', end: 'bottom 55%', scrub: true } });

    /* Reservations and contact: calm entrances */
    gsap.from('#resForm .field, #resForm .form-foot', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: '#resForm', start: 'top 82%' } });
    gsap.from('#contactInfo > div', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '#contactInfo', start: 'top 85%' } });

    /* Chrono: the hand follows the whole page, the label names the room */
    if (desk) {
      const chand = $('#chronoHand'), cname = $('#chronoName'), cera = $('#chronoEra');
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { gsap.set(chand, { rotation: s.progress * 360, svgOrigin: '32 32' }); chrono.classList.toggle('on', s.scroll() > window.innerHeight * 0.9); } });
      Object.keys(NAMES).forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => {
          if (id === 'journeys') chrono.classList.toggle('off', s.isActive);
          if (!s.isActive) return;
          cname.textContent = NAMES[id][0];
          cera.textContent = id === 'now' ? `Chapter ${curCh.numeral}, ${curCh.title}` : '';
          cera.style.display = cera.textContent ? 'block' : 'none';
        } });
      });
      gsap.set(chand, { rotation: 0, svgOrigin: '32 32' });
    }

    refresh();
    return () => {
      html.classList.remove('h-rail');
      if (galleryCols) unbuildCols();
      if (passReset) passReset();
      chrono.classList.remove('on');
    };
  });

  // Layout changes from the app (menu tabs, gallery filters, forms) re-measure the scenes.
  document.addEventListener('tm:layout', (e) => {
    if (galleryCols && e.detail === 'gallery') {
      const m = $('#masonry');
      const cols = $$('.gcol', m);
      const tiles = $$('.tile', m).sort((a, b) => a.dataset.i - b.dataset.i);
      let k = 0;
      tiles.forEach((t) => { if (t.hidden) cols[0].appendChild(t); else cols[k++ % 3].appendChild(t); });
    }
    refresh();
  });
})();
