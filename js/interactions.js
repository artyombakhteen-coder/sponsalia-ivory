/**
 * Sponsalia Ivory — Interactive Modules:
 * 3-Day Triptych Calendar + .ics Save, Live Countdown, Polaroid Swiper + GLightbox,
 * Copy + Toast, Map Drawer, Silk Dress-Code Swatches + Look Guide,
 * Wax-Sealed Gifts Envelope, Editorial FAQ Accordion, Nav Drawer,
 * Guest Questionnaire (#anketa) with Confetti + Wax Stamp, Evening Starlight Finale
 */
window.SponsaliaInteractions = (function () {
  'use strict';

  const cfg = window.SPONSALIA_CONFIG || {};
  let toastTimer = null;

  const WEEKDAYS_FULL = [
    'Воскресенье',
    'Понедельник',
    'Вторник',
    'Среда',
    'Четверг',
    'Пятница',
    'Суббота'
  ];

  const MONTHS_LOWER = [
    'январь',
    'февраль',
    'март',
    'апрель',
    'май',
    'июнь',
    'июль',
    'август',
    'сентябрь',
    'октябрь',
    'ноябрь',
    'декабрь'
  ];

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

  // 1. 3-Day Editorial Calendar Triptych + .ics Download
  function downloadCalendarEvent() {
    const icsCfg = (cfg.date && cfg.date.ics) || {};
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Sponsalia Ivory//Wedding Invitation//RU',
      'BEGIN:VEVENT',
      'UID:sponsalia-mikhail-sofia-20270619@belvedere',
      'DTSTAMP:20270101T120000Z',
      `DTSTART:${icsCfg.startUtc || '20270619T123000Z'}`,
      `DTEND:${icsCfg.endUtc || '20270619T203000Z'}`,
      `SUMMARY:${icsCfg.title || 'Свадьба Михаила и Софии'}`,
      `LOCATION:${icsCfg.location || 'Вилла «Бельведер», Подмосковье'}`,
      `DESCRIPTION:${icsCfg.description || 'Сбор гостей в 15:30, церемония в 16:00.'}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = icsCfg.filename || 'mikhail-sofia-19-06-2027.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Дата свадьбы сохранена для вашего календаря');
  }

  function initCalendar() {
    const container = document.getElementById('calendarTriptych');
    if (container) {
      const year = cfg.date ? cfg.date.calendarYear : 2027;
      const month = cfg.date ? cfg.date.calendarMonthIndex : 5;
      const day = cfg.date ? cfg.date.weddingDay : 19;

      const dates = [-1, 0, 1].map((offset) => new Date(year, month, day + offset));

      container.innerHTML = dates
        .map((d, idx) => {
          const weekday = WEEKDAYS_FULL[d.getDay()];
          const monthName = MONTHS_LOWER[d.getMonth()];
          const num = d.getDate();

          if (idx === 1) {
            return `
              <div class="triptych-col triptych-col--center" aria-current="date">
                <svg class="triptych-oval" viewBox="0 0 132 184" preserveAspectRatio="none" aria-hidden="true">
                  <ellipse class="triptych-oval__ring" cx="66" cy="92" rx="60" ry="85" transform="rotate(-1.8 66 92)"/>
                  <ellipse class="triptych-oval__ring triptych-oval__ring--inner" cx="66" cy="92" rx="57" ry="82" transform="rotate(2.2 66 92)"/>
                </svg>
                <span class="triptych-day">${weekday}</span>
                <span class="triptych-month">${monthName}</span>
                <span class="triptych-num">${num}</span>
                <svg class="triptych-heart" viewBox="0 0 16 14" aria-hidden="true">
                  <path fill="currentColor" d="M8 13.4C7.7 13.1 1 8.4 1 4.3C1 2 2.8 0.5 4.8 0.5C6.2 0.5 7.4 1.3 8 2.4C8.6 1.3 9.8 0.5 11.2 0.5C13.2 0.5 15 2 15 4.3C15 8.4 8.3 13.1 8 13.4Z"/>
                </svg>
              </div>
            `;
          }

          return `
            <div class="triptych-col triptych-col--side">
              <span class="triptych-day">${weekday}</span>
              <span class="triptych-month">${monthName}</span>
              <span class="triptych-num">${num}</span>
            </div>
          `;
        })
        .join('');
    }

    [document.getElementById('addToCalendarBtn'), document.getElementById('anketaCalendarBtn')].forEach((btn) => {
      if (btn) {
        btn.addEventListener('click', downloadCalendarEvent);
      }
    });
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
    let lastSec = null;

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

      if (lastSec !== null && lastSec !== secs) {
        elS.classList.add('is-tick');
        window.setTimeout(() => elS.classList.remove('is-tick'), 260);
      }
      lastSec = secs;

      if (uD) uD.textContent = pluralize(days, ['День', 'Дня', 'Дней']);
      if (uH) uH.textContent = pluralize(hours, ['Час', 'Часа', 'Часов']);
      if (uM) uM.textContent = pluralize(mins, ['Минута', 'Минуты', 'Минут']);
      if (uS) uS.textContent = pluralize(secs, ['Секунда', 'Секунды', 'Секунд']);
    }

    tick();
    window.setInterval(tick, 1000);
  }

  // 3. Story Polaroid Swiper + Chapter Sync + GLightbox
  function initGallery() {
    const chapterEl = document.getElementById('storyChapterInner') || document.getElementById('storyChapterNote');
    const chapters = cfg.storyChapters || [];

    function updateChapter(index) {
      if (!chapterEl || !chapters.length) return;
      const ch = chapters[index % chapters.length];
      if (!ch) return;
      chapterEl.classList.add('is-switching');
      window.setTimeout(() => {
        chapterEl.innerHTML = `<strong>${ch.label}</strong> ${ch.text}`;
        chapterEl.classList.remove('is-switching');
      }, 140);
    }

    if (typeof window.Swiper === 'function' && document.getElementById('storySwiper')) {
      const swiper = new window.Swiper('#storySwiper', {
        effect: 'coverflow',
        slidesPerView: 1.2,
        spaceBetween: 10,
        centeredSlides: true,
        grabCursor: true,
        speed: 650,
        coverflowEffect: {
          rotate: 8,
          stretch: 0,
          depth: 95,
          modifier: 1,
          slideShadows: false
        },
        pagination: {
          el: '#storySwiper .swiper-pagination',
          clickable: true
        },
        on: {
          slideChange: function () {
            updateChapter(this.realIndex || 0);
          }
        }
      });
      if (swiper && chapters[0] && chapterEl) {
        chapterEl.innerHTML = `<strong>${chapters[0].label}</strong> ${chapters[0].text}`;
      }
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

  // 5. Dress-Code Real Silk/Linen Swatches + For Her / For Him Look Switcher
  function initDressCode() {
    const row = document.getElementById('swatchRow');
    const captionBox = document.querySelector('.swatch-caption');
    const topBar = document.getElementById('swatchTopBar');
    const nameEl = document.getElementById('swatchName');
    const noteEl = document.getElementById('swatchNote');
    const list = cfg.dressCode || [];

    if (row && list.length) {
      if (topBar && list[0]) {
        topBar.style.setProperty('--swatch-tint', list[0].hex);
      }

      row.innerHTML = '';
      list.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch-btn' + (idx === 0 ? ' is-active' : '');
        btn.setAttribute('aria-label', item.name);
        btn.setAttribute('aria-pressed', String(idx === 0));

        if (item.fabric) {
          const img = document.createElement('img');
          img.className = 'swatch-btn__img';
          img.src = item.fabric;
          img.alt = item.name;
          btn.appendChild(img);
        } else {
          btn.style.backgroundColor = item.hex;
        }

        btn.addEventListener('click', () => {
          row.querySelectorAll('.swatch-btn').forEach((b) => {
            b.classList.remove('is-active');
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('is-active');
          btn.setAttribute('aria-pressed', 'true');

          if (captionBox) {
            if (topBar) topBar.style.setProperty('--swatch-tint', item.hex);
            captionBox.classList.add('is-switching');
            window.setTimeout(() => {
              if (nameEl) nameEl.textContent = item.name;
              if (noteEl) noteEl.textContent = item.note;
              captionBox.classList.remove('is-switching');
            }, 150);
          } else {
            if (nameEl) nameEl.textContent = item.name;
            if (noteEl) noteEl.textContent = item.note;
          }
        });

        row.appendChild(btn);
      });
    }

    const tabsEl = document.getElementById('lookTabs');
    const tipEl = document.getElementById('lookTipText');
    const tips = cfg.lookTips || {};
    if (tabsEl && tipEl) {
      tipEl.textContent = tips.her || '';
      tabsEl.querySelectorAll('.look-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          const key = tab.getAttribute('data-look') || 'her';
          tabsEl.querySelectorAll('.look-tab').forEach((t) => {
            const active = t === tab;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', String(active));
          });
          tipEl.classList.add('is-switching');
          window.setTimeout(() => {
            tipEl.textContent = tips[key] || '';
            tipEl.classList.remove('is-switching');
          }, 150);
        });
      });
    }
  }

  // 6. Interactive Wax-Sealed Gifts Envelope
  function initGiftsEnvelope() {
    const box = document.getElementById('giftsEnvelope');
    const btn = document.getElementById('giftsEnvelopeBtn');
    const hint = document.getElementById('giftsEnvelopeHint');
    if (!box || !btn) return;

    btn.addEventListener('click', () => {
      const open = box.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      if (hint) {
        hint.textContent = open ? 'Свернуть письмо' : 'Коснитесь печати, чтобы открыть';
      }
      window.setTimeout(() => {
        if (window.SponsaliaScroll) window.SponsaliaScroll.refresh();
      }, 460);
    });
  }

  // 7. Editorial FAQ Accordion (+ / −)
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

  // Soft Champagne-Ivory Confetti Burst on Anketa Submit
  function launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * (window.devicePixelRatio || 1)));
    canvas.height = Math.max(1, Math.round(rect.height * (window.devicePixelRatio || 1)));

    const colors = ['#55617B', '#CBB99B', '#DFCFAF', '#FAF6F2', '#7E8BA6'];
    const particles = Array.from({ length: 44 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 7,
      vy: -3 - Math.random() * 6,
      size: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    }));

    let frame = 0;
    function step() {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.rot += p.vRot;
        p.alpha = Math.max(0, 1 - frame / 92);
        if (p.alpha > 0.02) alive = true;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
        ctx.restore();
      });

      if (alive && frame < 95) {
        window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    window.requestAnimationFrame(step);
  }

  // 9. Guest Questionnaire (#anketa) + localStorage + Webhook/Telegram Hook
  function initAnketa() {
    const form = document.getElementById('anketaForm');
    const successBox = document.getElementById('anketaSuccess');
    const summaryEl = document.getElementById('anketaSuccessSummary');
    const editBtn = document.getElementById('anketaEditBtn');
    const errorEl = document.getElementById('anketaError');
    const extras = document.getElementById('anketaAttendanceExtras');
    if (!form || !successBox) return;

    const anketaCfg = cfg.anketa || {};
    const storageKey = anketaCfg.storageKey || 'sponsalia_ivory_anketa_v1';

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

    function showSuccess(data, animate) {
      form.style.display = 'none';
      successBox.classList.add('is-visible');

      const parts = [`${data.name}: «${data.attendance}».`];
      if (data.plusOne) parts.push(`Спутник: ${data.plusOne}.`);
      if (data.drinks && data.drinks.length) parts.push(`Напитки: ${data.drinks.join(', ')}.`);
      if (data.song) parts.push(`Трек: ${data.song}.`);
      if (summaryEl) summaryEl.textContent = parts.join(' ');

      if (animate) {
        launchConfetti();
        if (window.gsap) {
          const stamp = successBox.querySelector('.wax-stamp');
          window.gsap.fromTo(
            successBox,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }
          );
          if (stamp) {
            window.gsap.fromTo(
              stamp,
              { scale: 1.55, opacity: 0, rotate: -18 },
              { scale: 1, opacity: 1, rotate: -6, duration: 0.72, ease: 'back.out(1.6)' }
            );
          }
        }
      }
    }

    function sendExternal(payload) {
      if (anketaCfg.webhookUrl) {
        fetch(anketaCfg.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(() => {});
      }
      if (anketaCfg.telegram && anketaCfg.telegram.botToken && anketaCfg.telegram.chatId) {
        const text = [
          'Новое подтверждение участия (Михаил & София)',
          `Гость: ${payload.name}`,
          `Статус: ${payload.attendance}`,
          payload.plusOne ? `Спутник: ${payload.plusOne}` : '',
          payload.drinks.length ? `Напитки: ${payload.drinks.join(', ')}` : '',
          payload.dietary ? `Питание: ${payload.dietary}` : '',
          payload.song ? `Трек для танцпола: ${payload.song}` : '',
          payload.comment ? `Комментарий: ${payload.comment}` : ''
        ]
          .filter(Boolean)
          .join('\n');

        fetch(`https://api.telegram.org/bot${anketaCfg.telegram.botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: anketaCfg.telegram.chatId, text })
        }).catch(() => {});
      }
    }

    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name) {
          form.elements.name.value = parsed.name;
          showSuccess(parsed, false);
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
        song: coming && form.elements.song ? (form.elements.song.value || '').trim() : '',
        comment: (form.elements.comment.value || '').trim(),
        submittedAt: new Date().toISOString()
      };

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(payload));
      } catch (_) {}

      sendExternal(payload);
      showSuccess(payload, true);
      showToast('Ваш ответ сохранён. До встречи!');
    });

    if (editBtn) {
      editBtn.addEventListener('click', () => {
        successBox.classList.remove('is-visible');
        form.style.display = 'flex';
      });
    }
  }

  // 10. Soft Twinkling Evening Stars in Dusk Finale
  function initFinaleStars() {
    const container = document.getElementById('finaleStars');
    if (!container || container.childElementCount > 0) return;

    const coords = [
      { top: 14, left: 12, size: 3, dur: 4.2, delay: -1 },
      { top: 22, left: 82, size: 4, dur: 5.1, delay: -2.4 },
      { top: 38, left: 20, size: 2.5, dur: 3.8, delay: -0.6 },
      { top: 44, left: 88, size: 3.5, dur: 4.9, delay: -3.1 },
      { top: 68, left: 14, size: 4, dur: 5.4, delay: -1.8 },
      { top: 76, left: 78, size: 3, dur: 4.4, delay: -2.9 },
      { top: 26, left: 48, size: 2.5, dur: 3.9, delay: -1.2 },
      { top: 84, left: 42, size: 3.5, dur: 4.7, delay: -0.4 }
    ];

    const frag = document.createDocumentFragment();
    coords.forEach((s) => {
      const star = document.createElement('span');
      star.className = 'finale-star';
      star.style.top = `${s.top}%`;
      star.style.left = `${s.left}%`;
      star.style.width = `${s.size}px`;
      star.style.height = `${s.size}px`;
      star.style.setProperty('--dur', `${s.dur}s`);
      star.style.setProperty('--delay', `${s.delay}s`);
      frag.appendChild(star);
    });
    container.appendChild(frag);
  }

  function init() {
    initCalendar();
    initCountdown();
    initGallery();
    initLocation();
    initDressCode();
    initGiftsEnvelope();
    initFaq();
    initNavDrawer();
    initAnketa();
    initFinaleStars();
  }

  return { init, showToast };
})();
