(() => {
  'use strict';

  const articleBody = document.getElementById('article-body');
  if (!articleBody) return;

  const articleShell = document.getElementById('article-shell');
  const readTimeEl = document.getElementById('read-time');
  const tocSidebar = document.getElementById('toc-sidebar');
  const tocNav = document.getElementById('toc-nav');

  // 1. Reading time (~220 words per minute)
  if (readTimeEl) {
    const text = (articleBody.textContent || '').trim();
    const words = text ? text.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.round(words / 220));
    readTimeEl.textContent = `${minutes} min read`;
  }

  // 2. Wrap tables in scrollable rounded frames & hide empty header rows
  articleBody.querySelectorAll('table').forEach((table) => {
    if (!table.parentElement || !table.parentElement.classList.contains('table-wrap')) {
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    }

    const thead = table.querySelector('thead');
    if (thead) {
      const ths = Array.from(thead.querySelectorAll('th'));
      const allEmpty = ths.length > 0 && ths.every((th) => th.textContent.trim() === '');
      if (allEmpty) {
        thead.classList.add('is-empty');
      }
    }
  });

  // 3. Enhance code blocks with language header and Copy button
  const LANG_LABELS = {
    bash: 'Bash',
    sh: 'Bash',
    shell: 'Bash',
    zsh: 'Bash',
    powershell: 'PowerShell',
    pwsh: 'PowerShell',
    ps1: 'PowerShell',
    hcl: 'HCL',
    terraform: 'HCL',
    tf: 'HCL',
    json: 'JSON',
    diff: 'Diff',
    patch: 'Diff',
    text: 'Text',
    plaintext: 'Text',
    txt: 'Text',
    yaml: 'YAML',
    yml: 'YAML',
    markdown: 'Markdown',
    md: 'Markdown'
  };

  function detectLanguage(container, codeEl) {
    const classes = `${container.className || ''} ${codeEl ? codeEl.className || '' : ''}`;
    const match = classes.match(/language-([a-z0-9_-]+)/i);
    if (!match) return 'Text';
    const raw = match[1].toLowerCase();
    return LANG_LABELS[raw] || raw.toUpperCase();
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  const codeTargets = [];
  articleBody.querySelectorAll('div.highlighter-rouge').forEach((block) => {
    codeTargets.push(block);
  });
  articleBody.querySelectorAll('pre').forEach((pre) => {
    if (!pre.closest('div.highlighter-rouge') && !pre.closest('.code-block')) {
      codeTargets.push(pre);
    }
  });

  codeTargets.forEach((target) => {
    if (target.closest('.code-block')) return;
    const pre = target.tagName === 'PRE' ? target : target.querySelector('pre');
    if (!pre) return;
    const codeEl = pre.querySelector('code');
    const langLabel = detectLanguage(target, codeEl);

    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';

    const header = document.createElement('div');
    header.className = 'code-header';

    const langSpan = document.createElement('span');
    langSpan.className = 'code-lang';
    langSpan.textContent = langLabel;

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-copy';
    copyBtn.textContent = 'Copy';

    let resetTimer = null;
    copyBtn.addEventListener('click', () => {
      const content = (codeEl ? codeEl.textContent : pre.textContent) || '';
      copyText(content).then(() => {
        copyBtn.textContent = 'Copied ✓';
        copyBtn.classList.add('is-copied');
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 1800);
      }).catch(() => {});
    });

    header.appendChild(langSpan);
    header.appendChild(copyBtn);

    target.parentNode.insertBefore(wrapper, target);
    wrapper.appendChild(header);
    wrapper.appendChild(target);
  });

  // 4. Heading IDs, anchor links (#), and "On this page" TOC
  const usedIds = new Set();
  articleBody.querySelectorAll('[id]').forEach((el) => {
    if (el.id) usedIds.add(el.id);
  });

  function ensureHeadingId(heading) {
    if (heading.id) return heading.id;
    const base = (heading.textContent || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section';
    let candidate = base;
    let index = 2;
    while (usedIds.has(candidate)) {
      candidate = `${base}-${index}`;
      index += 1;
    }
    usedIds.add(candidate);
    heading.id = candidate;
    return candidate;
  }

  articleBody.querySelectorAll('h2, h3, h4').forEach((heading) => {
    const id = ensureHeadingId(heading);
    if (!heading.querySelector('.heading-anchor')) {
      const anchor = document.createElement('a');
      anchor.className = 'heading-anchor';
      anchor.href = `#${id}`;
      anchor.setAttribute('aria-label', `Link to ${heading.textContent.trim()}`);
      anchor.textContent = '#';
      heading.appendChild(anchor);
    }
  });

  const tocHeadings = Array.from(articleBody.querySelectorAll('h2, h3'));
  if (!tocSidebar || !tocNav || tocHeadings.length < 3) {
    if (articleShell) articleShell.classList.add('no-toc');
    if (tocSidebar) tocSidebar.hidden = true;
    return;
  }

  const tocLinks = tocHeadings.map((heading) => {
    const clone = heading.cloneNode(true);
    const anchor = clone.querySelector('.heading-anchor');
    if (anchor) anchor.remove();
    const label = clone.textContent.trim();

    const link = document.createElement('a');
    link.className = `toc-link is-${heading.tagName.toLowerCase()}`;
    link.href = `#${heading.id}`;
    link.textContent = label;
    tocNav.appendChild(link);
    return { heading, link };
  });

  tocSidebar.hidden = false;

  // Scroll spy keeping active TOC item visible inside sidebar
  let activeId = '';

  function setActiveToc(id) {
    if (!id || id === activeId) return;
    activeId = id;
    let activeLink = null;
    tocLinks.forEach(({ heading, link }) => {
      const match = heading.id === id;
      link.classList.toggle('is-active', match);
      if (match) activeLink = link;
    });

    if (activeLink && tocSidebar.scrollHeight > tocSidebar.clientHeight) {
      const linkTop = activeLink.offsetTop;
      const linkBottom = linkTop + activeLink.offsetHeight;
      const viewTop = tocSidebar.scrollTop;
      const viewBottom = viewTop + tocSidebar.clientHeight;
      if (linkTop < viewTop + 16) {
        tocSidebar.scrollTop = Math.max(0, linkTop - 24);
      } else if (linkBottom > viewBottom - 16) {
        tocSidebar.scrollTop = linkBottom - tocSidebar.clientHeight + 24;
      }
    }
  }

  function updateScrollSpy() {
    const offset = 120;
    let current = tocLinks[0].heading.id;
    for (let i = 0; i < tocLinks.length; i += 1) {
      const top = tocLinks[i].heading.getBoundingClientRect().top;
      if (top <= offset) {
        current = tocLinks[i].heading.id;
      } else {
        break;
      }
    }
    setActiveToc(current);
  }

  let spyTicking = false;
  window.addEventListener('scroll', () => {
    if (!spyTicking) {
      spyTicking = true;
      window.requestAnimationFrame(() => {
        spyTicking = false;
        updateScrollSpy();
      });
    }
  }, { passive: true });

  updateScrollSpy();
})();
