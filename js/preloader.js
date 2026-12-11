/**
 * Sponsalia Ivory — Couture 3D Folio Opening Preloader
 * 3-act GSAP choreography:
 *   1) Satin bow unties with golden-ivory sparkle burst + ribbon halves retract
 *   2) Seamless embossed cotton-paper folio doors swing open in 3D perspective
 *   3) Live sky zooms softly into place while Hero typography & doves glide in
 */
window.SponsaliaPreloader = (function () {
  'use strict';

  let opened = false;

  function applyGuestPersonalization() {
    const params = new URLSearchParams(window.location.search);
    const rawGuest = (params.get('guest') || '').trim();
    if (!rawGuest) return;

    const guest = rawGuest.slice(0, 60);
    const preloaderGuest = document.getElementById('preloaderGuest');
    const heroGuest = document.getElementById('heroGuest');
    const invitePersonalCard = document.getElementById('invitePersonalCard');
    const invitePersonalName = document.getElementById('invitePersonalName');
    const anketaGuestNote = document.getElementById('anketaGuestNote');
    const anketaName = document.getElementById('anketaName');

    if (preloaderGuest) preloaderGuest.textContent = `${guest}, это приглашение для вас`;
    if (heroGuest) heroGuest.textContent = `Для вас, ${guest}`;
    if (invitePersonalCard && invitePersonalName) {
      invitePersonalName.textContent = `${guest}, будем счастливы видеть вас`;
      invitePersonalCard.hidden = false;
    }
    if (anketaGuestNote) anketaGuestNote.textContent = `${guest}, будем счастливы видеть вас`;
    if (anketaName && !anketaName.value) anketaName.value = guest;
  }

  function populateSparks() {
    const container = document.getElementById('preloaderSparks');
    if (!container || container.childElementCount > 0) return;

    for (let i = 0; i < 14; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'preloader__spark';
      const size = 4 + (i % 3) * 2;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      container.appendChild(dot);
    }
  }

  function animateSparkBurst() {
    if (!window.gsap) return;
    const sparks = document.querySelectorAll('#preloaderSparks .preloader__spark');
    if (!sparks.length) return;

    sparks.forEach((spark, idx) => {
      const angle = (idx / sparks.length) * Math.PI * 2 + (idx % 2) * 0.18;
      const dist = 62 + (idx % 4) * 28;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 12;

      window.gsap.fromTo(
        spark,
        { x: 0, y: 0, scale: 0.4, opacity: 0 },
        {
          x: tx,
          y: ty,
          scale: 1.25,
          opacity: 0.92,
          duration: 0.45,
          ease: 'power2.out',
          onComplete: () => {
            window.gsap.to(spark, {
              opacity: 0,
              scale: 0.3,
              y: ty - 16,
              duration: 0.55,
              ease: 'power1.out'
            });
          }
        }
      );
    });
  }

  function openInvitation() {
    if (opened) return;
    opened = true;

    const preloader = document.getElementById('preloader');
    if (preloader) {
      preloader.classList.add('is-opening');
    }

    // Unlock scroll & start live sky video cleanly
    document.body.classList.remove('is-locked');
    if (window.SponsaliaScroll && typeof window.SponsaliaScroll.unlock === 'function') {
      window.SponsaliaScroll.unlock();
    }
    const video = document.getElementById('heroSkyVideo');
    if (video && typeof video.play === 'function') {
      video.play().catch(() => {});
    }

    // Launch ambient music 140ms after tap so first frames stay locked at 60fps
    window.setTimeout(() => {
      if (window.SponsaliaAudio) {
        window.SponsaliaAudio.play();
      }
    }, 140);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (window.gsap && !reduced && preloader) {
      const bowBtn = document.getElementById('preloaderBowBtn');
      const ribbonL = preloader.querySelector('.preloader__ribbon--left');
      const ribbonR = preloader.querySelector('.preloader__ribbon--right');
      const topEl = preloader.querySelector('.preloader__top');
      const bottomEl = preloader.querySelector('.preloader__bottom');
      const crease = preloader.querySelector('.preloader__crease');
      const doorL = preloader.querySelector('.shutter--left');
      const doorR = preloader.querySelector('.shutter--right');
      const shadowL = preloader.querySelector('.shutter--left .shutter__shadow');
      const shadowR = preloader.querySelector('.shutter--right .shutter__shadow');

      animateSparkBurst();

      const tl = window.gsap.timeline({
        onComplete: () => {
          preloader.classList.add('is-done');
          if (window.SponsaliaScroll) {
            window.SponsaliaScroll.refresh();
          }
        }
      });

      // Act 1: Tactile bow lift & untie, ribbon glides outward, calligraphy fades gracefully
      tl.to(bowBtn, { scale: 1.07, y: -6, duration: 0.22, ease: 'power2.out' }, 0)
        .to(bowBtn, { scale: 0.86, y: 26, opacity: 0, duration: 0.56, ease: 'power3.inOut' }, 0.18)
        .to(ribbonL, { xPercent: -102, opacity: 0, duration: 0.72, ease: 'power3.inOut' }, 0.14)
        .to(ribbonR, { xPercent: 102, opacity: 0, duration: 0.72, ease: 'power3.inOut' }, 0.14)
        .to(topEl, { y: -26, opacity: 0, duration: 0.58, ease: 'power2.inOut' }, 0.12)
        .to(bottomEl, { y: 26, opacity: 0, duration: 0.58, ease: 'power2.inOut' }, 0.12)
        .to(crease, { opacity: 0, duration: 0.3, ease: 'power1.out' }, 0.28)

        // Act 2: Heavy embossed cotton-paper folio doors swing open in 3D perspective
        .to(
          doorL,
          {
            rotateY: -94,
            xPercent: -16,
            duration: 1.55,
            ease: 'power3.inOut'
          },
          0.34
        )
        .to(
          doorR,
          {
            rotateY: 94,
            xPercent: 16,
            duration: 1.55,
            ease: 'power3.inOut'
          },
          0.34
        )
        .to([shadowL, shadowR], { opacity: 0.9, duration: 0.75, ease: 'power2.out' }, 0.38)
        .to([doorL, doorR], { opacity: 0, duration: 0.52, ease: 'power2.in' }, 1.42)

        // Act 3: Reveal Hero choreography right as the doors part
        .add(() => {
          if (window.SponsaliaScroll) {
            window.SponsaliaScroll.revealHero();
          }
        }, 0.62);
    } else {
      if (preloader) preloader.classList.add('is-opening--fallback');
      window.setTimeout(() => {
        if (window.SponsaliaScroll) window.SponsaliaScroll.revealHero();
      }, 220);
      window.setTimeout(() => {
        if (preloader) preloader.classList.add('is-done');
        if (window.SponsaliaScroll) window.SponsaliaScroll.refresh();
      }, 1500);
    }
  }

  function init() {
    applyGuestPersonalization();
    populateSparks();

    const preloader = document.getElementById('preloader');
    const bowBtn = document.getElementById('preloaderBowBtn');
    if (!preloader) {
      document.body.classList.remove('is-locked');
      return;
    }

    if (bowBtn) {
      bowBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openInvitation();
      });
    }

    preloader.addEventListener('click', openInvitation);
  }

  return { init, open: openInvitation };
})();
