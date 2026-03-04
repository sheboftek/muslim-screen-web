/* ============================================
   Muslim Screen — main.js
   Stars canvas, nav, FAQ accordion, i18n engine
   ============================================ */

(function () {
  'use strict';

  var RTL_LANGS = ['ar', 'ur'];
  var LANG_KEY = 'ms_lang';

  // ── Starry Background Canvas ──────────────────────

  function initStars() {
    var canvas = document.getElementById('stars-canvas');
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    var stars = [];
    var STAR_COUNT = 60;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function createStars() {
      stars = [];
      for (var i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 1.5 + 0.3,
          alpha: Math.random() * 0.6 + 0.2,
          speed: Math.random() * 0.005 + 0.002,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function drawBackground() {
      var gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#0B0B1A');
      gradient.addColorStop(0.5, '#101028');
      gradient.addColorStop(1, '#0E0E20');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function drawStars(time) {
      stars.forEach(function (star) {
        var twinkle = Math.sin(time * star.speed + star.phase) * 0.3 + 0.7;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, ' + star.alpha * twinkle + ')';
        ctx.fill();
      });
    }

    function animate(time) {
      drawBackground();
      drawStars(time);
      requestAnimationFrame(animate);
    }

    resize();
    createStars();
    requestAnimationFrame(animate);

    window.addEventListener('resize', function () {
      resize();
      createStars();
    });
  }

  // ── Sticky Nav ────────────────────────────────────

  function initNav() {
    var nav = document.querySelector('.nav');
    if (!nav) return;

    window.addEventListener('scroll', function () {
      if (window.scrollY > 40) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    });

    // Mobile toggle
    var toggle = document.querySelector('.nav-mobile-toggle');
    var links = document.querySelector('.nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', function () {
        var isOpen = links.classList.toggle('open');
        toggle.setAttribute('aria-expanded', isOpen);
        toggle.innerHTML = isOpen ? '&#x2715;' : '&#9776;';
      });

      links.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          links.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.innerHTML = '&#9776;';
        });
      });
    }
  }

  // ── FAQ Accordion ─────────────────────────────────

  function initFAQ() {
    document.querySelectorAll('.faq-question').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.faq-item');
        var isActive = item.classList.contains('active');

        document.querySelectorAll('.faq-item.active').forEach(function (open) {
          open.classList.remove('active');
          open.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        });

        if (!isActive) {
          item.classList.add('active');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // ── Scroll Fade-In ────────────────────────────────

  function initFadeIn() {
    var elements = document.querySelectorAll('.fade-in');
    if (!elements.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  // ── Detect initial language ───────────────────────

  function detectLang() {
    // 1. URL param
    var urlLang = new URLSearchParams(window.location.search).get('lang');
    if (urlLang) return urlLang;
    // 2. Stored preference
    try {
      var stored = localStorage.getItem(LANG_KEY);
      if (stored) return stored;
    } catch (e) { /* ignore */ }
    // 3. Browser language
    var bl = (navigator.language || '').slice(0, 2);
    var supported = ['en','ar','de','es','fr','id','ms','tr','ur'];
    if (supported.indexOf(bl) !== -1) return bl;
    return 'en';
  }

  // ── Global i18n Engine (data-i18n attributes) ─────

  function applyGlobalI18n(lang) {
    var t = window.globalTranslations;
    if (!t || !t[lang]) lang = 'en';
    var dict = t[lang];

    // Apply text content
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    // Apply innerHTML (for hero title with <br/><span>)
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      if (dict[key] !== undefined) {
        el.innerHTML = dict[key];
      }
    });

    // RTL
    var rtl = RTL_LANGS.indexOf(lang) !== -1;
    document.documentElement.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);

    // Store preference
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
  }

  // ── Legal Page Language Switcher (Privacy/Terms) ──

  function applyLegalI18n(lang) {
    var translations =
      window.privacyTranslations || window.termsTranslations || null;
    if (!translations) return;

    var data = translations[lang] || translations['en'];
    var contentEl = document.getElementById('legal-body');
    if (contentEl && data.html) {
      contentEl.innerHTML = data.html;
      var rtl = RTL_LANGS.indexOf(lang) !== -1;
      contentEl.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    }

    var titleEl = document.getElementById('legal-title');
    if (titleEl && data.title) titleEl.textContent = data.title;

    var updatedEl = document.getElementById('legal-updated');
    if (updatedEl && data.updated) updatedEl.textContent = data.updated;
  }

  // ── Language Switcher Init ────────────────────────

  function initLanguageSwitcher() {
    var select = document.getElementById('lang-select');
    if (!select) return;

    var initialLang = detectLang();
    select.value = initialLang;

    // Apply on load
    if (window.globalTranslations) applyGlobalI18n(initialLang);
    if (window.privacyTranslations || window.termsTranslations) applyLegalI18n(initialLang);

    select.addEventListener('change', function () {
      var lang = select.value;
      if (window.globalTranslations) applyGlobalI18n(lang);
      if (window.privacyTranslations || window.termsTranslations) applyLegalI18n(lang);

      // Update URL param
      var url = new URL(window.location);
      url.searchParams.set('lang', lang);
      window.history.replaceState({}, '', url);
    });
  }

  // ── Smooth Scroll ─────────────────────────────────

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var targetId = this.getAttribute('href');
        if (targetId === '#') return;
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ── Init ──────────────────────────────────────────

  document.addEventListener('DOMContentLoaded', function () {
    initStars();
    initNav();
    initFAQ();
    initFadeIn();
    initLanguageSwitcher();
    initSmoothScroll();
  });
})();
