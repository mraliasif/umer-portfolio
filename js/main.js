(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- footer year ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- hero intro ---------- */
  const ready = () => document.body.classList.add('is-ready');
  requestAnimationFrame(() => requestAnimationFrame(ready));

  /* ---------- typed role ---------- */
  (function typed() {
    const node = $('.typed__text');
    if (!node) return;
    let words;
    try { words = JSON.parse(node.dataset.words); } catch (e) { return; }
    if (reduceMotion || !words || words.length < 2) return;

    let w = 0, i = words[0].length, deleting = true;
    const tick = () => {
      const word = words[w];
      i += deleting ? -1 : 1;
      node.textContent = word.slice(0, i);
      let delay = deleting ? 38 : 78;
      if (!deleting && i === word.length) { deleting = true; delay = 2100; }
      else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 320; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 3200);
  })();

  /* ---------- scroll: progress bar, nav state, timeline rail ---------- */
  const bar = $('.progress__bar');
  const nav = $('.nav');
  const matters = $('#matters');
  const rail = matters && $('.matters__rail span', matters);
  let ticking = false;

  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    if (nav) nav.classList.toggle('is-scrolled', y > 24);
    if (rail) {
      const r = matters.getBoundingClientRect();
      const p = (window.innerHeight * 0.72 - r.top) / r.height;
      rail.style.transform = `scaleY(${Math.max(0, Math.min(1, p))})`;
    }
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- mobile menu ---------- */
  const toggle = $('.nav__toggle');
  const links = $('#nav-links');
  if (toggle && links) {
    const setOpen = (open) => {
      links.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setOpen(!links.classList.contains('is-open')));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  /* ---------- active nav link ---------- */
  const navLinks = $$('.nav__links a[href^="#"]');
  const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove('is-active'));
        const link = byId.get(entry.target.id);
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => spy.observe(s));
  }

  /* ---------- counters ---------- */
  const runCounter = (node) => {
    const target = Number(node.dataset.count);
    const comma = node.dataset.format === 'comma';
    const fmt = (n) => (comma ? n.toLocaleString('en-US') : String(n));
    if (reduceMotion || !Number.isFinite(target)) { node.textContent = fmt(target); return; }
    const dur = 1600;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      node.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    node.textContent = fmt(0);
    requestAnimationFrame(step);
  };

  /* ---------- reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        $$('[data-count]', entry.target).forEach(runCounter);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((r) => io.observe(r));
  } else {
    reveals.forEach((r) => r.classList.add('in'));
  }
})();
