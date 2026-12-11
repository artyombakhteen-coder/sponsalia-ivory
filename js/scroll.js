/**
 * Sponsalia Ivory — Smooth Scroll (Lenis), GSAP ScrollTrigger Reveals,
 * Sticky Slate Blue Header & Active Bottom Dock Tracking
 */
window.SponsaliaScroll = (function () {
  'use strict';

  let lenis = null;

  function initLenis() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof window.Lenis !== 'function') return;

    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2
    });

    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      }
      window.requestAnimationFrame(raf);
    }
  }

  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;

    if (lenis) {
      lenis.scrollTo(target, { offset: -58, duration: 1.05 });
    } else {
      const y = target.getBoundingClientRect().top + window.scrollY - 58;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  }

  function revealHero() {
    const items = document.querySelectorAll('[data-hero-stagger]');
    const dock = document.getElementById('floatingDock');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (window.gsap && !reduced) {
      window.gsap.to(items, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        delay: 0.12,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    } else {
      items.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }

    if (dock) {
      window.setTimeout(() => dock.classList.add('is-visible'), 650);
    }
  }

  function initRevealAnimations() {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!window.gsap || !window.ScrollTrigger || reduced) {
      els.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    window.gsap.registerPlugin(window.ScrollTrigger);

    els.forEach((el) => {
      window.gsap.fromTo(
        el,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true
          }
        }
      );
    });

    // 6-second safety-net fallback so no block ever remains stuck invisible
    window.setTimeout(() => {
      els.forEach((el) => {
        const computed = window.getComputedStyle(el);
        if (parseFloat(computed.opacity) < 0.2) {
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      });
    }, 6000);
  }

  function initStickyHeaderAndDock() {
    const header = document.getElementById('siteHeader');
    const hero = document.getElementById('hero');
    const dockLinks = Array.from(document.querySelectorAll('.dock-link[data-section]'));
    const trackedIds = ['hero', 'location', 'details', 'rsvp'];

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const heroH = hero ? hero.offsetHeight : 640;

      if (header) {
        header.classList.toggle('is-visible', scrollY > heroH * 0.55);
      }

      let activeId = 'hero';
      const probe = scrollY + window.innerHeight * 0.42;
      trackedIds.forEach((id) => {
        const sec = document.getElementById(id);
        if (sec && sec.offsetTop <= probe) {
          activeId = id;
        }
      });

      dockLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.section === activeId);
      });
    }

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    updateOnScroll();
  }

  function bindAnchorLinks() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        scrollToTarget(href);
      });
    });
  }

  function refresh() {
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  function init() {
    initLenis();
    initRevealAnimations();
    initStickyHeaderAndDock();
    bindAnchorLinks();
  }

  return { init, revealHero, refresh, scrollToTarget };
})();
