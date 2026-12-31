// Linwell · página de inicio v7 — sin dependencias.
// Cabecera, menú móvil, titulares que se revelan por líneas, apariciones, pausa de lo que no se ve,
// parallax en capas (CSS scroll-driven donde existe; aquí el respaldo para Safari y móviles antiguos),
// tilt suave con luz en las tarjetas (escritorio) y el carro que recorre el mapa dibujado del hero.
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cssScroll = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'));
  var cssView = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));
  var hasIO = 'IntersectionObserver' in window;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function px(el, name) { return parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0; }

  // ---------- Cabecera y menú ----------
  var top = document.querySelector('.top');
  var btn = document.querySelector('.menu-btn');
  function onHeader() { top.classList.toggle('is-scrolled', window.scrollY > 8); }
  if (top) { onHeader(); window.addEventListener('scroll', onHeader, { passive: true }); }
  function setMenu(open) { top.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  if (btn && top) {
    btn.addEventListener('click', function () { setMenu(!top.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('is-open')) { setMenu(false); btn.focus(); } });
    top.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.matchMedia('(min-width: 761px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  // ---------- Titulares por líneas: cada palabra en su máscara; la línea se calcula al aparecer ----------
  function splitWords(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var parts = n.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          var wl = document.createElement('span'); wl.className = 'wl';
          var wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = p;
          wl.appendChild(wi); frag.appendChild(wl);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1) {
        if (n.classList.contains('serif')) { // la palabra en cursiva va entera
          var wl = document.createElement('span'); wl.className = 'wl';
          var wi = document.createElement('span'); wi.className = 'wi';
          n.parentNode.replaceChild(wl, n); wi.appendChild(n); wl.appendChild(wi);
        } else splitWords(n);
      }
    });
  }
  function markLines(el) {
    var words = el.querySelectorAll('.wl');
    var line = -1, lastTop = null;
    words.forEach(function (w, k) {
      var t = w.offsetTop;
      if (lastTop === null || Math.abs(t - lastTop) > 4) { line++; lastTop = t; }
      w.firstChild.style.setProperty('--l', line);
      w.firstChild.style.setProperty('--k', k);
    });
  }
  var lineEls = document.querySelectorAll('[data-lines]');
  lineEls.forEach(splitWords);

  // ---------- Apariciones ----------
  var targets = document.querySelectorAll('.reveal, [data-lines]');
  if (hasIO) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target.hasAttribute('data-lines')) markLines(e.target);
        e.target.classList.add('is-in'); ro.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    targets.forEach(function (el) { ro.observe(el); });
  } else targets.forEach(function (el) { el.classList.add('is-in'); });

  // ---------- Pausa lo que no se ve ----------
  var pauseCbs = [];
  if (hasIO) {
    var po = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        e.target.classList.toggle('is-paused', !e.isIntersecting);
        pauseCbs.forEach(function (cb) { cb(e.target, e.isIntersecting); });
      });
    }, { rootMargin: '80px 0px' });
    document.querySelectorAll('[data-pause]').forEach(function (el) { po.observe(el); });
  }

  // ---------- Parallax en capas (respaldo en JS) ----------
  var tasks = [];
  var ticking = false;
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function frame() { ticking = false; var vh = window.innerHeight; for (var i = 0; i < tasks.length; i++) if (tasks[i].on) tasks[i].update(vh); }
  function addTask(watch, update, measure) {
    var t = { update: update, measure: measure || null, on: !hasIO };
    tasks.push(t);
    if (hasIO) new IntersectionObserver(function (en) { t.on = en[en.length - 1].isIntersecting; if (t.on) schedule(); }, { rootMargin: '200px 0px' }).observe(watch);
  }
  function measureAll() { tasks.forEach(function (t) { if (t.measure) t.measure(); }); schedule(); }

  if (!reduce) {
    var hero = document.querySelector('.hero');
    var stage = document.querySelector('.phone-stage');
    var fly = document.querySelector('.notif-fly');
    var mapMove = document.querySelector('.hero-map-move');
    if (hero && !cssScroll) {
      var nx = 0, ny = 0, nr = 0;
      addTask(hero, function (vh) {
        var y = window.scrollY;
        var p = clamp(y / (0.85 * vh));
        if (stage) stage.style.transform = 'translate3d(0,' + (36 * p).toFixed(2) + 'px,0) scale(' + (1 - 0.14 * p).toFixed(4) + ')';
        var q = clamp((y - 0.03 * vh) / (0.52 * vh));
        if (fly) fly.style.transform = 'translate3d(' + (nx * q).toFixed(2) + 'px,' + (ny * q).toFixed(2) + 'px,0) rotate(' + (nr * q).toFixed(3) + 'deg)';
        var m = clamp(y / vh);
        if (mapMove) { mapMove.style.transform = 'translate3d(0,' + (110 * m).toFixed(2) + 'px,0)'; mapMove.style.opacity = String(1 - 0.7 * m); }
      }, function () { if (fly) { nx = px(fly, '--nx'); ny = px(fly, '--ny'); nr = px(fly, '--nr'); } });
    }
    if (!cssView) {
      document.querySelectorAll('[data-parallax]').forEach(function (el) {
        var from = px(el, '--from') || 60, to = px(el, '--to') || -10;
        addTask(el.parentNode, function (vh) {
          var r = el.parentNode.getBoundingClientRect();
          var p = clamp((vh - r.top) / (vh + r.height));
          el.style.transform = 'translate3d(0,' + (from + (to - from) * p).toFixed(2) + 'px,0)';
        });
      });
    }
    measureAll();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measureAll, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureAll);
  }

  // ---------- Tarjetas: tilt 3D suave y luz que sigue al cursor (solo ratón) ----------
  if (finePointer && !reduce) {
    document.querySelectorAll('.card').forEach(function (card) {
      var raf = 0, ev = null;
      function apply() {
        raf = 0;
        var r = card.getBoundingClientRect();
        var x = clamp((ev.clientX - r.left) / r.width), y = clamp((ev.clientY - r.top) / r.height);
        card.style.transform = 'perspective(1100px) rotateX(' + ((0.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 6).toFixed(2) + 'deg) translate3d(0,-4px,0)';
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      }
      card.addEventListener('pointerenter', function () { card.classList.add('is-hover'); });
      card.addEventListener('pointermove', function (e) { ev = e; if (!raf) raf = requestAnimationFrame(apply); });
      card.addEventListener('pointerleave', function () { card.classList.remove('is-hover'); card.style.transform = ''; });
    });
  }

  // ---------- Mapa del hero: calles inventadas a medida del espacio; el carro rodea el teléfono ----------
  var svg = document.getElementById('hero-map-svg');
  if (svg) {
    var mapEl = document.querySelector('.hero-map');
    var softSvg = document.querySelector('.hero-map .soft svg');
    var streets = document.getElementById('streets');
    var route = document.getElementById('route');
    var trail = document.getElementById('trail');
    var trailOld = document.getElementById('trail-old');
    var car = document.getElementById('car');
    var bubble = document.getElementById('bubble');
    var mph = document.getElementById('mph');
    var visual = document.querySelector('.hero-visual');
    var label = mph ? mph.getAttribute('data-name') + ' · ' : '';
    var L = 1, s = 0, v = 0, VMAX = 118, VMIN = 46, shownMph = 0, lastLabel = 0, last = 0, running = false, raf2 = 0, built = '', MW = 0;

    function roundedPath(pts, r) {
      var n = pts.length, d = '';
      function cut(a, b, len) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; len = Math.min(len, l / 2); return [a[0] + dx / l * len, a[1] + dy / l * len]; }
      for (var i = 0; i < n; i++) {
        var p = pts[i], a = cut(p, pts[(i - 1 + n) % n], r), b = cut(p, pts[(i + 1) % n], r);
        d += (i ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
      }
      return d + 'Z';
    }
    function lines(list, from, step, max) { // líneas cada `step` desde `from`, hacia los dos lados
      for (var x = from - step; x > -step; x -= step) list.push(x);
      for (x = from + step; x < max + step; x += step) list.push(x);
      return list;
    }
    function build() {
      var box = mapEl.getBoundingClientRect();
      var W = Math.round(box.width), H = Math.round(box.height);
      if (!W || !H) return;
      MW = W;
      var key = W + 'x' + H + ':' + window.innerWidth;
      if (key === built) return;
      built = key;
      var wide = window.innerWidth >= 1024, pts, R, T, B, M, R2, Lx;
      if (wide && visual) { // la vuelta rodea el teléfono: se ve a su derecha y por debajo
        var pv = visual.getBoundingClientRect();
        var pl = pv.left - box.left, pr = pv.right - box.left, pt = pv.top - box.top, pb = pv.bottom - box.top;
        Lx = pl - 56; R = pr + Math.max(48, Math.min(120, (W - pr) * 0.42));
        T = pt + (pb - pt) * 0.2; B = Math.min(H - 26, pb + 40); M = T + (B - T) * 0.48;
        R2 = Math.min(W - 34, R + 128);
        pts = R2 - R > 70 ? [[Lx, T], [R, T], [R, M], [R2, M], [R2, B], [Lx, B]] : [[Lx, T], [R, T], [R, B], [Lx, B]];
      } else { // móvil y tableta: arriba, detrás del título
        Lx = W * 0.1; R = W * 0.62; R2 = W * 0.9; T = 84; B = Math.min(H - 40, 330); M = T + (B - T) * 0.45;
        pts = [[Lx, T], [R, T], [R, M], [R2, M], [R2, B], [Lx, B]];
      }
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      if (softSvg) softSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var xs = {}, ys = {};
      [Lx, R, R2].forEach(function (x) { xs[Math.round(x)] = 1; });
      [T, M, B].forEach(function (y) { ys[Math.round(y)] = 1; });
      lines([], R, 136, W).forEach(function (x) { if (Math.abs(x - Lx) > 50 && Math.abs(x - R2) > 50) xs[Math.round(x)] = 1; });
      lines([], T, 128, H).forEach(function (y) { if (Math.abs(y - M) > 44 && Math.abs(y - B) > 44) ys[Math.round(y)] = 1; });
      var X = Object.keys(xs).map(Number).sort(function (a, b) { return a - b; });
      var Y = Object.keys(ys).map(Number).sort(function (a, b) { return a - b; });
      var main = '', minor = '';
      X.forEach(function (x, i) { main += 'M' + x + ' -20V' + (H + 20); if (i) minor += 'M' + ((x + X[i - 1]) / 2).toFixed(0) + ' -20V' + (H + 20); });
      Y.forEach(function (y, i) { main += 'M-20 ' + y + 'H' + (W + 20); if (i) minor += 'M-20 ' + ((y + Y[i - 1]) / 2).toFixed(0) + 'H' + (W + 20); });
      main += 'M' + (W * 0.05).toFixed(0) + ' ' + (H + 20) + 'L' + (W * 0.55).toFixed(0) + ' -20'; // una avenida en diagonal
      // un parque y agua en la esquina
      var px1 = R + 12, py1 = (Y.filter(function (y) { return y < T; }).pop() || T - 128) + 12;
      var park = '<rect x="' + px1.toFixed(0) + '" y="' + py1.toFixed(0) + '" width="' + Math.max(60, Math.min(R2, W) - R - 24).toFixed(0) + '" height="' + Math.max(40, T - py1 - 12).toFixed(0) + '" rx="14" fill="#E6EFFB"/>';
      var water = '<path d="M' + (W - 260) + ' -2H' + (W + 2) + 'V150C' + (W - 70) + ' 128 ' + (W - 170) + ' 70 ' + (W - 260) + ' -2Z" fill="#E1EAFA"/>';
      streets.innerHTML = '<rect width="' + W + '" height="' + H + '" fill="#F3F6FC"/>' + water + park +
        '<path d="' + minor + '" stroke="#FFFFFF" stroke-width="6" fill="none"/>' +
        '<path d="' + main + '" stroke="#E0E6F1" stroke-width="22" stroke-linecap="round" fill="none"/>' +
        '<path d="' + main + '" stroke="#FFFFFF" stroke-width="17" stroke-linecap="round" fill="none"/>' +
        '<g transform="translate(' + R.toFixed(0) + ' ' + (T - 44).toFixed(0) + ')"><circle r="15" fill="#fff" stroke="#D6E0F2"/><rect x="-7" y="-4" width="14" height="10" rx="2" fill="#0D5FE6"/><rect x="-3" y="-7" width="6" height="4" rx="1" fill="none" stroke="#0D5FE6" stroke-width="1.6"/></g>';
      var d = roundedPath(pts, 24);
      route.setAttribute('d', d); trail.setAttribute('d', d); trailOld.setAttribute('d', d);
      var frac = L > 1 ? s / L : 0.3;
      L = route.getTotalLength();
      s = frac * L;
      trailOld.style.strokeDasharray = L + ' ' + L;
      place(1e9);
    }
    function headingAt(at) {
      var a = route.getPointAtLength(((at - 7) % L + L) % L), b = route.getPointAtLength(((at + 7) % L + L) % L);
      return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90; // el dibujo del carro mira hacia arriba
    }
    function turnAhead(at) {
      var dd = Math.abs(((headingAt(at + 34) - headingAt(at) + 540) % 360) - 180);
      return Math.min(1, dd / 90);
    }
    function place(now) {
      var p = route.getPointAtLength(s);
      car.setAttribute('transform', 'translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ') rotate(' + headingAt(s).toFixed(2) + ')');
      bubble.setAttribute('transform', 'translate(' + Math.max(72, Math.min(MW - 72, p.x)).toFixed(2) + ' ' + (p.y - 40).toFixed(2) + ')');
      trail.style.strokeDasharray = s.toFixed(1) + ' ' + L;
      if (mph && now - lastLabel > 300) {
        lastLabel = now;
        var m = Math.round(8 + 18 * (v / VMAX));
        if (m !== shownMph) { shownMph = m; mph.textContent = label + m + ' mph'; }
      }
    }
    function tick(now) {
      raf2 = 0;
      if (!running) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      v += (VMAX - (VMAX - VMIN) * turnAhead(s) - v) * Math.min(1, dt * 2.2);
      s += v * dt;
      if (s >= L) { // vuelta completa: la línea vieja se desvanece y empieza otra
        s -= L;
        trailOld.style.transition = 'none'; trailOld.style.opacity = '1';
        void trailOld.getBoundingClientRect();
        trailOld.style.transition = 'opacity 1.1s ease'; trailOld.style.opacity = '0';
      }
      place(now);
      raf2 = requestAnimationFrame(tick);
    }
    function start() { if (reduce || running) return; running = true; last = 0; if (!raf2) raf2 = requestAnimationFrame(tick); }
    v = VMAX * 0.7;
    build();
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { built = ''; build(); });
    var heroEl = document.querySelector('.hero');
    pauseCbs.push(function (el, vis) { if (el !== heroEl) return; if (vis) start(); else running = false; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else if (heroEl.getBoundingClientRect().bottom > 0) start(); });
    if (!hasIO) start();
  }
})();
