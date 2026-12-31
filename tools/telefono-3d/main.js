// Teléfono 3D del hero hecho con Three.js (MIT). Lo usan el hero (landing.js) y la página de prueba prueba-telefono-3d.html.
// Compilar: node build.mjs (ver build.mjs)
//
// Idea: un teléfono genérico generado por código (sin modelos descargados). Cuerpo extruido con bordes redondeados,
// cristal negro con reflejos del entorno, botones laterales y cámara perforada. La pantalla es una textura que se
// compone en la GPU (captura limpia + barra de estado + parche de la lista + Leo + notificación): sólo se vuelve a
// dibujar cuando algo cambia, así que no se sube ninguna imagen por fotograma.
import {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Group, Mesh, PlaneGeometry, ShapeGeometry, ExtrudeGeometry,
  Shape, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, DirectionalLight, PMREMGenerator, CanvasTexture,
  TextureLoader, WebGLRenderTarget, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, AdditiveBlending,
  NeutralToneMapping, MathUtils
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const D2R = Math.PI / 180;

export function start(stage, opts) {
  const L = opts.lang === 'es' ? 'es' : 'en';
  const T = L === 'es'
    ? { driving: 'Manejando', arriving: 'Llega a Trabajo en ~2 min', app: 'Linwell', when: 'ahora', body: '📍 Leo llegó a Trabajo' }
    : { driving: 'Driving', arriving: 'Arrives at Work in ~2 min', app: 'Linwell', when: 'now', body: '📍 Leo arrived at Work' };
  const still = !!opts.still;          // modo foto: Leo ya llegó, sin animación (para la imagen fija de respaldo)
  const reduce = !!opts.reduce;        // «Reducir movimiento» (Samsung: «Quitar animaciones»)
  const base = opts.base || '';

  // ---------- renderizador ----------
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'p3d-canvas';
  stage.appendChild(canvas);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const key = new DirectionalLight(0xffffff, 1.6);
  key.position.set(-6, 10, 12);
  scene.add(key);
  const rim = new DirectionalLight(0xdfe8ff, 1.2);
  rim.position.set(8, -2, -4);
  scene.add(rim);

  // ---------- medidas (unidades ≈ cm) ----------
  const SW = 6.66, SH = SW * 1778 / 800;      // pantalla con la proporción de la captura (800×1778)
  const BEZ = 0.15, W = SW + 2 * BEZ + 0.08, H = SH + 2 * BEZ + 0.08, DEP = 0.78;
  const R = 1.02, SR = 0.86;                 // radio de esquinas del cuerpo y de la pantalla
  const ZF = DEP / 2;                        // cara frontal

  function rrect(w, h, r) {
    const s = new Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function flat(w, h, r, segs) {
    const g = new ShapeGeometry(rrect(w, h, r), segs || 24);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return g;
  }

  const phone = new Group();
  phone.rotation.order = 'YXZ';
  scene.add(phone);

  // cuerpo: perfil redondeado extruido; el bisel hace el canto curvo de metal
  const BT = 0.2, BS = 0.13;
  const bodyGeo = new ExtrudeGeometry(rrect(W - 2 * BS, H - 2 * BS, R - BS), {
    depth: DEP - 2 * BT, bevelEnabled: true, bevelThickness: BT, bevelSize: BS, bevelSegments: 10, curveSegments: 28
  });
  bodyGeo.translate(0, 0, -(DEP - 2 * BT) / 2);
  bodyGeo.computeVertexNormals();
  const metal = new MeshPhysicalMaterial({ color: 0x2b3246, metalness: 1, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.18, envMapIntensity: 1.1 });
  phone.add(new Mesh(bodyGeo, metal));

  // cristal frontal negro (marco fino alrededor de la pantalla)
  const glassFront = new Mesh(flat(W - 2 * BS - 0.02, H - 2 * BS - 0.02, R - BS - 0.01, 28),
    new MeshPhysicalMaterial({ color: 0x04060c, metalness: 0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }));
  glassFront.position.z = ZF + 0.002;
  phone.add(glassFront);

  // botones laterales genéricos (lado derecho: volumen y encendido)
  const btnMat = new MeshPhysicalMaterial({ color: 0x353d52, metalness: 1, roughness: 0.26, clearcoat: 0.4 });
  const vol = new Mesh(new RoundedBoxGeometry(0.1, 1.9, 0.3, 3, 0.045), btnMat);
  vol.position.set(W / 2 + 0.01, 2.9, 0);
  const pwr = new Mesh(new RoundedBoxGeometry(0.1, 1.0, 0.3, 3, 0.045), btnMat);
  pwr.position.set(W / 2 + 0.01, 0.75, 0);
  phone.add(vol, pwr);

  // ---------- pantalla: composición en la GPU ----------
  const PX = 800, PY = 1778, RES = 1.28;     // la composición se hace a 1024×2276
  const rt = new WebGLRenderTarget(Math.round(PX * RES), Math.round(PY * RES), {
    generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, depthBuffer: false
  });
  rt.texture.colorSpace = SRGBColorSpace;
  rt.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const comp = new Scene();
  const ocam = new OrthographicCamera(0, PX, 0, -PY, -10, 10);

  const screen = new Mesh(flat(SW, SH, SR, 32), new MeshBasicMaterial({ map: rt.texture, toneMapped: false }));
  screen.position.z = ZF + 0.004;
  phone.add(screen);

  // brillo del cristal: material negro con mezcla aditiva → sólo suma el reflejo del entorno, que se mueve con el ángulo
  const shine = new Mesh(flat(W - 2 * BS - 0.02, H - 2 * BS - 0.02, R - BS - 0.01, 28),
    new MeshStandardMaterial({ color: 0x000000, roughness: 0.12, metalness: 0, envMapIntensity: 1.5, transparent: true, blending: AdditiveBlending, depthWrite: false }));
  shine.position.z = ZF + 0.008;
  phone.add(shine);

  function sprite(tex, w, h, x, y, z) {     // x, y: esquina superior izquierda en px de la captura
    tex.colorSpace = SRGBColorSpace;
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false }));
    m.position.set(x + w / 2, -(y + h / 2), z || 0);
    m.renderOrder = z || 0;
    comp.add(m);
    return m;
  }
  function cv(w, h, s) { const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const g = c.getContext('2d'); g.scale(s, s); return [c, g]; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const F = '"Geist", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const S2 = 2.6;                             // los textos se dibujan con más resolución que la composición

  function loadImg(src) { return new Promise((ok, ko) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = ko; i.src = src; }); }

  let leo, patch, notif, ready = false;
  const parts = Promise.all([
    loadImg(opts.screenSrc || (base + 'assets/proto3d/pantalla-' + L + '.webp')),
    loadImg(base + 'assets/img/av-leo-160.webp'),
    loadImg(base + 'assets/img/logo-64.webp'),
    document.fonts ? Promise.all([document.fonts.load('600 30px Geist'), document.fonts.load('450 30px Geist')]).catch(() => 0) : 0
  ]).then(([shot, av, logo]) => {
    const bt = new CanvasTexture(shot);
    sprite(bt, PX, PY, 0, 0, 0);

    // abajo, la tira de los 3 botones de Android (☰ ○ ‹) en lugar de la barrita de gestos de la captura,
    // con el mismo tamaño, gris y separación que el teléfono de la foto de la mano (mano-generico.png).
    // Para hacerle sitio, la barra de pestañas de la captura sube 40 px sobre el blanco vacío bajo la lista.
    const NAV = 1698, UP = 40;
    {
      const sy = shot.height / PY, y0 = 1570, y1 = NAV + UP;
      const [c, g] = cv(PX, y1 - y0, shot.width / PX);
      g.drawImage(shot, 0, y0 * sy, shot.width, (y1 - y0) * sy, 0, 0, PX, y1 - y0);
      sprite(new CanvasTexture(c), PX, y1 - y0, 0, y0 - UP, 0.5);
    }
    {
      const h = PY - NAV, cy = h / 2;
      const [c, g] = cv(PX, h, S2);
      g.fillStyle = '#F3F5FA'; g.fillRect(0, 0, PX, h);
      g.strokeStyle = '#5F6670'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round';
      const mx = 177, ox = 398, bx = 621;
      g.beginPath();
      for (const d of [-12, 0, 12]) { g.moveTo(mx - 14, cy + d); g.lineTo(mx + 14, cy + d); }   // ☰
      g.stroke();
      g.beginPath(); g.arc(ox, cy, 14, 0, 7); g.stroke();                                       // ○
      g.beginPath(); g.moveTo(bx + 7, cy - 14); g.lineTo(bx - 7, cy); g.lineTo(bx + 7, cy + 14); g.stroke(); // ‹
      sprite(new CanvasTexture(c), PX, h, 0, NAV, 0.6);
    }

    // barra de estado a la altura de la cámara, lejos de las esquinas redondeadas
    const CY = 44;
    {
      const [c, g] = cv(PX, 90, S2);
      const vg = g.createLinearGradient(0, 0, 0, 90); vg.addColorStop(0, 'rgba(255,255,255,.82)'); vg.addColorStop(.6, 'rgba(255,255,255,.5)'); vg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = vg; g.fillRect(0, 0, PX, 90);
      g.fillStyle = '#0E1730';
      g.font = '600 31px ' + F; g.textBaseline = 'middle';
      g.fillText('9:41', 74, CY + 1);
      // batería
      const bx = 690, bw = 44, bh = 22;
      g.lineWidth = 2.4; g.strokeStyle = 'rgba(14,23,48,.45)'; rr(g, bx, CY - bh / 2, bw, bh, 6); g.stroke();
      g.fillStyle = '#0E1730'; rr(g, bx + 3.5, CY - bh / 2 + 3.5, (bw - 7) * 0.8, bh - 7, 3.5); g.fill();
      g.fillStyle = 'rgba(14,23,48,.45)'; rr(g, bx + bw + 2.5, CY - 4.5, 3.5, 9, 1.5); g.fill();
      // wifi
      const wx = 652, wy = CY + 11;
      g.strokeStyle = '#0E1730'; g.lineCap = 'round'; g.lineWidth = 3.6;
      for (const r of [24, 16]) { g.beginPath(); g.arc(wx, wy, r, -Math.PI * 0.76, -Math.PI * 0.24); g.stroke(); }
      g.fillStyle = '#0E1730'; g.beginPath(); g.moveTo(wx, wy + 1); g.arc(wx, wy + 1, 9.5, -Math.PI * 0.76, -Math.PI * 0.24); g.closePath(); g.fill();
      // cámara perforada
      g.fillStyle = '#05070D'; g.beginPath(); g.arc(PX / 2, CY, 14, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1.5; g.stroke();
      const lg = g.createRadialGradient(PX / 2 - 4, CY - 4, 0, PX / 2, CY, 9); lg.addColorStop(0, 'rgba(90,110,170,.55)'); lg.addColorStop(1, 'rgba(10,14,30,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(PX / 2, CY, 8, 0, 7); g.fill();
      sprite(new CanvasTexture(c), PX, 90, 0, 0, 1);
    }

    // parche de la lista mientras Leo maneja (tapa «En un lugar / En Trabajo» de la captura)
    {
      const x0 = 176, y0 = 1300, w = 470, h = 100;
      const [c, g] = cv(w, h, S2);
      g.fillStyle = '#fff';
      g.fillRect(208.8 - x0, 1305 - y0, 432, 50);
      g.fillRect(180.8 - x0, 1354 - y0, 448, 43);
      g.font = '650 22px ' + F; g.textBaseline = 'middle';
      const tw = g.measureText(T.driving).width, cx = 214 - x0, cyc = 1330 - y0;
      rr(g, cx, cyc - 18.4, tw + 25.6, 36.8, 18.4); g.fillStyle = '#EAF1FF'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#BCD2FF'; g.stroke();
      g.fillStyle = '#1D4ED8'; g.fillText(T.driving, cx + 12.8, cyc + 1);
      g.font = '450 26px ' + F; g.fillStyle = '#4B5563'; g.fillText(T.arriving, 184 - x0, 1376 - y0);
      patch = sprite(new CanvasTexture(c), w, h, x0, y0, 2);
    }

    // Leo: foto con aro verde, pico y nombre
    {
      const w = 160, h = 170, [c, g] = cv(w, h, S2), cx = w / 2, cy = 58, r = 50.4;
      g.save(); g.shadowColor = 'rgba(14,23,48,.32)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
      g.fillStyle = '#22C55E'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.beginPath(); g.moveTo(cx - 10.4, cy + r - 4); g.lineTo(cx + 10.4, cy + r - 4); g.lineTo(cx, cy + r + 12.8); g.closePath(); g.fill();
      g.restore();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r - 7.2, 0, 7); g.fill();
      g.save(); g.beginPath(); g.arc(cx, cy, r - 11.2, 0, 7); g.clip(); g.fillStyle = '#F3E9D7'; g.fillRect(0, 0, w, h);
      g.drawImage(av, cx - r + 11.2, cy - r + 11.2, 2 * (r - 11.2), 2 * (r - 11.2)); g.restore();
      g.font = '650 21.6px ' + F; g.textBaseline = 'middle';
      const nw = g.measureText('Leo').width + 28.8, ny = cy - r + 121.6;
      g.save(); g.shadowColor = 'rgba(14,23,48,.18)'; g.shadowBlur = 8; g.shadowOffsetY = 2.4;
      rr(g, cx - nw / 2, ny, nw, 34, 17); g.fillStyle = '#fff'; g.fill(); g.restore();
      g.fillStyle = '#111827'; g.textAlign = 'center'; g.fillText('Leo', cx, ny + 17.5);
      leo = sprite(new CanvasTexture(c), w, h, 0, 0, 3);
      leo.userData.off = [cx, cy];
    }

    // notificación del sistema
    {
      const m = 28, w = 744 + 2 * m, h = 124 + 2 * m, [c, g] = cv(w, h, S2);
      g.save(); g.shadowColor = 'rgba(13,47,140,.28)'; g.shadowBlur = 26; g.shadowOffsetY = 10;
      rr(g, m, m, 744, 124, 40); g.fillStyle = 'rgba(255,255,255,.98)'; g.fill(); g.restore();
      g.lineWidth = 1.5; g.strokeStyle = 'rgba(226,232,243,.95)'; rr(g, m, m, 744, 124, 40); g.stroke();
      g.save(); rr(g, m + 22, m + 24, 76, 76, 20.8); g.clip(); g.drawImage(logo, m + 22, m + 24, 76, 76); g.restore();
      g.textBaseline = 'alphabetic';
      const ax = m + 122;
      g.font = '600 28px ' + F; g.fillStyle = '#5B6478'; g.fillText(T.app, ax, m + 56);
      const aw = g.measureText(T.app).width; g.font = '450 28px ' + F; g.fillText(' · ' + T.when, ax + aw, m + 56);
      g.font = '600 33.6px ' + F; g.fillStyle = '#0E1730'; g.fillText(T.body, ax, m + 98);
      notif = sprite(new CanvasTexture(c), w, h, 28 - m, 82 - m, 4);
      notif.userData.y0 = 82 - m; notif.userData.h = h;
    }
    ready = true;
    dirty = true;
  });

  // ---------- historia (mismos tiempos que el hero) ----------
  // recorrido de Leo en px de la captura de 800 (la captura en español tiene el mapa algo distinto)
  const okXY = (v) => Array.isArray(v) && v.length === 2 && v.every(isFinite);
  const FROM = okXY(opts.from) ? opts.from : (L === 'es' ? [380, 730] : [420, 700]);
  const TO = okXY(opts.to) ? opts.to : (L === 'es' ? [202, 902] : [250, 882]);
  const DRIVE = 4.4, NOTIF_OUT = 3.9, OUT_AT = 5.4, OUT_LEN = 0.8;
  const ext = opts.getState || null;          // en el hero la historia la lleva landing.js (carro del mapa)
  let phase = still || reduce ? 'here' : 'drive', pt = still || reduce ? 2 : 0, dirty = true, lastSig = '', notifOn = false, firstStory = true;
  const an = { leo: 1, patch: 1, n: 0, nA: 0 }, leoXY = [0, 0];
  function hermite(t, m0) { return (t * t * t - 2 * t * t + t) * m0 + (-2 * t * t * t + 3 * t * t); }
  function bez(t) { // cubic-bezier(.32,.72,0,1), la misma curva que usaba la notificación en CSS
    let x = t; for (let i = 0; i < 5; i++) { const cx = 3 * .32, bx = 3 * (0 - .32) - cx, ax = 1 - cx - bx; const f = ((ax * x + bx) * x + cx) * x - t, d = (3 * ax * x + 2 * bx) * x + cx; if (Math.abs(d) < 1e-6) break; x -= f / d; }
    const cy = 3 * .72, by = 3 * (1 - .72) - cy, ay = 1 - cy - by; return ((ay * x + by) * x + cy) * x;
  }
  function targets(dt) {
    if (ext) { const s = ext(); return { p: s.p, leo: s.out ? 0 : 1, patch: s.arrived ? 0 : 1, notif: !!s.notif }; }
    if (still) return { p: 1, leo: 1, patch: 0, notif: false };
    if (reduce) return { p: 1, leo: 1, patch: 0, notif: true };      // quieto: Leo ya llegó y se lee el aviso
    pt += dt;
    if (phase === 'drive' && pt >= DRIVE) { phase = 'here'; pt = 0; }
    else if (phase === 'here' && pt >= OUT_AT) { phase = 'out'; pt = 0; }
    else if (phase === 'out' && pt >= OUT_LEN) { phase = 'drive'; pt = 0; }
    if (phase === 'drive') return { p: hermite(Math.min(1, pt / DRIVE), 0.55), leo: 1, patch: 1, notif: false };
    if (phase === 'here') return { p: 1, leo: 1, patch: pt > 0.7 ? 0 : 1, notif: pt < NOTIF_OUT };
    return { p: 1, leo: 0, patch: 1, notif: false };
  }
  const stepTo = (v, t, rate, dt) => (t > v ? Math.min(t, v + rate * dt) : Math.max(t, v - rate * dt));
  function story(dt) {
    const t = targets(dt);
    notifOn = t.notif;
    if (!ready) return;
    const nt = t.notif ? 1 : 0;
    if (reduce || still || firstStory) { an.leo = t.leo; an.patch = t.patch; an.n = nt; an.nA = nt; firstStory = false; }
    else {   // los mismos tiempos que las transiciones CSS del hero
      an.leo = stepTo(an.leo, t.leo, 1 / 0.4, dt); an.patch = stepTo(an.patch, t.patch, 1 / 0.6, dt);
      an.n = stepTo(an.n, nt, 1 / 0.7, dt); an.nA = stepTo(an.nA, nt, 1 / 0.35, dt);
    }
    const p = Math.max(0, Math.min(1, t.p));
    const x = FROM[0] + (TO[0] - FROM[0]) * p, y = FROM[1] + (TO[1] - FROM[1]) * p;
    leoXY[0] = x; leoXY[1] = y;
    const o = leo.userData.off;
    leo.position.set(x - o[0] + 80, -(y - o[1] + 85), 3);
    leo.material.opacity = an.leo;
    leo.visible = an.leo > 0.001;
    patch.material.opacity = an.patch;
    patch.visible = an.patch > 0.001;
    const nT = bez(an.n), nh = notif.userData.h;
    notif.position.y = -(notif.userData.y0 + nh / 2) + (1 - nT) * nh * 1.6;
    notif.material.opacity = an.nA;
    notif.visible = an.nA > 0.001;
    const sig = x.toFixed(2) + y.toFixed(2) + an.leo.toFixed(3) + an.patch.toFixed(3) + nT.toFixed(4) + an.nA.toFixed(3);
    if (sig !== lastSig) { lastSig = sig; dirty = true; }
  }

  // ---------- giro: arrastre con dedo o ratón, inercia y muelle ----------
  const MAXY = 40, MAXP = 25;                 // grados
  const SENS = opts.sens || 0.55;             // grados por píxel: un deslizamiento corto ya gira mucho
  const REST_Y = -16, REST_P = 7;             // pose de reposo: deja ver el canto lateral y el superior
  const calm = still || reduce;               // «Reducir movimiento»: 3D quieto, se gira con el dedo, sin vaivén ni muelle
  const st = { y: calm ? REST_Y : -46, p: calm ? REST_P : 16, vy: 0, vp: 0 };
  let drag = null, hoverY = 0, hoverP = 0, hoverTY = 0, hoverTP = 0, tAll = 0, introT = calm ? 99 : 0, moved = true;
  const soft = (v, m) => m * Math.tanh(v / m);
  const unsoft = (v, m) => m * Math.atanh(MathUtils.clamp(v / m, -0.999, 0.999));
  const hit = opts.hit || canvas;

  hit.style.touchAction = 'pan-y';           // el desplazamiento vertical de la página sigue siendo del navegador
  hit.addEventListener('dragstart', (e) => e.preventDefault());
  hit.addEventListener('pointerdown', (e) => {
    if (still || (e.button !== undefined && e.button > 0)) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, ry: unsoft(st.y, MAXY), rp: unsoft(st.p, MAXP), hist: [[performance.now(), st.y, st.p]], type: e.pointerType, lock: e.pointerType !== 'touch' };
    try { hit.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ }
    if (e.pointerType === 'mouse') e.preventDefault();
    stage.classList.add('is-drag');
    kick();
  });
  hit.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !drag) {
      if (calm) return;
      const r = hit.getBoundingClientRect();
      hoverTY = MathUtils.clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1) * 8;
      hoverTP = MathUtils.clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1) * 5;
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.lock) {
      // dedo: hasta saber la dirección no se gira nada; si empieza en vertical, el gesto es de la página
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (dx * dx + dy * dy < 36) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; stage.classList.remove('is-drag'); return; }
      drag.lock = true;
      drag.x0 = e.clientX; drag.y0 = e.clientY;   // sin salto al confirmar la dirección
    }
    const ty = soft(drag.ry + (e.clientX - drag.x0) * SENS, MAXY);
    const tp = soft(drag.rp + (e.clientY - drag.y0) * SENS, MAXP);
    st.y = ty; st.p = tp; moved = true;
    const now = performance.now();
    drag.hist.push([now, ty, tp]);
    while (drag.hist.length > 2 && now - drag.hist[0][0] > 90) drag.hist.shift();
    kick();
  });
  function release(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const h = drag.hist, a = h[0], b = h[h.length - 1], dt = (b[0] - a[0]) / 1000;
    if (!calm && dt > 0.008 && performance.now() - b[0] < 80) {
      st.vy = MathUtils.clamp((b[1] - a[1]) / dt, -700, 700);
      st.vp = MathUtils.clamp((b[2] - a[2]) / dt, -500, 500);
    } else { st.vy = 0; st.vp = 0; }
    drag = null;
    stage.classList.remove('is-drag');
  }
  hit.addEventListener('pointerup', release);
  hit.addEventListener('pointercancel', (e) => { if (drag && drag.lock && drag.type !== 'touch') release(e); else if (drag && e.pointerId === drag.id) { st.vy = 0; st.vp = 0; drag = null; stage.classList.remove('is-drag'); } });
  hit.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hoverTY = 0; hoverTP = 0; } });

  function rest(t) {
    if (notifOn) return [0, 0];                                 // con la notificación, recto para que se lea
    const k = Math.min(1, Math.max(0, (t - 1.6) / 1.4));       // el vaivén suave entra después de la presentación
    return [REST_Y + k * 3 * Math.sin(t * 2 * Math.PI / 6), REST_P + k * 1.6 * Math.sin(t * 2 * Math.PI / 8 + 1.2)];
  }
  const K = 95, C = 2 * Math.sqrt(95) * 0.5; // muelle suave (ζ = 0,5): vuelve con un pequeño rebote en ~0,8 s
  function motion(dt) {
    tAll += dt; introT += dt;
    if (!calm) {
      hoverY += (hoverTY - hoverY) * (1 - Math.exp(-dt * 6));
      hoverP += (hoverTP - hoverP) * (1 - Math.exp(-dt * 6));
      if (!drag) {
        const [ry, rp] = rest(introT), hk = notifOn ? 0.3 : 1;
        const ty = ry + hoverY * hk, tp = rp + hoverP * hk;
        const kk = introT < 2.2 ? 42 : K, cc = introT < 2.2 ? 2 * Math.sqrt(42) * 0.42 : C;   // entrada: un vaivén más amplio
        st.vy += (kk * (ty - st.y) - cc * st.vy) * dt; st.y += st.vy * dt;
        st.vp += (kk * (tp - st.p) - cc * st.vp) * dt; st.p += st.vp * dt;
        // nunca se ve la parte de atrás
        st.y = MathUtils.clamp(st.y, -MAXY - 6, MAXY + 6); st.p = MathUtils.clamp(st.p, -MAXP - 5, MAXP + 5);
      }
      moved = true;
    }
    phone.rotation.y = st.y * D2R;
    phone.rotation.x = st.p * D2R;
    phone.position.y = calm ? 0 : 0.15 * Math.sin(tAll * 2 * Math.PI / 6.5) * Math.min(1, introT / 2);
    shadow.position.x = -st.y * 0.03;
    shadow.scale.set(1 - Math.abs(st.y) / 260, 1, 1);
    shadow.material.opacity = 0.5 - phone.position.y * 0.5;
    back.position.set(st.y * 0.025, -0.45 - st.p * 0.015, -3);
  }

  // ---------- sombras suaves (texturas dibujadas una vez) ----------
  function blurTex(w, h, draw) { const [c, g] = cv(w, h, 1); draw(g); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
  const shTex = blurTex(256, 64, (g) => { const gr = g.createRadialGradient(128, 32, 0, 128, 32, 128); gr.addColorStop(0, 'rgba(10,20,50,.55)'); gr.addColorStop(0.45, 'rgba(10,20,50,.22)'); gr.addColorStop(1, 'rgba(10,20,50,0)'); g.setTransform(1, 0, 0, 0.25, 0, 24); g.fillStyle = gr; g.fillRect(0, -100, 256, 300); });
  const shadow = new Mesh(new PlaneGeometry(W * 1.3, 0.95), new MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false }));
  shadow.position.set(0, -H / 2 - 0.3, -1.2);   // cabe en los ~40 px que deja el hero bajo el teléfono
  scene.add(shadow);
  // sombra difusa detrás del teléfono: el difuminado termina (alfa 0) bien dentro del lienzo, sin bordes cortados
  const BR_W = W * 0.86, BR_H = H * 0.96, BB = W * 0.16, BM = BB * 1.9, KPX = 16;
  const bkW = BR_W + 2 * BM, bkH = BR_H + 2 * BM;
  const bkTex = blurTex(Math.round(bkW * KPX), Math.round(bkH * KPX), (g) => {
    g.shadowColor = 'rgba(12,30,90,.34)'; g.shadowBlur = BB * KPX; g.shadowOffsetX = 4000; g.fillStyle = '#000';
    rr(g, BM * KPX - 4000, BM * KPX, BR_W * KPX, BR_H * KPX, 1.2 * KPX); g.fill();
  });
  const back = new Mesh(new PlaneGeometry(bkW, bkH), new MeshBasicMaterial({ map: bkTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.85 }));
  scene.add(back);

  // ---------- cámara y tamaño ----------
  const camera = new PerspectiveCamera(24, 1, 1, 200);
  let lastW = 0, lastH = 0;
  function size() {
    // tamaño de maquetación (offsetWidth): no cambia con las escalas de las animaciones de entrada y de scroll
    const w = Math.max(1, stage.offsetWidth), h = Math.max(1, stage.offsetHeight);
    if (w === lastW && h === lastH) return;
    lastW = w; lastH = h;
    renderer.setSize(w, h, false);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    camera.aspect = w / h;
    const fy = camera.fov * D2R / 2;
    if (opts.fit) {
      // hero: el lienzo sobresale del hueco del teléfono (fit.x a cada lado, fit.t arriba y fit.b abajo, en fracciones
      // del hueco). En reposo recto, la cara del teléfono ocupa justo el hueco: mismo tamaño y posición que antes.
      const f = opts.fit, dist = W * (1 + 2 * f.x) / (2 * Math.tan(fy) * camera.aspect), yc = -H * (f.b - f.t) / 2;
      camera.position.set(0, yc, ZF + dist);
      camera.lookAt(0, yc, ZF);
    } else {
      const needH = H * 1.14, needW = W * 1.6;  // margen para el giro y la sombra
      const dH = needH / 2 / Math.tan(fy), dW = needW / 2 / (Math.tan(fy) * camera.aspect);
      camera.position.set(0, 0.6, Math.max(dH, dW) + DEP);
      camera.lookAt(0, -0.25, 0);
    }
    camera.updateProjectionMatrix();
    moved = true;
  }
  size();
  window.addEventListener('resize', () => { size(); kick(); }, { passive: true });

  // ---------- bucle ----------
  let visible = true, last = performance.now(), raf = 0, frames = 0, fpsT = last, fps = 0;
  function kick() { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) kick(); });
  io.observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  function frame(dt) {
    story(dt);
    motion(dt);
    let draw = moved || dirty;
    if (ready && dirty) { renderer.setRenderTarget(rt); renderer.render(comp, ocam); renderer.setRenderTarget(null); dirty = false; }
    if (draw) renderer.render(scene, camera);
    moved = false;
    return draw;
  }
  function loop(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (frame(dt)) frames++;
    if (now - fpsT >= 1000) { fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now; if (opts.onFps && !calm) opts.onFps(fps); }
    // con movimiento reducido sólo se dibuja cuando hay arrastre o cambia la historia (en el hero, la historia está quieta)
    if (visible && !document.hidden && !still && (!calm || drag || ext)) raf = requestAnimationFrame(loop);
  }
  const api = {
    ready: parts.then(() => { moved = true; frame(0); return api; }),
    get fps() { return fps; },
    get angles() { return { yaw: st.y, pitch: st.p }; },
    get phase() { return ext ? 'ext' : phase; },
    get notif() { return notifOn; },
    get screen() { return { x: leoXY[0], y: leoXY[1], leo: an.leo, patch: an.patch, notif: an.nA }; },   // para las pruebas
    render: () => { moved = true; frame(0); },
    canvas
  };
  kick();
  return api;
}
