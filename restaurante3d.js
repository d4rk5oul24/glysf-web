// Restaurante en vivo: sala 3D propia en canvas (sin librerías). Los clientes llegan, piden desde
// el móvil, la cocina prepara, el mesero sirve, pagan y se van; los domicilios salen en moto.
// Todo es una simulación con datos de ejemplo que se mueve sola, como si fuera en directo.
(() => {
  'use strict';
  const root = document.querySelector('.rv');
  if (!root) return;
  const cv = root.querySelector('.rv-3d');
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => root.querySelector(s);
  const barEl = $('.rv-bar'), feedEl = $('.rv-feed'), barTx = $('.rv-bar-tx'), barT = $('.rv-bar-t'), barBtns = $('.rv-bar-btns');
  const clockEl = $('.rv-clock'), pauseBtn = $('.rv-pause'), speedBtn = $('.rv-speed');
  const K = k => root.querySelector(`[data-k="${k}"]`);

  // ---------- Utilidades ----------
  const { sin, cos, PI, hypot, max, min, random } = Math;
  const norm = v => { const l = hypot(...v); return v.map(x => x / l); };
  const LUZ = norm([-0.45, 1, 0.55]);
  const pick = a => a[Math.floor(random() * a.length)];
  const nombreLibre = () => { const usados = new Set(mesas.filter(m => m.reserva).map(m => m.reserva.nombre)); const l = NOMBRES.filter(n => !usados.has(n)); return pick(l.length ? l : NOMBRES); };
  const rgb = (c, k) => `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`;
  const pesos = n => '$' + Math.round(n).toLocaleString('es-CO');
  const C = {
    piso: [238, 233, 224], piso2: [229, 223, 213], muro: [250, 248, 244], muroTop: [214, 208, 198],
    mesa: [226, 204, 168], pata: [70, 62, 56], silla: [54, 58, 66], barra: [44, 38, 44], barraTop: [196, 64, 128],
    cocina: [196, 200, 206], acero: [150, 156, 164], estufa: [62, 64, 70], maceta: [200, 156, 116], hoja: [104, 168, 92],
    hoja2: [80, 146, 76], piel: [233, 196, 160], piel2: [176, 124, 90], chef: [246, 246, 242], mesero: [36, 38, 46],
    moto: [214, 60, 60], caja: [255, 181, 71], rueda: [30, 30, 34], plato: [252, 252, 250], bolsa: [196, 150, 96],
    calle: [86, 90, 98], anden: [176, 172, 164], vino: [120, 40, 70], botella: [70, 130, 90]
  };
  const ROPA = [[94, 128, 196], [214, 96, 78], [86, 162, 140], [196, 160, 64], [148, 102, 180], [64, 96, 120], [220, 128, 160], [120, 140, 70]];
  const NOMBRES = ['Laura', 'Andrés', 'Familia Rojas', 'Camila y Juan', 'Paco y amigos', 'Valentina', 'Sebastián', 'Familia Gómez', 'Mariana', 'Daniel', 'Natalia', 'Grupo de la oficina'];
  const PLATOS = [['hamburguesas', 32000], ['picadas', 62000], ['churrascos', 48000], ['limonadas', 9000], ['costillas BBQ', 46000], ['ensaladas', 26000]];

  // ---------- Geometría (metros): x derecha, z hacia la cámara, y arriba ----------
  const X0 = -9, X1 = 9, Z0 = -6.5, Z1 = 6.5, PUERTA = [5, 7.5];
  const estatico = [], suelo = [];
  const poly = (L, p, n, c) => L.push({ p, n, c });
  function caja(L, x0, x1, y0, y1, z0, z1, c, cTop) {
    poly(L, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], cTop || c);
    poly(L, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], c);
    poly(L, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1], c);
    poly(L, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], c);
    poly(L, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0], c);
  }
  function prisma(L, cx, cz, r, y0, y1, c, cTop, lados) {
    lados = lados || 10;
    const top = [];
    for (let i = 0; i < lados; i++) {
      const a0 = i / lados * 2 * PI, a1 = (i + 1) / lados * 2 * PI, am = (a0 + a1) / 2;
      const p0 = [cx + cos(a0) * r, cz + sin(a0) * r], p1 = [cx + cos(a1) * r, cz + sin(a1) * r];
      poly(L, [[p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]]], [cos(am), 0, sin(am)], c);
      top.push([p0[0], y1, p0[1]]);
    }
    poly(L, top, [0, 1, 0], cTop || c);
  }
  function disco(L, cx, cz, r, y, c, lados) { // polígono plano (para el suelo)
    lados = lados || 24; const p = [];
    for (let i = 0; i < lados; i++) { const a = i / lados * 2 * PI; p.push([cx + cos(a) * r, y, cz + sin(a) * r]); }
    poly(L, p, [0, 1, 0], c);
  }

  // Piso de baldosas y calle
  poly(suelo, [[X0 - 1, -.02, Z1], [X1 + 4, -.02, Z1], [X1 + 4, -.02, Z1 + 3], [X0 - 1, -.02, Z1 + 3]], [0, 1, 0], C.calle);
  poly(suelo, [[X0 - 1, -.01, Z1], [X1 + 4, -.01, Z1], [X1 + 4, -.01, Z1 + .9], [X0 - 1, -.01, Z1 + .9]], [0, 1, 0], C.anden);
  for (let x = X0; x < X1; x += 1.5) for (let z = Z0; z < Z1; z += 1.5) {
    const c = ((Math.round((x - X0) / 1.5) + Math.round((z - Z0) / 1.5)) % 2) ? C.piso : C.piso2;
    poly(suelo, [[x, 0, z], [x + 1.5, 0, z], [x + 1.5, 0, z + 1.5], [x, 0, z + 1.5]], [0, 1, 0], c);
  }
  // Muros bajos (se ve todo desde cualquier ángulo)
  const MH = .55, MT = .18;
  caja(estatico, X0 - MT, X1 + MT, 0, MH, Z0 - MT, Z0, C.muro, C.muroTop);
  caja(estatico, X0 - MT, X0, 0, MH, Z0, Z1, C.muro, C.muroTop);
  caja(estatico, X1, X1 + MT, 0, MH, Z0, Z1, C.muro, C.muroTop);
  caja(estatico, X0 - MT, PUERTA[0], 0, MH, Z1, Z1 + MT, C.muro, C.muroTop);
  caja(estatico, PUERTA[1], X1 + MT, 0, MH, Z1, Z1 + MT, C.muro, C.muroTop);
  // Marco de la entrada con el letrero
  caja(estatico, PUERTA[0] - .12, PUERTA[0] + .05, 0, 2.3, Z1, Z1 + MT, C.barra);
  caja(estatico, PUERTA[1] - .05, PUERTA[1] + .12, 0, 2.3, Z1, Z1 + MT, C.barra);
  caja(estatico, PUERTA[0] - .12, PUERTA[1] + .12, 2.05, 2.45, Z1, Z1 + MT, C.barraTop, C.barra);

  // Cocina al fondo (izquierda) y barra (derecha)
  caja(estatico, -8.6, -1.2, 0, .95, -6.3, -5.5, C.cocina, C.acero);           // mesón de cocina
  caja(estatico, -6.2, -4.4, .95, 1.0, -6.2, -5.6, C.estufa);                   // estufa
  caja(estatico, -8.6, -7.6, 0, 2.1, -6.3, -5.4, C.acero, C.cocina);           // nevera
  caja(estatico, -8.4, -1.4, 0, 1.05, -4.0, -3.6, C.barra, C.barraTop);         // ventana de despacho (pase)
  caja(estatico, 3.2, 7.8, 0, 1.1, -5.4, -4.6, C.barra, C.barraTop);           // barra
  caja(estatico, 3.2, 8.7, 0, 1.6, -6.4, -6.1, C.barra);                        // repisa de botellas
  for (let i = 0; i < 14; i++) { const x = 3.4 + i * .38; prisma(estatico, x, -6.2, .07, 1.6, 1.6 + .32 + (i % 3) * .06, i % 2 ? C.vino : C.botella, null, 6); }
  for (let i = 0; i < 5; i++) prisma(estatico, 3.8 + i * 1, -4.1, .2, 0, .75, C.silla, C.barraTop, 8); // butacos
  caja(estatico, 7.9, 8.6, 1.1, 1.5, -5.2, -4.8, [40, 44, 56], [120, 210, 255]);    // pantalla del panel en caja
  // Matas
  const MATAS = [[-8.3, 5.8], [-6.6, 5.9], [8.3, 5.8], [8.3, -2.6], [-8.3, -2.2], [1.6, 5.9]];
  MATAS.forEach(([x, z], i) => { prisma(estatico, x, z, .42, 0, .5, C.maceta, null, 8); prisma(estatico, x, z, .55, .5, 1.05, i % 2 ? C.hoja : C.hoja2, null, 8); prisma(estatico, x, z, .35, 1.05, 1.4, C.hoja, null, 8); });

  // Mesas: números, posición y sillas
  const MX = [-6.4, -2.9, .6, 4.1], MZ = [-1.4, 2.6];
  const mesas = [];
  let num = 1;
  MZ.forEach((z, fila) => MX.forEach(x => {
    const sillas = [0, 1, 2, 3].map(k => { const a = PI / 4 + k * PI / 2; return { x: x + cos(a) * 1.05, z: z + sin(a) * 1.05, a }; });
    mesas.push({ n: num++, x, z, fila, sillas, estado: 'libre', chip: null, grupo: null, t: 0, plato: false, pedido: null });
  }));
  mesas.forEach(m => {
    prisma(estatico, m.x, m.z, .09, 0, .72, C.pata, null, 6);
    prisma(estatico, m.x, m.z, .72, .72, .8, C.mesa, null, 14);
    m.sillas.forEach(s => {
      caja(estatico, s.x - .22, s.x + .22, 0, .42, s.z - .22, s.z + .22, C.silla);
      const bx = s.x + cos(s.a) * .2, bz = s.z + sin(s.a) * .2;
      caja(estatico, bx - .2, bx + .2, .42, .95, bz - .05, bz + .05, C.silla);
    });
  });

  // ---------- Cámara ----------
  let yaw = -.38, pitch = .92, W = 0, H = 0, dpr = 1, esc = 30, cx = 0, cy = 0;
  let arrastrando = false, ultimoX = 0, ultimoToque = -1e9;
  function rot(x, y, z) {
    const ca = cos(yaw), sa = sin(yaw), cp = cos(pitch), sp = sin(pitch);
    const X = x * ca + z * sa, Z = -x * sa + z * ca;
    return [X, y * cp - Z * sp, y * sp + Z * cp];
  }
  function encuadre() {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const x of [X0, X1]) for (const z of [Z0, Z1 + 1]) for (const y of [0, 1.6]) {
      const r = rot(x, y, z); a = min(a, r[0]); b = max(b, r[0]); c = min(c, r[1]); d = max(d, r[1]);
    }
    const pad = W < 560 ? 10 : 26, arriba = 50, abajo = (barEl.offsetHeight || 50) + 22;
    esc = min((W - pad * 2) / (b - a), (H - arriba - abajo) / (d - c));
    cx = W / 2 - (a + b) / 2 * esc; cy = arriba + (H - arriba - abajo) / 2 + (c + d) / 2 * esc;
  }
  const P = (x, y, z) => { const r = rot(x, y, z); return [cx + r[0] * esc, cy - r[1] * esc, r[2]]; };
  const yawBase = () => (H > W * .95 ? -PI / 2 - .3 : -.38);
  function medir() {
    const r = cv.getBoundingClientRect(); dpr = min(2, devicePixelRatio || 1);
    const antes = W;
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (!antes) yaw = yawBase();
    pintar();
  }

  // ---------- Personas y cosas que se mueven ----------
  let uid = 0;
  const gente = [];
  function persona(x, z, color, tipo) {
    const g = { id: uid++, x, z, y: 0, color, tipo: tipo || 'cliente', sentado: false, ruta: [], vel: 2.1, alFin: null, lleva: null, oculto: false, a: 0 };
    gente.push(g); return g;
  }
  function ir(g, puntos, alFin) { g.ruta = puntos.map(p => ({ x: p[0], z: p[1] })); g.alFin = alFin || null; g.sentado = false; }
  const PUERTA_IN = [6.25, 7.4], PUERTA_ADENTRO = [6.25, 5.0];
  const pasilloZ = .6, pasilloFrente = 4.9, pasilloFondo = -3.1, ladoDer = 7.0;
  function rutaAMesa(m, s) {
    const r = [PUERTA_IN, PUERTA_ADENTRO];
    const lado = m.x + (s.x > m.x ? 1.75 : -1.75);
    if (m.fila === 1) r.push([lado, pasilloFrente]);
    else r.push([ladoDer, pasilloFrente], [ladoDer, pasilloZ], [lado, pasilloZ]);
    r.push([lado, s.z], [s.x, s.z]);
    return r;
  }
  const huecoX = m => m.x + 1.75;
  function rutaMeseroAMesa(m) {
    if (m.fila === 0) return [[m.x, pasilloFondo], [m.x, m.z - 1.5]];
    return [[huecoX(m), pasilloFondo], [huecoX(m), pasilloZ], [m.x, pasilloZ + .25]];
  }

  // Personal
  const chef = persona(-5.3, -4.9, C.chef, 'chef');
  const mesero = persona(-2.2, -3.0, C.mesero, 'mesero');
  const moto = { x: 9.3, z: 7.9, sale: 0, estado: 'parqueada', t: 0, pedido: null };

  // ---------- Simulación ----------
  let reloj = 20 * 60 + 48; // minutos simulados
  const MIN_POR_SEG = .55;
  let velocidad = 1, pausado = false;
  const hora = m => { m = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`; };
  let pedidosHoy = 86, ventas = 3870000, numPedido = 1289;
  const cocina = [], listos = [];
  let cocinando = null;
  const dest = []; // mesa destacada desde "Ver la mesa"

  function evento(tipo, texto, opts) {
    opts = opts || {};
    const li = document.createElement('li');
    li.className = 'rv-ev ' + tipo;
    li.innerHTML = `<time>${hora(reloj)}</time><span></span>`;
    li.querySelector('span').textContent = texto;
    feedEl.prepend(li);
    while (feedEl.children.length > 7) feedEl.lastElementChild.remove();
    if (opts.bar) {
      barT.textContent = hora(reloj); barTx.textContent = texto;
      barBtns.innerHTML = '';
      (opts.botones || []).forEach(([lab, fn]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = lab;
        b.addEventListener('click', () => fn(b)); barBtns.append(b);
      });
      const bar = barT.closest('.rv-bar'); bar.classList.remove('nuevo'); void bar.offsetWidth; bar.classList.add('nuevo');
    }
    contadores();
  }
  function contadores() {
    const ocup = mesas.filter(m => m.grupo).length;
    K('mesas').textContent = `${ocup}/${mesas.length}`;
    K('sala').textContent = gente.filter(g => g.tipo === 'cliente' && !g.oculto).length;
    K('pedidos').textContent = pedidosHoy;
    K('ventas').textContent = pesos(ventas);
  }
  const verMesa = m => b => { dest.length = 0; dest.push({ m, t: 4 }); if (b) b.textContent = `Mesa ${m.n} resaltada`; };

  function reservar(m, enMin, personas, nombre) {
    m.estado = 'reservada'; m.reserva = { hora: reloj + enMin, personas, nombre, tarde: 0, llego: false };
    m.chip = null;
  }
  function llegar(m) {
    const r = m.reserva; r.llego = true;
    const n = min(4, r.personas);
    const color = pick(ROPA);
    const grupo = [];
    for (let i = 0; i < n; i++) {
      const s = m.sillas[i];
      const g = persona(PUERTA_IN[0] + (i % 2) * .4, PUERTA_IN[1] + 1.6 + i * .7, i ? pick(ROPA) : color);
      g.vel = 1.9 + random() * .4;
      const r2 = rutaAMesa(m, s); r2.unshift([PUERTA_IN[0], PUERTA_IN[1] + .6]);
      setTimeout(() => ir(g, r2, () => { g.sentado = true; g.x = s.x; g.z = s.z; g.a = s.a; }), i * 450 / velocidad);
      grupo.push(g);
    }
    m.grupo = grupo; m.estado = 'llegando';
    evento('llega', `${r.nombre} llegó${r.tarde ? ` (${r.tarde} min tarde)` : ''} · Mesa ${m.n}`, { bar: true, botones: [['Ver la mesa', verMesa(m)]] });
  }
  function enviarACocina(o) { cocina.push(o); }

  // Escenario inicial: algunas mesas ya ocupadas, otras reservadas
  function sentarYa(m, n, estado) {
    m.grupo = [];
    for (let i = 0; i < n; i++) { const s = m.sillas[i]; const g = persona(s.x, s.z, pick(ROPA)); g.sentado = true; g.a = s.a; m.grupo.push(g); }
    m.estado = estado; m.reserva = { personas: n, nombre: nombreLibre(), llego: true, tarde: 0 };
    if (estado === 'comiendo') { m.plato = true; m.t = 6 + random() * 10; }
  }
  sentarYa(mesas[0], 4, 'comiendo'); sentarYa(mesas[3], 2, 'comiendo'); sentarYa(mesas[5], 3, 'comiendo');
  reservar(mesas[2], 4, 2, 'Camila y Juan'); reservar(mesas[6], 12, 4, 'Paco y amigos');
  mesas[0].t = 5; mesas[3].t = 14;

  // Director: decide qué pasa en el restaurante
  let proxAccion = 2;
  function director() {
    const libres = mesas.filter(m => m.estado === 'libre');
    const opciones = [];
    if (libres.length > 2) opciones.push('reserva', 'reserva');
    if (cocina.length + (cocinando ? 1 : 0) < 3 && moto.estado === 'parqueada') opciones.push('domicilio');
    const tarde = mesas.find(m => m.estado === 'reservada' && !m.reserva.avisoTarde && m.reserva.hora - reloj < 6 && random() < .5);
    if (tarde) opciones.push('tarde');
    if (libres.length && random() < .35) opciones.push('walkin');
    const op = pick(opciones.length ? opciones : ['nada']);
    if (op === 'reserva') {
      const m = pick(libres), p = 2 + Math.floor(random() * 3), nom = nombreLibre();
      reservar(m, 10 + Math.floor(random() * 4) * 5, p, nom);
      evento('wa', `Nueva reserva por WhatsApp: ${nom}, ${p} personas, ${hora(m.reserva.hora)} · Mesa ${m.n}`, { bar: true, botones: [['Ver la mesa', verMesa(m)]] });
    } else if (op === 'tarde') {
      const m = tarde, mins = 5 + Math.floor(random() * 3) * 5;
      m.reserva.avisoTarde = true; m.reserva.tarde = mins; m.reserva.hora += mins;
      evento('tarde', `${m.reserva.nombre} avisó por WhatsApp que llega ${mins} min tarde · Mesa ${m.n}`, { bar: true, botones: [['Ver la mesa', verMesa(m)], ['Guardar la mesa', b => { b.textContent = 'Mesa guardada ✓'; }]] });
    } else if (op === 'walkin') {
      const m = pick(libres); reservar(m, 0, 2, 'Pareja sin reserva'); m.reserva.hora = reloj; llegar(m);
    } else if (op === 'domicilio') {
      const [plato, precio] = pick(PLATOS), cant = 1 + Math.floor(random() * 3), id = numPedido++;
      pedidosHoy++;
      evento('wa', `Pedido a domicilio #${id} por WhatsApp: ${cant} ${plato} · pagado ${pesos(precio * cant + 6000)}`);
      ventas += precio * cant + 6000;
      enviarACocina({ tipo: 'domicilio', id, texto: `#${id}` });
    }
  }

  function tickMesas(dt) {
    for (const m of mesas) {
      if (m.estado === 'reservada' && !m.reserva.llego && reloj >= m.reserva.hora - .5) llegar(m);
      if (m.estado === 'llegando' && m.grupo.every(g => g.sentado)) {
        m.estado = 'sentados'; m.t = 2.2;
      } else if (m.estado === 'sentados') {
        m.t -= dt; if (m.t <= 0) {
          const [plato, precio] = pick(PLATOS), cant = m.grupo.length, id = numPedido++;
          m.estado = 'pidio'; m.pedido = { id, plato, total: precio * cant + 9000 * cant };
          pedidosHoy++;
          evento('mesa', `Mesa ${m.n} pidió desde el móvil: ${cant} ${plato} · enviado a cocina`);
          enviarACocina({ tipo: 'mesa', mesa: m, id, texto: `M${m.n}` });
        }
      } else if (m.estado === 'comiendo') {
        m.t -= dt; if (m.t <= 0) {
          const total = m.pedido ? m.pedido.total : 40000 * m.grupo.length + 18000;
          m.estado = 'pagando'; m.t = 2.6;
          ventas += total;
          evento('pago', `Mesa ${m.n} pidió la cuenta desde el móvil y pagó ${pesos(total)} · factura enviada`);
        }
      } else if (m.estado === 'pagando') {
        m.t -= dt; if (m.t <= 0) {
          m.estado = 'saliendo'; m.plato = false;
          m.grupo.forEach((g, i) => {
            const s = m.sillas[i];
            const r = rutaAMesa(m, s).reverse(); r.shift(); r.push([PUERTA_IN[0], PUERTA_IN[1] + 2.4]);
            setTimeout(() => ir(g, r, () => { g.oculto = true; }), i * 300 / velocidad);
          });
        }
      } else if (m.estado === 'saliendo' && m.grupo.every(g => g.oculto)) {
        m.grupo.forEach(g => gente.splice(gente.indexOf(g), 1));
        m.grupo = null; m.estado = 'libre'; m.pedido = null; m.reserva = null;
        evento('libre', `Mesa ${m.n} libre · el asistente ya la ofrece en WhatsApp`);
      }
    }
  }

  // Cocina: el chef va a la estufa, cocina y deja el plato en el pase
  let chefLibre = true;
  function tickCocina(dt) {
    if (cocinando) {
      cocinando.t -= dt;
      if (cocinando.t <= 0 && chefLibre) {
        chefLibre = false;
        const o = cocinando; cocinando = null;
        const slot = -7.6 + (listos.length % 6) * 1.0;
        ir(chef, [[slot, -4.45]], () => {
          listos.push(Object.assign(o, { x: slot }));
          ir(chef, [[-5.3, -4.9]], () => { chefLibre = true; });
        });
      }
    } else if (cocina.length && chefLibre) {
      cocinando = Object.assign(cocina.shift(), { t: 4.2 });
      if (cocinando.tipo === 'mesa') cocinando.mesa.estado = 'cocina';
      ir(chef, [[-5.3, -4.9]]);
    }
  }
  // Mesero: lleva platos a las mesas y los domicilios a la puerta
  let meseroLibre = true;
  function tickMesero() {
    if (!meseroLibre || !listos.length) return;
    const o = listos.shift(); meseroLibre = false;
    ir(mesero, [[o.x, -3.05]], () => {
      mesero.lleva = o.tipo === 'mesa' ? 'plato' : 'bolsa';
      if (o.tipo === 'mesa') {
        const m = o.mesa;
        ir(mesero, rutaMeseroAMesa(m), () => {
          mesero.lleva = null; m.plato = true; m.estado = 'comiendo'; m.t = 9 + random() * 5;
          evento('servido', `Mesa ${m.n} servida · el asistente avisa si quieren algo más`);
          const back = rutaMeseroAMesa(m).reverse(); back.shift(); back.push([-2.2, -3.0]);
          ir(mesero, back, () => { meseroLibre = true; });
        });
      } else {
        ir(mesero, [[ladoDer, pasilloFondo], [ladoDer, pasilloFrente], PUERTA_ADENTRO, [6.6, 6.9]], () => {
          mesero.lleva = null; moto.pedido = o; moto.estado = 'sale'; moto.t = 0;
          evento('moto', `Domicilio ${o.texto} salió en moto · cliente avisado por WhatsApp`);
          ir(mesero, [PUERTA_ADENTRO, [ladoDer, pasilloFrente], [ladoDer, pasilloFondo], [-2.2, -3.0]], () => { meseroLibre = true; });
        });
      }
    });
  }
  function tickMoto(dt) {
    if (moto.estado === 'sale') { moto.sale = min(1, moto.sale + dt / 2.2); if (moto.sale >= 1) { moto.estado = 'fuera'; moto.t = 6; } }
    else if (moto.estado === 'fuera') { moto.t -= dt; if (moto.t <= 0) { moto.estado = 'vuelve'; evento('entregado', `Domicilio ${moto.pedido.texto} entregado`); } }
    else if (moto.estado === 'vuelve') { moto.sale = max(0, moto.sale - dt / 2.2); if (moto.sale <= 0) moto.estado = 'parqueada'; }
  }
  function tickGente(dt) {
    for (const g of gente) {
      if (!g.ruta.length) continue;
      const p = g.ruta[0], dx = p.x - g.x, dz = p.z - g.z, d = hypot(dx, dz), paso = g.vel * dt;
      g.paso = (g.paso || 0) + paso;
      if (d <= paso) { g.x = p.x; g.z = p.z; g.ruta.shift(); if (!g.ruta.length && g.alFin) { const f = g.alFin; g.alFin = null; f(); } }
      else { g.x += dx / d * paso; g.z += dz / d * paso; }
    }
  }

  function avanzar(dt) {
    reloj += dt * MIN_POR_SEG;
    proxAccion -= dt;
    if (proxAccion <= 0) { director(); proxAccion = 3.2 + random() * 2.6; }
    tickMesas(dt); tickCocina(dt); tickMesero(); tickMoto(dt); tickGente(dt);
    for (const d of dest) d.t -= dt; if (dest.length && dest[0].t <= 0) dest.length = 0;
    clockEl.textContent = hora(reloj);
  }

  // ---------- Dibujo ----------
  function figura(L, g, t) {
    if (g.oculto) return;
    const anda = g.ruta.length && !g.sentado;
    const bob = anda ? Math.abs(sin((g.paso || 0) * 5)) * .06 : 0;
    const y0 = g.sentado ? .38 : 0;
    const alto = g.sentado ? .5 : .78;
    let x = g.x, z = g.z;
    if (g.sentado) { x -= cos(g.a) * .05; z -= sin(g.a) * .05; }
    if (!g.sentado) disco(L, x, z, .3, .015, [0, 0, 0], 10);
    prisma(L, x, z, .2, y0 + bob, y0 + alto + bob, g.color, null, 8);
    const piel = g.id % 3 === 0 ? C.piel2 : C.piel;
    prisma(L, x, z, .17, y0 + alto + bob + .02, y0 + alto + bob + .34, piel, null, 8);
    if (g.tipo === 'chef') prisma(L, x, z, .19, y0 + alto + .34, y0 + alto + .56, C.chef, null, 8);
    if (g.tipo === 'mesero') prisma(L, x, z, .205, y0 + .2 + bob, y0 + .5 + bob, [255, 181, 71], null, 8);
    if (g.lleva === 'plato') prisma(L, x + .25, z + .1, .2, alto + .02 + bob, alto + .06 + bob, C.plato, null, 10);
    if (g.lleva === 'bolsa') caja(L, x + .18, x + .45, .45 + bob, .85 + bob, z - .14, z + .14, C.bolsa);
  }
  function dinamico(t) {
    const L = [], S = [];
    // aros de estado en el piso de cada mesa
    for (const m of mesas) {
      const col = { reservada: [255, 196, 120], llegando: [255, 196, 120], sentados: [226, 236, 120], pidio: [226, 236, 120], cocina: [226, 236, 120], comiendo: [214, 232, 104], pagando: [150, 205, 255], saliendo: [220, 220, 220] }[m.estado];
      if (col) disco(S, m.x, m.z, 1.55, .01, col, 26);
      const d = dest.find(x => x.m === m);
      if (d) disco(S, m.x, m.z, 1.75 + sin(t * 6) * .08, .012, [47, 107, 255], 26);
      if (m.plato) m.grupo && m.grupo.forEach((g, i) => { const s = m.sillas[i]; prisma(L, m.x + (s.x - m.x) * .45, m.z + (s.z - m.z) * .45, .17, .8, .84, C.plato, [250, 250, 248], 10); });
    }
    // pedidos listos en el pase
    listos.forEach(o => o.tipo === 'mesa' ? prisma(L, o.x, -3.8, .22, 1.05, 1.1, C.plato, null, 10) : caja(L, o.x - .18, o.x + .18, 1.05, 1.45, -3.95, -3.65, C.bolsa));
    // fuego de la estufa
    const fuego = cocinando ? 1 : .25;
    [[-5.8, -5.9], [-4.8, -5.9]].forEach(([x, z], i) => {
      const h = .1 + fuego * (.18 + .08 * sin(t * 18 + i * 2));
      prisma(L, x, z, .16, 1.0, 1.0 + h, [255, 140 + 60 * fuego, 40], [255, 220, 120], 6);
      if (cocinando) prisma(L, x, z, .28, 1.0 + h, 1.25 + h, [80, 80, 86], [110, 110, 116], 10);
    });
    // moto
    const mx = moto.x + moto.sale * 6, mz = moto.z, vis = moto.sale < .98;
    if (vis) {
      caja(L, mx - .7, mx + .7, .3, .62, mz - .18, mz + .18, C.moto);
      prisma(L, mx - .55, mz, .27, .0, .02, C.rueda, null, 8);
      caja(L, mx - .85, mx - .45, .0, .55, mz - .09, mz + .09, C.rueda); caja(L, mx + .45, mx + .85, .0, .55, mz - .09, mz + .09, C.rueda);
      caja(L, mx - .75, mx - .15, .62, 1.18, mz - .3, mz + .3, C.caja, [255, 205, 120]);
      if (moto.estado !== 'parqueada') { prisma(L, mx + .2, mz, .2, .62, 1.25, [40, 120, 90], null, 8); prisma(L, mx + .2, mz, .2, 1.25, 1.58, [250, 250, 250], null, 8); }
    }
    gente.forEach(g => figura(L, g, t));
    return { L, S };
  }

  function dibujarPolys(lista, ordenar) {
    const vis = [];
    for (const q of lista) {
      const n = q.n, ca = cos(yaw), sa = sin(yaw);
      const nz = n[1] * sin(pitch) + (-n[0] * sa + n[2] * ca) * cos(pitch);
      if (nz < -.001) continue;
      let dz = 0; const pts = q.p.map(v => { const r = P(v[0], v[1], v[2]); dz += r[2]; return r; });
      const l = .66 + .34 * max(0, n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2]);
      vis.push({ pts, z: dz / pts.length + (q.n[1] > .9 ? .02 : 0), col: q.c === C.piso || q.c === C.piso2 ? rgb(q.c, 1) : rgb(q.c, l), sombra: q.c[0] === 0 });
    }
    if (ordenar) vis.sort((a, b) => a.z - b.z);
    for (const v of vis) {
      ctx.beginPath(); ctx.moveTo(v.pts[0][0], v.pts[0][1]);
      for (let i = 1; i < v.pts.length; i++) ctx.lineTo(v.pts[i][0], v.pts[i][1]);
      ctx.closePath();
      if (v.sombra) { ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fill(); continue; }
      ctx.fillStyle = v.col; ctx.fill();
      ctx.strokeStyle = v.col; ctx.lineWidth = .6; ctx.stroke();
    }
  }

  function chip(x, y, texto, color, numero) {
    ctx.font = `600 ${W < 560 ? 10.5 : 12}px Geist, system-ui, sans-serif`;
    const r = W < 560 ? 9 : 10.5;
    const tw = texto ? ctx.measureText(texto).width : 0;
    const w = texto ? r * 2 + 8 + tw + 10 : r * 2 + 4, h = r * 2 + 4;
    const x0 = x - (texto ? r + 2 : w / 2), y0 = y - h / 2;
    ctx.fillStyle = texto ? 'rgba(255,255,255,.96)' : 'rgba(0,0,0,0)';
    if (texto) { ctx.beginPath(); ctx.roundRect(x0, y0, w, h, h / 2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x0 + r + 2, y, r, 0, 2 * PI); ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = color === '#16181d' ? '#fff' : '#16181d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(numero, x0 + r + 2, y + .5);
    if (texto) { ctx.textAlign = 'left'; ctx.fillStyle = '#16181d'; ctx.fillText(texto, x0 + r * 2 + 10, y + .5); }
  }
  function etiquetas(t) {
    for (const m of mesas) {
      const [x, y] = P(m.x, 1.05, m.z);
      let texto = '', color = '#16181d';
      if (m.estado === 'reservada') {
        const falta = Math.round(m.reserva.hora - reloj);
        if (m.reserva.tarde) { texto = `+${m.reserva.tarde} min`; color = '#FF7A45'; }
        else { texto = `${hora(m.reserva.hora)} · ${m.reserva.personas}`; color = '#FFB547'; }
        if (falta <= 0 && !m.reserva.tarde) texto = 'Llegando';
      } else if (m.estado === 'pidio' || m.estado === 'cocina') { texto = 'En cocina'; color = '#D9EE2C'; }
      else if (m.estado === 'pagando') { texto = 'Pagó'; color = '#7FD4F5'; }
      else if (m.estado === 'comiendo' && m.t < 3) { texto = 'Postre'; color = '#D9EE2C'; }
      chip(x, y - 16, texto, color, m.n);
    }
    if (cocinando) { const [x, y] = P(-5.3, 1.9, -5.9); globo(x, y, `Cocinando ${cocinando.texto}`); }
    if (moto.estado === 'sale' || moto.estado === 'vuelve') { const [x, y] = P(moto.x + moto.sale * 6, 2, moto.z); globo(x, y, moto.estado === 'sale' ? 'En camino' : 'Volviendo'); }
  }
  function globo(x, y, tx) {
    ctx.font = `600 ${W < 560 ? 10.5 : 12}px Geist, system-ui, sans-serif`;
    const w = ctx.measureText(tx).width + 18, h = 22;
    ctx.fillStyle = '#16181d'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 11); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, x, y - h / 2 + .5);
  }

  let t = 0;
  function pintar() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    encuadre();
    const { L, S } = dinamico(t);
    dibujarPolys(suelo, true);
    dibujarPolys(S, false);
    dibujarPolys(estatico.concat(L), true);
    etiquetas(t);
  }

  // ---------- Bucle, visibilidad e interacción ----------
  let visible = false, prev = 0;
  function bucle(ts) {
    const dt = min(.05, (ts - prev) / 1000 || 0); prev = ts;
    const enPantalla = visible && cv.offsetParent !== null && !document.hidden;
    if (enPantalla) {
      if (!pausado) { const d = dt * velocidad; t += d; avanzar(d); }
      if (!arrastrando && !reduce && ts - ultimoToque > 4000) yaw += (yawBase() + sin(ts / 9000) * .28 - yaw) * min(1, dt * .8);
      pintar();
    }
    requestAnimationFrame(bucle);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: .05 }).observe(cv);
  else visible = true;

  cv.addEventListener('pointerdown', e => { arrastrando = true; ultimoX = e.clientX; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
  cv.addEventListener('pointermove', e => { if (!arrastrando) return; yaw += (e.clientX - ultimoX) * .008; ultimoX = e.clientX; ultimoToque = performance.now(); if (reduce || pausado) pintar(); });
  const soltar = () => { arrastrando = false; ultimoToque = performance.now(); cv.classList.remove('drag'); };
  cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
  pauseBtn.addEventListener('click', () => { pausado = !pausado; pauseBtn.setAttribute('aria-pressed', String(pausado)); pauseBtn.textContent = pausado ? 'Seguir' : 'Pausar'; });
  speedBtn.addEventListener('click', () => { velocidad = velocidad === 1 ? 2 : velocidad === 2 ? 4 : 1; speedBtn.textContent = '×' + velocidad; });

  new ResizeObserver(medir).observe(cv);
  // Primeros eventos para que el registro no arranque vacío
  evento('wa', 'Reserva confirmada por WhatsApp: Camila y Juan, 2 personas · Mesa 3');
  evento('servido', 'Mesa 1 servida: 4 hamburguesas de la casa');
  evento('tarde', 'Paco y amigos tienen reserva a las ' + hora(mesas[6].reserva.hora) + ' · Mesa 7', { bar: true, botones: [['Ver la mesa', verMesa(mesas[6])]] });
  if (reduce) { pausado = true; pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.textContent = 'Seguir'; }
  requestAnimationFrame(bucle);
})();
