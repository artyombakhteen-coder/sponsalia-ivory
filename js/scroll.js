/**
 * Sponsalia Ivory — Smooth Scroll (Lenis), Couture GSAP ScrollTrigger Choreography,
 * Hero Sun Motes, Baroque Lace Draw-In, Scroll-Drawn Timeline, Calendar Heart Draw,
 * Sticky Slate Blue Header & Silk Reading Progress Bar
 */
window.SponsaliaScroll = (function () {
  'use strict';

  let lenis = null;
  let cachedHeroHeight = 640;
  let cachedMaxScroll = 1;
  let isHeroVisible = true;
  let updateHeaderFn = null;
  const pendingReveals = [];

  function initLenis() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof window.Lenis !== 'function') return;

    // Continuous exponential lerp avoids resetting easing curves on rapid wheel events
    lenis = new window.Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1
    });

    if (document.body.classList.contains('is-locked')) {
      lenis.stop();
    }

    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', () => {
        window.ScrollTrigger.update();
        if (updateHeaderFn) updateHeaderFn();
      });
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
      lenis.scrollTo(target, {
        offset: -72,
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
      });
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

      // Doves glide gently upward into place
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

  // Unidirectional GSAP reveal helper: sets hidden state once, animates with .to() on enter
  // Never resets an already revealed element backward to 0
  function registerReveal(el, hiddenProps, shownProps, options) {
    const opts = options || {};
    const triggerEl = opts.trigger || el;
    const start = opts.start || 'top 92%';
    let revealed = false;

    window.gsap.set(el, hiddenProps);

    function play() {
      if (revealed) return;
      revealed = true;
      window.gsap.to(el, {
        ...shownProps,
        overwrite: 'auto'
      });
      if (typeof opts.onReveal === 'function') {
        opts.onReveal();
      }
    }

    const st = window.ScrollTrigger.create({
      trigger: triggerEl,
      start,
      once: true,
      fastScrollEnd: true,
      onEnter: play
    });

    pendingReveals.push({
      el: triggerEl,
      trigger: st,
      isRevealed: () => revealed,
      play
    });

    return st;
  }

  function flushVisibleReveals() {
    const threshold = window.innerHeight * 0.95;
    for (let i = 0; i < pendingReveals.length; i += 1) {
      const entry = pendingReveals[i];
      if (entry.isRevealed()) continue;
      const rect = entry.el.getBoundingClientRect();
      if (rect.top <= threshold || (entry.trigger && entry.trigger.progress > 0)) {
        entry.play();
        if (entry.trigger) entry.trigger.kill();
      }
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
    window.ScrollTrigger.config({ ignoreMobileResize: true });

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

    // Pause background sky video when scrolled away from Hero so lower scroll stays 60fps
    const video = document.getElementById('heroSkyVideo');
    if (hero && video && 'IntersectionObserver' in window) {
      const heroIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isHeroVisible = entry.isIntersecting;
            if (document.body.classList.contains('is-locked')) return;
            if (isHeroVisible) {
              video.play().catch(() => {});
            } else {
              video.pause();
            }
          });
        },
        { threshold: 0.02 }
      );
      heroIo.observe(hero);
    }

    // 2. Editorial standard reveals (unidirectional .to() prevents snap-backs)
    revealEls.forEach((el) => {
      registerReveal(
        el,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' },
        { start: 'top 92%' }
      );
    });

    // Background calligraphic watermarks gentle scroll parallax (1:1 locked with Lenis)
    watermarkEls.forEach((mark) => {
      window.gsap.fromTo(
        mark,
        { y: -14 },
        {
          y: 30,
          ease: 'none',
          scrollTrigger: {
            trigger: mark.parentElement || mark,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });

    // 3. Calendar hand-drawn double calligraphic oval draw-in
    if (triptychEl) {
      let triptychDrawn = false;
      const drawTriptych = () => {
        if (triptychDrawn) return;
        triptychDrawn = true;
        triptychEl.classList.add('is-drawn');
      };
      const calTriggerEl = document.querySelector('.calendar-card') || triptychEl;
      const triptychSt = window.ScrollTrigger.create({
        trigger: calTriggerEl,
        start: 'top 94%',
        once: true,
        onEnter: drawTriptych
      });
      pendingReveals.push({
        el: calTriggerEl,
        trigger: triptychSt,
        isRevealed: () => triptychDrawn,
        play: drawTriptych
      });
    }

    // 4. Staggered Countdown Cards (CSS transition removed so GSAP stays butter-smooth)
    const countdownCards = Array.from(document.querySelectorAll('.countdown-card'));
    if (countdownCards.length) {
      window.gsap.set(countdownCards, { opacity: 0, y: 18, scale: 0.96 });
      let cardsPlayed = false;
      const countdownGrid = document.querySelector('.countdown-grid');
      const playCards = () => {
        if (cardsPlayed) return;
        cardsPlayed = true;
        window.gsap.to(countdownCards, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          stagger: 0.075,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      };

      const cardsSt = window.ScrollTrigger.create({
        trigger: countdownGrid || countdownCards[0],
        start: 'top 92%',
        once: true,
        onEnter: playCards
      });

      pendingReveals.push({
        el: countdownGrid || countdownCards[0],
        trigger: cardsSt,
        isRevealed: () => cardsPlayed,
        play: playCards
      });
    }

    // 5. Foil Center-Out Mask Reveal (Ornament Divider)
    foilEls.forEach((el) => {
      registerReveal(
        el,
        { opacity: 0, scale: 0.94, clipPath: 'inset(0 44% 0 44%)' },
        {
          opacity: 0.88,
          scale: 1,
          clipPath: 'inset(0 0% 0 0%)',
          duration: 1.05,
          ease: 'power3.out',
          clearProps: 'clipPath'
        },
        { start: 'top 90%' }
      );
    });

    // 6. Botanical & Engraving Sketch Reveal (no longer nested inside data-reveal)
    sketchEls.forEach((el) => {
      registerReveal(
        el,
        { opacity: 0, y: 16, scale: 0.95 },
        { opacity: 0.92, y: 0, scale: 1, duration: 0.95, ease: 'power3.out' },
        { start: 'top 90%' }
      );
    });

    // 7. Venue Photo Editorial Curtain + Slow Ken Burns Settle (un-nested from location-postcard)
    photoEls.forEach((wrap) => {
      const img = wrap.querySelector('img');
      if (img) {
        window.gsap.set(img, { scale: 1.08 });
      }
      registerReveal(
        wrap,
        { opacity: 0, clipPath: 'inset(7% 0 7% 0 round 12px)' },
        {
          opacity: 1,
          clipPath: 'inset(0% 0 0% 0 round 12px)',
          duration: 1.0,
          ease: 'power3.out',
          clearProps: 'clipPath'
        },
        {
          start: 'top 88%',
          onReveal: () => {
            if (img) {
              window.gsap.to(img, {
                scale: 1,
                duration: 1.35,
                ease: 'power2.out',
                overwrite: 'auto'
              });
            }
          }
        }
      );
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
            start: 'top 76%',
            end: 'bottom 68%',
            scrub: true
          }
        }
      );

      timelineList.querySelectorAll('.timeline-item').forEach((item) => {
        window.ScrollTrigger.create({
          trigger: item,
          start: 'top 76%',
          onEnter: () => item.classList.add('is-lit'),
          onLeaveBack: () => item.classList.remove('is-lit')
        });
      });
    }

    // Ensure any elements above or inside viewport after init/refresh always reveal cleanly
    window.ScrollTrigger.addEventListener('refresh', flushVisibleReveals);
    flushVisibleReveals();
  }

  function initStickyHeaderAndProgress() {
    const header = document.getElementById('siteHeader');
    const hero = document.getElementById('hero');
    const progressBar = document.getElementById('scrollProgressBar');
    let lastVisible = null;

    function updateMetrics() {
      cachedHeroHeight = hero ? hero.offsetHeight : 640;
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    }

    function updateOnScroll() {
      const scrollY = lenis ? lenis.scroll : (window.scrollY || window.pageYOffset || 0);
      const visible = scrollY > cachedHeroHeight * 0.58;
      const ratio = Math.min(1, Math.max(0, scrollY / cachedMaxScroll));

      if (header && visible !== lastVisible) {
        lastVisible = visible;
        header.classList.toggle('is-visible', visible);
      }

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }
    }

    updateHeaderFn = updateOnScroll;
    updateMetrics();
    updateOnScroll();

    if (!lenis) {
      window.addEventListener('scroll', updateOnScroll, { passive: true });
    }
    window.addEventListener(
      'resize',
      () => {
        updateMetrics();
        updateOnScroll();
      },
      { passive: true }
    );

    if (window.ScrollTrigger) {
      window.ScrollTrigger.addEventListener('refresh', () => {
        updateMetrics();
        updateOnScroll();
      });
    }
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
    if (lenis && typeof lenis.resize === 'function') {
      lenis.resize();
    }
    if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
      window.ScrollTrigger.refresh();
    }
  }

  function unlock() {
    if (lenis && typeof lenis.start === 'function') {
      lenis.start();
    }
    refresh();
  }

  function init() {
    populateHeroMotes();
    initLenis();
    initCoutureAnimations();
    initStickyHeaderAndProgress();
    bindAnchorLinks();
  }

  return { init, unlock, revealHero, refresh, scrollToTarget };
})();
