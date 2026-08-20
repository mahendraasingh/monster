/* ============================================================
   MONSTER ENERGY — CINEMATIC EXPERIENCE ENGINE
   Lenis (smooth scroll) + GSAP ScrollTrigger (scroll storytelling)
   Graceful fallback if libraries fail to load.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- data ---------------- */
  const PRODUCTS = [
    {
      key: 'original',
      name: 'ORIGINAL',
      img: 'assets/can-original.png',
      sub: 'THE ONE THAT STARTED IT ALL',
      desc: 'Black steel, neon claw, the signature energy blend. Two decades in and still the one that breaks the ice.',
      rgb: '163,255,18'
    },
    {
      key: 'ultra',
      name: 'ULTRA WHITE',
      img: 'assets/can-ultra.png',
      sub: 'ZERO SUGAR. FULL CHARGE.',
      desc: 'Crisp, clean, dry finish with all of the kick and none of the sweetness.',
      rgb: '226,233,238'
    },
    {
      key: 'mango',
      name: 'MANGO LOCO',
      img: 'assets/can-mango-loco.png',
      sub: 'TROPICAL. JUICY. DANGEROUS.',
      desc: 'Sun-drenched mango with a wild streak. Summer hidden inside a weapon.',
      rgb: '232,176,84'
    },
    {
      key: 'assault',
      name: 'ASSAULT',
      img: 'assets/can-assault.png',
      sub: 'LOUD RED. LOUDER ENGINE.',
      desc: 'Camouflage-grade red, unapologetic aggression. Send it, sort it out later.',
      rgb: '255,74,60'
    },
    {
      key: 'doctor',
      name: 'THE DOCTOR',
      img: 'assets/can-doctor.png',
      sub: 'CHAMPION-CHOICE COLOURS',
      desc: 'Yellow blaze, racing stripes, number 46 energy. Podium-taste with a citrus streak.',
      rgb: '255,210,63'
    }
  ];
  const N = PRODUCTS.length;

  /* ---------------- utils ---------------- */
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad2 = i => String(i + 1).padStart(2, '0');
  const red = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  const gsapReady = typeof window.gsap !== 'undefined';
  const stReady = gsapReady && typeof window.ScrollTrigger !== 'undefined';
  const lenisReady = typeof window.Lenis !== 'undefined';
  const gs = window.gsap || null;
  const ST = window.ScrollTrigger || null;

  if (gsapReady && stReady) gs.registerPlugin(ST);

  /* smooth scroll */
  let lenis = null;
  if (lenisReady && gsapReady && !coarse && !red) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    if (stReady) {
      lenis.on('scroll', () => ST.update());
      gs.ticker.add(time => lenis.raf(time * 1000));
      gs.ticker.lagSmoothing(0);
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: id === 'hero' ? 0 : -10, duration: 1.4 });
    });
  }

  /* ---------------- loader ---------------- */
  const loader = $('#loader');
  const loaderBar = $('#loaderBar');
  let loaderDone = false;
  let prog = 0;

  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    document.body.classList.add('ready');
    loaderBar.style.width = '100%';
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 1000);
    heroIntro();
  }
  const minTime = new Promise(r => setTimeout(r, 850));
  const libs = new Promise(r => (document.readyState === 'complete' ? r() : window.addEventListener('load', r)));
  Promise.all([minTime, libs]).then(() => {
    const iv = setInterval(() => {
      prog = Math.min(100, prog + 14 + Math.random() * 18);
      loaderBar.style.width = prog + '%';
      if (prog >= 100) { clearInterval(iv); finishLoader(); }
    }, 90);
  });

  /* ---------------- cursor ---------------- */
  const cursorEl = $('#cursor');
  const dot = $('.cursor-dot');
  const ring = $('.cursor-ring');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, cursorOn = false;

  if (!coarse && !red) {
    document.body.classList.add('has-cursor');
    cursorOn = true;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('mouseover', e => {
      const hit = e.target.closest('a, button, [data-cursor]');
      cursorEl.classList.toggle('is-link', !!hit);
    }, { passive: true });
    document.addEventListener('mousedown', () => cursorEl.classList.add('is-down'), { passive: true });
    document.addEventListener('mouseup', () => cursorEl.classList.remove('is-down'), { passive: true });
    document.addEventListener('mouseleave', () => cursorEl.classList.add('is-hidden'), { passive: true });
    document.addEventListener('mouseenter', () => cursorEl.classList.remove('is-hidden'), { passive: true });
    (function cursorLoop() {
      rx = lerp(rx, mx, 0.16);
      ry = lerp(ry, my, 0.16);
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      requestAnimationFrame(cursorLoop);
    })();
  }

  /* ---------------- particles ---------------- */
  const cvs = $('#particles');
  const ctx = cvs.getContext('2d');
  let PW, PH;
  const parts = [];
  const COUNT = coarse ? 26 : 64;

  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    PW = innerWidth; PH = innerHeight;
    cvs.width = PW * dpr; cvs.height = PH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function makePart(randomY) {
    return {
      x: Math.random() * PW,
      y: randomY ? Math.random() * PH : PH + 12,
      r: 0.6 + Math.random() * 1.7,
      vy: 0.12 + Math.random() * 0.34,
      vx: (Math.random() - 0.5) * 0.12,
      a: 0.12 + Math.random() * 0.5,
      f: Math.random() * Math.PI * 2,
      white: Math.random() < 0.16
    };
  }
  function initParticles() {
    parts.length = 0;
    for (let i = 0; i < COUNT; i++) parts.push(makePart(true));
  }
  sizeCanvas(); initParticles();
  let particleT = 0;
  (function particleLoop() {
    particleT += 0.016;
    ctx.clearRect(0, 0, PW, PH);
    for (const p of parts) {
      p.y -= p.vy;
      p.x += p.vx + Math.sin(particleT * 0.6 + p.f) * 0.08;
      if (p.y < -14 || p.x < -14 || p.x > PW + 14) { Object.assign(p, makePart(false)); p.y = PH + 10; }
      const tw = 0.6 + Math.sin(particleT * 2 + p.f) * 0.4;
      ctx.beginPath();
      ctx.fillStyle = p.white
        ? 'rgba(255,255,255,' + (p.a * tw * 0.8) + ')'
        : 'rgba(163,255,18,' + (p.a * tw) + ')';
      ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fill();
    }
    if (!document.hidden && !red) requestAnimationFrame(particleLoop); else if (red) return; else setTimeout(() => requestAnimationFrame(particleLoop), 400);
  })();
  if (red) ctx.clearRect(0, 0, PW, PH);

  /* ---------------- scramble text FX ---------------- */
  const GLYPHS = '█▓▒░<>/\\|#*+-=01X';
  function scramble(el, text, dur) {
    if (!el) return;
    if (red || !gsapReady) { el.textContent = text; return; }
    const from = el.textContent || text;
    const len = Math.max(from.length, text.length);
    const obj = { t: 0 };
    gs.to(obj, {
      t: 1, duration: (dur || 0.9), ease: 'power2.out', overwrite: 'auto',
      onUpdate() {
        let out = '';
        const reveal = Math.floor(obj.t * len);
        for (let i = 0; i < len; i++) {
          out += i < reveal ? (text[i] || '') : (Math.random() < 0.5 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : (text[i] || ''));
        }
        el.textContent = out;
      },
      onComplete() { el.textContent = text; }
    });
  }

  /* ---------------- nav ---------------- */
  const nav = $('#nav');
  const navLinks = $$('.nav-links a');
  const cue = $('#scrollCue');
  const spyEls = ['products', 'energy', 'flavours', 'world']
    .map(id => ({ id, el: document.getElementById(id), link: navLinks.find(a => a.getAttribute('href') === '#' + id) }))
    .filter(o => o.el && o.link);

  let lastY = 0, spyTick = 0;
  function onScrollCore() {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    lastY = y;
    nav.classList.toggle('scrolled', y > 40);
    if (cue) cue.classList.toggle('gone', y > 60);
    spyTick++;
    if (spyTick % 6 === 0) {
      const mid = innerHeight * 0.42;
      let cur = null;
      for (const s of spyEls) {
        const r = s.el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) cur = s.id;
      }
      for (const s of spyEls) s.link.classList.toggle('is-active', s.id === cur);
    }
  }
  if (lenis) lenis.on('scroll', onScrollCore); else window.addEventListener('scroll', onScrollCore, { passive: true });
  onScrollCore();

  /* ---------------- hero ---------------- */
  const heroTitle = $$('.hero-title .split');
  const heroInner = $('#heroInner');
  const heroScan = $('#heroScan');
  let heroQX, heroQY, heroQRX, heroQRY;

  if (gsapReady && stReady) {
    if (!coarse && !red) {
      heroQX = gs.quickTo(heroInner, 'x', { duration: 0.9, ease: 'power3.out' });
      heroQY = gs.quickTo(heroInner, 'y', { duration: 0.9, ease: 'power3.out' });
      heroQRX = gs.quickTo(heroInner, 'rotateY', { duration: 1.1, ease: 'power3.out' });
      heroQRY = gs.quickTo(heroInner, 'rotateX', { duration: 1.1, ease: 'power3.out' });
      const heroSec = $('#hero');
      heroSec.addEventListener('mousemove', e => {
        const r = heroSec.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        heroQX(nx * 34); heroQY(ny * 18); heroQRX(nx * 10); heroQRY(-ny * 7);
      });
      heroSec.addEventListener('mouseleave', () => { heroQX(0); heroQY(0); heroQRX(0); heroQRY(0); });
      heroInner.addEventListener('pointerenter', () => gs.to(heroScan, { opacity: 1, duration: 0.45 }));
      heroInner.addEventListener('pointerleave', () => gs.to(heroScan, { opacity: 0, duration: 0.45 }));
    }

    gs.to('#hero .hero-copy', {
      yPercent: -26, opacity: 0.1, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gs.to('#heroInner', {
      yPercent: -20, rotate: 3, scale: 0.9, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gs.to('.hero-glow', {
      opacity: 0.25, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  function heroIntro() {
    if (red || !gsapReady) return;
    const tl = gs.timeline({ defaults: { ease: 'power4.out' } });
    tl.set(heroTitle, { yPercent: 115, opacity: 0 }, 0);
    tl.set('.hero-sub, .hero-ctas', { opacity: 0, y: 26 }, 0);
    tl.set('.kicker', { opacity: 0 }, 0);
    tl.set('#heroCan', { opacity: 0, y: 90, scale: 0.94 }, 0);

    tl.to('.kicker', { opacity: 1, duration: 0.7 }, 0.15);
    tl.to(heroTitle, { yPercent: 0, opacity: 1, duration: 1.25, stagger: 0.09 }, 0.2);
    tl.to('#heroCan', { opacity: 1, y: 0, scale: 1, duration: 1.35, ease: 'power3.out' }, 0.3);
    tl.to('.hero-sub', { opacity: 1, y: 0, duration: 0.8 }, 0.75);
    tl.to('.hero-ctas', { opacity: 1, y: 0, duration: 0.8 }, 0.88);

    ST && ST.refresh();
  }

  /* ---------------- manifesto ---------------- */
  if (gsapReady && stReady) {
    if (!red) {
      gs.fromTo('.mani-line .m-w', { yPercent: 112, opacity: 0 }, {
        yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: 'power4.out',
        scrollTrigger: { trigger: '#manifesto', start: 'top 70%' }
      });
      gs.to('#bigMark', {
        rotate: 180, scale: 1.25, ease: 'none',
        scrollTrigger: { trigger: '#manifesto', start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gs.to('.world-word', {
        xPercent: 8, ease: 'none',
        scrollTrigger: { trigger: '#world', start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gs.fromTo('#ctaMark', { scale: 0.86, rotate: -6 }, {
        scale: 1.12, rotate: 4, ease: 'none',
        scrollTrigger: { trigger: '#cta', start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gs.fromTo('#worldFrame', { y: 70, scale: 0.97 }, {
        y: -50, scale: 1, ease: 'none',
        scrollTrigger: { trigger: '#world', start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gs.fromTo('#dtCan', { y: 70 }, {
        y: -70, ease: 'none',
        scrollTrigger: { trigger: '#details', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
  }

  /* ---------------- marquees ---------------- */
  function driveMarquee(el, speed) {
    if (!el) return;
    let x = 0;
    const half = el.scrollWidth / 2;
    (function step() {
      if (!document.hidden && !red) {
        x -= speed;
        if (x <= -half) x += half;
        el.style.transform = 'translate3d(' + x + 'px,0,0)';
      }
      requestAnimationFrame(step);
    })();
  }
  if (!red) {
    driveMarquee($('#mq1'), 0.7);
    driveMarquee($('#mq2'), 1.05);
  }

  /* ---------------- reveal on view ---------------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      if (el.classList.contains('lab-row')) {
        const w = el.querySelector('.lab-word');
        if (w) scramble(w, w.textContent.trim(), 0.85);
      }
      if (el.classList.contains('hd')) {
        /* counter stroke glow pop only */
      }
      io.unobserve(el);
    });
  }, { threshold: 0.3, rootMargin: '0px 0px -6% 0px' });
  $$('.fade-up, .reveal-line, .dt-row, .lab-row').forEach(el => io.observe(el));

  /* ============================================================
     PRODUCT SHOWCASE — pinned cinematic scroller
     ============================================================ */
  const stage = $('#maStage');
  const maAmbWrap = $('#showcase');
  const maKick = $('#maKick');
  const maName = $('#maName');
  const maFlav = $('#maFlav');
  const maDsc = $('#maDsc');
  const maIdx = $('#maIdx');
  const maMax = $('#maMax');
  const maProg = $('#maProg');
  const maDots = $('#maDots');
  const dotBtns = [];
  const slides = [];

  if (maMax) maMax.textContent = pad2(N - 1);

  PRODUCTS.forEach((p, i) => {
    const d = document.createElement('div');
    d.className = 'ma-slide' + (i === 0 ? ' on' : '');
    d.innerHTML =
      '<div class="ma-inner">' +
      '<img src="' + p.img + '" alt="' + p.name + ' Monster can" loading="' + (i < 2 ? 'eager' : 'lazy') + '">' +
      '<span class="ma-scan"></span></div>';
    stage.appendChild(d);

    const btn = document.createElement('button');
    btn.className = i === 0 ? 'on' : '';
    btn.setAttribute('aria-label', 'Show ' + p.name);
    btn.innerHTML = '<i></i>';
    btn.addEventListener('click', () => jumpTo(i));
    maDots.appendChild(btn);
    dotBtns.push(btn);
    slides.push({ d, inner: d.querySelector('.ma-inner'), img: d.querySelector('img'), p, i });

    if (gsapReady && i !== 0) gs.set(d, { autoAlpha: 0, xPercent: -68, rotateY: -80, scale: 0.88, transformOrigin: '50% 60%' });
    else if (i !== 0) d.style.opacity = 0;
  });

  function setTint(p) {
    const bg = 'radial-gradient(58% 62% at 60% 42%, rgba(' + p.rgb + ',0.17) 0%, transparent 70%)';
    if (ambA.classList.contains('active')) { ambB.style.background = bg; ambB.classList.add('active'); ambA.classList.remove('active'); }
    else { ambA.style.background = bg; ambA.classList.add('active'); ambB.classList.remove('active'); }
  }
  function setTintHex(p) {
    document.documentElement.style.setProperty('--flav-amb', 'rgba(' + p.rgb + ',0.10)');
    document.documentElement.style.setProperty('--flav-strong', 'rgba(' + p.rgb + ',0.26)');
    document.documentElement.style.setProperty('--flav-glow', 'rgba(' + p.rgb + ',0.20)');
  }

  const ambA = $('#maAmbA'), ambB = $('#maAmbB');
  setTint(PRODUCTS[0]);

  function paintShowUI(i) {
    const p = PRODUCTS[i];
    maKick.textContent = 'CAN ' + pad2(i);
    maName.textContent = p.name;
    maName.style.fontSize = p.name.length > 10 ? 'clamp(44px, 7vw, 100px)' : '';
    maFlav.textContent = p.sub;
    maDsc.textContent = p.desc;
    maIdx.textContent = pad2(i);
    dotBtns.forEach((b, j) => b.classList.toggle('on', j === i));
    setTint(p);
    if (maProg) maProg.style.width = ((i / (N - 1)) * 100) + '%';
  }
  paintShowUI(0);

  /* scroll-driven master timeline */
  let stPin = null;
  let showIdx = 0;
  if (gsapReady && stReady && !red) {
    const tl = gs.timeline({
      defaults: { duration: 1, ease: 'power3.inOut' },
      scrollTrigger: {
        trigger: '#showcase',
        start: 'top top',
        end: () => '+=' + ((N - 1) * Math.max(innerHeight, 600)),
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: self => {
          const idx = Math.round(clamp(self.progress, 0, 1) * (N - 1));
          if (idx !== showIdx) { showIdx = idx; paintShowUI(idx); }
          if (maProg) maProg.style.width = (self.progress * 100) + '%';
        }
      }
    });
    stPin = tl.scrollTrigger;

    for (let i = 1; i < N; i++) {
      const prev = slides[i - 1], next = slides[i];
      const t0 = i - 1;

      tl.to(prev.d, { xPercent: 62, rotateY: 78, scale: 0.86, autoAlpha: 0, duration: 1, transformOrigin: '50% 60%' }, t0);

      tl.set(next.d, { xPercent: -68, rotateY: -78, scale: 0.88 }, t0);
      tl.to(next.d, { xPercent: 0, rotateY: 0, scale: 1, autoAlpha: 1, duration: 1, transformOrigin: '50% 60%' }, t0);

      /* text block */
      tl.to('#showcase .ma-right', { autoAlpha: 0, y: -26, duration: 0.42 }, t0);
      tl.fromTo('#showcase .ma-right', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5 }, t0 + 0.5);
    }

    stage.addEventListener('mousemove', e => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const cur = slides[uiIndex()];
      if (!cur) return;
      cur.img.style.transform = 'rotateY(' + (nx * 14) + 'deg) rotateX(' + (-ny * 9) + 'deg)';
      cur.img.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1)';
    });
    stage.addEventListener('mouseleave', () => {
      const cur = slides[uiIndex()];
      if (cur) { cur.img.style.transform = ''; cur.img.style.transition = 'transform .9s cubic-bezier(.22,1,.36,1)'; }
    });
  }

  function uiIndex() { return showIdx; }

  function jumpTo(i) {
    if (!stPin) return;
    const target = stPin.start + (i / (N - 1)) * (stPin.end - stPin.start);
    if (lenis) lenis.scrollTo(target, { duration: 1.15 });
    else window.scrollTo({ top: target, behavior: 'smooth' });
  }

  const prevBtn = $('#maPrev'), nextBtn = $('#maNext');
  if (prevBtn) prevBtn.addEventListener('click', () => jumpTo(clamp(uiIndex() - 1, 0, N - 1)));
  if (nextBtn) nextBtn.addEventListener('click', () => jumpTo(clamp(uiIndex() + 1, 0, N - 1)));

  /* ============================================================
     FLAVOUR LAB
     ============================================================ */
  const mixList = $('#mixList');
  const mixCanWrap = $('#mixCanWrap');
  const mixCan = $('#mixCan');
  const mixNameEl = $('#mixName');
  const mixItems = [];
  let mixCurrent = 0;
  let mixBusy = false;

  if (mixList) {
    PRODUCTS.forEach((p, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.className = 'mi' + (i === 0 ? ' on' : '');
      b.style.setProperty('--sw', 'rgb(' + p.rgb + ')');
      b.style.setProperty('--sw-glow', 'rgba(' + p.rgb + ',0.45)');
      b.setAttribute('data-cursor', 'btn');
      b.innerHTML =
        '<span class="mi-i">0' + (i + 1) + '</span>' +
        '<span class="mi-n"><i class="mi-sw"></i>' + p.name + '</span>' +
        '<span class="mi-t">' + p.sub + '</span>' +
        '<i class="mi-hover"></i>';
      li.appendChild(b);
      mixList.appendChild(li);
      mixItems.push(b);

      const activate = () => selectMix(i, true);
      if (coarse) b.addEventListener('click', activate);
      else {
        b.addEventListener('mouseenter', activate);
        b.addEventListener('click', () => mixCanWrap && bumpCan());
      }
      b.addEventListener('focus', () => selectMix(i, true));
    });
  }

  function bumpCan() {
    if (!gsapReady) return;
    gs.fromTo(mixCan, { scale: 1.06, y: -6 }, { scale: 1, y: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
  }

  function selectMix(i, force) {
    if (!mixCan) return;
    if (!force && i === mixCurrent) return;
    if (mixBusy) return;
    const p = PRODUCTS[i];
    const dir = i > mixCurrent ? 1 : -1;
    mixCurrent = i;
    mixItems.forEach((el, j) => el.classList.toggle('on', j === i));
    setTintHex(p);
    scramble(mixNameEl, p.name, 0.7);

    if (gsapReady) {
      mixBusy = true;
      gs.to(mixCan, {
        rotateY: dir * 78, x: dir * 30, opacity: 0, scale: 0.94,
        duration: 0.26, ease: 'power2.in', transformOrigin: '50% 55%',
        onComplete() {
          mixCan.src = p.img;
          gs.fromTo(mixCan,
            { rotateY: -dir * 68, x: -dir * 26, opacity: 0, scale: 0.96 },
            { rotateY: 0, x: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out',
              onComplete() { mixBusy = false; } });
        }
      });
    } else {
      mixCan.src = p.img;
    }
  }
  setTintHex(PRODUCTS[0]);

  /* tilt on the mix can */
  if (gsapReady && !coarse && !red && mixCanWrap) {
    const qx = gs.quickTo(mixCan, 'rotateY', { duration: 0.9, ease: 'power3.out' });
    const qy = gs.quickTo(mixCan, 'rotateX', { duration: 0.9, ease: 'power3.out' });
    mixCanWrap.addEventListener('mousemove', e => {
      const r = mixCanWrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      if (mixBusy) return;
      qx(nx * 20); qy(-ny * 12);
    });
    mixCanWrap.addEventListener('mouseleave', () => { if (!mixBusy) { qx(0); qy(0); } });
  }

  /* ---------------- magnetic buttons ---------------- */
  if (gsapReady && !coarse && !red) {
    $$('.mag').forEach(el => {
      const qx = gs.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const qy = gs.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        qx(e.clientX - r.left - r.width / 2, 0.32);
        qy(e.clientY - r.top - r.height / 2, 0.4);
      });
      el.addEventListener('mouseleave', () => { qx(0); qy(0); });
    });
  }

  /* ---------------- outro ---------------- */
  if (gsapReady && stReady && !red) {
    gs.fromTo('.cta-title', { y: 90, opacity: 0.2, scale: 0.96 }, {
      y: 0, opacity: 1, scale: 1, ease: 'none',
      scrollTrigger: { trigger: '#cta', start: 'top 80%', end: 'center center', scrub: true }
    });
  }

  /* ---------------- resize / refresh ---------------- */
  let rsTimer;
  window.addEventListener('resize', () => {
    clearTimeout(rsTimer);
    rsTimer = setTimeout(() => { sizeCanvas(); stReady && ST.refresh(); }, 200);
  }, { passive: true });
  window.addEventListener('load', () => { stReady && setTimeout(() => ST.refresh(), 150); });

})();
