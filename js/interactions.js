/**
 * Sponsalia Ivory — Interactive Modules:
 * Calendar (June 2027), Live Countdown, Swiper + GLightbox, Copy + Toast,
 * Map Drawer, Dress-Code Swatches, Gifts Reveal, FAQ Accordion, Nav Drawer, RSVP
 */
window.SponsaliaInteractions = (function () {
  'use strict';

  const cfg = window.SPONSALIA_CONFIG || {};
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (_) {
      showToast(text);
    }
    document.body.removeChild(area);
  }

  // 1. June 2027 Calendar
  function initCalendar() {
    const grid = document.getElementById('calendarGrid');
    if (!grid) return;

    const year = cfg.date ? cfg.date.calendarYear : 2027;
    const month = cfg.date ? cfg.date.calendarMonthIndex : 5;
    const weddingDay = cfg.date ? cfg.date.weddingDay : 19;

    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Mon = 0 .. Sun = 6
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const frag = document.createDocumentFragment();
    for (let i = 0; i < firstWeekday; i += 1) {
      const empty = document.createElement('span');
      empty.className = 'calendar-day calendar-day--empty';
      empty.setAttribute('aria-hidden', 'true');
      frag.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      const cell = document.createElement('span');
      cell.className = 'calendar-day';
      cell.textContent = String(d);
      if (d === weddingDay) {
        cell.classList.add('calendar-day--wedding');
        cell.setAttribute('aria-label', `${d} июня ${year} — день нашей свадьбы`);
      }
      frag.appendChild(cell);
    }

    grid.innerHTML = '';
    grid.appendChild(frag);
  }

  // 2. Live Countdown
  function pluralize(num, forms) {
    const n = Math.abs(num) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return forms[2];
    if (n1 > 1 && n1 < 5) return forms[1];
    if (n1 === 1) return forms[0];
    return forms[2];
  }

  function initCountdown() {
    const elD = document.getElementById('cdDays');
    const elH = document.getElementById('cdHours');
    const elM = document.getElementById('cdMinutes');
    const elS = document.getElementById('cdSeconds');
    if (!elD || !elH || !elM || !elS) return;

    const uD = document.getElementById('cdDaysUnit');
    const uH = document.getElementById('cdHoursUnit');
    const uM = document.getElementById('cdMinutesUnit');
    const uS = document.getElementById('cdSecondsUnit');

    const targetMs = new Date((cfg.date && cfg.date.isoTarget) || '2027-06-19T16:00:00+03:00').getTime();

    function tick() {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      elD.textContent = String(days);
      elH.textContent = String(hours).padStart(2, '0');
      elM.textContent = String(mins).padStart(2, '0');
      elS.textContent = String(secs).padStart(2, '0');

      if (uD) uD.textContent = pluralize(days, ['День', 'Дня', 'Дней']);
      if (uH) uH.textContent = pluralize(hours, ['Час', 'Часа', 'Часов']);
      if (uM) uM.textContent = pluralize(mins, ['Минута', 'Минуты', 'Минут']);
      if (uS) uS.textContent = pluralize(secs, ['Секунда', 'Секунды', 'Секунд']);
    }

    tick();
    window.setInterval(tick, 1000);
  }

  // 3. Story Swiper + GLightbox
  function initGallery() {
    if (typeof window.Swiper === 'function' && document.getElementById('storySwiper')) {
      new window.Swiper('#storySwiper', {
        slidesPerView: 1.12,
        spaceBetween: 14,
        centeredSlides: true,
        grabCursor: true,
        pagination: {
          el: '#storySwiper .swiper-pagination',
          clickable: true
        }
      });
    }

    if (typeof window.GLightbox === 'function') {
      window.GLightbox({
        selector: '.glightbox',
        touchNavigation: true,
        loop: true,
        closeButton: true
      });
    }
  }

  // 4. Location Address Copy & Expandable Map
  function initLocation() {
    const copyBtn = document.getElementById('copyAddressBtn');
    const toggleBtn = document.getElementById('toggleMapBtn');
    const drawer = document.getElementById('mapDrawer');
    const iframe = document.getElementById('venueMapFrame');

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = (cfg.venue && cfg.venue.copyText) || 'Вилла «Бельведер», Подмосковье, Набережная реки, д. 12';
        copyToClipboard(text, 'Адрес скопирован в буфер обмена');
      });
    }

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', String(open));
        const span = toggleBtn.querySelector('span');
        if (span) span.textContent = open ? 'Скрыть карту' : 'Открыть на карте';

        if (open && iframe && !iframe.getAttribute('src') && cfg.venue && cfg.venue.mapEmbedUrl) {
          iframe.setAttribute('src', cfg.venue.mapEmbedUrl);
        }

        window.setTimeout(() => {
          if (window.SponsaliaScroll) window.SponsaliaScroll.refresh();
        }, 460);
      });
    }
  }

  // 5. Interactive Dress-Code Swatches
  function initDressCode() {
    const row = document.getElementById('swatchRow');
    const nameEl = document.getElementById('swatchName');
    const noteEl = document.getElementById('swatchNote');
    const list = cfg.dressCode || [];
    if (!row || !list.length) return;

    row.innerHTML = '';
    list.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn' + (idx === 0 ? ' is-active' : '');
      btn.style.backgroundColor = item.hex;
      btn.setAttribute('aria-label', item.name);
      btn.setAttribute('aria-pressed', String(idx === 0));

      btn.addEventListener('click', () => {
        row.querySelectorAll('.swatch-btn').forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        if (nameEl) nameEl.textContent = item.name;
        if (noteEl) noteEl.textContent = item.note;
      });

      row.appendChild(btn);
    });
  }

  // 6. Gifts Reveal & Copy (SHOW IBAN / COPY pattern)
  function initGifts() {
    const toggleBtn = document.getElementById('toggleGiftsBtn');
    const drawer = document.getElementById('giftsDrawer');
    const copyBtn = document.getElementById('copyGiftsBtn');

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', String(open));
        const span = toggleBtn.querySelector('span');
        if (span) span.textContent = open ? 'Скрыть реквизиты' : 'Показать реквизиты';
        window.setTimeout(() => {
          if (window.SponsaliaScroll) window.SponsaliaScroll.refresh();
        }, 400);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const val = (cfg.gifts && cfg.gifts.copyValue) || '+7 (916) 540-19-27';
        copyToClipboard(val, 'Реквизиты скопированы');
      });
    }
  }

  // 7. FAQ Accordion (+ / −)
  function initFaq() {
    const listEl = document.getElementById('faqList');
    const items = cfg.faq || [];
    if (!listEl || !items.length) return;

    listEl.innerHTML = '';
    items.forEach((item, idx) => {
      const article = document.createElement('article');
      article.className = 'faq-item';

      const panelId = `faqPanel_${idx}`;
      article.innerHTML = `
        <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="${panelId}">
          <span>${item.q}</span>
          <span class="faq-trigger__symbol" aria-hidden="true">+</span>
        </button>
        <div id="${panelId}" class="faq-panel">
          <div class="faq-panel__inner">
            <p class="faq-panel__text">${item.a}</p>
          </div>
        </div>
      `;

      const trigger = article.querySelector('.faq-trigger');
      const symbol = article.querySelector('.faq-trigger__symbol');
      trigger.addEventListener('click', () => {
        const isOpen = article.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
        symbol.textContent = isOpen ? '−' : '+';
        window.setTimeout(() => {
          if (window.SponsaliaScroll) window.SponsaliaScroll.refresh();
        }, 360);
      });

      listEl.appendChild(article);
    });
  }

  // 8. Sticky Header Overlay Navigation Drawer
  function initNavDrawer() {
    const openBtn = document.getElementById('menuOpenBtn');
    const closeBtn = document.getElementById('menuCloseBtn');
    const drawer = document.getElementById('navDrawer');
    const backdrop = document.getElementById('navDrawerBackdrop');
    if (!openBtn || !drawer) return;

    function setOpen(state) {
      drawer.classList.toggle('is-open', state);
      drawer.setAttribute('aria-hidden', String(!state));
      openBtn.setAttribute('aria-expanded', String(state));
    }

    openBtn.addEventListener('click', () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    if (backdrop) backdrop.addEventListener('click', () => setOpen(false));

    drawer.querySelectorAll('.nav-drawer__link').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  // 9. RSVP Form + localStorage + Webhook/Telegram Hook
  function initRsvp() {
    const form = document.getElementById('rsvpForm');
    const successBox = document.getElementById('rsvpSuccess');
    const summaryEl = document.getElementById('rsvpSuccessSummary');
    const editBtn = document.getElementById('rsvpEditBtn');
    const errorEl = document.getElementById('rsvpError');
    const extras = document.getElementById('rsvpAttendanceExtras');
    if (!form || !successBox) return;

    const storageKey = (cfg.rsvp && cfg.rsvp.storageKey) || 'sponsalia_ivory_rsvp_v1';

    function updateExtrasVisibility() {
      const checked = form.querySelector('input[name="attendance"]:checked');
      const coming = !checked || checked.value === 'С радостью приду';
      if (extras) {
        extras.classList.toggle('field-group--hidden', !coming);
      }
    }

    form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener('change', updateExtrasVisibility);
    });
    updateExtrasVisibility();

    function showSuccess(data) {
      form.style.display = 'none';
      successBox.classList.add('is-visible');

      const parts = [`${data.name}: «${data.attendance}».`];
      if (data.plusOne) parts.push(`Спутник: ${data.plusOne}.`);
      if (data.drinks && data.drinks.length) parts.push(`Напитки: ${data.drinks.join(', ')}.`);
      if (summaryEl) summaryEl.textContent = parts.join(' ');
    }

    function sendExternal(payload) {
      if (!cfg.rsvp) return;
      if (cfg.rsvp.webhookUrl) {
        fetch(cfg.rsvp.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(() => {});
      }
      if (cfg.rsvp.telegram && cfg.rsvp.telegram.botToken && cfg.rsvp.telegram.chatId) {
        const text = [
          'Новое подтверждение RSVP (Михаил & София)',
          `Гость: ${payload.name}`,
          `Статус: ${payload.attendance}`,
          payload.plusOne ? `Спутник: ${payload.plusOne}` : '',
          payload.drinks.length ? `Напитки: ${payload.drinks.join(', ')}` : '',
          payload.dietary ? `Питание: ${payload.dietary}` : '',
          payload.comment ? `Комментарий: ${payload.comment}` : ''
        ]
          .filter(Boolean)
          .join('\n');

        fetch(`https://api.telegram.org/bot${cfg.rsvp.telegram.botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: cfg.rsvp.telegram.chatId, text })
        }).catch(() => {});
      }
    }

    // Restore saved answer if already submitted earlier
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name) {
          form.elements.name.value = parsed.name;
          showSuccess(parsed);
        }
      }
    } catch (_) {}

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (errorEl) errorEl.classList.remove('is-visible');

      const name = (form.elements.name.value || '').trim();
      if (name.length < 2) {
        if (errorEl) {
          errorEl.textContent = 'Пожалуйста, укажите ваше имя и фамилию.';
          errorEl.classList.add('is-visible');
        }
        form.elements.name.focus();
        return;
      }

      const attendanceInput = form.querySelector('input[name="attendance"]:checked');
      const attendance = attendanceInput ? attendanceInput.value : 'С радостью приду';
      const coming = attendance === 'С радостью приду';
      const drinks = coming
        ? Array.from(form.querySelectorAll('input[name="drinks"]:checked')).map((i) => i.value)
        : [];

      const payload = {
        name,
        attendance,
        plusOne: coming ? (form.elements.plusOne.value || '').trim() : '',
        drinks,
        dietary: coming ? (form.elements.dietary.value || '').trim() : '',
        comment: (form.elements.comment.value || '').trim(),
        submittedAt: new Date().toISOString()
      };

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(payload));
      } catch (_) {}

      sendExternal(payload);
      showSuccess(payload);
      showToast('Ваш ответ сохранён. До встречи!');
    });

    if (editBtn) {
      editBtn.addEventListener('click', () => {
        successBox.classList.remove('is-visible');
        form.style.display = 'flex';
      });
    }
  }

  function init() {
    initCalendar();
    initCountdown();
    initGallery();
    initLocation();
    initDressCode();
    initGifts();
    initFaq();
    initNavDrawer();
    initRsvp();
  }

  return { init, showToast };
})();
