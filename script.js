// script.js — Zuzana Vlastníková one-pager
(function () {
  'use strict';
  var root = document.documentElement;

  /* ── Language ─────────────────────────────────────────────── */
  var LANG_KEY = 'zuzka-lang';
  function setLang(lang) {
    if (lang !== 'cs' && lang !== 'en') lang = 'cs';
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang === 'cs' ? 'cs' : 'en');
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }
  window.zuzkaSetLang = setLang;
  try {
    var saved = localStorage.getItem(LANG_KEY);
    if (saved) setLang(saved);
  } catch (e) {}
  document.querySelectorAll('.lang button[data-set]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set')); });
  });

  /* ── Sticky nav shadow ────────────────────────────────────── */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (window.scrollY > 8) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Mobile menu ──────────────────────────────────────────── */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ── Credentials expander ─────────────────────────────────── */
  var credToggle = document.getElementById('credToggle');
  var cred = document.getElementById('cred');
  if (credToggle && cred) {
    credToggle.addEventListener('click', function () {
      var open = cred.getAttribute('data-open') !== 'true';
      cred.setAttribute('data-open', open ? 'true' : 'false');
      credToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ── Packages: single global plan toggle ─────────────────── */
  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Kč';
  }
  var globalCb = document.getElementById('globalPlanCb');
  var tiers = document.querySelectorAll('.tier');

  function updateTierTotals() {
    var on = globalCb && globalCb.checked;
    tiers.forEach(function (tier) {
      var base = parseInt(tier.getAttribute('data-month'), 10) || 0;
      var addon = parseInt(tier.getAttribute('data-addon'), 10) || 0;
      var totalEl = tier.querySelector('.tier-month .total');
      if (totalEl) totalEl.textContent = fmt(base + (on ? addon : 0));
    });
  }
  if (globalCb) {
    globalCb.addEventListener('change', updateTierTotals);
    updateTierTotals();
  } else {
    // Fallback: initialize totals without toggle
    tiers.forEach(function (tier) {
      var base = parseInt(tier.getAttribute('data-month'), 10) || 0;
      var totalEl = tier.querySelector('.tier-month .total');
      if (totalEl) totalEl.textContent = fmt(base);
    });
  }

  /* ── Contact form ─────────────────────────────────────────── */
  var form = document.getElementById('contactForm');
  var formOk = document.getElementById('formOk');
  if (form && formOk) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#f-name');
      var email = form.querySelector('#f-email');
      if (name && !name.value.trim()) { name.focus(); return; }
      if (email && !email.value.trim()) { email.focus(); return; }
      formOk.classList.add('show');
      form.querySelectorAll('input, textarea, button').forEach(function (el) { el.blur(); });
    });
  }

  /* ── Footer year ──────────────────────────────────────────── */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Floating petals — page background, scroll with content ── */
  (function initPetals() {
    var layer = document.getElementById('petals');
    if (!layer) return;

    // [x%, y%, sizePx, type, color, opacity, rotDeg, durS, delayS, animClass, scrollSpeed]
    // scrollSpeed: 0 = none, positive = lags behind scroll, negative = counter-scroll
    var defs = [
      // Hero area (~0-12%)
      [4,   2,  72, 'petal', 'rose', 0.22, -18, 22,  0,   'sway',  0.10],
      [88,  4,  44, 'petal', 'ink',  0.09,  8,  19,  -3,  'bob',   0],
      [22,  7,  42, 'seed',  'rose', 0.20, 22,  26,  -6,  'sway',  -0.08],
      [72,  10, 58, 'petal', 'rose', 0.19, -8,  24,  -9,  'bob',   0.12],
      [50,  5,  32, 'seed',  'rose', 0.16, 15,  20,  -12, 'sway',  0],
      [15,  11, 28, 'petal', 'rose', 0.14, 40,  17,  -4,  'bob',   -0.06],
      [82,  8,  50, 'seed',  'rose', 0.17, -30, 23,  -8,  'sway',  0.09],
      // Work / cards area (~12-28%)
      [6,   14, 54, 'seed',  'rose', 0.18, -12, 28,  -5,  'bob',   0.11],
      [92,  16, 30, 'petal', 'rose', 0.15, 35,  18,  -14, 'sway',  0],
      [36,  20, 70, 'petal', 'rose', 0.22, 26,  30,  -2,  'bob',   -0.09],
      [78,  23, 36, 'seed',  'rose', 0.17, -5,  22,  -8,  'sway',  0.07],
      [55,  26, 48, 'petal', 'ink',  0.07, -22, 17,  -11, 'bob',   0],
      [28,  18, 26, 'petal', 'rose', 0.13, 12,  21,  -7,  'sway',  0.13],
      [65,  13, 60, 'seed',  'rose', 0.20, -35, 29,  -3,  'bob',   -0.07],
      // About area (~28-44%)
      [3,   30, 62, 'petal', 'rose', 0.20, -18, 26,  -4,  'sway',  0.10],
      [94,  33, 42, 'seed',  'rose', 0.18, 42,  24,  -7,  'bob',   0],
      [20,  36, 28, 'petal', 'rose', 0.14, 10,  19,  -13, 'sway',  -0.08],
      [66,  39, 78, 'petal', 'rose', 0.24, -30, 32,  -1,  'bob',   0.13],
      [45,  42, 36, 'seed',  'rose', 0.16, 18,  21,  -10, 'sway',  0],
      [82,  31, 24, 'petal', 'rose', 0.12, -45, 16,  -5,  'bob',   0.06],
      [12,  43, 48, 'seed',  'rose', 0.17, 28,  25,  -9,  'sway',  -0.10],
      // How it works (~44-58%)
      [8,   46, 52, 'seed',  'rose', 0.19, -10, 27,  -3,  'bob',   0.08],
      [90,  49, 66, 'petal', 'rose', 0.23,  5,  29,  -6,  'sway',  0],
      [30,  53, 32, 'petal', 'ink',  0.08, -38, 16,  -9,  'bob',   -0.07],
      [75,  56, 54, 'petal', 'rose', 0.18, 32,  25,  -13, 'sway',  0.11],
      [52,  59, 40, 'seed',  'rose', 0.15,  0,  20,  -5,  'bob',   0],
      [40,  47, 22, 'seed',  'rose', 0.12, 20,  18,  -11, 'sway',  0.09],
      [62,  45, 44, 'petal', 'rose', 0.16, -15, 23,  -2,  'bob',   -0.12],
      // Packages (~58-74%)
      [5,   62, 46, 'petal', 'rose', 0.20, -15, 23,  -8,  'sway',  0.08],
      [96,  65, 38, 'seed',  'rose', 0.17, 28,  19,  -11, 'bob',   0],
      [40,  68, 72, 'petal', 'rose', 0.25, -6,  31,  -2,  'sway',  0.13],
      [82,  71, 30, 'petal', 'ink',  0.07, -42, 18,  -7,  'bob',   -0.07],
      [60,  74, 56, 'seed',  'rose', 0.18, 14,  26,  -4,  'sway',  0],
      [22,  66, 34, 'petal', 'rose', 0.15, -28, 22,  -10, 'bob',   0.10],
      [73,  63, 50, 'seed',  'rose', 0.19, 36,  27,  -6,  'sway',  -0.09],
      // Testimonials / Contact (~74-90%)
      [2,   76, 68, 'petal', 'rose', 0.21, -20, 24,  -10, 'bob',   0.09],
      [94,  79, 44, 'seed',  'rose', 0.19, 38,  21,  -3,  'sway',  0],
      [25,  82, 34, 'petal', 'rose', 0.15, 12,  17,  -14, 'bob',   -0.08],
      [70,  85, 60, 'petal', 'rose', 0.22, -25, 28,  -6,  'sway',  0.11],
      [48,  88, 38, 'seed',  'rose', 0.17, -2,  22,  -9,  'bob',   0],
      [14,  80, 26, 'petal', 'rose', 0.13, 42,  19,  -5,  'sway',  0.07],
      [58,  77, 54, 'seed',  'rose', 0.20, -18, 25,  -12, 'bob',   -0.10],
      // Footer area (~90-100%)
      [10,  91, 48, 'petal', 'rose', 0.20, 16,  25,  -5,  'sway',  0.08],
      [88,  94, 32, 'seed',  'rose', 0.16, -35, 20,  -12, 'bob',   0],
      [55,  92, 56, 'petal', 'ink',  0.06,  8,  19,  -8,  'sway',  -0.06],
      [35,  96, 40, 'seed',  'rose', 0.18, 22,  24,  -3,  'bob',   0.09],
      [75,  98, 28, 'petal', 'rose', 0.14, -12, 21,  -7,  'sway',  0],
    ];

    var parallaxEls = [];

    defs.forEach(function (d) {
      var wrap = document.createElement('div');
      wrap.className = 'petal ' + d[9];
      wrap.style.cssText = '--x:' + d[0] + '%;--y:' + d[1] + '%;--w:' + d[2] +
        'px;--op:' + d[5] + ';--rot:' + d[6] + 'deg;--dur:' + d[7] +
        's;--delay:-' + Math.abs(d[8]) + 's;';
      var speed = d[10] || 0;
      if (speed !== 0) {
        wrap.dataset.speed = speed;
        parallaxEls.push(wrap);
      }
      var color = d[4] === 'ink' ? 'var(--ink)' : 'var(--rose)';
      var symbol = d[3] === 'seed' ? 'zz-seed' : 'zz-petal';
      wrap.innerHTML = '<svg viewBox="0 0 240 240" style="color:' + color + '">' +
        '<use href="#' + symbol + '" class="m-solid"/></svg>';
      layer.appendChild(wrap);
    });

    /* Scroll parallax — only on petals with data-speed set */
    if (parallaxEls.length) {
      var ticking = false;
      function applyParallax() {
        var sy = window.scrollY || 0;
        parallaxEls.forEach(function (el) {
          var sp = parseFloat(el.dataset.speed) || 0;
          el.style.transform = 'translateY(' + (sy * sp).toFixed(1) + 'px)';
        });
        ticking = false;
      }
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(applyParallax); }
      }, { passive: true });
      applyParallax();
    }
  })();

  /* ── Typewriter on hero h1 ────────────────────────────────── */
  (function initTypewriter() {
    var h1 = document.querySelector('.hero h1');
    if (!h1) return;
    var lang = root.getAttribute('data-lang') || 'cs';
    var activeSpan = h1.querySelector('[data-l="' + lang + '"]');
    if (!activeSpan) return;
    var em = activeSpan.querySelector('.em');
    // Find first text node with content
    var textNode = null;
    activeSpan.childNodes.forEach(function (n) {
      if (!textNode && n.nodeType === 3 && n.textContent.trim()) textNode = n;
    });
    if (!textNode || !em) return;

    var fullText = textNode.textContent;
    textNode.textContent = '';
    em.style.opacity = '0';
    em.style.transition = 'opacity 1s ease';

    var cursor = document.createElement('span');
    cursor.className = 'tw-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    activeSpan.insertBefore(cursor, em);

    var i = 0;
    function typeNext() {
      if (i < fullText.length) {
        textNode.textContent = fullText.slice(0, ++i);
        var delay = fullText[i - 1] === '.' ? 280 : 55 + Math.random() * 35;
        setTimeout(typeNext, delay);
      } else {
        setTimeout(function () {
          cursor.remove();
          em.style.opacity = '1';
        }, 200);
      }
    }
    setTimeout(typeNext, 700);
  })();

  /* ── Reveal on scroll (IntersectionObserver) ──────────────── */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));

  // Safety net: if rAF never fires (throttled context), show everything
  var framesLive = false;
  requestAnimationFrame(function () { framesLive = true; });
  setTimeout(function () {
    if (!framesLive) {
      reveals.forEach(function (el) { el.style.transition = 'none'; el.classList.add('in'); });
    }
  }, 600);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
})();
