/* =====================================================
   Providence City - interactions & animation
   GSAP + ScrollTrigger + Lenis (all bundled in /assets/vendor)
   ===================================================== */
(() => {
  'use strict';

  /* ---------- CONFIG: edit these before launch ---------- */
  const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxl1Ks9XboBl8k0NILgwmiakGE3MShOwxkL9RoDQW0yabVVr5-a85xiiJP3R6lZl7K9/exec';   // Paste your Google Apps Script Web app URL here (ends in /exec). Empty = demo mode (nothing is sent).

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = root.classList.contains('reduce');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  let lenis = null;

  /* =====================================================
     MASTER PLAN DATA
     ===================================================== */
  const ZONES = {
    phase5:   { n: 'Providence City: Phase A', tag: 'Proposed', icon: 'i-building', chip: 'Providence City (Phase A)',
      t: 'The first 4PH site, designed for space, comfort and fresh air: long rows of towers of up to 16 storeys around courtyards, parks and a creek-side green.',
      f: ['11 hectares (110,000 sqm) with natural creekside views', '26 residential towers and 10 amenity and commercial buildings, up to 57 m high', 'Over 36,000 sqm of parks and open space (33% of the land)', 'Building Types A, B and C, with A-1, B-1 and C-1 variants that include ground-floor commercial space', '160-slot parking building and 433 open parking slots'] },
    future:   { n: '4PH Future Development', tag: 'Future', icon: 'i-leaf', chip: '4PH future development',
      t: 'Land set aside for later 4PH phases. Across a 30-hectare residential zone, the full plan envisions 90 condominium towers and about 45,000 affordable housing units.',
      f: ['20 towers targeted by the end of PBBM\u2019s term, 70 beyond', 'Two reserve areas, on both sides of the creek'] },
    avv1:     { n: 'Ara Vista Village: Phase 1', tag: 'Existing', icon: 'i-home', chip: 'AVV Phase 1',
      t: 'The established residential neighbourhood of Ara Vista Village, along the Biclatan Bypass Road.',
      f: ['Low-rise residential lots', 'Direct link to the bypass road'] },
    avv2:     { n: 'Ara Vista Village: Phase 2', tag: 'Existing', icon: 'i-home', chip: 'AVV Phase 2',
      t: 'The second residential phase of Ara Vista Village, next to Phase 1 and the Providence City towers.',
      f: ['Low-rise residential lots', 'Walkable to the new towers and parks'] },
    lightmfg: { n: 'Light Manufacturing', tag: 'Proposed', icon: 'i-factory', chip: 'Light manufacturing',
      t: 'A light manufacturing district for electronics, consumer goods and clean industries, inside the PEZA Special Economic Zone.',
      f: ['Developed by Encore Mercantile Realty Corp.', 'Close to the towers, so jobs are near home'] },
    substation:{ n: 'Substation', tag: 'Utility', icon: 'i-sun', chip: 'Substation',
      t: 'An electrical substation serving the industrial and commercial areas of the township.', f: ['Supports the SEZ and commercial district'] },
    itpark:   { n: 'IT Park', tag: 'Proposed', icon: 'i-chip', chip: 'IT Park',
      t: 'A smart IT park of about 13,400 sqm, built for BPOs, tech startups and digital-economy jobs.',
      f: ['About 13,400 sqm', 'Cuts daily commuting time and boosts local job opportunities in General Trias'] },
    clubhouse:{ n: 'Clubhouse', tag: 'Existing', icon: 'i-users', chip: 'Clubhouse',
      t: 'The Ara Vista Village clubhouse, a social hub for residents beside the creek.', f: ['Residents\u2019 gatherings and events'] },
    church:   { n: 'Christ the King Church', tag: 'Community', icon: 'i-users', chip: 'Christ the King Church',
      t: 'A church designed with soaring ceilings and green architecture, beside the clubhouse.', f: ['Within walking distance of the towers'] },
    amafuture:{ n: 'AMA School: Future Development', tag: 'Future', icon: 'i-school', chip: 'AMA future campus',
      t: 'Land reserved for the AMA Cavite campus expansion, with future-ready programs in AI, cybersecurity, coding and IT.',
      f: ['Next to the IT park and medical tourism zone'] },
    ama:      { n: 'AMA School', tag: 'Education', icon: 'i-school', chip: 'AMA School',
      t: 'The AMA Cavite campus within the township. AMA Education operates around 200 schools nationwide.',
      f: ['Complete life-stage support from K–12 to college and healthcare'] },
    medical:  { n: 'Medical Tourism', tag: 'Proposed', icon: 'i-medical', chip: 'Medical tourism',
      t: 'A proposed 100-bed hospital with emergency, imaging and diagnostic services, along Crisanto M. de los Reyes Avenue.',
      f: ['Medical tourism facility', 'Easy access from the main avenue'] },
    mall:     { n: 'Commercial Mall', tag: 'Proposed', icon: 'i-cart', chip: 'Mall',
      t: 'A commercial mall for groceries, dining and daily errands, beside the avenue.', f: ['Retail and services for the whole township'] },
    gas:      { n: 'Integrated Caltex Gas Station', tag: 'Proposed', icon: 'i-car', chip: 'Gas station',
      t: 'An integrated Caltex gas station with retail, on the avenue frontage.', f: ['Convenience retail on site'] },
    commercial:{ n: 'Commercial Space', tag: 'Proposed', icon: 'i-cart', chip: 'Commercial space',
      t: 'Additional commercial lots at the southern end of the avenue frontage.', f: ['Shops, services and food outlets'] }
  };
  const keyOf = z => z.replace(/-(n|s|a|b)$/, '');

  /* =====================================================
     UI THAT ALWAYS WORKS (no motion required)
     ===================================================== */
  function initMenu() {
    const burger = $('#burger'), menu = $('#menu');
    const set = open => {
      menu.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', !open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (lenis) open ? lenis.stop() : lenis.start();
    };
    burger.addEventListener('click', () => set(!menu.classList.contains('open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); closeLb(); } });
    return set;
  }

  function initAnchors(closeMenu) {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const t = $(id);
        if (!t) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(t, { offset: id === '#top' ? 0 : -50, duration: 1.5 });
        else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        history.replaceState(null, '', id);
      });
    });
    $('#toTop').addEventListener('click', () => lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: 'smooth' }));
  }

  function initMasterPlan() {
    const svg = $('#mpSvg'); if (!svg) return;
    const chips = $('#mpChips');
    const panel = { tag: $('#mpTag'), name: $('#mpName'), text: $('#mpText'), facts: $('#mpFacts'), icon: $('#mpIcon use') };
    const polys = $$('.z', svg);
    const labels = $$('.labels text', svg);
    let current = null;

    // chips
    Object.entries(ZONES).forEach(([k, z]) => {
      const b = document.createElement('button');
      b.className = 'chip'; b.type = 'button'; b.textContent = z.chip; b.dataset.k = k;
      b.setAttribute('role', 'tab');
      b.addEventListener('click', () => activate(k));
      chips.appendChild(b);
    });

    function activate(k, silent) {
      if (!ZONES[k] || k === current) return;
      current = k;
      const z = ZONES[k];
      polys.forEach(p => p.classList.toggle('is-active', keyOf(p.dataset.zone) === k));
      $$('.chip', chips).forEach(c => { const on = c.dataset.k === k; c.classList.toggle('is-active', on); c.setAttribute('aria-selected', on); });
      const apply = () => {
        panel.tag.textContent = z.tag;
        panel.name.textContent = z.n;
        panel.text.textContent = z.t;
        panel.icon.setAttribute('href', '#' + z.icon);
        panel.facts.innerHTML = z.f.map(x => `<li>${x}</li>`).join('');
      };
      apply();
      if (hasGsap && !reduce && !silent) {
        gsap.fromTo([panel.name, panel.text, ...$$('li', panel.facts)], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .06, overwrite: true });
        gsap.fromTo(panel.tag, { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)' });
      }
    }

    polys.forEach(p => {
      const k = keyOf(p.dataset.zone);
      p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button');
      p.setAttribute('aria-label', ZONES[k] ? ZONES[k].n : k);
      p.addEventListener('click', () => activate(k));
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(k); } });
      if (finePointer) p.addEventListener('mouseenter', () => activate(k));
    });
    labels.forEach(l => { l.style.cursor = 'pointer'; });
    activate('phase5', true);
  }

  function initUnits() {
    const tabs = $$('.tab'), ink = $('#tabInk');
    const place = t => { ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translateX(${t.offsetLeft - 6}px)`; };
    const activeTab = () => $('.tab.is-on');
    const swap = id => {
      $$('.unit').forEach(u => u.classList.toggle('is-on', u.id === id));
      const u = $('#' + id);
      if (hasGsap && !reduce) gsap.fromTo(u.children, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'expo.out', stagger: .1, clearProps: 'transform,opacity' });
      ScrollTrigger && ScrollTrigger.refresh();
    };
    tabs.forEach(t => t.addEventListener('click', () => {
      if (t.classList.contains('is-on')) return;
      tabs.forEach(x => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
      place(t); swap(t.dataset.unit);
    }));
    addEventListener('resize', () => place(activeTab()));
    document.fonts && document.fonts.ready.then(() => place(activeTab()));
    place(activeTab());

    // galleries
    $$('.unit-gallery').forEach(g => {
      const imgs = $$('.ug-stage img', g), th = $$('.ug-thumbs button', g);
      let i = 0;
      const go = n => { i = (n + imgs.length) % imgs.length; imgs.forEach((m, k) => m.classList.toggle('on', k === i)); th.forEach((m, k) => m.classList.toggle('on', k === i)); };
      th.forEach((b, k) => b.addEventListener('click', e => { e.stopPropagation(); go(k); }));
      $('.ug-stage', g).addEventListener('click', () => go(i + 1));
    });

    // pre-select interest in form
    $$('[data-interest]').forEach(a => a.addEventListener('click', () => { const s = $('#f-interest'); if (s) s.value = a.dataset.interest; }));
  }


  function initFlex() {
    const root = $('.fx-flex'); if (!root) return;
    const tabs = $$('.fx-tab', root), imgs = $$('.fx-flex-media img', root), panels = $$('.fx-flex-panel', root), ink = $('.fx-ink', root);
    let cur = 0, touched = false;
    const place = t => { ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translateX(${t.offsetLeft - 6}px)`; };
    const go = (i, fromUser) => {
      if (fromUser) touched = true;
      cur = i;
      tabs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i); });
      imgs.forEach((m, k) => m.classList.toggle('on', k === i));
      panels.forEach((p, k) => p.classList.toggle('on', k === i));
      root.dataset.state = i ? 'night' : 'day';
      place(tabs[i]);
      if (hasGsap && !reduce) gsap.fromTo(panels[i].children, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .08 });
    };
    tabs.forEach((t, k) => t.addEventListener('click', () => go(k, true)));
    addEventListener('resize', () => place(tabs[cur]));
    document.fonts && document.fonts.ready.then(() => place(tabs[cur]));
    place(tabs[0]);
    // play the morning -> evening switch once when it scrolls into view
    if (hasGsap && !reduce) ScrollTrigger.create({ trigger: root, start: 'top 65%', once: true, onEnter: () => gsap.delayedCall(2.8, () => { if (!touched) go(1); }) });
  }

  function initFaq() {
    $$('#faq-list details').forEach(d => {
      const s = $('summary', d), c = $('div', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        if (reduce || !hasGsap) { d.open = !d.open; return; }
        if (d.open) {
          gsap.to(c, { height: 0, duration: .5, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(c, { clearProps: 'height' }); ScrollTrigger.refresh(); } });
        } else {
          d.open = true;
          gsap.fromTo(c, { height: 0 }, { height: 'auto', duration: .65, ease: 'power3.out', onComplete: () => { gsap.set(c, { clearProps: 'height' }); ScrollTrigger.refresh(); } });
        }
      });
    });
  }

  function initForm() {
    const form = $('#form'); if (!form) return;
    const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    const phoneOk = v => v.replace(/[^\d]/g, '').length >= 7;
    const rules = { name: v => v.trim().length > 1, email: emailOk, phone: phoneOk, interest: v => !!v };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      let ok = true;
      Object.entries(rules).forEach(([k, fn]) => {
        const el = form.elements[k]; const good = fn(el.value);
        el.closest('.fld').classList.toggle('bad', !good); if (!good) ok = false;
      });
      const consent = $('#f-consent'); $('#consentErr').classList.toggle('show', !consent.checked); if (!consent.checked) ok = false;
      if (!ok) { const bad = $('.bad input, .bad select', form); bad && bad.focus(); return; }
      const data = Object.fromEntries(new FormData(form).entries());
      data.consent = 'Yes';
      data.page = location.href;
      const btn = $('button[type=submit] span', form); const old = btn.textContent; btn.textContent = 'Sending...';
      try {
        if (FORM_ENDPOINT) {
          // URL-encoded body = a "simple" request, so Google Apps Script accepts it without a CORS preflight.
          const isGoogle = FORM_ENDPOINT.includes('script.google.com');
          const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: new URLSearchParams(data), mode: isGoogle ? 'no-cors' : 'cors' });
          if (!isGoogle && !r.ok) throw new Error('Request failed');
        } else {
          console.warn('[Providence City] FORM_ENDPOINT is empty in js/main.js: the form is in demo mode and nothing was sent.', data);
          await new Promise(r => setTimeout(r, 700));
        }
        form.classList.add('sent'); form.reset();
      } catch (err) {
        alert('Sorry, we could not send your details. Please try again or contact us directly.');
      } finally { btn.textContent = old; }
    });
    $$('input,select', form).forEach(el => el.addEventListener('input', () => el.closest('.fld') && el.closest('.fld').classList.remove('bad')));
  }

  /* lightbox */
  let closeLb = () => {};
  function initLightbox() {
    const lb = $('#lb'), img = $('#lbImg');
    const open = src => { img.className = src.photo ? 'photo' : ''; img.src = src.src; img.alt = src.alt; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); lenis && lenis.stop(); document.body.style.overflow = 'hidden'; $('#lbX').focus(); };
    closeLb = () => { if (!lb.classList.contains('open')) return; lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); document.body.style.overflow = ''; };
    $$('[data-lightbox]').forEach(b => {
      const go = () => open({ src: b.dataset.lightbox, alt: b.dataset.alt || '', photo: b.dataset.lightboxType === 'photo' });
      b.addEventListener('click', go);
      if (b.tagName !== 'BUTTON') b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    $('#lbX').addEventListener('click', closeLb);
    lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-scroll')) closeLb(); });
  }

  /* =====================================================
     MOTION
     ===================================================== */
  function fmt(el, v) { el.textContent = (el.dataset.prefix || '') + Math.round(v).toLocaleString('en-US') + (el.dataset.suffix || ''); }
  function countUp(el, delay = 0) {
    const to = +el.dataset.count; const o = { v: 0 };
    gsap.to(o, { v: to, duration: 2.2, delay, ease: 'power3.out', onUpdate: () => fmt(el, o.v), onComplete: () => fmt(el, to) });
  }

  function splitWords(el) {
    const frag = document.createDocumentFragment();
    const walk = (node, parent) => {
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { parent.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            const i = document.createElement('span'); i.className = 'w-i'; i.textContent = tok;
            w.appendChild(i); parent.appendChild(w);
          });
        } else if (n.nodeType === 1) { const c = n.cloneNode(false); parent.appendChild(c); walk(n, c); }
      });
    };
    const label = el.textContent.trim();
    walk(el, frag); el.textContent = ''; el.appendChild(frag); el.setAttribute('aria-label', label);
    return $$('.w-i', el);
  }

  function preload() {
    const pre = $('#preloader');
    return new Promise(resolve => {
      const num = $('#preNum'), bar = $('#preBar');
      const heroImg = $('.hero-slide img');
      const imgReady = Promise.race([heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 4500))]);
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      const o = { v: 0 };
      const update = () => { num.textContent = Math.round(o.v); bar.style.transform = `scaleX(${o.v / 100})`; };
      gsap.from('.pre-mark', { scale: .6, opacity: 0, duration: 1.1, ease: 'expo.out' });
      gsap.from('.pre-word span', { yPercent: 120, duration: 1, ease: 'expo.out', stagger: .12, delay: .1 });
      gsap.to(o, { v: 88, duration: 1.4, ease: 'power2.out', onUpdate: update });
      Promise.all([imgReady, fontsReady]).then(() => {
        gsap.to(o, { v: 100, duration: .5, ease: 'power2.inOut', onUpdate: update, onComplete: () => {
          const tl = gsap.timeline({ onComplete: () => { pre.remove(); } });
          tl.to('.pre-inner', { y: -30, opacity: 0, duration: .5, ease: 'power2.in' })
            .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=.1');
          resolve();
        } });
      });
    });
  }

  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('#heroBg', { scale: 1.18, duration: 2.4, ease: 'power3.out' }, 0)
      .to('.ht-in', { yPercent: 0, duration: 1.4, stagger: .14 }, 0.15)
      .to('[data-hero]', { opacity: 1, y: 0, duration: 1.2, stagger: .12, onComplete() { $$('[data-hero]').forEach(e => { e.classList.add('revealed'); gsap.set(e, { clearProps: 'all' }); }); } }, 0.5);
    $$('.hero-stats [data-count]').forEach((el, i) => countUp(el, 1 + i * .12));
    return tl;
  }

  function initHeroSlides() {
    const slides = $$('.hero-slide'), dots = $$('#heroDots i');
    if (slides.length < 2 || reduce) return;
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      slides[i].classList.remove('is-on'); dots[i].classList.remove('on');
      i = (i + 1) % slides.length;
      slides[i].classList.add('is-on'); dots[i].classList.add('on');
    }, 6000);
  }

  function initMotion() {
    /* lenis */
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      lenis.stop();
    }

    gsap.set('.ht-in', { yPercent: 112 });

    /* progress bar */
    gsap.to('#progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .2 } });

    /* nav */
    const nav = $('#nav');
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: s => {
        nav.classList.toggle('scrolled', s.scroll() > 40);
        const menuOpen = $('#menu').classList.contains('open');
        nav.classList.toggle('hide', s.direction === 1 && s.scroll() > 700 && !menuOpen);
        if (s.direction === -1) nav.classList.remove('hide');
      }
    });
    $$('.nav-links a').forEach(a => {
      const sec = $(a.getAttribute('href')); if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => a.classList.toggle('active', s.isActive) });
    });

    /* hero parallax */
    gsap.to('#heroBg', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('#heroContent', { y: -70, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

    /* split headings */
    $$('[data-split]').forEach(el => {
      const words = splitWords(el);
      gsap.set(words, { yPercent: 112 });
      gsap.to(words, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* reveal */
    const groups = new Map();
    $$('[data-reveal]').forEach(el => {
      const p = el.parentElement; const idx = groups.get(p) || 0; groups.set(p, idx + 1);
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: Math.min(idx, 5) * .09,
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onComplete() { el.classList.add('revealed'); gsap.set(el, { clearProps: 'opacity,transform' }); }
      });
    });

    /* counters (outside the hero) */
    $$('[data-count]').filter(el => !el.closest('.hero-stats')).forEach(el => {
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) });
    });

    /* timeline line */
    gsap.to('#timeline', { '--tl': 1, ease: 'none', scrollTrigger: { trigger: '#timeline', start: 'top 70%', end: 'bottom 60%', scrub: true } });

    /* master plan draw-in */
    const mp = $('#mpSvg');
    if (mp) {
      const creek = $('#mpCreek'); const len = creek.getTotalLength();
      gsap.set(creek, { strokeDasharray: len, strokeDashoffset: len });
      const tl = gsap.timeline({ scrollTrigger: { trigger: mp, start: 'top 75%', once: true } });
      tl.from('.mp-site', { opacity: 0, duration: .8 })
        .from('.mp-road-major,.mp-road', { opacity: 0, duration: .6, stagger: .08 }, '-=.4')
        .to(creek, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }, '-=.4')
        .from('.z', { opacity: 0, duration: .6, stagger: .07, ease: 'power2.out' }, '-=1.4')
        .from('.mp-towers rect', { opacity: 0, duration: .5, stagger: .04 }, '-=.6')
        .from('.labels text', { opacity: 0, duration: .5, stagger: .03 }, '-=.6');
    }

    /* horizontal scroll (desktop) */
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const track = $('#hsTrack'); if (!track) return;
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.hs-pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: s => gsap.set('#hsBar', { scaleX: s.progress }) }
      });
      $$('.hp-img img', track).forEach(img => {
        gsap.set(img, { scale: 1.25 });
        gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: img.closest('.hp'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
    });
    // mobile: gentle image zoom reveal
    mm.add('(max-width: 899px)', () => {
      $$('.hp-img img').forEach(img => gsap.fromTo(img, { scale: 1.2 }, { scale: 1.02, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: img, start: 'top 95%', once: true, horizontal: false } }));
    });

    /* parallax on contact bg */
    gsap.fromTo('.contact-bg img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* image zoom on bento/tiles as they enter */
    $$('.bn img').forEach(img => gsap.from(img, { scale: 1.25, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: img, start: 'top 92%', once: true } }));

    /* parallax frames */
    $$('[data-parallax]').forEach(w => {
      const img = $('img', w); if (!img) return;
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    /* clip-path image reveals */
    $$('[data-clip]').forEach(el => {
      gsap.fromTo(el, { clipPath: 'inset(10% 8% 10% 8% round 34px)' }, { clipPath: 'inset(0% 0% 0% 0% round 30px)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true }, onComplete() { gsap.set(el, { clearProps: 'clipPath' }); } });
    });

    /* open-space bars grow */
    $$('.bar').forEach(b => {
      const fill = $('.bar-track i', b);
      gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
    });

    /* 90-tower grid: fill in as it scrolls into view */
    const tg = $('#towersGrid');
    if (tg) {
      const all = $$('i', tg), first = all.filter(i => i.classList.contains('on'));
      first.forEach(i => i.classList.remove('on'));
      gsap.set(all, { opacity: 0, y: 16 });
      ScrollTrigger.create({ trigger: tg, start: 'top 85%', once: true, onEnter: () => {
        gsap.to(all, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', stagger: { each: .012, from: 'start' } });
        first.forEach((i, k) => gsap.delayedCall(.9 + k * .07, () => i.classList.add('on')));
      } });
    }

    /* connectivity diagram: roads draw in, pins pop */
    const cn = $('#cnSvg');
    if (cn) {
      gsap.set('.cn-r', { strokeDashoffset: 1 });
      gsap.set('.cn-lb,.cn-end,.cn-exits > g,.cn-nodes circle,.cn-lm > g,.cn-pin', { opacity: 0 });
      const t = gsap.timeline({ scrollTrigger: { trigger: cn, start: 'top 78%', once: true } });
      t.from('.cn-land', { opacity: 0, duration: .8 })
       .to('.cn-r', { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: .22 }, '-=.3')
       .to('.cn-lb,.cn-end', { opacity: 1, duration: .6, stagger: .05 }, '-=.9')
       .to('.cn-nodes circle,.cn-exits > g', { opacity: 1, duration: .5, stagger: .06 }, '-=.4')
       .to('.cn-lm > g', { opacity: 1, duration: .5, stagger: .1 }, '-=.2')
       .to('.cn-pin', { opacity: 1, duration: .8, ease: 'back.out(2)' }, '-=.2');
    }

    /* unit-mix bar wipes in */
    const mtk = $('.mix-track');
    if (mtk) gsap.fromTo(mtk, { clipPath: 'inset(0 100% 0 0 round 22px)' }, { clipPath: 'inset(0 0% 0 0 round 22px)', duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: mtk, start: 'top 90%', once: true } });

    /* mission band */
    const mb = $('.fx-mission-big');
    if (mb) { const w = splitWords(mb); gsap.set(w, { yPercent: 112 }); gsap.to(w, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .03, scrollTrigger: { trigger: mb, start: 'top 85%', once: true } }); }

    /* sticky CTA */
    const sticky = $('#stickyCta');
    ScrollTrigger.create({ trigger: '.hero', start: 'bottom 40%', endTrigger: '#contact', end: 'top 80%', toggleClass: { targets: sticky, className: 'show' } });

    /* pointer effects */
    if (finePointer) {
      document.body.classList.add('has-cursor');
      const cur = $('#cursor'), lab = $('#cursorLabel');
      const qx = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3' });
      addEventListener('pointermove', e => { cur.classList.add('on'); qx(e.clientX); qy(e.clientY); }, { passive: true });
      document.addEventListener('mouseleave', () => cur.classList.remove('on'));
      document.addEventListener('mouseover', e => {
        const c = e.target.closest('[data-cursor]');
        cur.classList.toggle('big', !!c); lab.textContent = c ? c.dataset.cursor : '';
        cur.classList.toggle('link', !c && !!e.target.closest('a,button,summary,.z,.chip,.tab,label'));
      });

      $$('[data-magnetic]').forEach(el => {
        const mx = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3' });
        el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .28); my((e.clientY - r.top - r.height / 2) * .35); });
        el.addEventListener('pointerleave', () => { mx(0); my(0); });
      });

      $$('.tilt').forEach(el => {
        const rx = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
        gsap.set(el, { transformPerspective: 900 });
        el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 8); rx(-((e.clientY - r.top) / r.height - .5) * 8); });
        el.addEventListener('pointerleave', () => { rx(0); ry(0); });
      });
    }

    /* refresh once everything has loaded */
    const refresh = () => ScrollTrigger.refresh();
    addEventListener('load', refresh);
    document.fonts && document.fonts.ready.then(refresh);
  }

  /* =====================================================
     BOOT
     ===================================================== */
  const closeMenu = initMenu();
  initLightbox();
  initMasterPlan();
  initUnits();
  initFaq();
  initFlex();
  initForm();
  $('#yr').textContent = new Date().getFullYear();

  if (reduce || !hasGsap) {
    // no motion: show final states
    $$('[data-count]').forEach(el => fmt(el, +el.dataset.count));
    const pre = $('#preloader'); pre && pre.remove();
    initAnchors(closeMenu);
    return;
  }

  initMotion();
  initAnchors(closeMenu);
  preload().then(() => {
    lenis && lenis.start();
    heroIntro();
    initHeroSlides();
    ScrollTrigger.refresh();
  });

  // safety net: never leave the page hidden/locked if something stalls
  setTimeout(() => {
    const pre = $('#preloader'); if (pre && document.body.contains(pre) && getComputedStyle(pre).clipPath === 'none') { pre.remove(); lenis && lenis.start(); }
  }, 9000);
})();
