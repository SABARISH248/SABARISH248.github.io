/* ==========================================================================
   Sabarish T — Portfolio interactions
   ========================================================================== */

(() => {
  'use strict';

  const html = document.documentElement;
  const body = document.body;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  html.classList.add('js');

  /* ---------------------------------------------------------------------
     Preloader
     --------------------------------------------------------------------- */

  const loader = document.getElementById('loader');
  const loaderCount = document.getElementById('loaderCount');
  const loaderBar = document.getElementById('loaderBar');

  const finishLoading = () => {
    if (!loader || loader.classList.contains('is-done')) return;
    body.classList.add('loaded');
    html.classList.remove('is-loading');
    loader.classList.add('is-done');
    if (loaderCount) loaderCount.textContent = '100';
    if (loaderBar) loaderBar.style.transform = 'scaleX(1)';
    window.setTimeout(() => loader.remove(), 1300);
  };

  if (prefersReduced || !loader) {
    body.classList.add('loaded');
    html.classList.remove('is-loading');
    if (loader) loader.remove();
  } else {
    const start = performance.now();
    const duration = 850;
    let done = false;

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(eased * 100);
      if (loaderCount) loaderCount.textContent = String(value).padStart(2, '0');
      if (loaderBar) loaderBar.style.transform = `scaleX(${eased})`;
      if (t < 1) {
        requestAnimationFrame(tick);
      } else if (done) {
        finishLoading();
      }
    };
    requestAnimationFrame(tick);

    const ready = () => {
      done = true;
      const wait = Math.max(0, 900 - (performance.now() - start));
      window.setTimeout(finishLoading, wait);
    };

    if (document.readyState === 'complete') ready();
    else window.addEventListener('load', ready, { once: true });

    // Never hold the page hostage.
    window.setTimeout(() => {
      done = true;
      finishLoading();
    }, 2600);
  }

  /* ---------------------------------------------------------------------
     Theme
     --------------------------------------------------------------------- */

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (theme) => {
    html.dataset.theme = theme;
    try { localStorage.setItem('st-theme', theme); } catch (e) {}
    if (themeMeta) themeMeta.setAttribute('content', theme === 'light' ? '#f1efe9' : '#0a0a0a');
  };

  applyTheme(html.dataset.theme || 'dark');

  document.querySelectorAll('.theme-toggle').forEach((button) => {
    button.addEventListener('click', () => {
      applyTheme(html.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  });

  /* ---------------------------------------------------------------------
     Header
     --------------------------------------------------------------------- */

  const header = document.getElementById('siteHeader');
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------------------------------------------------------------------
     Mobile menu
     --------------------------------------------------------------------- */

  const menu = document.getElementById('menu');
  const menuBtn = document.getElementById('menuBtn');
  const menuClose = document.getElementById('menuClose');
  let menuOpen = false;

  const setMenu = (open) => {
    if (!menu || !menuBtn) return;
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    body.classList.toggle('menu-open', open);
    if (open) {
      const firstLink = menu.querySelector('.menu-nav a');
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else {
      menuBtn.focus({ preventScroll: true });
    }
  };

  if (menuBtn) menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  if (menuClose) menuClose.addEventListener('click', () => setMenu(false));
  if (menu) {
    menu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen) setMenu(false);
  });

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */

  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  document.querySelectorAll('.work-item').forEach((item) => {
    item.setAttribute('data-reveal', '');
    revealItems.push(item);
  });

  revealItems.forEach((el) => {
    const siblings = Array.from(el.parentElement?.children || []).filter((c) => c.hasAttribute('data-reveal'));
    const index = Math.max(0, siblings.indexOf(el));
    el.style.transitionDelay = `${Math.min(index * 55, 275)}ms`;
  });

  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------------------------------------------------------------------
     Word-by-word statement
     --------------------------------------------------------------------- */

  const wordsEl = document.querySelector('[data-words]');
  let wordNodes = [];
  let wordsReady = false;

  if (wordsEl) {
    const words = wordsEl.textContent.trim().split(/\s+/);
    wordsEl.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'word';
      span.textContent = word;
      wordsEl.appendChild(span);
      if (i < words.length - 1) wordsEl.appendChild(document.createTextNode(' '));
    });
    wordsEl.classList.add('words-ready');
    wordNodes = Array.from(wordsEl.querySelectorAll('.word'));
    wordsReady = true;
  }

  const updateWords = () => {
    if (!wordsReady || !wordsEl) return;
    const rect = wordsEl.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = (vh * 0.82 - rect.top) / (rect.height + vh * 0.28);
    const clamped = Math.min(1, Math.max(0, progress));
    const lit = Math.round(clamped * wordNodes.length);
    wordNodes.forEach((node, i) => node.classList.toggle('is-lit', i < lit));
  };

  /* ---------------------------------------------------------------------
     Number counters
     --------------------------------------------------------------------- */

  const animateNumber = (el) => {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const pad = parseInt(el.dataset.pad || '0', 10);
    if (Number.isNaN(target)) return;

    if (prefersReduced) {
      el.textContent = pad ? String(Math.round(target)).padStart(pad, '0') : target.toFixed(decimals);
      return;
    }

    const duration = 1500;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = target * eased;
      let text;
      if (pad) text = String(Math.round(value)).padStart(pad, '0');
      else text = value.toFixed(decimals);
      el.textContent = text;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = pad ? String(Math.round(target)).padStart(pad, '0') : target.toFixed(decimals);
    };
    requestAnimationFrame(step);
  };

  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateNumber(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach((el) => countObserver.observe(el));
  } else {
    counters.forEach(animateNumber);
  }

  /* ---------------------------------------------------------------------
     Scroll-linked updates
     --------------------------------------------------------------------- */

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateWords();
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateWords();

  /* ---------------------------------------------------------------------
     Active navigation
     --------------------------------------------------------------------- */

  const sections = ['top', 'about', 'work', 'toolkit', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const navLinks = Array.from(document.querySelectorAll('.site-nav a, .dock-link'));

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const target = (link.getAttribute('href') || '').replace('#', '');
      const isActive = target === id;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  const updateActive = () => {
    if (!sections.length) return;
    const y = window.scrollY;
    if (y < 120) {
      setActive('top');
      return;
    }
    const marker = y + window.innerHeight * 0.38;
    let current = 'top';
    sections.forEach((section) => {
      if (section.offsetTop <= marker) current = section.id;
    });
    setActive(current);
  };

  window.addEventListener('scroll', updateActive, { passive: true });
  window.addEventListener('resize', updateActive);
  updateActive();

  /* ---------------------------------------------------------------------
     Custom cursor
     --------------------------------------------------------------------- */

  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');

  if (finePointer && dot && ring && !prefersReduced) {
    html.classList.add('has-cursor');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let started = false;

    const hoverables = 'a, button, .work-item, .tags li, .interest, .copy-btn';
    const setHover = (state) => {
      dot.classList.toggle('is-hover', state);
      ring.classList.toggle('is-hover', state);
    };

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!started) {
        started = true;
        ringX = mouseX;
        ringY = mouseY;
      }
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      const target = event.target instanceof Element ? event.target.closest(hoverables) : null;
      setHover(Boolean(target));
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('pointerenter', () => {
      dot.style.opacity = '';
      ring.style.opacity = '';
    });

    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);
  }

  /* ---------------------------------------------------------------------
     Floating project preview
     --------------------------------------------------------------------- */

  const preview = document.getElementById('workPreview');
  const previewInner = document.getElementById('workPreviewInner');
  const canPreview = finePointer && window.matchMedia('(min-width: 821px)').matches;
  const templateIds = { tracely: 'visual-tracely', grocery: 'visual-grocery', flood: 'visual-flood' };

  if (preview && previewInner && canPreview) {
    const workItems = document.querySelectorAll('.work-item[data-project]');

    const positionPreview = (x, y) => {
      const w = preview.offsetWidth || 440;
      const h = preview.offsetHeight || 286;
      const pad = 18;
      const centerX = Math.min(Math.max(x + w * 0.14, w / 2 + pad), window.innerWidth - w / 2 - pad);
      const centerY = Math.min(Math.max(y, h / 2 + pad), window.innerHeight - h / 2 - pad);
      preview.style.left = `${centerX}px`;
      preview.style.top = `${centerY}px`;
    };

    workItems.forEach((item) => {
      const project = item.dataset.project;
      const template = document.getElementById(templateIds[project]);
      let shown = false;

      item.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse' || !template) return;
        previewInner.replaceChildren(template.content.cloneNode(true));
        showAt(event.clientX, event.clientY);
      });

      item.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        positionPreview(event.clientX, event.clientY);
        if (!shown) showAt(event.clientX, event.clientY);
      });

      item.addEventListener('pointerleave', () => hide());

      function showAt(x, y) {
        positionPreview(x, y);
        preview.classList.add('is-visible');
        shown = true;
      }
    });

    function hide() {
      preview.classList.remove('is-visible');
    }

    window.addEventListener('scroll', hide, { passive: true });
    document.addEventListener('pointerleave', hide);
  }

  /* ---------------------------------------------------------------------
     Project dialogs
     --------------------------------------------------------------------- */

  const dialogs = Array.from(document.querySelectorAll('.project-dialog'));

  document.querySelectorAll('[data-dialog]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const dialog = document.getElementById(trigger.dataset.dialog);
      if (!dialog) return;
      const visual = dialog.querySelector('.dialog-visual');
      const template = document.getElementById(templateIds[trigger.closest('.work-item')?.dataset.project]);
      if (visual && template && !visual.hasChildNodes()) {
        visual.appendChild(template.content.cloneNode(true));
      }
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      body.classList.add('dialog-open');
    });
  });

  dialogs.forEach((dialog) => {
    const closeBtn = dialog.querySelector('.dialog-close');
    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener('close', () => {
      if (!dialogs.some((d) => d.open)) body.classList.remove('dialog-open');
    });
  });

  /* ---------------------------------------------------------------------
     Copy email + toast
     --------------------------------------------------------------------- */

  let toastEl = null;
  let toastTimer = null;

  const toast = (message) => {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    requestAnimationFrame(() => toastEl.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  };

  const copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied';
        toast('Email copied to clipboard');
        window.setTimeout(() => { copyBtn.textContent = 'Copy email'; }, 2200);
      } catch (err) {
        const input = document.createElement('textarea');
        input.value = email;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        try { document.execCommand('copy'); toast('Email copied to clipboard'); } catch (e) { toast(email); }
        input.remove();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Local clock (IST)
     --------------------------------------------------------------------- */

  const clock = document.getElementById('localTime');
  if (clock) {
    const format = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const updateClock = () => { clock.textContent = format.format(new Date()); };
    updateClock();
    window.setInterval(updateClock, 30000);
  }
})();
