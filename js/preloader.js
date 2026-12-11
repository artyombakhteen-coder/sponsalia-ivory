/**
 * Sponsalia Ivory — Opening Preloader (4 Embossed Shutters + Satin Bow)
 * Personalizes greeting from ?guest= and launches audio 120ms after tap
 * so the first animation frame remains silky smooth on mobile.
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
    const rsvpGuestNote = document.getElementById('rsvpGuestNote');
    const rsvpName = document.getElementById('rsvpName');

    if (preloaderGuest) preloaderGuest.textContent = `${guest}, это приглашение для вас`;
    if (heroGuest) heroGuest.textContent = `Дорогая(ой) ${guest},`;
    if (rsvpGuestNote) rsvpGuestNote.textContent = `${guest}, будем счастливы видеть вас`;
    if (rsvpName && !rsvpName.value) rsvpName.value = guest;
  }

  function openInvitation() {
    if (opened) return;
    opened = true;

    const preloader = document.getElementById('preloader');
    if (preloader) {
      preloader.classList.add('is-opening');
    }

    // Unlock scroll & ensure Hero video plays
    document.body.classList.remove('is-locked');
    const video = document.getElementById('heroSkyVideo');
    if (video && typeof video.play === 'function') {
      video.play().catch(() => {});
    }

    // Start ambient music after 120ms so shutter transition never janks on frame 1
    window.setTimeout(() => {
      if (window.SponsaliaAudio) {
        window.SponsaliaAudio.play();
      }
    }, 120);

    // Trigger Hero typography reveal while shutters part
    window.setTimeout(() => {
      if (window.SponsaliaScroll) {
        window.SponsaliaScroll.revealHero();
      }
    }, 320);

    // Hide preloader layer cleanly once shutters have exited
    window.setTimeout(() => {
      if (preloader) {
        preloader.classList.add('is-done');
      }
      if (window.SponsaliaScroll) {
        window.SponsaliaScroll.refresh();
      }
    }, 1350);
  }

  function init() {
    applyGuestPersonalization();

    const preloader = document.getElementById('preloader');
    const bowBtn = document.getElementById('preloaderBowBtn');

    if (!preloader) {
      document.body.classList.remove('is-locked');
      if (window.SponsaliaScroll) window.SponsaliaScroll.revealHero();
      return;
    }

    preloader.addEventListener('click', openInvitation);
    if (bowBtn) {
      bowBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openInvitation();
      });
    }
  }

  return { init, openInvitation };
})();
