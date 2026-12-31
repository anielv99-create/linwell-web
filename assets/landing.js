// Linwell · página de inicio v11 — sin dependencias.
// Cabecera, menú móvil, titulares que se revelan por líneas, apariciones, pausa de lo que no se ve,
// parallax en capas (CSS scroll-driven donde existe; aquí el respaldo para Safari y móviles antiguos),
// luz en las tarjetas (escritorio), cartas ligadas al scroll y la historia del hero: Leo va en camino,
// se detiene en Trabajo, llega el aviso y la lista cambia; pausa y vuelve a empezar con un fundido.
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
        var from = px(el, '--from') || 60, to = px(el, '--to') || -10, rf = px(el, '--rfrom'), rt2 = px(el, '--rto');
        addTask(el.parentNode, function (vh) {
          var r = el.parentNode.getBoundingClientRect();
          var p = clamp((vh - r.top) / (vh + r.height));
          el.style.transform = 'translate3d(0,' + (from + (to - from) * p).toFixed(2) + 'px,0)' + (rf || rt2 ? ' rotate(' + (rf + (rt2 - rf) * p).toFixed(3) + 'deg)' : '');
        });
      });
    }
    measureAll();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measureAll, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureAll);
  }

  // ---------- Tarjetas: luz que sigue al cursor y los pines del dibujo saltan (solo ratón; la tarjeta no se mueve) ----------
  if (finePointer && !reduce) {
    document.querySelectorAll('.card').forEach(function (card) {
      var raf = 0, ev = null;
      function apply() {
        raf = 0;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (clamp((ev.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (clamp((ev.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      }
      card.addEventListener('pointerenter', function () { card.classList.add('is-hover'); });
      card.addEventListener('pointermove', function (e) { ev = e; if (!raf) raf = requestAnimationFrame(apply); });
      card.addEventListener('pointerleave', function () { card.classList.remove('is-hover'); });
    });
  }

  // ---------- Tarjetas como cartas sobre la mesa, ligadas al scroll (con inercia) ----------
  // Arriba: inclinadas, un poco desplazadas y más pequeñas; al bajar se enderezan, suben, crecen y
  // la sombra se hace más profunda, una detrás de otra. Al subir, vuelven en el mismo orden.
  // El ángulo de cada tarjeta se limita a lo que cabe sin entrar en el texto de la vecina.
  var tiltEls = Array.prototype.slice.call(document.querySelectorAll('.bento .tilt'));
  var bentoEl = document.querySelector('.bento');
  if (tiltEls.length && !reduce) {
    var ANG = [-8, 6, -5, 7], TXS = [-18, 16, -14, 18], S0 = 0.94;
    var cards = tiltEls.map(function (el, i) {
      el.classList.remove('reveal');
      var sh = document.createElement('span'); sh.className = 'tilt-sh'; sh.setAttribute('aria-hidden', 'true');
      el.insertBefore(sh, el.firstChild);
      return { el: el, sh: sh, i: i, cur: 0, top: 0, a: 0, tx: 0, ty: 0 };
    });
    var cardsOn = !hasIO, cardsRaf = 0, cardsLast = 0;
    function docTop(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
    function measureCards() {
      var mobile = window.innerWidth < 761;
      var gap = parseFloat(getComputedStyle(bentoEl).rowGap) || 20;
      cards.forEach(function (c) {
        var w = c.el.offsetWidth, h = c.el.offsetHeight;
        c.top = docTop(c.el); c.h = h;
        c.col = c.el.getBoundingClientRect().left - bentoEl.getBoundingClientRect().left > 40; // segunda columna: un poco después
        var a = ANG[c.i % 4] * (mobile ? 0.6 : 1), tx = TXS[c.i % 4] * (mobile ? 0.35 : 1);
        c.ty = mobile ? 38 : 60;
        var maxX = mobile ? w / 2 + 14 : w / 2 + gap / 2 + 8, maxY = h / 2 + gap / 2 + 8;
        for (var k = 0; k < 40; k++) {
          var r = Math.abs(a) * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
          var hx = S0 * w / 2 * co + S0 * h / 2 * si + Math.abs(tx), vy = S0 * w / 2 * si + S0 * h / 2 * co;
          if (hx <= maxX && vy <= maxY) break;
          a *= 0.92;
        }
        c.a = a; c.tx = tx;
      });
    }
    // 0 cuando el borde de arriba entra por abajo; 1 cuando el centro de la tarjeta llega al centro de la pantalla
    function targetOf(c, vh) {
      var topRel = c.top - window.scrollY;
      var raw = (vh - topRel) / Math.max(vh * 0.35, vh / 2 + c.h / 2);
      return clamp(raw - (c.col ? 0.06 : 0));
    }
    function applyCard(c) {
      var e = 1 - Math.pow(1 - c.cur, 2.2), k = 1 - e;
      c.el.style.transform = 'translate3d(' + (c.tx * k).toFixed(2) + 'px,' + (c.ty * k).toFixed(2) + 'px,0) rotate(' + (c.a * k).toFixed(3) + 'deg) scale(' + (S0 + (1 - S0) * e).toFixed(4) + ')';
      c.el.style.opacity = (0.82 + 0.18 * Math.min(1, c.cur * 8)).toFixed(3); // opaca casi desde el principio
      c.sh.style.opacity = e.toFixed(3);
    }
    function cardsTick(now) {
      cardsRaf = 0;
      var dt = cardsLast ? Math.min(0.05, (now - cardsLast) / 1000) : 0.016;
      cardsLast = now;
      var vh = window.innerHeight, f = 1 - Math.exp(-dt * 7), moving = false;
      cards.forEach(function (c) {
        var t = targetOf(c, vh), d = t - c.cur;
        if (Math.abs(d) < 0.0008) c.cur = t; else { c.cur += d * f; moving = true; }
        applyCard(c);
      });
      if (moving && cardsOn) cardsRaf = requestAnimationFrame(cardsTick); else cardsLast = 0;
    }
    function kickCards() { if (!cardsRaf && cardsOn) cardsRaf = requestAnimationFrame(cardsTick); }
    measureCards();
    cards.forEach(function (c) { c.cur = targetOf(c, window.innerHeight); applyCard(c); });
    window.addEventListener('scroll', kickCards, { passive: true });
    window.addEventListener('resize', function () { measureCards(); kickCards(); }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measureCards(); kickCards(); });
    window.addEventListener('load', function () { measureCards(); kickCards(); });
    if (hasIO) new IntersectionObserver(function (en) { cardsOn = en[en.length - 1].isIntersecting; if (cardsOn) kickCards(); }, { rootMargin: '300px 0px' }).observe(bentoEl);
  }

  // ---------- Chat: los mensajes llegan uno a uno cuando se ve la tarjeta ----------
  document.querySelectorAll('.chat').forEach(function (el) {
    if (!hasIO) { el.classList.add('is-live'); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { el.classList.add('is-live'); io.disconnect(); } }, { threshold: 0.55 });
    io.observe(el);
  });

  // ---------- Mapa del hero: mapa genérico dibujado aquí (calles inventadas); el carro de la app rodea el teléfono ----------
  var svg = document.getElementById('hero-map-svg');
  if (svg) {
    var mapEl = document.querySelector('.hero-map');
    var heroBg = document.querySelector('.hero-bg');
    var softSvg = document.querySelector('.hero-map .soft svg');
    var streets = document.getElementById('streets');
    var route = document.getElementById('route');
    var trail = document.getElementById('trail');
    var trail2 = document.getElementById('trail2');
    var story = document.getElementById('story');
    var work = document.getElementById('work');
    var bubIn = document.getElementById('bubble-in'), bubBg = document.getElementById('bub-bg'), bubTip = document.getElementById('bub-tip');
    var car = document.getElementById('car');
    var sprite = document.getElementById('car-sprite');
    var bubble = document.getElementById('bubble');
    var mph = document.getElementById('mph');
    var visual = document.querySelector('.hero-visual');
    var label = mph ? mph.getAttribute('data-name') + ' · ' : '';
    var atLabel = mph ? mph.getAttribute('data-at') : '';
    var heroSec = document.querySelector('.hero');
    var es = doc.lang === 'es';
    var NAMES = es ? { st: ['Calle Olmo', 'Calle Cedro', 'Av. del Puerto', 'Calle Arce', 'Calle Tilo', 'Av. Mirador'], park: 'Parque del Tilo', water: 'Arroyo Azul' }
                   : { st: ['Elm St', 'Cedar St', 'Harbor Ave', 'Maple St', 'Linden St', 'Overlook Ave'], park: 'Linden Park', water: 'Blue Creek' };
    var L = 1, s = 0, v = 0, VMAX = 118, VMIN = 46, ACC = 70, shownMph = 0, lastLabel = 0, last = 0, running = false, raf2 = 0, built = '', MW = 0, frameIdx = -1;
    // historia: Leo sale «en camino» desde sStart, recorre DIST y se detiene en Trabajo (sWork)
    var sWork = 0, sStart = 0, DIST = 1, went = 0, phase = 'drive', phaseT = 0, bubW = 0;

    function roundedPath(pts, r) {
      var n = pts.length, d = '';
      function cut(a, b, len) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; len = Math.min(len, l / 2); return [a[0] + dx / l * len, a[1] + dy / l * len]; }
      for (var i = 0; i < n; i++) {
        var p = pts[i], a = cut(p, pts[(i - 1 + n) % n], r), b = cut(p, pts[(i + 1) % n], r);
        d += (i ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
      }
      return d + 'Z';
    }
    function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    // calles finas entre las avenidas, con separación irregular (manzanas de tamaños distintos)
    function fill(av, max, rnd) {
      var all = av.slice().concat([-40, max + 40]).sort(function (a, b) { return a - b; }), out = [];
      for (var i = 1; i < all.length; i++) {
        var a = all[i - 1], b = all[i], x = a + 46 + rnd() * 40;
        while (b - x > 40) { out.push(Math.round(x)); x += 50 + rnd() * 46; }
      }
      return out;
    }
    function tag(x, y, txt, rot, cls) {
      return '<text class="' + (cls || 'st') + '" x="' + x.toFixed(0) + '" y="' + y.toFixed(0) + '"' + (rot ? ' transform="rotate(' + rot + ' ' + x.toFixed(0) + ' ' + y.toFixed(0) + ')"' : '') + '>' + txt + '</text>';
    }
    function build() {
      var wide = window.innerWidth >= 1024;
      if (!wide && visual && heroBg) { // móvil y tableta: el mapa empieza justo encima del teléfono
        var vb = visual.getBoundingClientRect(), hb = heroBg.getBoundingClientRect();
        mapEl.style.setProperty('--map-top', Math.max(0, Math.round(vb.top - hb.top - 56)) + 'px');
      }
      var box = mapEl.getBoundingClientRect();
      var W = Math.round(box.width), H = Math.round(box.height);
      if (!W || !H) return;
      MW = W;
      var key = W + 'x' + H + ':' + window.innerWidth;
      if (key === built) return;
      built = key;
      var pts, R, T, B, M, R2 = null, Lx;
      var pv = visual.getBoundingClientRect();
      var pl = pv.left - box.left, pr = pv.right - box.left, pt = pv.top - box.top, pb = pv.bottom - box.top;
      if (wide) { // la vuelta rodea el teléfono: se ve a su derecha y por debajo
        Lx = pl - 56; R = pr + Math.max(48, Math.min(120, (W - pr) * 0.42));
        T = pt + (pb - pt) * 0.2; B = Math.min(H - 26, pb + 40); M = T + (B - T) * 0.48;
        R2 = Math.min(W - 34, R + 128);
        if (R2 - R > 70) pts = [[Lx, T], [R, T], [R, M], [R2, M], [R2, B], [Lx, B]];
        else { R2 = null; pts = [[Lx, T], [R, T], [R, B], [Lx, B]]; }
      } else { // alrededor del teléfono, por los lados y por debajo
        var side = Math.max(26, Math.min(64, (pl) * 0.55));
        Lx = pl - side; R = pr + side; T = pt + (pb - pt) * 0.16; B = Math.min(H - 22, pb + 26); M = (T + B) / 2;
        pts = [[Lx, T], [R, T], [R, B], [Lx, B]];
      }
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      if (softSvg) softSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var rnd = rng(7);
      var avX = [Lx, R].concat(R2 ? [R2] : []), avY = [T, B].concat(R2 ? [M] : []);
      var mx = fill(avX, W, rnd).filter(function (x) { return avX.every(function (a) { return Math.abs(a - x) > 34; }); });
      var my = fill(avY, H, rnd).filter(function (y) { return avY.every(function (a) { return Math.abs(a - y) > 34; }); });
      var allX = avX.concat(mx).sort(function (a, b) { return a - b; }), allY = avY.concat(my).sort(function (a, b) { return a - b; });
      // manzanas: rectángulos con tonos un poco distintos; algunas vacías
      var blocks = '', tones = ['#E8EBF1', '#E4E8EF', '#EBEEF3'];
      for (var i = 0; i <= allX.length; i++) for (var j = 0; j <= allY.length; j++) {
        var x1 = (i ? allX[i - 1] : -60) + 7, x2 = (i < allX.length ? allX[i] : W + 60) - 7;
        var y1 = (j ? allY[j - 1] : -60) + 7, y2 = (j < allY.length ? allY[j] : H + 60) - 7;
        var r = rnd();
        if (x2 - x1 < 14 || y2 - y1 < 14 || r < 0.22) continue;
        if (r > 0.82 && x2 - x1 > 60) { // dos edificios en la misma manzana
          var cx = x1 + (x2 - x1) * (0.4 + rnd() * 0.2);
          blocks += '<rect x="' + x1.toFixed(0) + '" y="' + y1.toFixed(0) + '" width="' + (cx - x1 - 3).toFixed(0) + '" height="' + (y2 - y1).toFixed(0) + '" rx="3" fill="' + tones[0] + '"/>';
          x1 = cx + 3;
        }
        blocks += '<rect x="' + x1.toFixed(0) + '" y="' + y1.toFixed(0) + '" width="' + (x2 - x1).toFixed(0) + '" height="' + (y2 - y1).toFixed(0) + '" rx="3" fill="' + tones[Math.floor(rnd() * 3)] + '"/>';
      }
      var minor = '';
      mx.forEach(function (x) { minor += 'M' + x + ' -20V' + (H + 20); });
      my.forEach(function (y) { minor += 'M-20 ' + y + 'H' + (W + 20); });
      // avenidas: las de la vuelta, una diagonal y un bulevar curvo
      var main = '';
      main += 'M' + Lx.toFixed(0) + ' -20V' + (H + 20) + 'M' + R.toFixed(0) + ' -20V' + (H + 20);
      if (R2) main += 'M' + R2.toFixed(0) + ' ' + (M - 10).toFixed(0) + 'V' + (H + 20);
      main += 'M-20 ' + T.toFixed(0) + 'H' + (R2 ? R + 9 : W + 20).toFixed(0) + 'M-20 ' + B.toFixed(0) + 'H' + (W + 20);
      if (R2) main += 'M' + R.toFixed(0) + ' ' + M.toFixed(0) + 'H' + (W + 20);
      var diag = 'M' + (W * 0.06).toFixed(0) + ' ' + (H + 20) + 'L' + (W * 0.5).toFixed(0) + ' -20';
      var curve = 'M' + (W * 0.3).toFixed(0) + ' ' + (H + 20) + 'C' + (W * 0.46).toFixed(0) + ' ' + (H * 0.62).toFixed(0) + ' ' + (W * 0.8).toFixed(0) + ' ' + (H * 0.9).toFixed(0) + ' ' + (W + 20) + ' ' + (H * 0.58).toFixed(0);
      // parque verde y agua (donde quedan fuera de la vuelta)
      var extra = '', labels = '';
      var parkX1 = R + 16, parkX2 = Math.min(W - 6, R + 300), parkY1, parkY2;
      if (R2) { parkY1 = T + 16; parkY2 = M - 16; }
      else { parkY1 = T + (B - T) * 0.08; parkY2 = T + (B - T) * 0.46; }
      if (parkX2 - parkX1 > 70 && parkY2 - parkY1 > 50) {
        var pw = parkX2 - parkX1, ph = parkY2 - parkY1;
        extra += '<path d="M' + parkX1 + ' ' + (parkY1 + 18) + 'Q' + parkX1 + ' ' + parkY1 + ' ' + (parkX1 + 18) + ' ' + parkY1 + 'H' + (parkX2 - 30) + 'Q' + parkX2 + ' ' + parkY1 + ' ' + parkX2 + ' ' + (parkY1 + 30) +
          'V' + (parkY2 - 14) + 'Q' + parkX2 + ' ' + parkY2 + ' ' + (parkX2 - 14) + ' ' + parkY2 + 'H' + (parkX1 + pw * 0.35) + 'L' + parkX1 + ' ' + (parkY2 - ph * 0.3) + 'Z" fill="#D7EED9"/>' +
          '<path d="M' + (parkX1 + pw * 0.15) + ' ' + (parkY2 - 10) + 'C' + (parkX1 + pw * 0.4) + ' ' + (parkY1 + ph * 0.3) + ' ' + (parkX1 + pw * 0.7) + ' ' + (parkY1 + ph * 0.9) + ' ' + (parkX2 - 12) + ' ' + (parkY1 + 16) + '" stroke="#C4E4C8" stroke-width="3" fill="none" stroke-dasharray="1 6" stroke-linecap="round"/>';
        labels += tag(parkX1 + pw / 2, parkY1 + ph / 2 + 4, NAMES.park, 0, 'pk');
      }
      var water = '';
      if (wide) { // un arroyo que cruza arriba, con puentes donde pasan las calles
        var wy = Math.max(70, T * 0.42);
        water = 'M' + (W * 0.2).toFixed(0) + ' -30C' + (W * 0.34).toFixed(0) + ' ' + (wy * 0.9).toFixed(0) + ' ' + (W * 0.55).toFixed(0) + ' ' + (wy * 1.25).toFixed(0) + ' ' + (W * 0.72).toFixed(0) + ' ' + wy.toFixed(0) + 'S' + (W * 0.95).toFixed(0) + ' ' + (wy * 0.35).toFixed(0) + ' ' + (W + 40) + ' ' + (wy * 0.55).toFixed(0);
        labels += tag(W * 0.64, wy + 4, NAMES.water, -8, 'wt');
      } else if (Lx > 150) { // tableta: un lago a la izquierda del teléfono
        extra += '<ellipse cx="' + (Lx * 0.45).toFixed(0) + '" cy="' + (T + (B - T) * 0.62).toFixed(0) + '" rx="' + (Lx * 0.32).toFixed(0) + '" ry="' + ((B - T) * 0.14).toFixed(0) + '" fill="#CFE2F6"/>';
      }
      // nombres de calles inventados, gris muy claro
      var hs = my.filter(function (y) { return y > 30 && y < H - 20; }), vs = mx.filter(function (x) { return x > W * 0.45 && x < W - 20; });
      if (hs.length) labels += tag(Math.min(W - 70, Math.max(R2 || R, R) + 70), hs[Math.floor(hs.length * 0.7)] + 3.5, NAMES.st[0]);
      if (hs.length > 2 && !wide) labels += tag(W * 0.5, hs[1] + 3.5, NAMES.st[1]);
      if (vs.length) labels += tag(vs[vs.length - 1] + 3.5, H * 0.72, NAMES.st[2], -90);
      labels += tag((R2 || R) + 60, B + 3.5, NAMES.st[3]);
      labels += tag(R + 3.5, T + (wide ? (M - T) / 2 : (B - T) * 0.62), NAMES.st[4], -90);
      streets.innerHTML = '<rect width="' + W + '" height="' + H + '" fill="#F1F3F7"/>' + blocks +
        '<path d="' + minor + '" stroke="#FFFFFF" stroke-width="7" fill="none"/>' + extra +
        (water ? '<path d="' + water + '" stroke="#CFE2F6" stroke-width="42" fill="none" stroke-linecap="round"/>' : '') +
        '<path d="' + main + diag + curve + '" stroke="#DDE3EC" stroke-width="20" stroke-linecap="round" fill="none"/>' +
        '<path d="' + main + diag + curve + '" stroke="#FFFFFF" stroke-width="15.5" stroke-linecap="round" fill="none"/>' +
        '<path d="' + diag + curve + '" stroke="#FBEFC9" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>' + labels;
      var d = roundedPath(pts, 24);
      route.setAttribute('d', d); trail.setAttribute('d', d); trail2.setAttribute('d', d);
      var keep = L > 1 ? went / DIST : 0;
      L = route.getTotalLength();
      // Trabajo: en la avenida de la derecha, a la vista junto al teléfono
      // (en móvil y tableta, en la calle de abajo del teléfono, con el icono a la izquierda del círculo)
      var wx = wide ? R : R - (R - Lx) * 0.2, wy = wide ? (R2 ? M - (M - T) * 0.35 : T + (B - T) * 0.55) : B, best = 1e9;
      var ico = work.querySelector('g'), geo = work.querySelectorAll('circle');
      ico.setAttribute('transform', wide ? 'translate(0 -46)' : 'translate(-46 0)');
      for (var gi = 0; gi < geo.length; gi++) geo[gi].setAttribute('r', wide ? 38 : 30);
      for (var q = 0; q <= 400; q++) {
        var pp = route.getPointAtLength(L * q / 400), dd2 = (pp.x - wx) * (pp.x - wx) + (pp.y - wy) * (pp.y - wy);
        if (dd2 < best) { best = dd2; sWork = L * q / 400; }
      }
      var wp = route.getPointAtLength(sWork);
      work.setAttribute('transform', 'translate(' + wp.x.toFixed(1) + ' ' + wp.y.toFixed(1) + ')');
      DIST = Math.min(L * 0.86, Math.max(900, L * 0.7));
      sStart = ((sWork - DIST) % L + L) % L;
      went = reduce ? DIST : keep * DIST;
      frameIdx = -1;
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
    function setLabel(txt) {
      if (!mph || mph.textContent === txt) return;
      mph.textContent = txt;
      var w = Math.ceil(38 + mph.getComputedTextLength() + 13);
      if (w !== bubW) { bubW = w; bubBg.setAttribute('width', w); bubTip.setAttribute('transform', 'translate(' + (w / 2 - 64) + ' 0)'); bubIn.setAttribute('transform', 'translate(' + (-w / 2) + ' -24)'); }
    }
    function drawTrail() { // la línea va de sStart al carro; si pasa por el final del recorrido, sigue desde el principio
      var end = sStart + went;
      if (end <= L) { trail.style.strokeDasharray = went.toFixed(1) + ' ' + (L + 10); trail.style.strokeDashoffset = (-sStart).toFixed(1); trail2.style.strokeDasharray = '0 ' + (L + 10); }
      else { trail.style.strokeDasharray = (L - sStart).toFixed(1) + ' ' + (L + 10); trail.style.strokeDashoffset = (-sStart).toFixed(1); trail2.style.strokeDasharray = (end - L).toFixed(1) + ' ' + (L + 10); trail2.style.strokeDashoffset = '0'; }
    }
    function place(now) {
      s = (sStart + went) % L;
      var p = route.getPointAtLength(s);
      car.setAttribute('transform', 'translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ')');
      // el carro 3D de la app: 72 rumbos (cada 5°) en una hoja de 12×6; se elige el cuadro del rumbo
      var f = Math.round((((headingAt(s) % 360) + 360) % 360) / 5) % 72;
      if (f !== frameIdx) { frameIdx = f; sprite.setAttribute('viewBox', (f % 12) * 128 + ' ' + Math.floor(f / 12) * 128 + ' 128 128'); }
      bubble.setAttribute('transform', 'translate(' + Math.max(84, Math.min(MW - 84, p.x)).toFixed(2) + ' ' + (p.y - 34).toFixed(2) + ')');
      drawTrail();
      if (phase !== 'drive' || reduce) { setLabel(atLabel); return; }
      if (now - lastLabel > 300) {
        lastLabel = now;
        var m = Math.max(0, Math.round(26 * (v / VMAX)));
        if (m !== shownMph) { shownMph = m; setLabel(label + m + ' mph'); }
      }
    }
    function arrive() { phase = 'here'; phaseT = 0; v = 0; heroSec.classList.add('is-arrived'); }
    function tick(now) {
      raf2 = 0;
      if (!running) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (phase === 'drive') {
        var left = DIST - went;
        var vt = Math.min(VMAX - (VMAX - VMIN) * turnAhead(s), Math.sqrt(2 * ACC * Math.max(0, left))); // frena para detenerse en Trabajo
        v += (vt - v) * Math.min(1, dt * (vt < v ? 6 : 2.2));
        went = Math.min(DIST, went + Math.max(v, left < 40 ? 12 : 0) * dt);
        if (DIST - went < 0.5) { went = DIST; arrive(); }
      } else {
        phaseT += dt;
        if (phase === 'here' && phaseT > 4.6) { phase = 'out'; phaseT = 0; story.classList.add('is-out'); heroSec.classList.remove('is-arrived'); }
        else if (phase === 'out' && phaseT > 0.8) { phase = 'drive'; went = 0; v = 0; shownMph = -1; story.classList.remove('is-out'); }
      }
      place(now);
      raf2 = requestAnimationFrame(tick);
    }
    function start() { if (reduce || running) return; running = true; last = 0; if (!raf2) raf2 = requestAnimationFrame(tick); }
    if (reduce) { phase = 'here'; heroSec.classList.add('is-arrived'); } // quieto: Leo ya llegó a Trabajo
    build();
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { built = ''; build(); bubW = 0; var t0 = mph.textContent; mph.textContent = ''; setLabel(t0); });
    var heroEl = document.querySelector('.hero');
    pauseCbs.push(function (el, vis) { if (el !== heroEl) return; if (vis) start(); else running = false; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else if (heroEl.getBoundingClientRect().bottom > 0) start(); });
    if (!hasIO) start();
  }
})();
