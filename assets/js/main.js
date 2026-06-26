(function () {
  'use strict';

  /* ---------- Scroll state ---------- */
  const header = document.getElementById('header');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (!header) return;
    header.classList.toggle('scrolled', y > 8);
    lastScroll = y;
  }, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const navMobile = document.getElementById('navMobile');
  if (menuToggle && navMobile) {
    menuToggle.addEventListener('click', () => {
      const open = navMobile.classList.toggle('open');
      menuToggle.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    navMobile.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navMobile.classList.remove('open');
        menuToggle.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- Scroll reveal with stagger ---------- */
  const revealMap = new Map();

  const observeReveal = (selector, extraClass = '') => {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    els.forEach(el => {
      if (extraClass) el.classList.add(extraClass);
      el.classList.add('reveal');
    });
    revealMap.set(selector, els);
  };

  /* Register sections to reveal */
  observeReveal('.card-simple', 'delay-1');
  observeReveal('.method-cell', 'delay-1');
  observeReveal('.faculty-item', 'delay-1');
  observeReveal('.test-item');
  observeReveal('.comp-card', 'delay-1');
  observeReveal('.stat-cell');
  observeReveal('.stat-icon-cell');
  observeReveal('.tl-item', 'delay-1');
  observeReveal('.tl-icon-item', 'delay-1');
  observeReveal('.contact-card', 'delay-1');
  observeReveal('.career-card', 'delay-1');
  observeReveal('.enq-item', 'delay-1');
  observeReveal('.prog-sidebar');
  observeReveal('.hero-split-content');
  observeReveal('.gallery-item', 'delay-1');
  observeReveal('.blog-card', 'delay-1');

  /* Stagger: each item in a grid gets incremental delay */
  const applyStagger = (containerSel, itemSel, baseDelay = 0.05) => {
    const containers = document.querySelectorAll(containerSel);
    containers.forEach(container => {
      const items = container.querySelectorAll(itemSel);
      items.forEach((el, i) => {
        el.style.transitionDelay = `${i * baseDelay}s`;
      });
    });
  };

  applyStagger('.card-grid-4', '.card-simple');
  applyStagger('.faculty-grid', '.faculty-item');
  applyStagger('.method-2col', '.method-cell');
  applyStagger('.comp-grid', '.comp-card');
  applyStagger('.tl-grid', '.tl-item, .tl-icon-item');
  applyStagger('.contact-grid', '.contact-card');
  applyStagger('.careers-grid', '.career-card');
  applyStagger('.enq-grid', '.enq-item');
  applyStagger('.test-grid', '.test-item');
  applyStagger('.gallery-grid', '.gallery-item');
  applyStagger('.blog-grid', '.blog-card');

  /* IntersectionObserver for reveal */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    /* Also observe stat cells */
    document.querySelectorAll('.stat-cell, .stat-icon-cell').forEach(el => observer.observe(el));
  } else {
    document.querySelectorAll('.reveal, .stat-cell, .stat-icon-cell').forEach(el => el.classList.add('in'));
  }

  /* ---------- Stat counter ---------- */
  const statNums = document.querySelectorAll('.stat-num');
  const animateNum = (el) => {
    const text = el.textContent.trim();
    const match = text.match(/^([\d.]+)(.*)$/);
    if (!match) return;
    const target = parseFloat(match[1]);
    const suffix = match[2] || '';
    const hasPlus = text.includes('+');
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const current = target * ease;
      let display = target % 1 === 0 ? Math.round(current).toString() : current.toFixed(1);
      let html = display;
      if (hasPlus) html += '<sup>+</sup>';
      el.innerHTML = html;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const numIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateNum(entry.target);
          numIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    statNums.forEach(el => numIO.observe(el));
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const toggle = () => item.classList.toggle('open');
    item.addEventListener('click', toggle);
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  /* ---------- Contact form ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thank you. A counsellor will call you back within 24 hours.');
      form.reset();
    });
  }

  /* ---------- Smooth scroll for anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- Filter tabs ---------- */
  document.querySelectorAll('.filter-tabs').forEach(tabs => {
    tabs.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.dataset.filter;
        const grid = tabs.parentElement.querySelector('.filter-grid') || tabs.nextElementSibling;
        if (!grid) return;
        grid.querySelectorAll('[data-category]').forEach(item => {
          item.style.display = (filter === 'all' || item.dataset.category === filter) ? '' : 'none';
        });
      });
    });
  });

  /* ---------- Active nav link ---------- */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

})();
