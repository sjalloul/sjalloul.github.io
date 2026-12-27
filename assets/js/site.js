(function () {
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // scroll progress
  var bar = document.getElementById('progress');
  function prog() {
    if (!bar) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }

  // --- one rAF loop drives all scroll motion (batched reads/writes) ---
  // background chart stays still (calm, non-distracting); glow lags (mid), buoy leads (front)
  var atmo = document.getElementById('atmo');
  var buoy = document.getElementById('buoy');
  var buoyWater = document.querySelector('.buoy-water');
  var header = document.querySelector('.site-head');

  function applyParallax(y) {
    if (rm || !atmo) return;
    atmo.style.transform = 'translateY(' + (y * 0.06).toFixed(1) + 'px)';
  }

  // velocity-aware buoy: it bobs while you move and settles when you stop
  var lastY = window.scrollY, phase = 0, amp = 0, target = 0, raf = null;
  function frame() {
    var y = window.scrollY, dy = y - lastY; lastY = y;
    prog();
    applyParallax(y);
    // auto-hide the header on scroll down; bring it back on scroll up or near the top
    if (!rm && header) {
      if (y > 140 && dy > 2) header.classList.add('site-head--hidden');
      else if (dy < -2 || y <= 140) header.classList.remove('site-head--hidden');
    }
    if (!rm && buoy) {
      if (Math.abs(dy) > 0.1) { phase += dy * 0.03; target = 12; }  // advance bob with scroll distance
      target *= 0.90;                                               // decay when scrolling stops
      amp += (target - amp) * 0.12;                                 // ease toward target (settle)
      buoy.style.transform =
        'translateY(' + (Math.sin(phase) * amp).toFixed(2) + 'px) rotate(' + (Math.cos(phase) * amp * 0.18).toFixed(2) + 'deg)';
      if (buoyWater) buoyWater.classList.toggle('is-splashing', amp > 3);  // splash while the page moves
      if (Math.abs(dy) > 0.1 || amp > 0.05 || target > 0.05) { raf = requestAnimationFrame(frame); return; }
    }
    raf = null;
  }
  function onScroll() { if (rm) { prog(); return; } if (!raf) raf = requestAnimationFrame(frame); }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { prog(); applyParallax(window.scrollY); });
  prog(); applyParallax(window.scrollY);

  // reveal on scroll (once); hero children stagger on load
  var rises = [].slice.call(document.querySelectorAll('.rise'));
  if (rm || !('IntersectionObserver' in window)) {
    rises.forEach(function (el) { el.classList.add('in'); });
  } else {
    var hero = [].slice.call(document.querySelectorAll('.hero .rise'));
    hero.forEach(function (el, i) { setTimeout(function () { el.classList.add('in'); }, 120 + i * 110); });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    rises.forEach(function (el) { if (hero.indexOf(el) === -1) io.observe(el); });
  }

  // active-section nav + compass needle
  var needle = document.getElementById('needle');
  var links = [].slice.call(document.querySelectorAll('.nav a[data-nav]'));
  var map = {}; links.forEach(function (a) { map[a.getAttribute('data-nav')] = a; });
  var angles = { work: 0, writing: 90, cv: 180, status: 270 };
  var sections = [].slice.call(document.querySelectorAll('[data-nav-section]'));
  if (sections.length && ('IntersectionObserver' in window)) {
    var so = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        var k = e.target.getAttribute('data-nav-section');
        links.forEach(function (a) { a.classList.remove('is-inview'); });
        if (map[k]) map[k].classList.add('is-inview');
        if (needle && angles[k] != null) needle.style.transform = 'rotate(' + angles[k] + 'deg)';
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    sections.forEach(function (s) { so.observe(s); });
  }

  // homepage scroll cue
  var cue = document.getElementById('scroll-cue');
  if (cue) {
    window.addEventListener('scroll', function () { cue.classList.toggle('is-hidden', window.scrollY > 80); }, { passive: true });
  }
})();
