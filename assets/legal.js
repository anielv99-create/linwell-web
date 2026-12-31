/* Linwell · páginas legales: menú del teléfono, barra de lectura, índice que marca la sección y aparición suave.
   Si este archivo no carga, la página se lee igual (nada queda oculto). */
(function () {
  var doc = document.documentElement;
  var top = document.querySelector('.top');
  var btn = document.querySelector('.menu-btn');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menú de 3 rayas
  if (top && btn) {
    var setMenu = function (open) { top.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    btn.addEventListener('click', function () { setMenu(!top.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('is-open')) { setMenu(false); btn.focus(); } });
    top.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  // aparición muy suave de las secciones (0,2 s)
  var secs = Array.prototype.slice.call(document.querySelectorAll('.doc-text section'));
  if (!reduce && 'IntersectionObserver' in window && secs.length) {
    var vh = window.innerHeight;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < vh) s.classList.add('is-in'); });
    doc.classList.add('anim-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    secs.forEach(function (s) { if (!s.classList.contains('is-in')) io.observe(s); });
  }

  // índice: en escritorio siempre abierto; en el teléfono se cierra al elegir
  var toc = document.querySelector('.toc');
  var det = toc && toc.querySelector('details');
  var wide = window.matchMedia('(min-width: 1024px)');
  function syncOpen() { if (det) { if (wide.matches) det.open = true; else if (!det.dataset.touched) det.open = false; } }
  syncOpen();
  if (wide.addEventListener) wide.addEventListener('change', syncOpen);
  if (det) det.addEventListener('toggle', function () { if (!wide.matches) det.dataset.touched = '1'; });
  var links = toc ? Array.prototype.slice.call(toc.querySelectorAll('.toc-list a')) : [];
  links.forEach(function (a) { a.addEventListener('click', function () { if (!wide.matches && det) det.open = false; }); });
  var dot = toc && toc.querySelector('.toc-dot');
  var bar = document.querySelector('.read-bar i');
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var current = -1, raf = 0;
  function update() {
    raf = 0;
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.setProperty('--p', h > 0 ? Math.min(1, Math.max(0, y / h)).toFixed(4) : '0');
    if (!targets.length) return;
    var line = window.innerHeight * 0.3, idx = 0;
    for (var i = 0; i < targets.length; i++) { if (targets[i] && targets[i].getBoundingClientRect().top <= line) idx = i; }
    if (idx !== current) {
      if (current >= 0 && links[current]) links[current].classList.remove('on');
      current = idx;
      links[idx].classList.add('on');
      if (dot) dot.style.setProperty('--y', (links[idx].offsetTop + links[idx].offsetHeight / 2 - 6) + 'px');
    }
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(update); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();
