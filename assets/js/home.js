(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Typewriter loop
  function initTypewriter() {
    const el = document.getElementById('typewriter-word');
    if (!el) return;

    const rawWords = el.getAttribute('data-words') || '';
    const words = rawWords
      .split('|')
      .map((w) => w.trim())
      .filter(Boolean);

    if (!words.length) return;
    el.textContent = words[0];

    if (reducedMotion || words.length === 1) {
      return;
    }

    let wordIndex = 0;
    let charIndex = words[0].length;
    let deleting = true;

    function tick() {
      const current = words[wordIndex];
      if (deleting) {
        charIndex -= 1;
        el.textContent = current.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          window.setTimeout(tick, 280);
          return;
        }
        window.setTimeout(tick, 38);
      } else {
        charIndex += 1;
        el.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          deleting = true;
          window.setTimeout(tick, 1800);
          return;
        }
        window.setTimeout(tick, 68);
      }
    }

    window.setTimeout(tick, 1600);
  }

  // Count-up stats
  function animateCount(el, target) {
    if (reducedMotion || target <= 0) {
      el.textContent = String(target);
      return;
    }

    const duration = 680;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(frame);
      } else {
        el.textContent = String(target);
      }
    }

    el.textContent = '0';
    window.requestAnimationFrame(frame);
  }

  // Section icon matcher by keyword
  function pickSectionIcon(title) {
    const lower = title.toLowerCase();
    if (lower.includes('release')) {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>';
    }
    if (lower.includes('troubleshoot')) {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';
    }
    if (lower.includes('design')) {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
    }
    if (lower.includes('module')) {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>';
    }
    if (lower.includes('reference')) {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>';
    }
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>';
  }

  function shortenSectionName(title) {
    const lower = title.toLowerCase();
    if (lower.includes('troubleshooting')) return 'Troubleshooting';
    if (lower.includes('design')) return 'Design';
    if (lower.includes('release')) return 'Release';
    if (lower.includes('module')) return 'Modules';
    if (lower.includes('reference')) return 'Reference';
    return title.split(/[&:–—-]/)[0].trim() || title;
  }

  function cleanDescription(raw) {
    const stripped = raw.replace(/^\s*:\s*/, '').trim();
    if (!stripped) return '';
    return stripped.charAt(0).toUpperCase() + stripped.slice(1);
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section';
  }

  function parseMarkdownLibrary(sourceEl) {
    const sections = [];
    let current = null;

    Array.from(sourceEl.children).forEach((node) => {
      const tag = node.tagName;
      if (tag === 'H2') {
        const title = node.textContent.trim();
        current = {
          id: slugify(title),
          title,
          shortTitle: shortenSectionName(title),
          blurb: '',
          items: []
        };
        sections.push(current);
      } else if (tag === 'P' && current && current.items.length === 0 && !current.blurb) {
        current.blurb = node.textContent.trim();
      } else if (tag === 'UL' && current) {
        Array.from(node.querySelectorAll('li')).forEach((li) => {
          const link = li.querySelector('a');
          if (!link) return;
          const title = link.textContent.trim();
          const href = link.getAttribute('href') || '#';
          const clone = li.cloneNode(true);
          const clonedLink = clone.querySelector('a');
          if (clonedLink) clonedLink.remove();
          const desc = cleanDescription(clone.textContent || '');
          current.items.push({
            title,
            href,
            desc,
            sectionId: current.id,
            sectionTitle: current.title,
            shortSection: current.shortTitle
          });
        });
      }
    });

    return sections.filter((s) => s.items.length > 0);
  }

  // Escape regex metacharacters and highlight matching terms in plain text
  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function renderHighlightedText(container, text, terms) {
    container.textContent = '';
    if (!terms.length || !text) {
      container.textContent = text;
      return;
    }

    const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        container.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const mark = document.createElement('mark');
      mark.textContent = match[0];
      container.appendChild(mark);
      lastIndex = pattern.lastIndex;
      if (match[0].length === 0) {
        pattern.lastIndex += 1;
      }
    }

    if (lastIndex < text.length) {
      container.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function initLibrary() {
    const sourceEl = document.getElementById('library-source');
    const cardsRoot = document.getElementById('library-cards');
    const controlsEl = document.getElementById('library-controls');
    const chipsEl = document.getElementById('filter-chips');
    const topbarNavEl = document.getElementById('topbar-nav');
    const emptyEl = document.getElementById('empty-state');
    const emptyResetBtn = document.getElementById('empty-reset');
    const searchInput = document.getElementById('library-search');
    const searchBox = searchInput ? searchInput.closest('.search-box') : null;
    const searchCount = document.getElementById('search-count');
    const searchClearBtn = document.getElementById('search-clear');

    if (!sourceEl || !cardsRoot) return;

    const sections = parseMarkdownLibrary(sourceEl);
    if (!sections.length) return;

    const totalArticles = sections.reduce((sum, s) => sum + s.items.length, 0);

    // Update stats and count up
    const statArticles = document.getElementById('stat-articles');
    const statCollections = document.getElementById('stat-collections');
    const statClouds = document.getElementById('stat-clouds');

    if (statArticles) {
      statArticles.setAttribute('data-count-target', String(totalArticles));
      animateCount(statArticles, totalArticles);
    }
    if (statCollections) {
      statCollections.setAttribute('data-count-target', String(sections.length));
      animateCount(statCollections, sections.length);
    }
    if (statClouds) {
      const cloudsTarget = Number(statClouds.getAttribute('data-count-target') || statClouds.textContent || 3);
      animateCount(statClouds, cloudsTarget);
    }

    // Build filter chips & topbar category links
    let activeSection = 'all';
    const chipButtons = [];
    const topbarButtons = [];

    function createChip(id, label, count) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip';
      btn.setAttribute('data-section', id);
      btn.setAttribute('aria-pressed', id === 'all' ? 'true' : 'false');
      if (id === 'all') btn.classList.add('is-active');

      const labelSpan = document.createElement('span');
      labelSpan.textContent = label;

      const countSpan = document.createElement('span');
      countSpan.className = 'chip-count';
      countSpan.textContent = String(count);

      btn.appendChild(labelSpan);
      btn.appendChild(countSpan);
      chipsEl.appendChild(btn);
      chipButtons.push(btn);
    }

    function createTopbarBtn(id, label) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topbar-nav-btn';
      btn.setAttribute('data-section', id);
      btn.setAttribute('aria-pressed', id === 'all' ? 'true' : 'false');
      if (id === 'all') btn.classList.add('is-active');
      btn.textContent = label;
      topbarNavEl.appendChild(btn);
      topbarButtons.push(btn);
    }

    if (chipsEl && controlsEl) {
      createChip('all', 'All', totalArticles);
      sections.forEach((sec) => {
        createChip(sec.id, sec.shortTitle, sec.items.length);
      });
      controlsEl.hidden = false;
    }

    if (topbarNavEl) {
      createTopbarBtn('all', 'All');
      sections.forEach((sec) => {
        createTopbarBtn(sec.id, sec.shortTitle);
      });
      topbarNavEl.hidden = false;
    }

    // Build sections & cards
    const cardEntries = [];
    const groupEntries = [];
    let revealIndex = 0;

    sections.forEach((sec) => {
      const groupEl = document.createElement('section');
      groupEl.className = 'lib-group';
      groupEl.setAttribute('data-section', sec.id);

      const headerEl = document.createElement('div');
      headerEl.className = 'lib-group-header';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'lib-group-title-wrap';

      const iconTile = document.createElement('div');
      iconTile.className = 'lib-icon-tile';
      iconTile.innerHTML = pickSectionIcon(sec.title);

      const headingBox = document.createElement('div');
      const h2 = document.createElement('h2');
      h2.className = 'lib-group-title';
      h2.textContent = sec.title;
      headingBox.appendChild(h2);

      if (sec.blurb) {
        const blurb = document.createElement('p');
        blurb.className = 'lib-group-blurb';
        blurb.textContent = sec.blurb;
        headingBox.appendChild(blurb);
      }

      titleWrap.appendChild(iconTile);
      titleWrap.appendChild(headingBox);

      const countBadge = document.createElement('span');
      countBadge.className = 'lib-group-count';
      countBadge.textContent = `${sec.items.length} ${sec.items.length === 1 ? 'article' : 'articles'}`;

      headerEl.appendChild(titleWrap);
      headerEl.appendChild(countBadge);

      const gridEl = document.createElement('div');
      gridEl.className = 'card-grid';

      const groupCards = [];

      sec.items.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'article-card';

        if (!reducedMotion) {
          card.classList.add('is-reveal');
          const delay = Math.min(revealIndex * 55, 330);
          card.style.setProperty('--reveal-delay', `${delay}ms`);
          revealIndex += 1;
        }

        const kicker = document.createElement('p');
        kicker.className = 'card-kicker';
        kicker.textContent = item.shortSection;

        const titleEl = document.createElement('h3');
        titleEl.className = 'card-title';
        const link = document.createElement('a');
        link.href = item.href;
        link.textContent = item.title;
        titleEl.appendChild(link);

        const descEl = document.createElement('p');
        descEl.className = 'card-desc';
        descEl.textContent = item.desc;

        const ctaEl = document.createElement('span');
        ctaEl.className = 'card-cta';
        ctaEl.setAttribute('aria-hidden', 'true');
        ctaEl.textContent = 'Read article →';

        card.appendChild(kicker);
        card.appendChild(titleEl);
        card.appendChild(descEl);
        card.appendChild(ctaEl);

        if (finePointer && !reducedMotion) {
          card.addEventListener('pointermove', (event) => {
            const rect = card.getBoundingClientRect();
            const px = event.clientX - rect.left;
            const py = event.clientY - rect.top;
            const nx = (px / rect.width - 0.5) * 2;
            const ny = (py / rect.height - 0.5) * 2;
            card.style.setProperty('--mx', `${px.toFixed(1)}px`);
            card.style.setProperty('--my', `${py.toFixed(1)}px`);
            card.style.setProperty('--ry', `${(nx * 5).toFixed(2)}deg`);
            card.style.setProperty('--rx', `${(-ny * 5).toFixed(2)}deg`);
          });

          card.addEventListener('pointerleave', () => {
            card.style.removeProperty('--rx');
            card.style.removeProperty('--ry');
          });
        }

        gridEl.appendChild(card);

        const entry = {
          card,
          kicker,
          link,
          descEl,
          item,
          haystack: `${item.title} ${item.desc} ${item.sectionTitle}`.toLowerCase()
        };
        cardEntries.push(entry);
        groupCards.push(entry);
      });

      groupEl.appendChild(headerEl);
      groupEl.appendChild(gridEl);
      cardsRoot.appendChild(groupEl);

      groupEntries.push({
        groupEl,
        countBadge,
        sectionId: sec.id,
        cards: groupCards
      });
    });

    // Replace raw Markdown list with enhanced cards
    sourceEl.hidden = true;
    cardsRoot.hidden = false;

    // IntersectionObserver scroll reveal with cleanup after transition
    if (!reducedMotion && 'IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target;
          observer.unobserve(card);
          card.classList.add('is-revealed');

          let cleaned = false;
          const cleanup = () => {
            if (cleaned) return;
            cleaned = true;
            card.classList.remove('is-reveal', 'is-revealed');
            card.style.removeProperty('--reveal-delay');
          };

          card.addEventListener('transitionend', (ev) => {
            if (ev.target === card && (ev.propertyName === 'transform' || ev.propertyName === 'opacity')) {
              cleanup();
            }
          }, { once: true });

          window.setTimeout(cleanup, 850);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

      cardEntries.forEach(({ card }) => revealObserver.observe(card));
    }

    // Apply filter + search + URL sync
    function syncQueryParam(query) {
      const url = new URL(window.location.href);
      if (query) {
        url.searchParams.set('q', query);
      } else {
        url.searchParams.delete('q');
      }
      window.history.replaceState(null, '', url.toString());
    }

    function applyFilter(syncUrl) {
      const rawQuery = searchInput ? searchInput.value.trim() : '';
      const terms = rawQuery
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      if (syncUrl) {
        syncQueryParam(rawQuery);
      }

      let visibleTotal = 0;

      groupEntries.forEach((group) => {
        const sectionMatch = activeSection === 'all' || group.sectionId === activeSection;
        let visibleInGroup = 0;

        group.cards.forEach((entry) => {
          const textMatch = terms.every((t) => entry.haystack.includes(t));
          const isVisible = sectionMatch && textMatch;
          entry.card.hidden = !isVisible;

          if (isVisible) {
            visibleInGroup += 1;
            visibleTotal += 1;
            renderHighlightedText(entry.link, entry.item.title, terms);
            renderHighlightedText(entry.descEl, entry.item.desc, terms);
            renderHighlightedText(entry.kicker, entry.item.shortSection, terms);
          }
        });

        group.groupEl.hidden = visibleInGroup === 0;
        group.countBadge.textContent = `${visibleInGroup} ${visibleInGroup === 1 ? 'article' : 'articles'}`;
      });

      if (emptyEl) {
        emptyEl.hidden = visibleTotal > 0;
      }

      if (searchBox) {
        searchBox.classList.toggle('has-query', Boolean(rawQuery));
      }
      if (searchClearBtn) {
        searchClearBtn.hidden = !rawQuery;
      }

      if (searchCount) {
        if (!rawQuery) {
          searchCount.hidden = true;
          searchCount.textContent = '';
        } else {
          const noun = visibleTotal === 1 ? 'article' : 'articles';
          const isEmpty = visibleTotal === 0;
          searchCount.classList.toggle('is-empty', isEmpty);
          if (isEmpty) {
            searchCount.removeAttribute('href');
            searchCount.setAttribute('tabindex', '-1');
            searchCount.removeAttribute('title');
            searchCount.textContent = '0 found';
            searchCount.setAttribute('aria-label', '0 articles found');
          } else {
            searchCount.setAttribute('href', '#library');
            searchCount.removeAttribute('tabindex');
            searchCount.setAttribute('title', 'Jump to matching articles');
            searchCount.textContent = `${visibleTotal} found ↓`;
            searchCount.setAttribute('aria-label', `${visibleTotal} ${noun} found, jump to results`);
          }
          searchCount.hidden = false;
        }
      }
    }

    function setActiveChip(sectionId) {
      activeSection = sectionId;
      chipButtons.concat(topbarButtons).forEach((btn) => {
        const isCurrent = btn.getAttribute('data-section') === sectionId;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });
      applyFilter(true);
    }

    chipButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveChip(btn.getAttribute('data-section') || 'all');
      });
    });

    topbarButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveChip(btn.getAttribute('data-section') || 'all');
        const libraryEl = document.getElementById('library');
        if (libraryEl) {
          libraryEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      });
    });

    if (searchInput) {
      const initialQ = new URLSearchParams(window.location.search).get('q');
      if (initialQ) {
        searchInput.value = initialQ;
      }

      searchInput.addEventListener('input', () => {
        applyFilter(true);
      });

      searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          if (searchInput.value) {
            searchInput.value = '';
            applyFilter(true);
          } else {
            searchInput.blur();
          }
        } else if (event.key === 'Enter') {
          event.preventDefault();
          const libraryEl = document.getElementById('library');
          if (libraryEl) {
            libraryEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
          }
        }
      });
    }

    if (searchCount) {
      searchCount.addEventListener('click', (event) => {
        if (searchCount.classList.contains('is-empty')) {
          event.preventDefault();
          return;
        }
        const libraryEl = document.getElementById('library');
        if (libraryEl) {
          event.preventDefault();
          libraryEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      });
    }

    if (searchClearBtn && searchInput) {
      searchClearBtn.addEventListener('click', () => {
        searchInput.value = '';
        applyFilter(true);
        searchInput.focus();
      });
    }

    if (emptyResetBtn) {
      emptyResetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        setActiveChip('all');
        if (searchInput) searchInput.focus();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const target = event.target;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping || !searchInput) {
        return;
      }
      event.preventDefault();
      searchInput.focus();
      searchInput.select();
    });

    applyFilter(false);
  }

  initTypewriter();
  initLibrary();
})();
