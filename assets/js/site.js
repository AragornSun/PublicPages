(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;

  const progressBar = document.getElementById('reading-progress-bar');
  const topbar = document.getElementById('topbar');
  const backToTop = document.getElementById('back-to-top');
  const canvas = document.getElementById('constellation');

  // Scroll chrome updates (progress bar, sticky topbar, back-to-top button)
  let scrollTicking = false;

  function updateScrollChrome() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (topbar) {
      topbar.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollY > 600);
    }
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollChrome);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollChrome();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  // Constellation background canvas
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let points = [];
  let animId = null;
  const mouse = { x: null, y: null };
  const POINT_CONNECT_DIST = 130;
  const MOUSE_CONNECT_DIST = 180;

  function buildPoints() {
    const area = width * height;
    const targetCount = Math.min(90, Math.max(12, Math.floor(area / 16000)));
    const next = [];
    for (let i = 0; i < targetCount; i += 1) {
      const speed = 0.14 + Math.random() * 0.24;
      const angle = Math.random() * Math.PI * 2;
      next.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 1.1 + Math.random() * 1.1
      });
    }
    points = next;
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildPoints();
  }

  function stepConstellation() {
    if (prefersReducedMotion || document.hidden) {
      animId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < points.length; i += 1) {
      const p = points[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      else if (p.x > width) p.x = 0;

      if (p.y < 0) p.y = height;
      else if (p.y > height) p.y = 0;
    }

    // Violet edges between nearby points
    ctx.lineWidth = 1;
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j += 1) {
        const b = points[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < POINT_CONNECT_DIST) {
          const alpha = (1 - dist / POINT_CONNECT_DIST) * 0.28;
          ctx.strokeStyle = `rgba(167, 139, 250, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Cyan lines to cursor
      if (mouse.x !== null && mouse.y !== null) {
        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < MOUSE_CONNECT_DIST) {
          const alpha = (1 - mdist / MOUSE_CONNECT_DIST) * 0.42;
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    // Star points
    ctx.fillStyle = 'rgba(232, 237, 247, 0.52)';
    for (let i = 0; i < points.length; i += 1) {
      const p = points[i];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    animId = window.requestAnimationFrame(stepConstellation);
  }

  function startConstellation() {
    if (prefersReducedMotion || document.hidden || animId !== null) {
      return;
    }
    animId = window.requestAnimationFrame(stepConstellation);
  }

  function stopConstellation(clear) {
    if (animId !== null) {
      window.cancelAnimationFrame(animId);
      animId = null;
    }
    if (clear) {
      ctx.clearRect(0, 0, width, height);
    }
  }

  window.addEventListener('mousemove', (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  window.addEventListener('resize', () => {
    resizeCanvas();
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopConstellation(false);
    } else {
      startConstellation();
    }
  });

  function handleReducedMotionChange(event) {
    prefersReducedMotion = event.matches;
    if (prefersReducedMotion) {
      stopConstellation(true);
    } else {
      resizeCanvas();
      startConstellation();
    }
  }

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
  }

  resizeCanvas();
  if (!prefersReducedMotion) {
    startConstellation();
  }
})();
