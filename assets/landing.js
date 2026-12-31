// Linwell · página de inicio v12 — sin dependencias.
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
    var mapMoves = document.querySelectorAll('.hero-map-move, .hero-fg-move');
    if (hero && !cssScroll) {
      var nx = 0, ny = 0, nr = 0;
      addTask(hero, function (vh) {
        var y = window.scrollY;
        var p = clamp(y / (0.85 * vh));
        if (stage) stage.style.transform = 'translate3d(0,' + (36 * p).toFixed(2) + 'px,0) scale(' + (1 - 0.14 * p).toFixed(4) + ')';
        if (stage) stage.style.setProperty('--t', p.toFixed(4));   // el teléfono se endereza al bajar
        var q = clamp((y - 0.03 * vh) / (0.52 * vh));
        if (fly) fly.style.transform = 'translate3d(' + (nx * q).toFixed(2) + 'px,' + (ny * q).toFixed(2) + 'px,0) rotate(' + (nr * q).toFixed(3) + 'deg)';
        var m = clamp(y / vh);
        for (var mi = 0; mi < mapMoves.length; mi++) { mapMoves[mi].style.transform = 'translate3d(0,' + (80 * m).toFixed(2) + 'px,0)'; mapMoves[mi].style.opacity = String(1 - 0.75 * m); }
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

  // ---------- Chat ligado al scroll: cada tramo de scroll trae el mensaje siguiente; al subir se van en orden inverso ----------
  // Siempre se ve al menos el primer mensaje (la conversación nunca está vacía).
  document.querySelectorAll('.chat').forEach(function (chat) {
    var rows = Array.prototype.slice.call(chat.querySelectorAll('.m'));
    if (!rows.length) return;
    function all() { rows.forEach(function (m) { m.classList.add('on'); }); }
    if (reduce || !hasIO) { all(); return; }
    var shown = -1, on = false, raf = 0;
    function update() {
      raf = 0;
      var r = chat.getBoundingClientRect(), vh = window.innerHeight;
      var p = clamp((vh * 0.92 - r.top) / (vh * 0.55));
      var n = 1 + Math.floor(p * (rows.length - 1) + 0.0001);
      if (n === shown) return;
      shown = n;
      rows.forEach(function (m, k) { m.classList.toggle('on', k < n); });
    }
    function kick() { if (on && !raf) raf = requestAnimationFrame(update); }
    rows[0].classList.add('on');
    new IntersectionObserver(function (en) { on = en[en.length - 1].isIntersecting; kick(); }, { rootMargin: '200px 0px' }).observe(chat);
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
  });

  // ---------- Foto del Resumen de manejo: la alerta de velocidad real baja, se queda unos 3 s y se va ----------
  document.querySelectorAll('.hand-scr').forEach(function (scr) {
    if (reduce || !hasIO) { scr.classList.add('n-on'); return; }
    var t1 = 0, t2 = 0, armed = true;
    new IntersectionObserver(function (en) {
      var e = en[en.length - 1];
      if (e.isIntersecting && armed) {
        armed = false;
        t1 = setTimeout(function () { scr.classList.add('n-on'); t2 = setTimeout(function () { scr.classList.remove('n-on'); }, 3200); }, 500);
      } else if (!e.isIntersecting) { armed = true; clearTimeout(t1); clearTimeout(t2); scr.classList.remove('n-on'); }
    }, { threshold: 0.45 }).observe(scr.closest('.hand-visual') || scr);
  });

  // ---------- Mapa del hero: un trozo de mapa propio (calles inventadas) y un recorrido corto, siempre visible ----------
  // Escritorio: el mapa ocupa la esquina superior derecha y el recorrido va a la derecha del teléfono, sin pasar detrás.
  // Móvil y tableta: franja tenue arriba del teléfono; el carro sube por la izquierda, cruza por encima y baja por la
  // derecha hasta Trabajo. Historia: en camino → se detiene en Trabajo → baja la notificación → la lista cambia a
  // «En Trabajo» → pausa → fundido y vuelve a empezar.
  var svg = document.getElementById('hero-map-svg');
  if (svg) {
    var mapEl = document.querySelector('.hero-map'), fgEl = document.querySelector('.hero-fg');
    var fgSvg = document.getElementById('hero-fg-svg');
    var heroSec = document.querySelector('.hero');
    var streets = document.getElementById('streets');
    var route = document.getElementById('route');
    var trail = document.getElementById('trail');
    var story = document.getElementById('story');
    var work = document.getElementById('work');
    var car = document.getElementById('car');
    var sprite = document.getElementById('car-sprite');
    var bubble = document.getElementById('bubble');
    var bubIn = document.getElementById('bubble-in'), bubBg = document.getElementById('bub-bg'), bubTip = document.getElementById('bub-tip');
    var mph = document.getElementById('mph');
    var visual = document.querySelector('.hero-visual');
    var label = mph ? mph.getAttribute('data-name') + ' · ' : '';
    var atLabel = mph ? mph.getAttribute('data-at') : '';
    var driveLabel = mph ? mph.getAttribute('data-drive') : '';
    // Leo en la pantalla del teléfono: va de «from» a «to» (px de la captura de 800) al ritmo del carro del mapa
    var scrLeo = document.querySelector('.scr-leo');
    var sFrom = scrLeo ? scrLeo.getAttribute('data-from').split(',').map(Number) : [0, 0];
    var sTo = scrLeo ? scrLeo.getAttribute('data-to').split(',').map(Number) : [0, 0];
    var lastScr = '';
    function scrAt(p) {
      if (!scrLeo) return;
      p = Math.max(0, Math.min(1, p));
      var x = sFrom[0] + (sTo[0] - sFrom[0]) * p, y = sFrom[1] + (sTo[1] - sFrom[1]) * p;
      var t = 'translate(' + (x / 8 - 6.3).toFixed(3) + 'cqw, ' + (y / 8 - 6.3).toFixed(3) + 'cqw)';
      if (t === lastScr) return;   // sin redondeo por pasos: Leo avanza en cada fotograma en que avanza el carro
      lastScr = t;
      scrLeo.style.transform = t;
    }
    var es = doc.lang === 'es';
    var NAMES = es ? { st: ['Calle Olmo', 'Calle Cedro', 'Av. del Puerto', 'Calle Arce', 'Calle Tilo'], park: 'Parque del Tilo' }
                   : { st: ['Elm St', 'Cedar St', 'Harbor Ave', 'Maple St', 'Linden St'], park: 'Linden Park' };
    // V0: el carro sale ya en marcha suave (desde 0 se arrastraba y Leo parecía quieto al empezar cada vuelta)
    var V0 = 32, SC = 1, L = 1, v = V0, VMAX = 100, VMIN = 50, ACC = 80, went = 0, phase = 'drive', phaseT = 0, bubW = 0;
    var shownMph = -1, lastLabel = 0, last = 0, running = false, raf2 = 0, built = '', MW = 0, MH = 0, frameIdx = -1, wide = false, bx0 = 0, bx1 = 0;

    function roundedOpen(pts, r) { // línea abierta con esquinas redondeadas
      function cut(a, b, len) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; len = Math.min(len, l / 2); return [a[0] + dx / l * len, a[1] + dy / l * len]; }
      var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (var i = 1; i < pts.length - 1; i++) {
        var p = pts[i], a = cut(p, pts[i - 1], r), b = cut(p, pts[i + 1], r);
        d += 'L' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
      }
      var e = pts[pts.length - 1];
      return d + 'L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1);
    }
    function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function fill(av, max, rnd) {
      var all = av.slice().concat([-40, max + 40]).sort(function (a, b) { return a - b; }), out = [];
      for (var i = 1; i < all.length; i++) {
        var a = all[i - 1], b = all[i], x = a + 42 + rnd() * 34;
        while (b - x > 36) { out.push(Math.round(x)); x += 46 + rnd() * 40; }
      }
      return out;
    }
    function tag(x, y, txt, rot, cls) {
      return '<text class="' + (cls || 'st') + '" x="' + x.toFixed(0) + '" y="' + y.toFixed(0) + '"' + (rot ? ' transform="rotate(' + rot + ' ' + x.toFixed(0) + ' ' + y.toFixed(0) + ')"' : '') + '>' + txt + '</text>';
    }
    function setBox(el, x, y, w, h) { el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = w + 'px'; el.style.height = h + 'px'; }
    function build() {
      var hb = heroSec.getBoundingClientRect(), pv = visual.getBoundingClientRect();
      var HW = Math.round(hb.width);
      if (!HW) return;
      wide = window.innerWidth >= 1280;
      var pl = pv.left - hb.left, pr = pv.right - hb.left, pt = pv.top - hb.top, pb = pv.bottom - hb.top, ph = pb - pt;
      var key = HW + ':' + Math.round(pl) + ':' + Math.round(pt) + ':' + Math.round(ph);
      if (key === built) return;
      built = key;
      var ox, oy, W, H, xa, xc, yTop, yBot, yW;
      if (wide) {
        ox = Math.round(Math.max(pr - 170, HW * 0.55)); oy = 0;
        xa = pr + 40; xc = HW - Math.max(56, Math.min(120, (HW - pr) * 0.2));
        yTop = 132; yBot = pt + ph * 0.6; yW = yTop + (yBot - yTop) * 0.66;
        W = HW - ox; H = Math.round(yBot + 110);
      } else {
        ox = 0; oy = Math.round(pt - 124);
        // móvil: la ruta sube por la izquierda y termina en la calle de arriba del teléfono, a la vista
        xa = Math.max(pl / 2, pl - 90); xc = pr - Math.min(70, (pr - pl) * 0.22);
        yTop = pt - 62; yBot = pt + ph * 0.36; yW = yTop;
        W = HW; H = Math.round(yBot + 70 - oy);
      }
      // coordenadas dentro de la caja del mapa
      xa -= ox; xc -= ox; yTop -= oy; yBot -= oy; yW -= oy;
      MW = W; MH = H; bx0 = wide ? pr - ox + 8 : 6; bx1 = W - (wide ? 8 : 6);
      setBox(mapEl, ox, oy, W, H); setBox(fgEl, ox, oy, W, H);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); fgSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var pts = wide ? [[xa, yBot], [xa, yTop], [xc, yTop], [xc, yW - 42]] : [[xa, yBot], [xa, yTop], [xc - 44, yTop]];
      var rnd = rng(7);
      var avX = [xa, xc], avY = [yTop, yBot];
      var mx = fill(avX, W, rnd).filter(function (x) { return avX.every(function (a) { return Math.abs(a - x) > 30; }); });
      var my = fill(avY, H, rnd).filter(function (y) { return avY.every(function (a) { return Math.abs(a - y) > 30; }); });
      var allX = avX.concat(mx).sort(function (a, b) { return a - b; }), allY = avY.concat(my).sort(function (a, b) { return a - b; });
      var blocks = '', tones = ['#E8EBF1', '#E4E8EF', '#EBEEF3'];
      for (var i = 0; i <= allX.length; i++) for (var j = 0; j <= allY.length; j++) {
        var x1 = (i ? allX[i - 1] : -60) + 7, x2 = (i < allX.length ? allX[i] : W + 60) - 7;
        var y1 = (j ? allY[j - 1] : -60) + 7, y2 = (j < allY.length ? allY[j] : H + 60) - 7;
        var r = rnd();
        if (x2 - x1 < 14 || y2 - y1 < 14 || r < 0.18) continue;
        blocks += '<rect x="' + x1.toFixed(0) + '" y="' + y1.toFixed(0) + '" width="' + (x2 - x1).toFixed(0) + '" height="' + (y2 - y1).toFixed(0) + '" rx="3" fill="' + tones[Math.floor(rnd() * 3)] + '"/>';
      }
      var minor = '';
      mx.forEach(function (x) { minor += 'M' + x + ' -20V' + (H + 20); });
      my.forEach(function (y) { minor += 'M-20 ' + y + 'H' + (W + 20); });
      var main = 'M' + xa.toFixed(0) + ' -20V' + (H + 20) + 'M' + xc.toFixed(0) + ' -20V' + (H + 20) + 'M-20 ' + yTop.toFixed(0) + 'H' + (W + 20);
      var curve = 'M' + (W * 0.1).toFixed(0) + ' ' + (H + 20) + 'C' + (W * 0.35).toFixed(0) + ' ' + (H * 0.7).toFixed(0) + ' ' + (W * 0.7).toFixed(0) + ' ' + (H * 0.95).toFixed(0) + ' ' + (W + 20) + ' ' + (H * 0.62).toFixed(0);
      var extra = '', labels = '';
      if (wide && xc - xa > 150) { // parque dentro de la vuelta, a la vista
        var px1 = xa + 18, px2 = xc - 18, py1 = yTop + 18, py2 = Math.min(yBot, yW - 52);
        if (py2 - py1 > 60) {
          extra += '<rect x="' + px1.toFixed(0) + '" y="' + py1.toFixed(0) + '" width="' + (px2 - px1).toFixed(0) + '" height="' + (py2 - py1).toFixed(0) + '" rx="16" fill="#D7EED9"/>';
          labels += tag((px1 + px2) / 2, (py1 + py2) / 2 + 4, NAMES.park, 0, 'pk');
        }
      }
      labels += tag((xa + xc) / 2, yTop + 3.5, NAMES.st[0]);
      if (wide) labels += tag(xc + 3.5, yW + 70, NAMES.st[4], -90);
      if (my.length) labels += tag(Math.min(W - 60, xc + 70), my[my.length - 1] + 3.5, NAMES.st[3]);
      streets.innerHTML = '<rect width="' + W + '" height="' + H + '" fill="#F1F3F7"/>' + blocks +
        '<path d="' + minor + '" stroke="#FFFFFF" stroke-width="7" fill="none"/>' + extra +
        '<path d="' + main + curve + '" stroke="#DDE3EC" stroke-width="20" stroke-linecap="round" fill="none"/>' +
        '<path d="' + main + curve + '" stroke="#FFFFFF" stroke-width="15.5" stroke-linecap="round" fill="none"/>' +
        '<path d="' + curve + '" stroke="#FBEFC9" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>' + labels;
      var d = roundedOpen(pts, 26);
      route.setAttribute('d', d); trail.setAttribute('d', d);
      var keep = L > 1 ? went / L : 0;
      L = route.getTotalLength();
      // el Lugar Trabajo: círculo con el maletín en el centro; el carro se detiene dentro, junto al icono
      SC = 1;
      work.setAttribute('transform', 'translate(' + xc.toFixed(1) + ' ' + yW.toFixed(1) + ') scale(' + SC.toFixed(3) + ')');
      // velocidad para hacer el recorrido en unos 7 s
      VMAX = Math.max(70, L / 5.4); VMIN = VMAX * 0.5; ACC = VMAX * VMAX / 150;
      went = reduce || phase !== 'drive' ? L : keep * L;
      frameIdx = -1;
      place(1e9);
    }
    function headingAt(at) {
      var a = route.getPointAtLength(Math.max(0, Math.min(L, at - 7))), b = route.getPointAtLength(Math.max(0, Math.min(L, at + 7)));
      if (Math.abs(b.x - a.x) + Math.abs(b.y - a.y) < 0.5) { a = route.getPointAtLength(Math.max(0, L - 14)); b = route.getPointAtLength(L); }
      return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90; // el dibujo del carro mira hacia arriba
    }
    function turnAhead(at) {
      var dd = Math.abs(((headingAt(Math.min(L, at + 30)) - headingAt(at) + 540) % 360) - 180);
      return Math.min(1, dd / 90);
    }
    function setLabel(txt) {
      if (!mph || mph.textContent === txt) return;
      mph.textContent = txt;
      var w = Math.ceil(38 + mph.getComputedTextLength() + 13);
      if (w !== bubW) { bubW = w; bubBg.setAttribute('width', w); bubTip.setAttribute('transform', 'translate(' + (w / 2 - 64) + ' 0)'); bubIn.setAttribute('transform', 'translate(' + (-w / 2) + ' -24)'); }
    }
    function place(now) {
      var p = route.getPointAtLength(Math.min(went, L));
      car.setAttribute('transform', 'translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ')' + (SC < 1 ? ' scale(' + (0.2 + 0.8 * SC).toFixed(3) + ')' : ''));
      // el carro 3D de la app: 72 rumbos (cada 5°) en una hoja de 12×6
      var f = Math.round((((headingAt(Math.min(went, L)) % 360) + 360) % 360) / 5) % 72;
      if (f !== frameIdx) { frameIdx = f; sprite.setAttribute('viewBox', (f % 12) * 128 + ' ' + Math.floor(f / 12) * 128 + ' 128 128'); }
      scrAt(phase === 'drive' && !reduce ? went / L : 1);
      if (phase !== 'drive' || reduce) setLabel(atLabel);
      else if (now - lastLabel > 250) {
        lastLabel = now;
        var m = Math.max(6, Math.round(28 * (v / VMAX)));
        if (m !== shownMph) { shownMph = m; setLabel(label + m + ' mph'); }
      }
      var hw = (bubW || 128) / 2;
      var bxp = Math.max(bx0 + hw, Math.min(bx1 - hw, p.x)), byp = Math.max(30, p.y - 34);
      bubble.setAttribute('transform', 'translate(' + bxp.toFixed(2) + ' ' + byp.toFixed(2) + ')');
      trail.style.strokeDasharray = Math.min(went, L).toFixed(1) + ' ' + (L + 10);
    }
    function tick(now) {
      raf2 = 0;
      if (!running) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (phase === 'drive') {
        var left = L - went;
        var vt = Math.min(VMAX - (VMAX - VMIN) * turnAhead(went), Math.sqrt(2 * ACC * Math.max(0, left)));
        v += (vt - v) * Math.min(1, dt * (vt < v ? 6 : 1.8));
        went = Math.min(L, went + Math.max(v, left < 30 ? 10 : 0) * dt);
        if (L - went < 0.5) { went = L; v = 0; phase = 'here'; phaseT = 0; heroSec.classList.add('n-on'); }
      } else {
        phaseT += dt;
        if (phase === 'here') {
          if (phaseT > 0.7) heroSec.classList.add('is-arrived');    // la lista cambia a «En Trabajo»
          if (phaseT > 3.9) heroSec.classList.remove('n-on');        // la notificación vuelve a subir
          if (phaseT > 5.4) { phase = 'out'; phaseT = 0; story.classList.add('is-out'); bubble.classList.add('is-out'); if (scrLeo) scrLeo.classList.add('is-out'); heroSec.classList.remove('is-arrived'); }
        } else if (phase === 'out' && phaseT > 0.8) {
          // vuelve a empezar: la etiqueta dice «Manejando» antes de que el carro se mueva (nunca «En Trabajo» en marcha)
          phase = 'drive'; went = 0; v = V0; shownMph = -1; setLabel(label + driveLabel.replace(label, '')); lastLabel = now + 700;
          scrAt(0); story.classList.remove('is-out'); bubble.classList.remove('is-out'); if (scrLeo) scrLeo.classList.remove('is-out');
        }
      }
      place(now);
      raf2 = requestAnimationFrame(tick);
    }
    function start() { if (reduce || running) return; running = true; last = 0; if (!raf2) raf2 = requestAnimationFrame(tick); }
    if (reduce) { phase = 'here'; heroSec.classList.add('is-arrived'); heroSec.classList.add('n-on'); } // quieto: Leo ya llegó
    build();
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); }, { passive: true });
    window.addEventListener('load', function () { built = ''; build(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { built = ''; build(); var t0 = mph.textContent; mph.textContent = ''; bubW = 0; setLabel(t0); });
    pauseCbs.push(function (el, vis) { if (el !== heroSec) return; if (vis) start(); else running = false; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else if (heroSec.getBoundingClientRect().bottom > 0) start(); });
    if (!hasIO) start();
  }
  // ---------- Teléfono del hero: se gira arrastrándolo (ratón o dedo) y en escritorio sigue un poco al ratón ----------
  // Solo eje vertical. --drag (grados) se suma al ángulo del scroll (--tilt, CSS); el total nunca pasa de ±25°.
  // Al soltar vuelve con un muelle amortiguado (~0,6 s). Con la notificación, CSS anula el giro (--dk → 0).
  // Reducir movimiento: sin seguir al ratón y sin rebote (vuelve de golpe).
  (function () {
    var stage = document.querySelector('.phone-stage');
    if (!stage || !window.PointerEvent) return;
    var MAX = 25, HOVER = 8, K = 170, C = 16, PX = 0.3;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var x = 0, vel = 0, target = 0, dragging = false, id = null, x0 = 0, d0 = 0, raf = 0, last = 0, lastT = 0;
    function base() { return parseFloat(getComputedStyle(stage).getPropertyValue('--tilt')) || 0; }
    function clampTotal(d) { var b = base(); return Math.max(-MAX - b, Math.min(MAX - b, d)); }
    function set(d) { x = d; stage.style.setProperty('--drag', d.toFixed(2)); }
    function loop(now) {
      raf = 0;
      var dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      if (!dragging) { vel += (-K * (x - target) - C * vel) * dt; set(clampTotal(x + vel * dt)); }
      if (!dragging && (Math.abs(x - target) > 0.02 || Math.abs(vel) > 0.05)) raf = requestAnimationFrame(loop);
      else { if (!dragging) { vel = 0; set(target); } last = 0; }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    stage.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      dragging = true; id = e.pointerId; x0 = e.clientX; d0 = x; vel = 0; lastT = e.timeStamp;
      if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
      try { stage.setPointerCapture(id); } catch (er) {}
      stage.classList.add('is-grab');
    });
    stage.addEventListener('pointermove', function (e) {
      if (dragging) {
        if (e.pointerId !== id) return;
        var d = clampTotal(d0 - (e.clientX - x0) * PX), dts = (e.timeStamp - lastT) / 1000;
        if (dts > 0.004) vel = (d - x) / dts;
        lastT = e.timeStamp; set(d);
        return;
      }
      if (fine && !reduce && e.pointerType === 'mouse') {
        var r = stage.getBoundingClientRect(), off = ((e.clientX - r.left) / r.width - 0.5) * 2;
        target = -Math.max(-1, Math.min(1, off)) * HOVER; kick();
      }
    });
    function release(e) {
      if (!dragging || (e && e.pointerId !== id)) return;
      dragging = false; stage.classList.remove('is-grab'); target = 0;
      if (reduce) { vel = 0; set(0); return; }
      vel = Math.max(-240, Math.min(240, vel)); kick();
    }
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('lostpointercapture', release);
    stage.addEventListener('pointerleave', function (e) {
      if (dragging || e.pointerType !== 'mouse') return;
      target = 0; if (reduce) set(0); else kick();
    });
  })();
})();
