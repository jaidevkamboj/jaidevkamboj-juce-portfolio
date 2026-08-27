```javascript
/**
 * ============================================================================
 * JAIDEV KAMBOJ — AUDIO SOFTWARE ENGINEER PORTFOLIO
 * script.js — Production JavaScript
 *
 * Vanilla JavaScript / Zero Dependencies
 * Accessible / Defensive / Performance-conscious / Scalable
 * ============================================================================
 */

(() => {
  'use strict';

  /* ==========================================================================
     GLOBAL UTILITIES
     ========================================================================== */

  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const supportsIntersectionObserver =
    'IntersectionObserver' in window;

  const supportsAbortController =
    'AbortController' in window;

  /**
   * Run a function when DOM is ready.
   */
  function onReady(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn, {
        once: true
      });
    }
  }

  /**
   * Safely query one element.
   */
  function $(selector, parent = document) {
    return parent.querySelector(selector);
  }

  /**
   * Safely query multiple elements.
   */
  function $$(selector, parent = document) {
    return Array.from(parent.querySelectorAll(selector));
  }

  /**
   * Safely set an attribute.
   */
  function setAttr(element, name, value) {
    if (element) {
      element.setAttribute(name, value);
    }
  }

  /**
   * Smooth scroll to an element.
   */
  function scrollToElement(element) {
    if (!element) return;

    element.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
  }


  /* ==========================================================================
     MODULE: NAVBAR
     ========================================================================== */

  function initNavbar() {
    const navbar = $('#navbar');
    const toggle = $('#navToggle');
    const links = $('#navLinks');

    if (!navbar) return;

    /* ------------------------------------------------------------------------
       Scroll state
       ------------------------------------------------------------------------ */

    let ticking = false;

    const updateNavbar = () => {
      navbar.classList.toggle(
        'is-scrolled',
        window.scrollY > 8
      );

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateNavbar);
        ticking = true;
      }
    };

    updateNavbar();

    window.addEventListener('scroll', onScroll, {
      passive: true
    });


    /* ------------------------------------------------------------------------
       Mobile navigation
       ------------------------------------------------------------------------ */

    if (toggle && links) {
      const closeMenu = () => {
        links.classList.remove('is-open');

        setAttr(
          toggle,
          'aria-expanded',
          'false'
        );

        setAttr(
          toggle,
          'aria-label',
          'Open navigation menu'
        );
      };

      const openMenu = () => {
        links.classList.add('is-open');

        setAttr(
          toggle,
          'aria-expanded',
          'true'
        );

        setAttr(
          toggle,
          'aria-label',
          'Close navigation menu'
        );
      };

      toggle.addEventListener('click', () => {
        const isOpen =
          links.classList.contains('is-open');

        if (isOpen) {
          closeMenu();
        } else {
          openMenu();
        }
      });


      /* Close menu after navigation */

      $$('a[href]', links).forEach((anchor) => {
        anchor.addEventListener('click', () => {
          closeMenu();
        });
      });


      /* Close on Escape */

      document.addEventListener('keydown', (event) => {
        if (
          event.key === 'Escape' &&
          links.classList.contains('is-open')
        ) {
          closeMenu();
          toggle.focus();
        }
      });


      /* Close when clicking outside */

      document.addEventListener('click', (event) => {
        if (!links.classList.contains('is-open')) {
          return;
        }

        const target = event.target;

        if (
          !links.contains(target) &&
          !toggle.contains(target)
        ) {
          closeMenu();
        }
      });


      /* Close menu when viewport becomes desktop */

      window.addEventListener('resize', () => {
        if (window.innerWidth > 900) {
          closeMenu();
        }
      });
    }


    /* ------------------------------------------------------------------------
       Active section tracking
       ------------------------------------------------------------------------ */

    const navAnchors = $$('[data-nav]');

    if (!navAnchors.length) {
      return;
    }

    const sectionMap = new Map();

    navAnchors.forEach((anchor) => {
      const href = anchor.getAttribute('href');

      if (!href || !href.startsWith('#')) {
        return;
      }

      const id = href.slice(1);
      const section = document.getElementById(id);

      if (section) {
        sectionMap.set(id, {
          anchor,
          section
        });
      }
    });

    if (!sectionMap.size) {
      return;
    }


    const setActiveLink = (id) => {
      sectionMap.forEach(({ anchor }, sectionId) => {
        const active = sectionId === id;

        anchor.classList.toggle(
          'is-active',
          active
        );

        if (active) {
          setAttr(
            anchor,
            'aria-current',
            'page'
          );
        } else {
          anchor.removeAttribute('aria-current');
        }
      });
    };


    if (supportsIntersectionObserver) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleSections = entries
            .filter((entry) => entry.isIntersecting)
            .sort(
              (a, b) =>
                b.intersectionRatio -
                a.intersectionRatio
            );

          if (visibleSections.length) {
            setActiveLink(
              visibleSections[0].target.id
            );
          }
        },
        {
          rootMargin: '-25% 0px -60% 0px',
          threshold: [0, 0.1, 0.25, 0.5]
        }
      );

      sectionMap.forEach(({ section }) => {
        observer.observe(section);
      });
    }
  }


  /* ==========================================================================
     MODULE: SCROLL REVEAL
     ========================================================================== */

  function initScrollReveal() {
    const items = $$('.reveal');

    if (!items.length) {
      return;
    }

    /* Reduced motion / unsupported browsers */

    if (
      prefersReducedMotion ||
      !supportsIntersectionObserver
    ) {
      items.forEach((element) => {
        element.classList.add('is-visible');
        element.style.transitionDelay = '0s';
      });

      return;
    }


    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add('is-visible');

          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -10% 0px'
      }
    );


    /* Stagger only within the same parent */

    const siblingIndex = new Map();

    items.forEach((element) => {
      const parent = element.parentElement;

      if (!parent) {
        observer.observe(element);
        return;
      }

      const index =
        siblingIndex.get(parent) || 0;

      siblingIndex.set(
        parent,
        index + 1
      );

      element.style.transitionDelay =
        `${Math.min(index, 5) * 0.06}s`;

      observer.observe(element);
    });
  }


  /* ==========================================================================
     MODULE: BACK TO TOP
     ========================================================================== */

  function initBackToTop() {
    const button = $('#backToTop');

    if (!button) {
      return;
    }

    const updateVisibility = () => {
      const visible =
        window.scrollY > 420;

      button.classList.toggle(
        'is-visible',
        visible
      );

      setAttr(
        button,
        'aria-hidden',
        String(!visible)
      );
    };

    updateVisibility();

    window.addEventListener(
      'scroll',
      updateVisibility,
      { passive: true }
    );


    button.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion
          ? 'auto'
          : 'smooth'
      });
    });
  }


  /* ==========================================================================
     MODULE: FAQ ACCORDION
     ========================================================================== */

  function initFaqAccordion() {
    const triggers = $$('.faq-question');

    if (!triggers.length) {
      return;
    }


    const setPanelHeight = (
      panel,
      expanded
    ) => {
      if (!panel) return;

      panel.style.maxHeight = expanded
        ? `${panel.scrollHeight}px`
        : '0px';
    };


    const closeTrigger = (trigger) => {
      const panelId =
        trigger.getAttribute('aria-controls');

      const panel =
        panelId
          ? document.getElementById(panelId)
          : null;

      trigger.setAttribute(
        'aria-expanded',
        'false'
      );

      setPanelHeight(
        panel,
        false
      );
    };


    const openTrigger = (trigger) => {
      const panelId =
        trigger.getAttribute('aria-controls');

      const panel =
        panelId
          ? document.getElementById(panelId)
          : null;

      trigger.setAttribute(
        'aria-expanded',
        'true'
      );

      setPanelHeight(
        panel,
        true
      );
    };


    triggers.forEach((trigger) => {
      const panelId =
        trigger.getAttribute('aria-controls');

      const panel =
        panelId
          ? document.getElementById(panelId)
          : null;

      if (!panel) {
        return;
      }


      const initiallyExpanded =
        trigger.getAttribute(
          'aria-expanded'
        ) === 'true';

      setPanelHeight(
        panel,
        initiallyExpanded
      );


      trigger.addEventListener(
        'click',
        () => {
          const expanded =
            trigger.getAttribute(
              'aria-expanded'
            ) === 'true';


          /* Close every other question */

          triggers.forEach((other) => {
            if (other !== trigger) {
              closeTrigger(other);
            }
          });


          /* Toggle current */

          if (expanded) {
            closeTrigger(trigger);
          } else {
            openTrigger(trigger);
          }
        }
      );
    });


    /* Recalculate open panel */

    let resizeTimer = null;

    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(() => {
        const openTrigger =
          $('.faq-question[aria-expanded="true"]');

        if (!openTrigger) {
          return;
        }

        const panelId =
          openTrigger.getAttribute(
            'aria-controls'
          );

        const panel =
          panelId
            ? document.getElementById(panelId)
            : null;

        setPanelHeight(
          panel,
          true
        );
      }, 100);
    });
  }


  /* ==========================================================================
     MODULE: CONTACT FORM
     ========================================================================== */

  function initContactForm() {
    const form = $('#contactForm');

    if (!form) {
      return;
    }


    const statusBox = $('#formStatus');
    const submitButton = $('#submitBtn');


    /* ------------------------------------------------------------------------
       Form fields
       ------------------------------------------------------------------------ */

    const fields = [
      {
        input: $('#name', form),
        group: $('#nameGroup'),
        validate: (value) =>
          value.trim().length > 0
      },
      {
        input: $('#email', form),
        group: $('#emailGroup'),
        validate: (value) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            value.trim()
          )
      },
      {
        input: $('#message', form),
        group: $('#messageGroup'),
        validate: (value) =>
          value.trim().length > 0
      }
    ].filter(
      (field) =>
        field.input &&
        field.group
    );


    if (!fields.length) {
      return;
    }


    /* ------------------------------------------------------------------------
       Validation
       ------------------------------------------------------------------------ */

    const validateField = (field) => {
      const valid =
        field.validate(
          field.input.value
        );

      field.group.classList.toggle(
        'has-error',
        !valid
      );

      setAttr(
        field.input,
        'aria-invalid',
        String(!valid)
      );

      return valid;
    };


    fields.forEach((field) => {
      field.input.addEventListener(
        'blur',
        () => validateField(field)
      );

      field.input.addEventListener(
        'input',
        () => {
          if (
            field.group.classList.contains(
              'has-error'
            )
          ) {
            validateField(field);
          }
        }
      );
    });


    /* ------------------------------------------------------------------------
       Status message
       ------------------------------------------------------------------------ */

    const showStatus = (
      message,
      type
    ) => {
      if (!statusBox) {
        return;
      }

      statusBox.textContent = message;

      statusBox.className =
        `form-status is-visible is-${type}`;

      setAttr(
        statusBox,
        'role',
        type === 'error'
          ? 'alert'
          : 'status'
      );
    };


    /* ------------------------------------------------------------------------
       Submit
       ------------------------------------------------------------------------ */

    form.addEventListener(
      'submit',
      async (event) => {
        event.preventDefault();


        /* Honeypot */

        const honeypot =
          $('#_gotcha', form);

        if (
          honeypot &&
          honeypot.value.trim()
        ) {
          return;
        }


        /* Validate */

        const invalidField =
          fields.find(
            (field) =>
              !validateField(field)
          );

        if (invalidField) {
          showStatus(
            'Please fix the highlighted fields and try again.',
            'error'
          );

          invalidField.input.focus();

          return;
        }


        /* Prevent duplicate submissions */

        if (
          submitButton &&
          submitButton.disabled
        ) {
          return;
        }


        const originalLabel =
          submitButton
            ? submitButton.innerHTML
            : 'Send Message';


        if (submitButton) {
          submitButton.disabled = true;
          submitButton.setAttribute(
            'aria-busy',
            'true'
          );
          submitButton.innerHTML =
            'Sending…';
        }


        /* Timeout */

        let controller = null;
        let timeoutId = null;

        if (supportsAbortController) {
          controller =
            new AbortController();

          timeoutId =
            window.setTimeout(
              () => controller.abort(),
              15000
            );
        }


        try {
          const fetchOptions = {
            method: 'POST',
            body: new FormData(form),
            headers: {
              Accept: 'application/json'
            }
          };

          if (controller) {
            fetchOptions.signal =
              controller.signal;
          }


          const response =
            await fetch(
              form.action,
              fetchOptions
            );


          if (response.ok) {
            showStatus(
              "Thanks — your message has been sent. I'll get back to you soon.",
              'success'
            );

            form.reset();

            fields.forEach(
              (field) => {
                field.group.classList.remove(
                  'has-error'
                );

                field.input.setAttribute(
                  'aria-invalid',
                  'false'
                );
              }
            );
          } else {
            showStatus(
              'Something went wrong sending your message. Please email jaidevkamboj4g@gmail.com directly.',
              'error'
            );
          }
        } catch (error) {
          if (
            error &&
            error.name === 'AbortError'
          ) {
            showStatus(
              'The request timed out. Please check your connection and try again.',
              'error'
            );
          } else {
            showStatus(
              'Network error — please check your connection and try again.',
              'error'
            );
          }
        } finally {
          if (timeoutId) {
            window.clearTimeout(
              timeoutId
            );
          }

          if (submitButton) {
            submitButton.disabled = false;

            submitButton.removeAttribute(
              'aria-busy'
            );

            submitButton.innerHTML =
              originalLabel;
          }
        }
      }
    );
  }


  /* ==========================================================================
     MODULE: FOOTER YEAR
     ========================================================================== */

  function initFooterYear() {
    const yearElement = $('#yr');

    if (!yearElement) {
      return;
    }

    yearElement.textContent =
      String(new Date().getFullYear());
  }


  /* ==========================================================================
     MODULE: SMOOTH SCROLL
     ========================================================================== */

  function initSmoothScroll() {
    const supportsCssSmoothScroll =
      'scrollBehavior' in
      document.documentElement.style;

    if (supportsCssSmoothScroll) {
      return;
    }


    $$('a[href^="#"]').forEach(
      (anchor) => {
        anchor.addEventListener(
          'click',
          (event) => {
            const targetId =
              anchor.getAttribute(
                'href'
              );

            if (
              !targetId ||
              targetId === '#'
            ) {
              return;
            }


            let target = null;

            try {
              target =
                document.querySelector(
                  targetId
                );
            } catch {
              return;
            }


            if (!target) {
              return;
            }


            event.preventDefault();

            target.scrollIntoView();
          }
        );
      }
    );
  }


  /* ==========================================================================
     MODULE: EXTERNAL LINKS
     ========================================================================== */

  function initExternalLinks() {
    $$('a[href^="http"]').forEach(
      (anchor) => {
        try {
          const url =
            new URL(
              anchor.href,
              window.location.href
            );

          if (
            url.origin !==
            window.location.origin
          ) {
            anchor.setAttribute(
              'rel',
              anchor.getAttribute('rel')
                ? `${anchor.getAttribute('rel')} noopener noreferrer`
                : 'noopener noreferrer'
            );
          }
        } catch {
          /* Ignore malformed URLs */
        }
      }
    );
  }


  /* ==========================================================================
     MODULE: PAGE VISIBILITY
     ========================================================================== */

  function initPageVisibility() {
    document.addEventListener(
      'visibilitychange',
      () => {
        if (
          document.visibilityState ===
          'hidden'
        ) {
          document.documentElement
            .classList.add(
              'page-hidden'
            );
        } else {
          document.documentElement
            .classList.remove(
              'page-hidden'
            );
        }
      }
    );
  }


  /* ==========================================================================
     BOOT
     ========================================================================== */

  onReady(() => {
    initNavbar();
    initScrollReveal();
    initBackToTop();
    initFaqAccordion();
    initContactForm();
    initFooterYear();
    initSmoothScroll();
    initExternalLinks();
    initPageVisibility();
  });

})();
```
