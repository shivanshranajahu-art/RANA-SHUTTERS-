/**
 * ================================================================
 * RANA SHUTTERS — script.js v2.0
 * Handles: navbar, mobile drawer, scroll reveal, counters,
 *          testimonial slider, product carousel dots,
 *          feedback form validation (Netlify-compatible)
 * ================================================================
 */

'use strict';

/* ================================================================
   1. NAVBAR — scroll shrink + active link spy
================================================================ */
const navbar = document.getElementById('navbar');
const sections = Array.from(document.querySelectorAll('section[id]'));
const navLinkEls = document.querySelectorAll('.nav-links a[href^="#"]');

function onScroll() {
  /* Shrink navbar */
  navbar.classList.toggle('scrolled', window.scrollY > 60);

  /* Active link highlight */
  const midY = window.scrollY + window.innerHeight * 0.35;
  let active = null;
  sections.forEach(sec => {
    if (sec.offsetTop <= midY) active = sec.id;
  });
  navLinkEls.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${active}`);
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); // run once on load


/* ================================================================
   2. MOBILE DRAWER
================================================================ */
const hamBtn   = document.getElementById('ham-btn');
const mobDrawer= document.getElementById('mob-drawer');
let drawerOpen = false;

function openDrawer() {
  drawerOpen = true;
  hamBtn.classList.add('open');
  hamBtn.setAttribute('aria-expanded', 'true');
  mobDrawer.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  drawerOpen = false;
  hamBtn.classList.remove('open');
  hamBtn.setAttribute('aria-expanded', 'false');
  mobDrawer.classList.remove('open');
  document.body.style.overflow = '';
}

hamBtn.addEventListener('click', () => drawerOpen ? closeDrawer() : openDrawer());
document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawerOpen) closeDrawer(); });

/* Expose to inline onclick */
window.closeDrawer = closeDrawer;


/* ================================================================
   3. SMOOTH SCROLL for anchor links
================================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(getComputedStyle(document.documentElement).scrollPaddingTop) || 78;
    window.scrollTo({ top: target.offsetTop - offset + 1, behavior: 'smooth' });
  });
});


/* ================================================================
   4. SCROLL REVEAL with IntersectionObserver
================================================================ */
(function initReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
})();


/* ================================================================
   5. ANIMATED COUNTERS (hero stats)
================================================================ */
(function initCounters() {
  const targets = document.querySelectorAll('[data-count]');
  if (!targets.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el  = entry.target;
      const end = parseInt(el.dataset.count);
      const dur = 1800;
      const start = performance.now();

      function tick(now) {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(eased * end) + '+';
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.6 });

  targets.forEach(el => io.observe(el));
})();


/* ================================================================
   6. TESTIMONIAL SLIDER (auto-advance)
================================================================ */
(function initTestiSlider() {
  const track  = document.getElementById('testi-track');
  const dotsEl = document.getElementById('testi-dots');
  const prevBtn= document.getElementById('testi-prev');
  const nextBtn= document.getElementById('testi-next');
  if (!track) return;

  const slides = Array.from(track.querySelectorAll('.testi-slide'));
  const total  = slides.length;
  let current  = 0;
  let autoTimer;

  /* Build dots */
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'testi-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Go to review ${i + 1}`);
    d.setAttribute('role', 'tab');
    d.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(d);
  });

  function goTo(idx) {
    current = (idx + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsEl.querySelectorAll('.testi-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-selected', i === current);
    });
    resetAuto();
  }

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 5500);
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  /* Touch swipe */
  let tx = 0;
  track.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const dx = tx - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 45) goTo(dx > 0 ? current + 1 : current - 1);
  }, { passive: true });

  /* Pause on hover/focus */
  track.parentElement.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.parentElement.addEventListener('mouseleave', resetAuto);
  track.parentElement.addEventListener('focusin',  () => clearInterval(autoTimer));
  track.parentElement.addEventListener('focusout', resetAuto);

  resetAuto();
})();


/* ================================================================
   7. PRODUCT CAROUSEL DOTS (mobile)
================================================================ */
(function initProdDots() {
  const grid  = document.getElementById('prod-grid');
  const dotsEl= document.getElementById('prod-dots');
  if (!grid || !dotsEl) return;

  const cards = Array.from(grid.querySelectorAll('.prod-card'));
  if (!cards.length) return;

  /* Only active on mobile (grid becomes flex-scroll) */
  function isMobile() { return window.innerWidth <= 768; }

  function buildDots() {
    dotsEl.innerHTML = '';
    if (!isMobile()) return;
    cards.forEach((_, i) => {
      const d = document.createElement('span');
      if (i === 0) d.classList.add('active');
      d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', `Product ${i + 1}`);
      d.addEventListener('click', () => {
        cards[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      });
      dotsEl.appendChild(d);
    });
  }

  function syncDots() {
    if (!isMobile()) return;
    const scrollLeft = grid.scrollLeft;
    const cardWidth  = cards[0].getBoundingClientRect().width + 18; // gap
    const idx = Math.round(scrollLeft / cardWidth);
    dotsEl.querySelectorAll('span').forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  grid.addEventListener('scroll', syncDots, { passive: true });
  window.addEventListener('resize', buildDots);
  buildDots();
})();


/* ================================================================
   8. FEEDBACK FORM — validation + Netlify integration
================================================================ */
(function initForm() {
  const form      = document.getElementById('feedback-form');
  const submitBtn = document.getElementById('form-submit-btn');
  const formOk    = document.getElementById('form-ok');
  if (!form) return;

  /* ── Helper: set field state ── */
  function setField(fieldId, errId, valid) {
    const field = document.getElementById(fieldId);
    const err   = document.getElementById(errId);
    if (!field || !err) return;
    field.classList.toggle('err', !valid);
    field.classList.toggle('ok',   valid);
    err.classList.toggle('show', !valid);
  }

  /* ── Validate entire form, returns bool ── */
  function validate() {
    let ok = true;

    /* Rating */
    const ratingOk = [...form.querySelectorAll('[name="rating"]')].some(r => r.checked);
    const ratingErr = document.getElementById('err-rating');
    const starGroup = document.getElementById('star-group');
    if (!ratingOk) {
      ratingErr.classList.add('show');
      starGroup.style.outline = '2px solid var(--red)';
      starGroup.style.outlineOffset = '4px';
      ok = false;
    } else {
      ratingErr.classList.remove('show');
      starGroup.style.outline = 'none';
    }

    /* Name */
    const nameVal = (document.getElementById('f-name').value || '').trim();
    const nameOk  = nameVal.length >= 2;
    setField('f-name', 'err-name', nameOk);
    if (!nameOk) ok = false;

    /* Product */
    const prodVal = (document.getElementById('f-product').value || '').trim();
    const prodOk  = prodVal !== '';
    setField('f-product', 'err-product', prodOk);
    if (!prodOk) ok = false;

    /* Message */
    const msgVal = (document.getElementById('f-msg').value || '').trim();
    const msgOk  = msgVal.length >= 20;
    setField('f-msg', 'err-msg', msgOk);
    if (!msgOk) ok = false;

    return ok;
  }

  /* ── Live validation ── */
  ['f-name', 'f-product', 'f-msg'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input',  () => validate());
    el.addEventListener('change', () => validate());
  });
  form.querySelectorAll('[name="rating"]').forEach(r => {
    r.addEventListener('change', () => validate());
  });

  /* ── Keyboard accessibility for star labels ── */
  form.querySelectorAll('.star-pick label').forEach(lbl => {
    lbl.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const input = document.getElementById(lbl.getAttribute('for'));
        if (input) { input.checked = true; input.dispatchEvent(new Event('change')); }
      }
    });
  });

  /* ── Submit handler ── */
  form.addEventListener('submit', async function (e) {
    if (!validate()) {
      e.preventDefault();
      /* Scroll to first error */
      const firstErr = form.querySelector('.err, [style*="outline: 2px"]');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    /* On local (file://, localhost) — intercept for UX demo */
    const isLocal = ['file:', 'localhost', '127.0.0.1'].some(h =>
      window.location.protocol === 'file:' || window.location.hostname.includes(h)
    );

    if (isLocal) {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting…';

      await new Promise(r => setTimeout(r, 1300));

      submitBtn.style.display = 'none';
      formOk.classList.add('show');
      form.reset();

      /* Remove success styles */
      form.querySelectorAll('.ok').forEach(el => el.classList.remove('ok'));
      document.getElementById('star-group').style.outline = 'none';

      setTimeout(() => {
        submitBtn.style.display = '';
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Feedback';
        formOk.classList.remove('show');
      }, 6000);
    }
    /* On Netlify → form submits normally via POST; Netlify intercepts */
  });
})();


/* ================================================================
   9. PARALLAX on hero bg (subtle, RAF-based)
================================================================ */
(function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight) {
          heroBg.style.transform = `translateY(${y * 0.28}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();


/* ================================================================
   10. PAGE LOAD — remove hidden state
================================================================ */
window.addEventListener('load', () => {
  document.body.classList.add('ready');
  onScroll();
});
