/**
 * ============================================================================
 * JAIDEV KAMBOJ — AUDIO SOFTWARE ENGINEER PORTFOLIO
 * script.js — Production JavaScript (vanilla, zero dependencies)
 *
 * Architecture: small, independent modules, each initialised once on
 * DOMContentLoaded. Every module guards its own DOM lookups so the file
 * never throws if a section is removed/edited later — important for a
 * site that's expected to grow (scalable, future-proof structure).
 * ============================================================================
 */

(() => {
  'use strict';

  /* --------------------------------------------------------------------
     Utility: run fn once DOM is ready
  -------------------------------------------------------------------- */
  function onReady(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------
     Module: Navbar — scroll shadow, mobile drawer, active-link tracking
  -------------------------------------------------------------------- */
  function initNavbar() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (!navbar) return;

    // Scrolled state (adds background + border once the page scrolls)
    const onScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Mobile menu toggle
    if (toggle && links) {
      toggle.addEventListener('click', () => {
        const isOpen = links.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
      });

      // Close the drawer after a link is tapped (mobile UX)
      links.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          links.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });

      // Close drawer on Escape for keyboard users
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && links.classList.contains('is-open')) {
          links.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      });
    }

    // Active-link highlighting driven by IntersectionObserver
    const navAnchors = Array.from(document.querySelectorAll('[data-nav]'));
    const sections = navAnchors
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    if (sections.length && 'IntersectionObserver' in window) {
      const byId = new Map(navAnchors.map((a) => [a.getAttribute('href').slice(1), a]));
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              navAnchors.forEach((a) => a.classList.remove('is-active'));
              const link = byId.get(entry.target.id);
              if (link) link.classList.add('is-active');
            }
          });
        },
        { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
      );
      sections.forEach((s) => observer.observe(s));
    }
  }

  /* --------------------------------------------------------------------
     Module: Scroll reveal — fades/raises .reveal elements into place
  -------------------------------------------------------------------- */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -10% 0px' }
    );

    // Stagger siblings within their own parent (not a global page-wide
    // index), so items deep in the page don't inherit a huge, unrelated
    // delay from unrelated earlier sections.
    const siblingIndex = new Map();
    items.forEach((el) => {
      const parent = el.parentElement;
      const idx = siblingIndex.get(parent) || 0;
      siblingIndex.set(parent, idx + 1);
      el.style.transitionDelay = `${Math.min(idx, 5) * 0.06}s`;
      observer.observe(el);
    });
  }

  /* --------------------------------------------------------------------
     Module: Back-to-top button
  -------------------------------------------------------------------- */
  function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;

    const onScroll = () => btn.classList.toggle('is-visible', window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* --------------------------------------------------------------------
     Module: FAQ accordion — accessible, single-open, no framework JS
  -------------------------------------------------------------------- */
  function initFaqAccordion() {
    const triggers = document.querySelectorAll('.faq-question');
    if (!triggers.length) return;

    function setPanelHeight(panel, expanded) {
      if (expanded) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = '0px';
      }
    }

    triggers.forEach((trigger) => {
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      if (!panel) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      setPanelHeight(panel, isExpanded);

      trigger.addEventListener('click', () => {
        const nowExpanded = trigger.getAttribute('aria-expanded') !== 'true';

        // Close all other panels (single-open accordion)
        triggers.forEach((t) => {
          if (t !== trigger) {
            t.setAttribute('aria-expanded', 'false');
            const p = document.getElementById(t.getAttribute('aria-controls'));
            if (p) setPanelHeight(p, false);
          }
        });

        trigger.setAttribute('aria-expanded', String(nowExpanded));
        setPanelHeight(panel, nowExpanded);
      });
    });

    // Recalculate open panel height on resize (font/line-wrap changes)
    window.addEventListener('resize', () => {
      const openTrigger = document.querySelector('.faq-question[aria-expanded="true"]');
      if (!openTrigger) return;
      const panel = document.getElementById(openTrigger.getAttribute('aria-controls'));
      if (panel) setPanelHeight(panel, true);
    });
  }

  /* --------------------------------------------------------------------
     Module: Contact form — client-side validation + Formspree submission
     via fetch, so the user gets inline feedback without leaving the page.
  -------------------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const statusBox = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');

    const fields = [
      { input: form.querySelector('#name'), group: document.getElementById('nameGroup'), validate: (v) => v.trim().length > 0 },
      { input: form.querySelector('#email'), group: document.getElementById('emailGroup'), validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
      { input: form.querySelector('#message'), group: document.getElementById('messageGroup'), validate: (v) => v.trim().length > 0 },
    ];

    function validateField(field) {
      const valid = field.validate(field.input.value);
      field.group.classList.toggle('has-error', !valid);
      return valid;
    }

    fields.forEach((field) => {
      field.input.addEventListener('blur', () => validateField(field));
      field.input.addEventListener('input', () => {
        if (field.group.classList.contains('has-error')) validateField(field);
      });
    });

    function showStatus(message, type) {
      statusBox.textContent = message;
      statusBox.className = `form-status is-visible is-${type}`;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Honeypot check — if filled, silently drop (likely a bot)
      const honeypot = form.querySelector('#_gotcha');
      if (honeypot && honeypot.value) return;

      const allValid = fields.map(validateField).every(Boolean);
      if (!allValid) {
        showStatus('Please fix the highlighted fields and try again.', 'error');
        fields.find((f) => f.group.classList.contains('has-error'))?.input.focus();
        return;
      }

      const originalLabel = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending…';

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });

        if (response.ok) {
          showStatus("Thanks — your message has been sent. I'll get back to you soon.", 'success');
          form.reset();
        } else {
          showStatus('Something went wrong sending your message. Please email jaidevkamboj4g@gmail.com directly.', 'error');
        }
      } catch (err) {
        showStatus('Network error — please check your connection and try again.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalLabel;
      }
    });
  }

  /* --------------------------------------------------------------------
     Module: Footer year — keeps copyright current with zero maintenance
  -------------------------------------------------------------------- */
  function initFooterYear() {
    const el = document.getElementById('yr');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* --------------------------------------------------------------------
     Module: Smooth-scroll polyfill fallback for older browsers
     (modern browsers honour `html { scroll-behavior: smooth }` already;
     this only kicks in where that CSS property is unsupported)
  -------------------------------------------------------------------- */
  function initSmoothScrollFallback() {
    const supportsCss = 'scrollBehavior' in document.documentElement.style;
    if (supportsCss || prefersReducedMotion) return;

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const target = document.querySelector(targetId);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* --------------------------------------------------------------------
     Boot
  -------------------------------------------------------------------- */
  onReady(() => {
    initNavbar();
    initScrollReveal();
    initBackToTop();
    initFaqAccordion();
    initContactForm();
    initFooterYear();
    initSmoothScrollFallback();
  });
})();
