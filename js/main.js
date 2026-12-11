/**
 * Sponsalia Ivory — Main Entry Point
 */
(function () {
  'use strict';

  function refreshScrollSafe() {
    if (window.SponsaliaScroll) {
      window.SponsaliaScroll.refresh();
    }
  }

  function bootstrap() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    if (window.SponsaliaAudio) window.SponsaliaAudio.init();
    if (window.SponsaliaInteractions) window.SponsaliaInteractions.init();
    if (window.SponsaliaScroll) window.SponsaliaScroll.init();
    if (window.SponsaliaPreloader) window.SponsaliaPreloader.init();

    // Refresh ScrollTrigger once fonts and all images finish loading
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshScrollSafe);
    }

    document.querySelectorAll('img').forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', refreshScrollSafe, { once: true });
      }
    });

    window.addEventListener('load', refreshScrollSafe, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
