/* ==== Elektriciteit & Renovatiewerken Peter Coene ==== */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Mobile navigation ---- */
  var navToggle = document.getElementById('navToggle');
  var mobileNav = document.getElementById('mobileNav');
  var mobileNavBackdrop = document.getElementById('mobileNavBackdrop');
  var mobileNavClose = document.getElementById('mobileNavClose');
  var mobileNavLinks = mobileNav ? mobileNav.querySelectorAll('.mobile-nav-links a') : [];

  function openNav() {
    if (!mobileNav || !mobileNavBackdrop || !navToggle) return;
    mobileNav.classList.add('is-open');
    mobileNavBackdrop.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Menu sluiten');
    mobileNav.setAttribute('aria-hidden', 'false');
    mobileNavBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('nav-open');
    if (mobileNavClose) mobileNavClose.focus();
  }

  function closeNav() {
    if (!mobileNav || !mobileNavBackdrop || !navToggle) return;
    mobileNav.classList.remove('is-open');
    mobileNavBackdrop.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Menu openen');
    mobileNav.setAttribute('aria-hidden', 'true');
    mobileNavBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('nav-open');
    navToggle.focus();
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeNav() : openNav();
    });
  }
  if (mobileNavClose) mobileNavClose.addEventListener('click', closeNav);
  if (mobileNavBackdrop) mobileNavBackdrop.addEventListener('click', closeNav);
  mobileNavLinks.forEach(function (link) { link.addEventListener('click', closeNav); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navToggle && navToggle.getAttribute('aria-expanded') === 'true') {
      closeNav();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 860 && navToggle && navToggle.getAttribute('aria-expanded') === 'true') {
      closeNav();
    }
  });

  /* ---- Header shadow on scroll ---- */
  var header = document.querySelector('.site-header');
  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  }
  updateHeaderScroll();
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });

  /* ---- Auto-stagger for repeating groups ---- */
  var groups = [
    { sel: '.services .service', step: 90 },
    { sel: '.reviews .review', step: 110 },
    { sel: '.timeline li', step: 90 },
    { sel: '.reasons li', step: 80 },
    { sel: '.footer-grid > *', step: 80 },
    { sel: '.hero-meta li', step: 120 }
  ];
  groups.forEach(function (g) {
    document.querySelectorAll(g.sel).forEach(function (el, i) {
      if (!el.hasAttribute('data-aos')) el.setAttribute('data-aos', 'fade-up');
      if (!el.hasAttribute('data-aos-delay')) el.setAttribute('data-aos-delay', String(i * g.step));
    });
  });

  document.querySelectorAll('.hero-media, .over-media').forEach(function (el) {
    el.classList.add('reveal-img');
  });

  /* ---- Animate on scroll ---- */
  var aosElements = document.querySelectorAll('[data-aos], .reveal-img, .section-head');
  aosElements.forEach(function (el) {
    var d = el.getAttribute('data-aos-delay');
    if (d) el.style.setProperty('--aos-delay', d + 'ms');
  });

  if (prefersReduced || !('IntersectionObserver' in window)) {
    aosElements.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });
    aosElements.forEach(function (el) { observer.observe(el); });
  }

  /* ---- Hero parallax ---- */
  var heroImg = document.querySelector('.hero-media img');
  if (heroImg && !prefersReduced) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 700);
        heroImg.style.transform = 'translate3d(0,' + (y * 0.06) + 'px,0) scale(1.02)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---- Current year in footer ---- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear().toString();

  /* ---- Contact form: validate + send to FormSubmit ---- */
  var contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  var submitBtn = contactForm.querySelector('button[type="submit"]');
  var originalBtnText = submitBtn ? submitBtn.textContent : '';
  var successEl = contactForm.querySelector('.form-success');

  function setError(name, msg) {
    var input = contactForm.querySelector('[name="' + name + '"]');
    if (!input) return;
    var field = input.parentElement;
    while (field && !field.classList.contains('field')) field = field.parentElement;
    if (!field) return;
    field.classList.toggle('invalid', !!msg);
    var err = contactForm.querySelector('.error[data-for="' + name + '"]');
    if (err) err.textContent = msg || '';
  }

  function validate() {
    var ok = true;
    var data = {
      naam: contactForm.naam.value.trim(),
      email: contactForm.email.value.trim(),
      tel: contactForm.tel.value.trim(),
      onderwerp: contactForm.onderwerp.value.trim(),
      bericht: contactForm.bericht.value.trim()
    };
    if (data.naam.length < 2) { setError('naam', 'Vul uw naam in.'); ok = false; } else setError('naam');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { setError('email', 'Geef een geldig e-mailadres.'); ok = false; } else setError('email');
    if (data.tel.replace(/[^\d]/g, '').length < 8) { setError('tel', 'Geef een geldig telefoonnummer.'); ok = false; } else setError('tel');
    if (data.onderwerp.length < 2) { setError('onderwerp', 'Vul een onderwerp in.'); ok = false; } else setError('onderwerp');
    if (data.bericht.length < 10) { setError('bericht', 'Uw bericht is nog wat kort.'); ok = false; } else setError('bericht');
    return ok;
  }

  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validate()) {
      if (successEl) successEl.hidden = true;
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Bezig met versturen...';
    }
    if (successEl) successEl.hidden = true;

    var formData = new FormData(contactForm);

    fetch(contactForm.action, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: formData
    })
      .then(function (response) {
        if (!response.ok) throw new Error('Netwerkfout');
        return response.json().catch(function () { return {}; });
      })
      .then(function () {
        if (successEl) {
          successEl.hidden = false;
          successEl.classList.remove('is-error');
          successEl.textContent = 'Bedankt! Uw bericht is verstuurd. Peter neemt zo snel mogelijk contact met u op.';
          successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        contactForm.reset();
      })
      .catch(function () {
        if (successEl) {
          successEl.hidden = false;
          successEl.classList.add('is-error');
          successEl.textContent = 'Er ging iets mis bij het versturen. Bel Peter rechtstreeks op 0479 64 44 84 of mail info@petercoene.be.';
        }
      })
      .then(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      });
  });
})();
