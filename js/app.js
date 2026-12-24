(function () {
  'use strict';

  const state = {
    meta: null,
    activeMonthId: null,
    activeMonthData: null,
    cache: new Map(),
    toastTimer: null,
    observer: null,
  };

  const els = {
    bookStack: document.getElementById('book-stack'),
    mobileTrack: document.getElementById('mobile-months-track'),
    footerMonths: document.getElementById('footer-months'),
    heroBadgeMonth: document.getElementById('hero-badge-month'),
    heroBadgeSub: document.getElementById('hero-badge-sub'),
    heroBadge: document.getElementById('hero-issue-badge'),
    stickyMonthChip: document.getElementById('sticky-month-chip'),
    tocNav: document.getElementById('toc-nav'),
    monthKicker: document.getElementById('month-kicker'),
    monthTitle: document.getElementById('month-title'),
    monthSubtitle: document.getElementById('month-subtitle'),
    statSections: document.getElementById('stat-sections'),
    statEntries: document.getElementById('stat-entries'),
    sectionsContainer: document.getElementById('sections-container'),
    searchInput: document.getElementById('blog-search'),
    searchClear: document.getElementById('search-clear'),
    searchStatus: document.getElementById('search-status'),
    searchStatusText: document.getElementById('search-status-text'),
    searchResetBtn: document.getElementById('search-reset-btn'),
    lightbox: document.getElementById('lightbox'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxCaption: document.getElementById('lightbox-caption'),
    lightboxClose: document.getElementById('lightbox-close'),
    toast: document.getElementById('toast'),
  };

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    els.toast.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      els.toast.classList.remove('is-visible');
      setTimeout(() => {
        els.toast.hidden = true;
      }, 240);
    }, 2600);
  }

  function getRequestedMonthId() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('ay');
    if (q) {
      const cleaned = q.toLowerCase().trim();
      return /^[a-z0-9_-]{1,24}$/.test(cleaned) ? cleaned : null;
    }
    const hashMatch = window.location.hash.match(/^#ay=([a-z0-9_-]{1,24})$/i);
    if (hashMatch) return hashMatch[1].toLowerCase();
    return null;
  }

  function updateUrl(monthId, replace) {
    const url = new URL(window.location.href);
    url.searchParams.set('ay', monthId);
    if (replace) {
      window.history.replaceState({ ay: monthId }, '', url.toString());
    } else {
      window.history.pushState({ ay: monthId }, '', url.toString());
    }
  }

  function renderNavigation() {
    const months = state.meta.months;

    // 1. Hero Book-Spine Stack
    els.bookStack.innerHTML = months
      .map((m) => {
        const isPublished = m.status === 'published';
        const isActive = m.id === state.activeMonthId;
        const classes = [
          'book-spine',
          isActive ? 'is-active' : '',
          isPublished ? 'is-published' : 'is-upcoming',
        ]
          .filter(Boolean)
          .join(' ');
        const titleAttr = isPublished
          ? `${m.label}: ${m.subtitle}`
          : `${m.label} — Yakında yayında`;
        return `
          <button
            type="button"
            class="${classes}"
            data-month-id="${BlogRenderers.esc(m.id)}"
            style="--spine-color: ${BlogRenderers.esc(BlogRenderers.safeCssColor(m.color))}"
            title="${BlogRenderers.esc(titleAttr)}"
            aria-current="${isActive ? 'page' : 'false'}"
          >
            <span class="spine-label">${BlogRenderers.esc(m.label)}</span>
            ${isPublished ? '' : '<span class="spine-soon" aria-hidden="true">•</span>'}
          </button>
        `;
      })
      .join('');

    // 2. Mobile Horizontal Bar
    els.mobileTrack.innerHTML = months
      .map((m) => {
        const isPublished = m.status === 'published';
        const isActive = m.id === state.activeMonthId;
        return `
          <button
            type="button"
            class="mobile-month-pill ${isActive ? 'is-active' : ''} ${isPublished ? '' : 'is-upcoming'}"
            data-month-id="${BlogRenderers.esc(m.id)}"
            style="--spine-color: ${BlogRenderers.esc(BlogRenderers.safeCssColor(m.color))}"
          >
            ${BlogRenderers.esc(m.label)}
          </button>
        `;
      })
      .join('');

    // 3. Footer Archive Links
    els.footerMonths.innerHTML = months
      .map((m) => {
        const isPublished = m.status === 'published';
        const isActive = m.id === state.activeMonthId;
        return `
          <button
            type="button"
            class="footer-month-btn ${isActive ? 'is-active' : ''} ${isPublished ? '' : 'is-upcoming'}"
            data-month-id="${BlogRenderers.esc(m.id)}"
            style="--spine-color: ${BlogRenderers.esc(BlogRenderers.safeCssColor(m.color))}"
          >
            <span class="fm-dot" aria-hidden="true"></span>
            ${BlogRenderers.esc(m.label)}
          </button>
        `;
      })
      .join('');

    // Center active mobile pill horizontally without causing vertical scroll jump
    const activePill = els.mobileTrack.querySelector('.is-active');
    if (activePill && els.mobileTrack.clientWidth > 0) {
      const targetLeft =
        activePill.offsetLeft -
        (els.mobileTrack.clientWidth - activePill.offsetWidth) / 2;
      els.mobileTrack.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    }
  }

  function applyTheme(monthMeta) {
    const primary = BlogRenderers.safeCssColor(monthMeta.color);
    const accent = BlogRenderers.safeCssColor(monthMeta.accent || monthMeta.color, primary);
    document.documentElement.style.setProperty('--active-month-color', primary);
    document.documentElement.style.setProperty('--active-month-accent', accent);
    if (els.heroBadge) {
      els.heroBadge.style.setProperty('--badge-color', primary);
    }
  }

  function renderToc(sections) {
    els.tocNav.innerHTML = sections
      .map(
        (sec, idx) => `
        <a href="#sec-${BlogRenderers.esc(sec.id)}" class="toc-pill ${idx === 0 ? 'is-active' : ''}" data-toc-id="${BlogRenderers.esc(sec.id)}">
          ${BlogRenderers.esc(sec.navLabel || sec.title)}
        </a>
      `
      )
      .join('');

    setupSectionSpy();
  }

  function setupSectionSpy() {
    if (state.observer) {
      state.observer.disconnect();
    }
    const sections = document.querySelectorAll('.blog-section');
    if (!sections.length || !('IntersectionObserver' in window)) return;

    state.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (!visible.length) return;
        const id = visible[0].target.getAttribute('data-section-id');
        document.querySelectorAll('.toc-pill').forEach((pill) => {
          pill.classList.toggle('is-active', pill.getAttribute('data-toc-id') === id);
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 }
    );

    sections.forEach((sec) => state.observer.observe(sec));
  }

  function clearSearch() {
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    applySearch('');
  }

  function applySearch(rawQuery) {
    const query = rawQuery.trim().toLocaleLowerCase('tr-TR');
    els.searchClear.hidden = query.length === 0;

    const cards = els.sectionsContainer.querySelectorAll('[data-searchable="true"]');
    const sections = els.sectionsContainer.querySelectorAll('.blog-section');

    if (!query) {
      cards.forEach((c) => {
        c.hidden = false;
      });
      sections.forEach((s) => {
        s.hidden = false;
      });
      els.searchStatus.hidden = true;
      return;
    }

    let matchCount = 0;
    cards.forEach((c) => {
      const hay = c.getAttribute('data-search') || '';
      const matched = hay.includes(query);
      c.hidden = !matched;
      if (matched) matchCount++;
    });

    sections.forEach((sec) => {
      const visibleCards = sec.querySelectorAll('[data-searchable="true"]:not([hidden])');
      sec.hidden = visibleCards.length === 0;
    });

    els.searchStatus.hidden = false;
    if (matchCount === 0) {
      els.searchStatusText.textContent = `“${rawQuery.trim()}” için bu sayıda sonuç bulunamadı.`;
    } else {
      els.searchStatusText.textContent = `“${rawQuery.trim()}” için ${matchCount} içerik gösteriliyor.`;
    }
  }

  async function loadMonth(monthId, opts = {}) {
    const monthMeta = state.meta.months.find((m) => m.id === monthId);
    if (!monthMeta) return;

    if (monthMeta.status !== 'published') {
      showToast(`${monthMeta.label} ayı sayısı henüz yayınlanmadı.`);
      return;
    }

    state.activeMonthId = monthId;
    applyTheme(monthMeta);
    renderNavigation();
    clearSearch();

    if (!opts.skipHistory) {
      updateUrl(monthId, Boolean(opts.replaceHistory));
    }

    els.sectionsContainer.innerHTML = `
      <div class="loading-state">
        <div class="spinner" aria-hidden="true"></div>
        <p>${BlogRenderers.esc(monthMeta.label)} sayısı yükleniyor…</p>
      </div>
    `;

    try {
      let data = state.cache.get(monthId);
      if (!data) {
        const res = await fetch(monthMeta.file, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        data = await res.json();
        state.cache.set(monthId, data);
      }

      state.activeMonthData = data;
      document.title = `${monthMeta.label} — ${state.meta.siteTitle} | ${state.meta.school}`;
      els.heroBadgeMonth.textContent = monthMeta.label;
      els.heroBadgeSub.textContent = data.subtitle || monthMeta.subtitle || '';
      els.stickyMonthChip.textContent = monthMeta.label;
      els.monthKicker.textContent = `${state.meta.school} • ${state.meta.academicYear}`;
      els.monthTitle.textContent = data.title || `${monthMeta.label} Ayı`;
      els.monthSubtitle.textContent = data.subtitle || monthMeta.subtitle || '';

      const sectionCount = (data.sections || []).length;
      const entryCount = (data.sections || []).reduce(
        (sum, s) => sum + BlogRenderers.countSectionEntries(s),
        0
      );
      els.statSections.textContent = String(sectionCount);
      els.statEntries.textContent = String(entryCount);

      els.sectionsContainer.innerHTML = (data.sections || [])
        .map((sec) => BlogRenderers.renderSection(sec, monthMeta))
        .join('');

      renderToc(data.sections || []);

      if (opts.scrollToContent) {
        const target = document.getElementById('sticky-bar');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (err) {
      els.sectionsContainer.innerHTML = `
        <div class="container">
          <div class="content-card error-card">
            <h3>Sayı yüklenemedi</h3>
            <p>${BlogRenderers.esc(monthMeta.label)} verileri okunurken bir hata oluştu (${BlogRenderers.esc(err.message)}).</p>
          </div>
        </div>
      `;
    }
  }

  function openLightbox(src, caption) {
    const safeSrc = BlogRenderers.safeAssetPath(src);
    if (!safeSrc) return;
    els.lightboxImg.src = safeSrc;
    els.lightboxImg.alt = caption || 'Büyütülmüş görsel';
    if (caption) {
      els.lightboxCaption.textContent = caption;
      els.lightboxCaption.hidden = false;
    } else {
      els.lightboxCaption.hidden = true;
    }
    els.lightbox.hidden = false;
    document.body.classList.add('modal-open');
    els.lightboxClose.focus();
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
    els.lightboxImg.src = '';
    document.body.classList.remove('modal-open');
  }

  function bindEvents() {
    // Graceful logo fallback without inline onerror handlers (CSP compliant)
    document.querySelectorAll('.sticky-logo, .footer-logo').forEach((img) => {
      img.addEventListener('error', () => {
        img.style.display = 'none';
      });
    });

    // Delegate month switching buttons across hero, mobile bar, and footer
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-month-id]');
      if (btn) {
        const id = btn.getAttribute('data-month-id');
        if (id === state.activeMonthId) {
          const target = document.getElementById('sticky-bar');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        loadMonth(id, { scrollToContent: true });
        return;
      }

      const zoomBtn = e.target.closest('[data-lightbox-src]');
      if (zoomBtn) {
        openLightbox(
          zoomBtn.getAttribute('data-lightbox-src'),
          zoomBtn.getAttribute('data-lightbox-caption')
        );
      }
    });

    // Search
    els.searchInput.addEventListener('input', (e) => applySearch(e.target.value));
    els.searchClear.addEventListener('click', () => {
      clearSearch();
      els.searchInput.focus();
    });
    els.searchResetBtn.addEventListener('click', clearSearch);

    // Lightbox close
    els.lightboxClose.addEventListener('click', closeLightbox);
    els.lightbox.addEventListener('click', (e) => {
      if (e.target === els.lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.lightbox.hidden) closeLightbox();
    });

    // Browser back/forward
    window.addEventListener('popstate', () => {
      const req = getRequestedMonthId();
      if (req && req !== state.activeMonthId) {
        loadMonth(req, { skipHistory: true });
      }
    });
  }

  async function init() {
    bindEvents();
    try {
      const res = await fetch('data/months.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.meta = await res.json();

      const requested = getRequestedMonthId();
      const validRequested = state.meta.months.find(
        (m) => m.id === requested && m.status === 'published'
      );
      const initialMonth = validRequested ? validRequested.id : state.meta.defaultMonth;
      await loadMonth(initialMonth, { replaceHistory: true });
    } catch (err) {
      els.sectionsContainer.innerHTML = `
        <div class="container">
          <div class="content-card error-card">
            <h3>Site verileri yüklenemedi</h3>
            <p>Lütfen sayfayı yenileyin. (${BlogRenderers.esc(err.message)})</p>
          </div>
        </div>
      `;
    }
  }

  init();
})();
