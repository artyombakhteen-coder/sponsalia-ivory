/**
 * Sponsalia Ivory — Smooth Scroll (Lenis), Couture GSAP ScrollTrigger Choreography,
 * Hero Sun Motes, Baroque Lace Draw-In, Scroll-Drawn Timeline, Calendar Heart Draw,
 * Sticky Slate Blue Header & Silk Reading Progress Bar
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

  function populateHeroMotes() {
    const container = document.getElementById('heroMotes');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!container || reduced || container.childElementCount > 0) return;

    const specs = [
      { left: 10, size: 4, dur: 13, delay: -2, drift: 16, op: 0.52 },
      { left: 22, size: 5, dur: 16, delay: -7, drift: -18, op: 0.62 },
      { left: 34, size: 3.5, dur: 11, delay: -4, drift: 14, op: 0.45 },
      { left: 48, size: 5.5, dur: 18, delay: -10, drift: -14, op: 0.58 },
      { left: 60, size: 4, dur: 14, delay: -1, drift: 22, op: 0.5 },
      { left: 72, size: 6, dur: 17, delay: -8, drift: -20, op: 0.66 },
      { left: 83, size: 3.5, dur: 12, delay: -5, drift: 12, op: 0.46 },
      { left: 91, size: 4.5, dur: 15, delay: -11, drift: -16, op: 0.55 },
      { left: 28, size: 3, dur: 19, delay: -13, drift: 20, op: 0.42 },
      { left: 66, size: 4.5, dur: 13.5, delay: -6, drift: -12, op: 0.54 }
    ];

    const frag = document.createDocumentFragment();
    specs.forEach((s) => {
      const el = document.createElement('span');
      el.className = 'sun-mote';
      el.style.left = `${s.left}%`;
      el.style.width = `${s.size}px`;
      el.style.height = `${s.size}px`;
      el.style.setProperty('--dur', `${s.dur}s`);
      el.style.setProperty('--delay', `${s.delay}s`);
      el.style.setProperty('--drift-x', `${s.drift}px`);
      el.style.setProperty('--max-op', String(s.op));
      frag.appendChild(el);
    });
    container.appendChild(frag);
  }

  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;

    if (lenis) {
      lenis.scrollTo(target, { offset: -72, duration: 1.05 });
    } else {
      const y = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  }

  function revealHero() {
    const items = document.querySelectorAll('[data-hero-stagger]');
    const heroBg = document.querySelector('.hero__bg');
    const dovesWrap = document.getElementById('heroDovesWrap');
    const musicWrap = document.getElementById('heroMusicWrap');
    const scrollCue = document.getElementById('heroScrollCue');
    const lacePaths = document.querySelectorAll('.hero-lace path');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (window.gsap && !reduced) {
      // Gentle cinematic sky zoom-out as folio doors part
      if (heroBg) {
        window.gsap.fromTo(
          heroBg,
          { scale: 1.12 },
          { scale: 1, duration: 2.1, ease: 'power2.out' }
        );
      }

      // Delicate baroque lace corner filigree draw-in
      lacePaths.forEach((p) => {
        if (typeof p.getTotalLength === 'function') {
          const len = p.getTotalLength();
          if (len > 4 && !p.getAttribute('stroke-dasharray')) {
            window.gsap.fromTo(
              p,
              { strokeDasharray: len, strokeDashoffset: len },
              { strokeDashoffset: 0, duration: 1.6, delay: 0.25, ease: 'power2.out' }
            );
          }
        }
      });

      // Typography & crest stagger
      window.gsap.to(items, {
        opacity: 1,
        y: 0,
        duration: 1.15,
        delay: 0.14,
        stagger: 0.11,
        ease: 'power3.out'
      });

      // Doves glide gently UPWARD into place — zero clearProps conflict, zero drop!
      if (dovesWrap) {
        window.gsap.fromTo(
          dovesWrap,
          { opacity: 0, y: 26, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.35,
            delay: 0.42,
            ease: 'power3.out'
          }
        );
      }

      // Music orb & scroll cue fade in softly alongside doves
      if (musicWrap) {
        window.gsap.to(musicWrap, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.95,
          delay: 0.68,
          ease: 'power3.out'
        });
      }

      if (scrollCue) {
        window.gsap.to(scrollCue, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay: 0.82,
          ease: 'power2.out'
        });
      }
    } else {
      items.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      [dovesWrap, musicWrap, scrollCue].forEach((el) => {
        if (el) {
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      });
    }
  }

  function initCoutureAnimations() {
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    const foilEls = Array.from(document.querySelectorAll('[data-foil-reveal]'));
    const sketchEls = Array.from(document.querySelectorAll('[data-sketch-reveal]'));
    const photoEls = Array.from(document.querySelectorAll('[data-photo-reveal]'));
    const watermarkEls = Array.from(document.querySelectorAll('[data-watermark-parallax]'));
    const triptychEl = document.getElementById('calendarTriptych');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!window.gsap || !window.ScrollTrigger || reduced) {
      [...revealEls, ...foilEls, ...sketchEls, ...photoEls].forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.clipPath = 'none';
      });
      if (triptychEl) triptychEl.classList.add('is-drawn');
      const timelineProg = document.getElementById('timelineProgress');
      if (timelineProg) timelineProg.style.transform = 'scaleY(1)';
      document.querySelectorAll('.timeline-item').forEach((item) => item.classList.add('is-lit'));
      return;
    }

    window.gsap.registerPlugin(window.ScrollTrigger);

    // 1. Subtle multi-layer Hero scroll parallax
    const hero = document.getElementById('hero');
    const heroBg = document.querySelector('.hero__bg');
    const heroInner = document.querySelector('.hero__inner');
    if (hero && heroBg) {
      window.gsap.to(heroBg, {
        yPercent: 11,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }
    if (hero && heroInner) {
      window.gsap.to(heroInner, {
        y: -28,
        opacity: 0.28,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    // 2. Editorial standard reveals
    revealEls.forEach((el) => {
      window.gsap.fromTo(
        el,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.92,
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

    // Background calligraphic watermarks gentle scroll parallax
    watermarkEls.forEach((mark) => {
      window.gsap.fromTo(
        mark,
        { y: -16 },
        {
          y: 36,
          ease: 'none',
          scrollTrigger: {
            trigger: mark.parentElement || mark,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        }
      );
    });

    // 3. Calendar hand-drawn double calligraphic oval draw-in
    if (triptychEl) {
      window.ScrollTrigger.create({
        trigger: '.calendar-card',
        start: 'top 84%',
        once: true,
        onEnter: () => {
          triptychEl.classList.add('is-drawn');
        }
      });
    }

    // 4. Staggered Countdown Cards
    const countdownCards = document.querySelectorAll('.countdown-card');
    if (countdownCards.length) {
      window.gsap.fromTo(
        countdownCards,
        { opacity: 0, y: 18, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.countdown-grid',
            start: 'top 88%',
            once: true
          }
        }
      );
    }

    // 5. Foil Center-Out Mask Reveal (Ornament Divider)
    foilEls.forEach((el) => {
      window.gsap.fromTo(
        el,
        { opacity: 0, scale: 0.92, clipPath: 'inset(0 46% 0 46%)' },
        {
          opacity: 0.88,
          scale: 1,
          clipPath: 'inset(0 0% 0 0%)',
          duration: 1.15,
          ease: 'power3.out',
          clearProps: 'clipPath,transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        }
      );
    });

    // 6. Botanical & Engraving Sketch Reveal + Delicate Scroll Float
    sketchEls.forEach((el) => {
      window.gsap.fromTo(
        el,
        { opacity: 0, y: 18, scale: 0.94 },
        {
          opacity: 0.92,
          y: 0,
          scale: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        }
      );
    });

    // 7. Venue Photo Editorial Curtain + Slow Ken Burns Settle
    photoEls.forEach((wrap) => {
      const img = wrap.querySelector('img');
      window.gsap.fromTo(
        wrap,
        { opacity: 0, clipPath: 'inset(8% 0 8% 0 round 10px)' },
        {
          opacity: 1,
          clipPath: 'inset(0% 0 0% 0 round 10px)',
          duration: 1.1,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 86%',
            once: true
          }
        }
      );
      if (img) {
        window.gsap.fromTo(
          img,
          { scale: 1.09 },
          {
            scale: 1,
            duration: 1.45,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 86%',
              once: true
            }
          }
        );
      }
    });

    // 8. Live Scroll-Drawn Timeline Progress Line & Lighting Dots
    const timelineList = document.getElementById('timelineList');
    const timelineProg = document.getElementById('timelineProgress');
    if (timelineList && timelineProg) {
      window.gsap.fromTo(
        timelineProg,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timelineList,
            start: 'top 74%',
            end: 'bottom 68%',
            scrub: 0.55
          }
        }
      );

      timelineList.querySelectorAll('.timeline-item').forEach((item) => {
        window.ScrollTrigger.create({
          trigger: item,
          start: 'top 74%',
          onEnter: () => item.classList.add('is-lit'),
          onLeaveBack: () => item.classList.remove('is-lit')
        });
      });
    }

    // 6-second safety-net fallback so no block ever remains stuck invisible
    window.setTimeout(() => {
      [...revealEls, ...foilEls, ...sketchEls, ...photoEls].forEach((el) => {
        const computed = window.getComputedStyle(el);
        if (parseFloat(computed.opacity) < 0.2) {
          el.style.opacity = '1';
          el.style.transform = 'none';
          el.style.clipPath = 'none';
        }
      });
      if (triptychEl && !triptychEl.classList.contains('is-drawn')) {
        const rect = triptychEl.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          triptychEl.classList.add('is-drawn');
        }
      }
    }, 6000);
  }

  function initStickyHeaderAndProgress() {
    const header = document.getElementById('siteHeader');
    const hero = document.getElementById('hero');
    const progressBar = document.getElementById('scrollProgressBar');

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const heroH = hero ? hero.offsetHeight : 640;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (header) {
        header.classList.toggle('is-visible', scrollY > heroH * 0.58);
      }

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }
    }

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll, { passive: true });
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
    if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
      window.ScrollTrigger.refresh();
    }
  }

  function init() {
    populateHeroMotes();
    initLenis();
    initCoutureAnimations();
    initStickyHeaderAndProgress();
    bindAnchorLinks();
  }

  return { init, revealHero, refresh, scrollToTarget };
})();
