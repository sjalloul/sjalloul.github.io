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

  // --- parallax depth hierarchy (slowest in back, natural in front) ---
  // back: the chart background recedes slowly as you scroll
  var depth = document.querySelector('.depthfield');
  function bg() { if (rm || !depth) return; depth.style.transform = 'translate3d(0,' + (window.scrollY * -0.04).toFixed(1) + 'px,0)'; }
  // mid: the hero glow lags the content
  var atmo = document.getElementById('atmo');
  function para() { if (rm || !atmo) return; atmo.style.transform = 'translateY(' + (window.scrollY * 0.06).toFixed(1) + 'px)'; }

  // front: the hero buoy bobs up and down as you scroll
  var buoy = document.getElementById('buoy');
  function bob() {
    if (rm || !buoy) return;
    var t = window.scrollY;
    buoy.style.transform = 'translateY(' + (Math.sin(t * 0.013) * 12).toFixed(2) + 'px) rotate(' + (Math.cos(t * 0.013) * 2.2).toFixed(2) + 'deg)';
  }

  window.addEventListener('scroll', function () { prog(); bg(); para(); bob(); }, { passive: true });
  window.addEventListener('resize', prog);
  prog(); bg(); bob();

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
