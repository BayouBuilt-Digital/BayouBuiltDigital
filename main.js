/* ============================================
   BAYOUBUILT DIGITAL — MAIN SCRIPT
   D & G Fuzion LLC DBA BayouBuilt Digital
   ============================================ */

// ── NAV TOGGLE ──────────────────────────────
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var links  = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', function () {
    var open = links.classList.toggle('nav-open');
    toggle.classList.toggle('nav-toggle--active');
    toggle.setAttribute('aria-expanded', String(open));
  });

  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      links.classList.remove('nav-open');
      toggle.classList.remove('nav-toggle--active');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();

// ── ACTIVE NAV HIGHLIGHTING ON SCROLL ───────
(function () {
  var sections = document.querySelectorAll('section[id], .services-bg[id], .contact-bg[id]');
  var navLinks = document.querySelectorAll('.nav-links a');
  if (!sections.length || !navLinks.length) return;

  function updateActive() {
    var scrollY = window.scrollY + 120;
    var current = '';
    sections.forEach(function (section) {
      if (section.offsetTop <= scrollY) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();

// ── SCROLL TO TOP ───────────────────────────
(function () {
  var btn = document.querySelector('.scroll-top');
  if (!btn) return;

  window.addEventListener('scroll', function () {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// ── WORK CAROUSEL ───────────────────────────
(function () {
  var carousel = document.querySelector('.work-carousel');
  if (!carousel) return;

  var track  = carousel.querySelector('.carousel-track');
  var slides = carousel.querySelectorAll('.carousel-slide');
  var dots   = carousel.querySelectorAll('.carousel-dot');
  var prev   = carousel.querySelector('.carousel-arrow--prev');
  var next   = carousel.querySelector('.carousel-arrow--next');
  var count  = slides.length;
  var index  = 0;

  function goTo(i) {
    index = (i + count) % count;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.style.transform = 'translateX(calc(' + (-index * 100) + '% - ' + (index * gap) + 'px))';

    slides.forEach(function (slide, n) {
      var active = n === index;
      slide.setAttribute('aria-hidden', String(!active));
      slide.inert = !active;
    });
    dots.forEach(function (dot, n) {
      if (n === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  prev.addEventListener('click', function () { goTo(index - 1); });
  next.addEventListener('click', function () { goTo(index + 1); });
  dots.forEach(function (dot, n) {
    dot.addEventListener('click', function () { goTo(n); });
  });

  carousel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
  });

  // Swipe on touch devices
  var startX = null, startY = null;
  track.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  track.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) goTo(index + (dx < 0 ? 1 : -1));
    startX = startY = null;
  }, { passive: true });

  // Gap is in px, so re-align when the breakpoint changes it
  window.addEventListener('resize', function () { goTo(index); });

  goTo(0);
})();

// ── CONTACT FORM (mailto) ───────────────────
(function () {
  var form = document.getElementById('contact-form');
  if (!form || form.tagName !== 'FORM') return;

  var status = document.getElementById('form-status');
  var EMAIL_TO = 'contact@bayoubuilt-digital.com';

  function setStatus(msg, ok) {
    if (!status) return;
    status.textContent = msg;
    status.hidden = false;
    status.classList.remove('form-status--success', 'form-status--error');
    status.classList.add(ok ? 'form-status--success' : 'form-status--error');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Native HTML5 validation — move focus to the first invalid field.
    if (!form.checkValidity()) {
      var firstInvalid = form.querySelector(':invalid');
      if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus();
      setStatus('Please complete every field.', false);
      return;
    }

    var v = function (id) { return form.querySelector('#' + id).value.trim(); };
    var name = v('cf-name'), business = v('cf-business');
    var subject = 'New Project Inquiry from ' + name + ' — ' + business;
    var body = 'Name: ' + name + '\n'
             + 'Business: ' + business + '\n'
             + 'Phone: ' + v('cf-phone') + '\n\n'
             + v('cf-message');

    window.location.href = 'mailto:' + EMAIL_TO
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);

    setStatus('Your email app should open with your message ready — just hit send. If nothing opened, email ' + EMAIL_TO + ' directly.', true);
  });
})();
