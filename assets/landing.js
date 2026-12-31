// Linwell · página de inicio — sin dependencias.
// Cabecera con desenfoque, menú móvil, apariciones al hacer scroll, pausa de animaciones fuera de pantalla
// y efectos ligados al scroll. Donde el navegador tiene scroll-driven animations (CSS) el teléfono que se
// aleja, la notificación y el parallax van en CSS; aquí solo el respaldo (Safari, móviles antiguos).
// Las tarjetas que se reparten van siempre aquí, porque necesitan medir dónde queda cada una.
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var cssScroll = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'));
  var cssView = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));
  var hasIO = 'IntersectionObserver' in window;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function px(el, name) { return parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0; }

  // ---------- Cabecera y menú ----------
  var top = document.querySelector('.top');
  var btn = document.querySelector('.menu-btn');
  function onHeader() { top.classList.toggle('is-scrolled', window.scrollY > 8); }
  if (top) { onHeader(); window.addEventListener('scroll', onHeader, { passive: true }); }
  function setMenu(open) {
    top.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (btn && top) {
    btn.addEventListener('click', function () { setMenu(!top.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && top.classList.contains('is-open')) { setMenu(false); btn.focus(); }
    });
    top.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.matchMedia('(min-width: 761px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  // ---------- Apariciones ----------
  var reveals = document.querySelectorAll('.reveal');
  if (hasIO) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ---------- Pausa lo que no se ve (franja, pulso, brillo final) ----------
  var pausables = document.querySelectorAll('[data-pause]');
  if (hasIO) {
    var po = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('is-paused', !e.isIntersecting); });
    }, { rootMargin: '80px 0px' });
    pausables.forEach(function (el) { el.classList.add('is-paused'); po.observe(el); });
  }

  // ---------- Efectos ligados al scroll ----------
  var tasks = [];
  function addTask(el, update, measure) {
    var t = { el: el, update: update, measure: measure || null, on: !hasIO };
    tasks.push(t);
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        t.on = entries[entries.length - 1].isIntersecting;
        if (t.on) schedule();
      }, { rootMargin: '200px 0px' }).observe(el);
    }
    return t;
  }

  var ticking = false;
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    for (var i = 0; i < tasks.length; i++) if (tasks[i].on) tasks[i].update(vh);
  }
  function measureAll() {
    for (var i = 0; i < tasks.length; i++) if (tasks[i].measure) tasks[i].measure();
    schedule();
  }

  function setup() {
    if (reduce.matches) return;

    // 1) Teléfono que se aleja (1 → 0,8) y notificación que se desliza, si CSS no lo hace
    var stage = document.querySelector('.phone-stage');
    var fly = document.querySelector('.notif-fly');
    if (stage && fly && !cssScroll) {
      var nx = 0, ny = 0, nr = 0;
      addTask(document.querySelector('.hero'), function (vh) {
        var y = window.scrollY;
        var p = clamp(y / (0.9 * vh));
        stage.style.transform = 'translate3d(0,' + (40 * p).toFixed(2) + 'px,0) scale(' + (1 - 0.2 * p).toFixed(4) + ')';
        var q = clamp((y - 0.04 * vh) / (0.56 * vh));
        fly.style.transform = 'translate3d(' + (nx * q).toFixed(2) + 'px,' + (ny * q).toFixed(2) + 'px,0) rotate(' + (nr * q).toFixed(3) + 'deg)';
      }, function () { nx = px(fly, '--nx'); ny = px(fly, '--ny'); nr = px(fly, '--nr'); });
    }

    // 2) Parallax de las tarjetitas del segundo teléfono, si CSS no lo hace
    if (!cssView) {
      document.querySelectorAll('[data-parallax]').forEach(function (el) {
        var range = parseFloat(el.getAttribute('data-parallax')) || 40;
        addTask(el.parentNode, function (vh) {
          var r = el.parentNode.getBoundingClientRect();
          var p = clamp((vh - r.top) / (vh + r.height));
          el.style.transform = 'translate3d(0,' + (range * (1 - 2 * p)).toFixed(2) + 'px,0)';
        });
      });
    }

    // 3) Tarjetas apiladas e inclinadas que se reparten al hacer scroll
    var list = document.querySelector('.cards');
    if (list) {
      var slots = Array.prototype.slice.call(list.querySelectorAll('.card-slot'));
      var rots = [-6, 4, -3, 5];
      var geo = [];
      var wide = false;
      var measureCards = function () {
        wide = window.matchMedia('(min-width: 900px)').matches;
        // el montón se forma en la primera fila: así nunca tapa el título de la sección
        var cx = list.offsetWidth / 2, cy = slots[0].offsetTop + slots[0].offsetHeight / 2;
        geo = slots.map(function (s, i) {
          var x = s.offsetLeft + s.offsetWidth / 2, y = s.offsetTop + s.offsetHeight / 2;
          var prevTop = i ? slots[i - 1].offsetTop : 0;
          return {
            // escritorio: todas al centro del grupo; móvil: cada una sale de debajo de la anterior
            dx: wide ? cx - x : 0,
            dy: wide ? cy - y : (i ? (prevTop - s.offsetTop) * 0.72 : 36),
            top: s.offsetTop,
            h: s.offsetHeight
          };
        });
        slots.forEach(function (s, i) { s.style.zIndex = String(10 - i); });
      };
      addTask(list, function (vh) {
        var r = list.getBoundingClientRect();
        for (var i = 0; i < slots.length; i++) {
          var g = geo[i];
          if (!g) continue;
          var t;
          if (wide) {
            var p = clamp((vh * 0.98 - r.top) / (vh * 0.78));
            t = clamp((p - i * 0.11) / 0.62);
          } else {
            var top = r.top + g.top;
            t = clamp((vh * 1.02 - top) / (vh * 0.5));
          }
          var e = easeOut(t), k = 1 - e;
          slots[i].style.transform = 'translate3d(' + (g.dx * k).toFixed(1) + 'px,' + (g.dy * k).toFixed(1) + 'px,0) rotate(' +
            (rots[i % rots.length] * k).toFixed(2) + 'deg) scale(' + (0.94 + 0.06 * e).toFixed(4) + ')';
        }
      }, measureCards);
    }

    measureAll();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measureAll, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureAll);
    window.addEventListener('load', measureAll);
  }

  // Con «Reducir movimiento», las tarjetas solo aparecen con un fundido
  if (reduce.matches) {
    document.querySelectorAll('.card-slot').forEach(function (s, i) {
      s.classList.add('reveal'); s.style.setProperty('--d', (i * 80) + 'ms');
      if (hasIO) ro.observe(s); else s.classList.add('is-in');
    });
  }
  setup();
  // Si cambia la preferencia con la página abierta, se recarga el estado limpio
  if (reduce.addEventListener) reduce.addEventListener('change', function () { window.location.reload(); });
})();
