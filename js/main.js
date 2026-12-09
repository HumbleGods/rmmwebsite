/* RMM Brickstone – interactions (vanilla JS + Bootstrap 5 JS) */
(function () {
  'use strict';

  // Sticky navbar style on scroll + back-to-top button
  var nav = document.getElementById('mainNav');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 600);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // Syncs a Bootstrap carousel with custom bar indicators
  function syncBars(carouselId, barsId, onChange) {
    var el = document.getElementById(carouselId);
    var bars = document.querySelectorAll('#' + barsId + ' button');
    el.addEventListener('slide.bs.carousel', function (e) {
      bars.forEach(function (b, i) { b.classList.toggle('active', i === e.to); });
      if (onChange) onChange(e.relatedTarget);
    });
  }

  // Hero: swap headline + subtitle with the slide, replay fade-up
  var copy = document.getElementById('heroCopy');
  syncBars('heroCarousel', 'heroBars', function (slide) {
    document.getElementById('heroTitle').textContent = slide.dataset.title;
    document.getElementById('heroSub').textContent = slide.dataset.sub;
    copy.style.animation = 'none'; void copy.offsetWidth; copy.style.animation = '';
  });

  // Our Way panel
  syncBars('wayCarousel', 'wayBars');

  // Newsletter form with Bootstrap validation
  var form = document.getElementById('subForm');
  var email = document.getElementById('subEmail');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!email.checkValidity()) { email.classList.add('is-invalid'); return; }
    email.classList.remove('is-invalid');
    form.classList.add('d-none');
    document.getElementById('subThanks').classList.remove('d-none');
    form.reset();
  });
  email.addEventListener('input', function () { email.classList.remove('is-invalid'); });

  // Search button placeholder
  document.querySelector('.search-btn').addEventListener('click', function () {
    window.alert('Search is not wired up yet.');
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
