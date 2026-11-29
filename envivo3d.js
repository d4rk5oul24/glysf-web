// Glysf · "En vivo": motor 3D propio en canvas (sin librerías) para el panel de cada negocio.
// Cada negocio registra su escena con EnVivo('clave', api => {...}) en /envivo/<clave>.js.
// El motor dibuja la maqueta, mueve personas y vehículos, lleva el reloj, el registro de eventos,
// los contadores y las conexiones brillantes WhatsApp → IA → Panel que se encienden con cada evento.
(() => {
  'use strict';
  const escenas = {};
  // Arranca cada maqueta en cuanto existen su escena y su contenedor, sin importar el orden en que
  // el navegador ejecute los scripts (Safari en iPhone los corre en tareas separadas).
  const iniciar = () => document.querySelectorAll('.rv[data-negocio]').forEach(root => {
    const f = escenas[root.dataset.negocio];
    if (!f || root.dataset.vivo) return;
    root.dataset.vivo = '1';
    try { arrancar(root, f); } catch (e) { root.dataset.vivo = 'error'; console.error('En vivo:', e); }
  });
  window.EnVivo = (k, fn) => { escenas[k] = fn; if (document.readyState !== 'loading') iniciar(); };
  document.addEventListener('DOMContentLoaded', iniciar);
  addEventListener('load', iniciar);

  const { sin, cos, PI, hypot, max, min, random, floor, round, abs } = Math;
  const norm = v => { const l = hypot(...v); return v.map(x => x / l); };
  const LUZ = norm([-0.45, 1, 0.55]);
  const pick = a => a[floor(random() * a.length)];
  const rnd = (a, b) => a + random() * (b - a);
  const rgb = (c, k) => `rgb(${min(255, c[0] * k) | 0},${min(255, c[1] * k) | 0},${min(255, c[2] * k) | 0})`;
  const pesos = n => '$' + round(n).toLocaleString('es-CO');
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  const C = {
    piso: [238, 233, 224], piso2: [229, 223, 213], muro: [250, 248, 244], muroTop: [214, 208, 198],
    madera: [226, 204, 168], madera2: [176, 132, 92], oscuro: [44, 40, 48], silla: [54, 58, 66], acero: [150, 156, 164], gris: [196, 200, 206],
    maceta: [200, 156, 116], hoja: [104, 168, 92], hoja2: [80, 146, 76], piel: [233, 196, 160], piel2: [176, 124, 90],
    blanco: [246, 246, 242], calle: [86, 90, 98], anden: [176, 172, 164], pasto: [118, 176, 98], pasto2: [104, 162, 86],
    rueda: [30, 30, 34], caja: [205, 160, 108], papel: [250, 250, 246], vidrio: [170, 210, 230], azul: [47, 107, 255],
    rojo: [214, 60, 60], amarillo: [255, 197, 61], negro: [24, 24, 28]
  };
  const ROPA = [[94, 128, 196], [214, 96, 78], [86, 162, 140], [196, 160, 64], [148, 102, 180], [64, 96, 120], [220, 128, 160], [120, 140, 70], [60, 70, 90], [230, 150, 70]];
  const NOMBRES = ['Laura', 'Andrés', 'Camila', 'Juan Pablo', 'Valentina', 'Sebastián', 'Mariana', 'Daniel', 'Natalia', 'Santiago', 'Paula', 'Felipe', 'Carolina', 'Mateo', 'Isabella', 'Julián'];
  const COL_EST = { reservada: '#FFB547', tarde: '#FF7A45', uso: '#D9EE2C', pago: '#7FD4F5' };

  function arrancar(root, escena) {
    const cv = root.querySelector('.rv-3d');
    let ctx = cv.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = s => root.querySelector(s);
    const barEl = $('.rv-bar'), feedEl = $('.rv-feed'), barTx = $('.rv-bar-tx'), barT = $('.rv-bar-t'), barBtns = $('.rv-bar-btns');
    const clockEl = $('.rv-clock'), pauseBtn = $('.rv-pause'), speedBtn = $('.rv-speed');
    const acc = getComputedStyle(document.body).getPropertyValue('--acc').trim() || '#D9EE2C';

    // ---------- Geometría ----------
    const E = [], S = [];
    const poly = (L, p, n, c) => L.push({ p, n, c: c || [200, 200, 200] });
    function caja(L, x0, x1, y0, y1, z0, z1, c, cTop) {
      poly(L, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], cTop || c);
      poly(L, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], c);
      poly(L, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1], c);
      poly(L, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], c);
      poly(L, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0], c);
    }
    function prisma(L, cx, cz, r, y0, y1, c, cTop, lados) {
      lados = lados || 10; const top = [];
      for (let i = 0; i < lados; i++) {
        const a0 = i / lados * 2 * PI, a1 = (i + 1) / lados * 2 * PI, am = (a0 + a1) / 2;
        const p0 = [cx + cos(a0) * r, cz + sin(a0) * r], p1 = [cx + cos(a1) * r, cz + sin(a1) * r];
        poly(L, [[p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]]], [cos(am), 0, sin(am)], c);
        top.push([p0[0], y1, p0[1]]);
      }
      poly(L, top, [0, 1, 0], cTop || c);
    }
    function disco(L, cx, cz, r, y, c, lados) {
      lados = lados || 24; const p = [];
      for (let i = 0; i < lados; i++) { const a = i / lados * 2 * PI; p.push([cx + cos(a) * r, y, cz + sin(a) * r]); }
      poly(L, p, [0, 1, 0], c);
    }
    const plano = (L, x0, x1, z0, z1, y, c) => poly(L, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], c);
    function linea(L, x0, z0, x1, z1, y, w, c) { // franja plana (líneas de cancha)
      const dx = x1 - x0, dz = z1 - z0, l = hypot(dx, dz), nx = -dz / l * w / 2, nz = dx / l * w / 2;
      poly(L, [[x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz], [x0 - nx, y, z0 - nz]], [0, 1, 0], c);
    }
    function planta(x, z, s) { s = s || 1; prisma(E, x, z, .42 * s, 0, .5 * s, C.maceta, null, 8); prisma(E, x, z, .55 * s, .5 * s, 1.05 * s, C.hoja, null, 8); prisma(E, x, z, .35 * s, 1.05 * s, 1.4 * s, C.hoja2, null, 8); }
    function arbol(x, z, s) { s = s || 1; prisma(E, x, z, .14 * s, 0, 1.1 * s, C.madera2, null, 6); prisma(E, x, z, .8 * s, 1.1 * s, 2 * s, C.hoja, null, 8); prisma(E, x, z, .55 * s, 2 * s, 2.6 * s, C.hoja2, null, 8); }
    function silla(x, z, a, c) {
      c = c || C.silla;
      caja(E, x - .22, x + .22, 0, .42, z - .22, z + .22, c);
      const bx = x + cos(a) * .2, bz = z + sin(a) * .2;
      if (abs(cos(a)) > abs(sin(a))) caja(E, bx - .05, bx + .05, .42, .95, bz - .2, bz + .2, c);
      else caja(E, bx - .2, bx + .2, .42, .95, bz - .05, bz + .05, c);
    }
    function salon(o) {
      const { x0, x1, z0, z1 } = o, b = o.baldosa || 1.5, MH = o.muro === undefined ? .55 : o.muro, MT = .18;
      const c1 = o.piso || C.piso, c2 = o.piso2 || C.piso2;
      if (o.calle !== false) {
        plano(S, x0 - 2, x1 + 5, z1, z1 + 3.2, -.02, C.calle);
        plano(S, x0 - 2, x1 + 5, z1, z1 + .9, -.01, C.anden);
      }
      for (let x = x0; x < x1 - .01; x += b) for (let z = z0; z < z1 - .01; z += b) {
        const c = ((round((x - x0) / b) + round((z - z0) / b)) % 2) ? c1 : c2;
        plano(S, x, min(x + b, x1), z, min(z + b, z1), 0, c);
      }
      if (MH > 0) {
        caja(E, x0 - MT, x1 + MT, 0, MH, z0 - MT, z0, C.muro, C.muroTop);
        caja(E, x0 - MT, x0, 0, MH, z0, z1, C.muro, C.muroTop);
        caja(E, x1, x1 + MT, 0, MH, z0, z1, C.muro, C.muroTop);
        const p = o.puerta || [x1 - 4, x1 - 1.5];
        caja(E, x0 - MT, p[0], 0, MH, z1, z1 + MT, C.muro, C.muroTop);
        caja(E, p[1], x1 + MT, 0, MH, z1, z1 + MT, C.muro, C.muroTop);
        if (o.letrero !== false) {
          caja(E, p[0] - .12, p[0] + .05, 0, 2.3, z1, z1 + MT, C.oscuro);
          caja(E, p[1] - .05, p[1] + .12, 0, 2.3, z1, z1 + MT, C.oscuro);
          caja(E, p[0] - .12, p[1] + .12, 2.05, 2.45, z1, z1 + MT, hex(acc), C.oscuro);
        }
      }
    }
    function terreno(o) {
      const { x0, x1, z0, z1 } = o, b = o.baldosa || 2;
      for (let x = x0; x < x1 - .01; x += b) for (let z = z0; z < z1 - .01; z += b) {
        const c = ((round((x - x0) / b) + round((z - z0) / b)) % 2) ? (o.c1 || C.pasto) : (o.c2 || C.pasto2);
        plano(S, x, min(x + b, x1), z, min(z + b, z1), 0, c);
      }
      if (o.calle !== false) { plano(S, x0 - 2, x1 + 5, z1, z1 + 3.2, -.02, C.calle); plano(S, x0 - 2, x1 + 5, z1, z1 + .9, -.01, C.anden); }
      if (o.reja) {
        const h = o.reja, c = [70, 74, 82];
        caja(E, x0, x1, h - .06, h, z0 - .05, z0 + .05, c); caja(E, x0 - .05, x0 + .05, h - .06, h, z0, z1, c); caja(E, x1 - .05, x1 + .05, h - .06, h, z0, z1, c);
        const p = o.puerta || [x1 - 4, x1 - 1.5];
        caja(E, x0, p[0], h - .06, h, z1 - .05, z1 + .05, c); caja(E, p[1], x1, h - .06, h, z1 - .05, z1 + .05, c);
        for (let x = x0; x <= x1 + .01; x += 2) { caja(E, x - .05, x + .05, 0, h, z0 - .05, z0 + .05, c); if (x <= p[0] || x >= p[1]) caja(E, x - .05, x + .05, 0, h, z1 - .05, z1 + .05, c); }
        for (let z = z0 + 2; z < z1; z += 2) { caja(E, x0 - .05, x0 + .05, 0, h, z - .05, z + .05, c); caja(E, x1 - .05, x1 + .05, 0, h, z - .05, z + .05, c); }
      }
    }

    // ---------- Cámara ----------
    let LIM = { x0: -9, x1: 9, z0: -6.5, z1: 7.5, h: 1.6 };
    let yaw = -.38, pitch = .92, W = 0, H = 0, dpr = 1, esc = 30, cx = 0, cy = 0, yawPaisaje = -.38, yawRetrato = -PI / 2 - .3;
    let arrastrando = false, ultimoX = 0, ultimoToque = -1e9;
    const ca = () => cos(yaw), sa = () => sin(yaw);
    function rot(x, y, z) {
      const c = cos(yaw), s = sin(yaw), cp = cos(pitch), sp = sin(pitch);
      const X = x * c + z * s, Z = -x * s + z * c;
      return [X, y * cp - Z * sp, y * sp + Z * cp];
    }
    const P = (x, y, z) => { const r = rot(x, y, z); return [cx + r[0] * esc, cy - r[1] * esc, r[2]]; };
    let arriba = 100;
    function encuadre() {
      let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
      for (const x of [LIM.x0, LIM.x1]) for (const z of [LIM.z0, LIM.z1]) for (const y of [0, LIM.h]) {
        const r = rot(x, y, z); a = min(a, r[0]); b = max(b, r[0]); c = min(c, r[1]); d = max(d, r[1]);
      }
      const pad = W < 560 ? 10 : 26, abajo = (barEl.offsetHeight || 50) + 22;
      esc = min((W - pad * 2) / (b - a), (H - arriba - abajo) / (d - c));
      cx = W / 2 - (a + b) / 2 * esc; cy = arriba + (H - arriba - abajo) / 2 + (c + d) / 2 * esc;
    }
    const yawBase = () => (H > W * .95 ? yawRetrato : yawPaisaje);

    // ---------- Reloj y tiempo simulado ----------
    let reloj = 9 * 60, minPorSeg = .55, velocidad = 1, pausado = false, t = 0;
    const hora = m => { m = m === undefined ? reloj : m; m = ((m % 1440) + 1440) % 1440; return `${String(floor(m / 60)).padStart(2, '0')}:${String(floor(m % 60)).padStart(2, '0')}`; };
    const timers = [];
    const luego = (s, f) => timers.push({ t: s, f });

    // ---------- Registro, barra y contadores ----------
    const kpis = {};
    function evento(tipo, texto, o) {
      o = o || {};
      const li = document.createElement('li');
      li.className = 'rv-ev ' + tipo;
      li.innerHTML = '<time></time><span></span>';
      li.firstChild.textContent = hora(); li.lastChild.textContent = texto;
      feedEl.prepend(li);
      while (feedEl.children.length > 7) feedEl.lastElementChild.remove();
      if (o.bar) {
        barT.textContent = hora(); barTx.textContent = texto; barBtns.innerHTML = '';
        (o.botones || []).forEach(([lab, fn]) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = lab;
          b.addEventListener('click', () => fn(b)); barBtns.append(b);
        });
        barEl.classList.remove('nuevo'); void barEl.offsetWidth; barEl.classList.add('nuevo');
      }
      if (o.ruta) pulso(o.ruta, o.en);
    }
    function kpi(k, v) { const d = kpis[k]; if (!d) return; d.v = v; d.el.textContent = d.f ? d.f(v) : v; }
    const sumar = (k, dv) => { const d = kpis[k]; if (d) kpi(k, d.v + dv); };
    const destacados = [];
    const resaltar = (x, z, r) => b => { destacados.length = 0; destacados.push({ x, z, r: r || 1.6, t: 4 }); if (b) b.textContent = 'Resaltado en la sala ✓'; };

    // ---------- Personas ----------
    let uid = 0;
    const gente = [];
    function persona(x, z, color, tipo) {
      const g = { id: uid++, x, z, color: color || pick(ROPA), tipo: tipo || 'cliente', sentado: false, ruta: [], vel: 2 + random() * .3, alFin: null, lleva: null, oculto: false, a: 0, espera: 0, paso: 0, anim: null, acostado: false };
      gente.push(g); return g;
    }
    function ir(g, puntos, alFin) { g.ruta = puntos.map(p => ({ x: p[0], z: p[1], e: p[2] || 0 })); g.alFin = alFin || null; g.sentado = false; g.acostado = false; g.anim = null; }
    const quitarPersona = g => { const i = gente.indexOf(g); if (i >= 0) gente.splice(i, 1); };
    function tickGente(dt) {
      for (const g of gente) {
        if (g.espera > 0) { g.espera -= dt; continue; }
        if (!g.ruta.length) continue;
        const p = g.ruta[0], dx = p.x - g.x, dz = p.z - g.z, d = hypot(dx, dz), paso = g.vel * dt;
        g.paso += paso;
        if (d <= paso) {
          g.x = p.x; g.z = p.z; g.ruta.shift(); if (p.e) g.espera = p.e;
          if (!g.ruta.length && g.alFin) { const f = g.alFin; g.alFin = null; f(); }
        } else { g.x += dx / d * paso; g.z += dz / d * paso; g.a = Math.atan2(dz, dx); }
      }
    }
    const ROLES = {
      chef: { cuerpo: C.blanco, gorro: C.blanco }, mesero: { cuerpo: [36, 38, 46], banda: 'acc' }, medico: { cuerpo: C.blanco, banda: [70, 180, 170] },
      obrero: { cuerpo: [255, 140, 40], casco: C.amarillo }, operario: { cuerpo: [50, 90, 150], casco: [250, 250, 250] }, agente: { cuerpo: [30, 44, 80], banda: [240, 240, 240] },
      estilista: { cuerpo: [30, 30, 36], banda: 'acc' }, portero: { cuerpo: [90, 96, 110], gorro: [50, 54, 64] }, profe: { cuerpo: 'acc' }, oficina: { cuerpo: [70, 80, 110] }
    };
    function figura(L, g) {
      if (g.oculto) return;
      const rol = ROLES[g.tipo] || {};
      const col = v => v === 'acc' ? hex(acc) : v;
      let x = g.x, z = g.z, y0 = 0, bob = 0;
      const anda = g.ruta.length && !g.sentado && g.espera <= 0;
      if (anda) bob = abs(sin(g.paso * 5)) * .06;
      if (g.anim) { const o = g.anim(t, g) || {}; x += o.x || 0; z += o.z || 0; y0 += o.y || 0; bob += o.b || 0; }
      if (g.acostado) { // acostado en camilla
        const ax = cos(g.a), az = sin(g.a);
        caja(L, x - .2 - abs(ax) * .55, x + .2 + abs(ax) * .55, .75, 1.0, z - .2 - abs(az) * .55, z + .2 + abs(az) * .55, col(g.color));
        prisma(L, x + ax * .8, z + az * .8, .17, .75, 1.05, g.id % 3 ? C.piel : C.piel2, null, 8);
        return;
      }
      const sentado = g.sentado, base = sentado ? .38 : 0, alto = sentado ? .5 : .78;
      if (!sentado) disco(L, x, z, .3, .015, [0, 0, 0], 10);
      prisma(L, x, z, .2, y0 + base + bob, y0 + base + alto + bob, col(rol.cuerpo || g.color), null, 8);
      if (rol.banda) prisma(L, x, z, .205, y0 + base + .2 + bob, y0 + base + .45 + bob, col(rol.banda), null, 8);
      const top = y0 + base + alto + bob;
      prisma(L, x, z, .17, top + .02, top + .36, g.id % 3 === 0 ? C.piel2 : C.piel, null, 8);
      if (rol.gorro) prisma(L, x, z, .19, top + .34, top + .52, col(rol.gorro), null, 8);
      if (rol.casco) prisma(L, x, z, .21, top + .3, top + .44, col(rol.casco), null, 8);
      if (g.lleva) cosa(L, g.lleva, x + cos(g.a) * .28, top - .25, z + sin(g.a) * .28);
    }
    function cosa(L, tipo, x, y, z, c) {
      if (tipo === 'plato') prisma(L, x, z, .2, y, y + .04, C.blanco, null, 10);
      else if (tipo === 'bolsa') caja(L, x - .14, x + .14, y, y + .34, z - .1, z + .1, c || C.caja);
      else if (tipo === 'caja') caja(L, x - .2, x + .2, y, y + .36, z - .2, z + .2, c || C.caja, c ? null : [222, 184, 136]);
      else if (tipo === 'papel') caja(L, x - .16, x + .16, y, y + .06, z - .22, z + .22, C.papel);
      else if (tipo === 'balon') prisma(L, x, z, .14, y, y + .26, c || C.blanco, null, 8);
      else if (typeof tipo === 'function') tipo(L, x, y, z);
    }
    const cosas = [];
    const ponerCosa = (tipo, x, y, z, c) => { const o = { tipo, x, y, z, c }; cosas.push(o); return o; };
    const quitarCosa = o => { const i = cosas.indexOf(o); if (i >= 0) cosas.splice(i, 1); };

    // ---------- Vehículos ----------
    const vehiculos = [];
    function vehiculo(o) {
      const v = Object.assign({ tipo: 'moto', x: 0, z: 0, eje: 'x', dist: 7, dur: 2.4, estado: 'parqueado', sale: 0, carga: 0, color: null, globo: null, cb: null }, o);
      if (v.fuera) { v.estado = 'fuera'; v.sale = 1; }
      v.llevar = cb => { v.estado = 'saliendo'; v.cb = cb; v.globo = v.globoSale || 'En camino'; };
      v.traer = cb => { v.estado = 'volviendo'; v.cb = cb; v.globo = v.globoVuelve || 'Llegando'; };
      v.viaje = (seg, alVolver) => v.llevar(() => luego(seg, () => v.traer(alVolver)));
      vehiculos.push(v); return v;
    }
    function tickVehiculos(dt) {
      for (const v of vehiculos) {
        if (v.estado === 'saliendo') { v.sale = min(1, v.sale + dt / v.dur); if (v.sale >= 1) { v.estado = 'fuera'; v.globo = null; const f = v.cb; v.cb = null; f && f(); } }
        else if (v.estado === 'volviendo') { v.sale = max(0, v.sale - dt / v.dur); if (v.sale <= 0) { v.estado = 'parqueado'; v.globo = null; const f = v.cb; v.cb = null; f && f(); } }
      }
    }
    const posV = v => { const e = v.sale * v.sale * v.dist; return v.eje === 'x' ? [v.x + e, v.z] : [v.x, v.z + e]; };
    function dibujarVehiculo(L, v) {
      if (v.sale >= .99) return;
      const [x, z] = posV(v), ex = v.eje === 'x';
      const B = (a0, a1, y0, y1, b0, b1, c, ct) => ex ? caja(L, x + a0, x + a1, y0, y1, z + b0, z + b1, c, ct) : caja(L, x + b0, x + b1, y0, y1, z + a0, z + a1, c, ct);
      const col = v.color || hex(acc);
      if (v.tipo === 'moto') {
        B(-.7, .7, .3, .62, -.18, .18, C.rojo);
        B(-.85, -.45, 0, .55, -.09, .09, C.rueda); B(.45, .85, 0, .55, -.09, .09, C.rueda);
        B(-.75, -.15, .62, 1.18, -.3, .3, col, col.map(c => min(255, c + 30)));
        if (v.estado !== 'parqueado') { const rx = ex ? x + .2 : x, rz = ex ? z : z + .2; prisma(L, rx, rz, .2, .62, 1.25, [40, 120, 90], null, 8); prisma(L, rx, rz, .2, 1.25, 1.58, C.blanco, null, 8); }
      } else {
        const largo = v.tipo === 'camion' ? 2.6 : 1.9, alto = v.tipo === 'camion' ? 2.1 : 1.7;
        B(-largo, largo - 1.1, .35, alto, -.85, .85, C.blanco, C.blanco);
        B(-largo, largo - 1.1, .9, 1.3, -.86, .86, col);
        B(largo - 1.1, largo, .35, 1.45, -.8, .8, col, col);
        B(largo - .4, largo + .01, .85, 1.35, -.7, .7, C.vidrio);
        for (const a of [-largo + .6, largo - .6]) for (const b of [-.88, .78]) B(a - .35, a + .35, 0, .62, b, b + .1, C.rueda);
        for (let i = 0; i < min(v.carga, 6); i++) { const a = -largo + .5 + (i % 3) * .6, yy = alto + (i >= 3 ? .36 : 0); B(a - .22, a + .22, yy, yy + .34, -.22, .22, C.caja); }
      }
    }

    // ---------- Conexiones (nodos flotantes y pulsos) ----------
    let nodos = [];
    const pulsos = [];
    function pulso(ruta, en) {
      const ids = ruta.filter(id => nodos.some(n => n.id === id));
      if (!ids.length) return;
      pulsos.push({ ids, en, t: 0 });
    }
    function posNodos() {
      const fs = W < 560 ? 10 : 11.5;
      ctx.font = `600 ${fs}px Geist, system-ui, sans-serif`;
      let lista = nodos, corto = false;
      const ancho = l => l.reduce((s, n) => s + ctx.measureText(corto ? n.c : n.t).width + 34, 0) + (l.length - 1) * 16;
      if (ancho(lista) > W - 24) corto = true;
      while (ancho(lista) > W - 24 && lista.length > 3) lista = lista.filter((_, i) => i !== floor(lista.length / 2));
      const total = ancho(lista); let x = (W - total) / 2;
      const y = W < 560 ? 66 : 70;
      nodos.forEach(n => { n.vis = false; });
      lista.forEach(n => { const w = ctx.measureText(corto ? n.c : n.t).width + 34; n.vis = true; n.x = x; n.w = w; n.y = y; n.lab = corto ? n.c : n.t; x += w + 16; });
      return fs;
    }
    function dibujarConexiones() {
      if (!nodos.length) return;
      const fs = posNodos();
      const vis = nodos.filter(n => n.vis);
      const dash = -(t * 40) % 20;
      ctx.save();
      ctx.lineWidth = 1.6; ctx.setLineDash([6, 6]); ctx.lineDashOffset = dash;
      // de cada nodo a su lugar en la sala
      vis.forEach(n => {
        if (!n.en) return;
        const [px, py] = P(...n.en), nx = n.x + n.w / 2, ny = n.y + 13;
        ctx.strokeStyle = 'rgba(120,200,255,.32)';
        ctx.beginPath(); ctx.moveTo(nx, ny); ctx.quadraticCurveTo(nx, (ny + py) / 2 + 20, px, py); ctx.stroke();
        ctx.fillStyle = 'rgba(120,200,255,.55)'; ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 2 * PI); ctx.fill();
      });
      // entre nodos
      ctx.strokeStyle = 'rgba(120,200,255,.42)';
      for (let i = 0; i < vis.length - 1; i++) { const a = vis[i], b = vis[i + 1]; ctx.beginPath(); ctx.moveTo(a.x + a.w, a.y + 13); ctx.lineTo(b.x, b.y + 13); ctx.stroke(); }
      ctx.setLineDash([]);
      // pulsos
      for (let k = pulsos.length - 1; k >= 0; k--) {
        const p = pulsos[k];
        const pts = [];
        if (p.en) { const [px, py] = P(...p.en); pts.push([px, py]); }
        p.ids.forEach(id => { const n = nodos.find(m => m.id === id); if (n && n.vis) pts.push([n.x + n.w / 2, n.y + 13, n]); });
        if (pts.length < 2) { if (pts.length === 1 && pts[0][2]) pts[0][2].brillo = 1; pulsos.splice(k, 1); continue; }
        let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
        const dur = min(1.8, max(.8, L / 520));
        p.t += dtPintar / dur;
        let d = min(1, p.t) * L, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const f = seg[i] ? min(1, d / seg[i]) : 1, a = pts[i], b = pts[i + 1];
        const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
        // estela
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let j = 1; j <= i; j++) ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.lineTo(x, y);
        const al = max(0, 1 - max(0, p.t - 1) * 2);
        ctx.globalAlpha = al * .25; ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 8; ctx.stroke();
        ctx.globalAlpha = al * .8; ctx.strokeStyle = 'rgba(160,230,255,1)'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(127,216,255,.35)'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 2 * PI); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 2 * PI); ctx.fill();
        for (let j = 0; j <= i + (f >= 1 ? 1 : 0); j++) if (pts[j] && pts[j][2]) pts[j][2].brillo = 1;
        if (p.t >= 1.5) pulsos.splice(k, 1);
      }
      // nodos
      ctx.font = `600 ${fs}px Geist, system-ui, sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      vis.forEach(n => {
        const br = n.brillo || 0; n.brillo = max(0, br - dtPintar * 1.3);
        if (br > .05) { ctx.globalAlpha = br * .35; ctx.fillStyle = n.col; ctx.beginPath(); ctx.roundRect(n.x - 5, n.y - 5, n.w + 10, 36, 18); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.fillStyle = 'rgba(12,16,28,.88)'; ctx.strokeStyle = br > .05 ? n.col : 'rgba(140,210,255,.45)'; ctx.lineWidth = 1.2 + br;
        ctx.beginPath(); ctx.roundRect(n.x, n.y, n.w, 26, 13); ctx.fill(); ctx.stroke();
        ctx.fillStyle = n.col; ctx.beginPath(); ctx.arc(n.x + 14, n.y + 13, 4.5 + br * 1.5, 0, 2 * PI); ctx.fill();
        ctx.fillStyle = '#eef6ff'; ctx.fillText(n.lab, n.x + 24, n.y + 13.5);
      });
      ctx.restore();
    }

    // ---------- Ciclo genérico de reservas / turnos (mesas, canchas, sillas, camillas…) ----------
    const modulos = [];
    function reservas(cfg) {
      const M = { puestos: cfg.puestos.map(p => Object.assign({ estado: 'libre', grupo: null, r: null, t: 0, espera: false }, p)) };
      const n = cfg.unidad || 'Puesto';
      const T = Object.assign({
        reserva: (r, p) => `Nueva reserva por WhatsApp: ${r.nombre}, ${r.personas} personas, ${hora(r.hora)} · ${p.nombre}`,
        tarde: (r, p, m) => `${r.nombre} avisó por WhatsApp que llega ${m} min tarde · ${p.nombre}`,
        llega: (r, p) => `${r.nombre} llegó · ${p.nombre}`,
        pago: (r, p, v) => `${p.nombre}: pago de ${pesos(v)} recibido · factura enviada`,
        libre: p => `${p.nombre} libre · el asistente ya la ofrece por WhatsApp`
      }, cfg.textos || {});
      const R = Object.assign({ reserva: ['wa', 'ia', 'ag', 'pn'], tarde: ['wa', 'ia', 'pn'], llega: ['ag', 'pn'], pago: ['pg', 'pn'], libre: ['ia', 'wa'] }, cfg.rutas || {});
      M.puestos.forEach((p, i) => { p.nombre = p.nombre || `${n} ${p.n}`; });
      const nombresUsados = () => new Set(M.puestos.filter(p => p.r).map(p => p.r.nombre));
      const nombre = () => { const u = nombresUsados(), l = (cfg.nombres || NOMBRES).filter(x => !u.has(x)); return pick(l.length ? l : (cfg.nombres || NOMBRES)); };
      const cuantos = p => { const g = cfg.grupo || [1, 1]; return min(p.sitios.length, floor(rnd(g[0], g[1] + .999))); };
      const en = p => (cfg.chipEn ? cfg.chipEn(p) : [p.x, 1.1, p.z]);
      M.reservar = (p, enMin, personas, nom) => { p.estado = 'reservada'; p.r = { hora: reloj + enMin, personas: personas || cuantos(p), nombre: nom || nombre(), tarde: 0, llego: false }; };
      M.llegar = p => {
        const r = p.r; r.llego = true; p.grupo = [];
        const ent = cfg.entrada || [0, LIM.z1 + 1];
        for (let i = 0; i < r.personas; i++) {
          const s = p.sitios[i];
          const g = persona(ent[0] + (i % 2) * .5, ent[1] + 1 + i * .7, cfg.ropa ? cfg.ropa(i, p) : null, cfg.tipo ? cfg.tipo(i, p) : cfg.tipoCliente);
          const ruta = cfg.ruta(p, s, i); ruta.unshift([ent[0], ent[1]]);
          g.oculto = false;
          luego(i * .45, () => ir(g, ruta, () => { g.x = s.x; g.z = s.z; g.a = s.a || 0; if (s.sentado !== false && cfg.sentado !== false) g.sentado = true; if (s.acostado) { g.acostado = true; } g.listo = true; }));
          p.grupo.push(g);
        }
        p.estado = 'llegando';
        evento('llega', T.llega(r, p), { bar: true, botones: [['Ver en la sala', resaltar(p.x, p.z, cfg.radioResalte)]], ruta: R.llega, en: en(p) });
      };
      M.sentarYa = (p, personas, tRest) => {
        p.r = { personas, nombre: nombre(), llego: true, tarde: 0 }; p.grupo = [];
        for (let i = 0; i < personas; i++) { const s = p.sitios[i]; const g = persona(s.x, s.z, cfg.ropa ? cfg.ropa(i, p) : null, cfg.tipo ? cfg.tipo(i, p) : cfg.tipoCliente); g.a = s.a || 0; g.listo = true; if (s.sentado !== false && cfg.sentado !== false) g.sentado = true; if (s.acostado) g.acostado = true; p.grupo.push(g); }
        p.estado = 'usando'; p.t = tRest; p.inicio = t - rnd(5, 20);
        if (cfg.anim) p.grupo.forEach((g, i) => { g.anim = (tt) => cfg.anim(g, p, tt, i); });
      };
      M.director = () => {
        const libres = M.puestos.filter(p => p.estado === 'libre');
        const ops = [];
        if (cfg.reservar !== false && libres.length > (cfg.minLibres === undefined ? 1 : cfg.minLibres)) ops.push('reserva', 'reserva');
        const tarde = M.puestos.find(p => p.estado === 'reservada' && !p.r.aviso && p.r.hora - reloj < 8);
        if (tarde && cfg.tardes !== false) ops.push('tarde');
        if (libres.length && cfg.walkin) ops.push('walkin');
        if (!ops.length) return false;
        const op = pick(ops);
        if (op === 'reserva') {
          const p = pick(libres); M.reservar(p, cfg.reservaEn ? pick(cfg.reservaEn) : 10 + floor(random() * 4) * 5);
          evento('wa', T.reserva(p.r, p), { bar: true, botones: [['Ver en la sala', resaltar(p.x, p.z, cfg.radioResalte)]], ruta: R.reserva, en: en(p) });
        } else if (op === 'tarde') {
          const m = 5 + floor(random() * 3) * 5; tarde.r.aviso = true; tarde.r.tarde = m; tarde.r.hora += m;
          evento('tarde', T.tarde(tarde.r, tarde, m), { bar: true, botones: [['Ver en la sala', resaltar(tarde.x, tarde.z, cfg.radioResalte)], ['Guardar el turno', b => { b.textContent = 'Turno guardado ✓'; }]], ruta: R.tarde, en: en(tarde) });
        } else {
          const p = pick(libres); M.reservar(p, 0, null, cfg.sinReserva || 'Cliente sin reserva'); M.llegar(p);
        }
        return true;
      };
      M.tick = dt => {
        for (const p of M.puestos) {
          if (p.estado === 'reservada' && !p.r.llego && reloj >= p.r.hora - .5) M.llegar(p);
          else if (p.estado === 'llegando' && p.grupo.every(g => g.listo)) {
            p.estado = 'usando'; p.t = rnd(...(cfg.duracion || [10, 16])); p.inicio = t;
            if (cfg.anim) p.grupo.forEach((g, i) => { g.anim = (tt) => cfg.anim(g, p, tt, i); });
            if (cfg.alUsar) cfg.alUsar(p, M);
          } else if (p.estado === 'usando') {
            if (!p.espera) p.t -= dt;
            if (p.t <= 0) {
              const v = cfg.precio ? cfg.precio(p) : 0;
              p.estado = 'pagando'; p.t = 2.4;
              if (v) { sumar(cfg.kpiVentas || 'ventas', v); }
              if (cfg.alTerminar) cfg.alTerminar(p, M);
              evento('pago', T.pago(p.r, p, v), { ruta: R.pago, en: en(p) });
              p.grupo.forEach(g => { g.anim = null; });
            }
          } else if (p.estado === 'pagando') {
            p.t -= dt; if (p.t <= 0) {
              p.estado = 'saliendo';
              const sal = cfg.salida || cfg.entrada || [0, LIM.z1 + 1];
              p.grupo.forEach((g, i) => {
                const s = p.sitios[i];
                const ruta = cfg.ruta(p, s, i).reverse(); ruta.shift(); ruta.push([sal[0], sal[1]], [sal[0], sal[1] + 2.5]);
                g.listo = false;
                luego(i * .3, () => ir(g, ruta, () => { g.oculto = true; g.listo = true; }));
              });
            }
          } else if (p.estado === 'saliendo' && p.grupo.every(g => g.oculto)) {
            p.grupo.forEach(quitarPersona); p.grupo = null; p.r = null; p.estado = 'libre'; p.extra = null;
            if (cfg.alLiberar) cfg.alLiberar(p, M);
            if (random() < (cfg.avisoLibre === undefined ? .6 : cfg.avisoLibre)) evento('libre', T.libre(p), { ruta: R.libre, en: en(p) });
          }
        }
        if (cfg.kpiOcupados) kpi(cfg.kpiOcupados, `${M.puestos.filter(p => p.grupo).length}/${M.puestos.length}`);
      };
      M.dyn = (L, Sd) => {
        for (const p of M.puestos) {
          const est = p.estado;
          const col = est === 'reservada' ? (p.r.tarde ? [255, 170, 130] : [255, 205, 140]) : est === 'llegando' ? [255, 205, 140] : est === 'usando' ? (p.espera ? [236, 236, 150] : [214, 232, 104]) : est === 'pagando' ? [150, 205, 255] : est === 'saliendo' ? [222, 222, 222] : null;
          const a = cfg.aro ? cfg.aro(p) : { r: 1.5 };
          if (col && a) {
            if (a.r) disco(Sd, p.x, p.z, a.r, .012, col, 26);
            else if (a.borde) { const x0 = p.x - a.w / 2, x1 = p.x + a.w / 2, z0 = p.z - a.d / 2, z1 = p.z + a.d / 2, b = a.borde; plano(Sd, x0 - b, x1 + b, z0 - b, z0, .03, col); plano(Sd, x0 - b, x1 + b, z1, z1 + b, .03, col); plano(Sd, x0 - b, x0, z0, z1, .03, col); plano(Sd, x1, x1 + b, z0, z1, .03, col); }
            else plano(Sd, p.x - a.w / 2, p.x + a.w / 2, p.z - a.d / 2, p.z + a.d / 2, .012, col);
          }
          if (cfg.dyn) cfg.dyn(L, p, Sd);
        }
      };
      M.etiquetas = () => M.puestos.map(p => {
        if (cfg.chipsLibres === false && p.estado === 'libre') return null;
        let texto = '', color = '#16181d';
        if (p.estado === 'reservada') {
          if (p.r.tarde) { texto = `+${p.r.tarde} min`; color = COL_EST.tarde; }
          else { texto = `${hora(p.r.hora)} · ${p.r.personas}`; color = COL_EST.reservada; }
          if (p.r.hora - reloj <= 0) texto = 'Llegando';
        } else if (p.estado === 'usando') { texto = cfg.chipUso ? cfg.chipUso(p) : ''; color = COL_EST.uso; }
        else if (p.estado === 'pagando') { texto = cfg.chipPago || 'Pagó'; color = COL_EST.pago; }
        return { p: en(p), n: p.n, texto, color };
      });
      M.iniciar = () => {
        (cfg.iniciales && cfg.iniciales.usando || []).forEach(([i, k, tr]) => M.sentarYa(M.puestos[i], k, tr));
        (cfg.iniciales && cfg.iniciales.reservadas || []).forEach(([i, m]) => M.reservar(M.puestos[i], m));
      };
      modulos.push(M); return M;
    }

    // ---------- Línea genérica (producción, bodega, despacho) ----------
    function lineaProd(cfg) {
      const M = { items: [], pila: [], n: 0 };
      const ruta = cfg.ruta, y = cfg.y || .9;
      const largo = []; let total = 0; for (let i = 1; i < ruta.length; i++) { const l = hypot(ruta[i][0] - ruta[i - 1][0], ruta[i][1] - ruta[i - 1][1]); largo.push(l); total += l; }
      const paradas = (cfg.paradas || []).map(pp => { let d = 0; for (let i = 0; i < pp.i; i++) d += largo[i]; return Object.assign({ d }, pp); });
      let prox = 1;
      M.nuevo = datos => { const it = Object.assign({ d: 0, espera: 0, hechas: 0, c: cfg.color ? cfg.color() : C.caja }, datos || {}); M.items.push(it); if (cfg.alEntrar) cfg.alEntrar(it); return it; };
      M.tick = dt => {
        if (cfg.cada) { prox -= dt; if (prox <= 0 && M.items.length < (cfg.max || 8)) { M.nuevo(); prox = rnd(...cfg.cada); } }
        for (let k = M.items.length - 1; k >= 0; k--) {
          const it = M.items[k];
          if (it.espera > 0) { it.espera -= dt; continue; }
          const delante = M.items.find(o => o !== it && o.d > it.d && o.d - it.d < (cfg.sep || .9));
          if (delante) continue;
          const pp = paradas[it.hechas];
          let nd = it.d + (cfg.vel || 1.2) * dt;
          if (pp && nd >= pp.d) { nd = pp.d; it.espera = pp.t; it.hechas++; it.en = pp; if (pp.alLlegar) pp.alLlegar(it); }
          it.d = nd;
          if (it.d >= total) { M.items.splice(k, 1); M.pila.push(it); M.n++; if (cfg.alSalir) cfg.alSalir(it, M); }
        }
        if (cfg.despacho) {
          const D = cfg.despacho, v = [].concat(D.vehiculo).find(x => x.estado === 'parqueado');
          if (!M.cargando && v && M.pila.length >= (D.cada || 6)) {
            M.cargando = true;
            const n = M.pila.length;
            const cargar = () => {
              if (!M.pila.length) {
                M.cargando = false;
                if (D.alSalir) D.alSalir(n, v);
                v.viaje(D.fuera || 6, () => { v.carga = 0; if (D.alVolver) D.alVolver(n, v); });
                return;
              }
              M.pila.pop(); v.carga++; luego(.3, cargar);
            };
            cargar();
          }
        }
      };
      M.pos = d => { let i = 0; while (i < largo.length - 1 && d > largo[i]) { d -= largo[i]; i++; } const f = largo[i] ? min(1, d / largo[i]) : 0; return [ruta[i][0] + (ruta[i + 1][0] - ruta[i][0]) * f, ruta[i][1] + (ruta[i + 1][1] - ruta[i][1]) * f]; };
      M.dyn = L => {
        for (const it of M.items) { const [x, z] = M.pos(it.d); cosa(L, (cfg.forma && cfg.forma(it)) || 'caja', x, y, z, it.c); }
        const P0 = cfg.pila || { x: ruta[ruta.length - 1][0], z: ruta[ruta.length - 1][1] };
        M.pila.forEach((it, i) => { const col = i % 3, fila = floor(i / 3) % 2, piso = floor(i / 6); cosa(L, 'caja', P0.x + col * .45, piso * .38, P0.z + fila * .45, it.c); });
      };
      M.dibujarBanda = () => { for (let i = 1; i < ruta.length; i++) { const [x0, z0] = ruta[i - 1], [x1, z1] = ruta[i]; const a = min(x0, x1) - .35, b = max(x0, x1) + .35, c = min(z0, z1) - .35, d = max(z0, z1) + .35; caja(E, a, b, y - .14, y - .02, c, d, [70, 74, 84], [92, 96, 108]); for (const xx of [a + .1, b - .1]) for (const zz of [c + .1, d - .1]) caja(E, xx - .05, xx + .05, 0, y - .14, zz - .05, zz + .05, [60, 62, 70]); } };
      modulos.push(M); return M;
    }

    // ---------- API para las escenas ----------
    const api = {
      C, ROPA, NOMBRES, E, S, pick, rnd, pesos, hex, acc: hex(acc), PI, sin, cos, abs, min, max, floor,
      poly, caja, prisma, disco, plano, linea, planta, arbol, silla, salon, terreno, cosa,
      persona, ir, quitarPersona, gente, ponerCosa, quitarCosa, vehiculo, luego, evento, kpi, sumar, resaltar, hora, reservas, produccion: lineaProd,
      reloj: () => reloj, tiempo: () => t,
      modulo: m => modulos.push(m),
      limites: l => { LIM = Object.assign(LIM, l); },
      camara: o => { if (o.pitch) pitch = o.pitch; if (o.yaw !== undefined) yawPaisaje = o.yaw; if (o.yawRetrato !== undefined) yawRetrato = o.yawRetrato; }
    };
    const conf = escena(api) || {};
    reloj = conf.hora || reloj; minPorSeg = conf.minPorSeg || minPorSeg;
    nodos = (conf.nodos || []).map(n => Object.assign({ col: '#7fd8ff', brillo: 0 }, n, { c: n.c || n.t.split(' ')[0] }));
    // contadores
    const kdivs = [...root.querySelectorAll('.rv-kpis > div')];
    (conf.kpis || []).forEach(([k, lab, v, f], i) => {
      const d = kdivs[i]; if (!d) return;
      d.querySelector('small').textContent = lab;
      kpis[k] = { el: d.querySelector('b'), v, f }; kpi(k, v);
    });
    kdivs.slice((conf.kpis || []).length).forEach(d => { d.hidden = true; });
    const lblDia = root.querySelector('.rv-dia'); if (lblDia && conf.dia) lblDia.textContent = conf.dia + ' ';
    modulos.forEach(m => m.iniciar && m.iniciar());
    (conf.inicio || []).forEach(([tipo, tx, o]) => evento(tipo, tx, o));
    let prox = 2;
    function director() {
      const ops = (conf.director || []).slice();
      for (let i = 0; i < 6 && ops.length; i++) {
        const [peso, f] = ops.splice(floor(random() * ops.length), 1)[0];
        if (random() < peso && f() !== false) return;
      }
    }

    // ---------- Dibujo ----------
    let dtPintar = 0;
    // Proyecta una lista de polígonos a pantalla (solo caras visibles)
    function proyectar(lista, sombrear) {
      const c = cos(yaw), sn = sin(yaw), cp = cos(pitch), sp = sin(pitch), out = [];
      for (const q of lista) {
        const n = q.n, nz = n[1] * sp + (-n[0] * sn + n[2] * c) * cp;
        if (nz < -.001) continue;
        const k = q.p.length, pts = new Float32Array(k * 2); let dz = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (let i = 0; i < k; i++) {
          const v = q.p[i], X = v[0] * c + v[2] * sn, Z = -v[0] * sn + v[2] * c;
          const px = cx + X * esc, py = cy - (v[1] * cp - Z * sp) * esc;
          pts[i * 2] = px; pts[i * 2 + 1] = py; dz += v[1] * sp + Z * cp;
          if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        }
        const sombra = q.c[0] === 0 && q.c[1] === 0 && q.c[2] === 0;
        const l = sombrear ? .66 + .34 * max(0, n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2]) : 1;
        out.push({ pts, z: dz / k + (n[1] > .9 ? .02 : 0), col: sombra ? 'rgba(0,0,0,.14)' : rgb(q.c, l), sombra, b: [x0, y0, x1, y1] });
      }
      return out;
    }
    const trazar = v => { const p = v.pts; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); };
    function pintarPoly(v) { trazar(v); ctx.fillStyle = v.col; ctx.fill(); if (!v.sombra) { ctx.strokeStyle = v.col; ctx.lineWidth = .7; ctx.stroke(); } }
    // Lo que no se mueve se proyecta y se ordena una sola vez por posición de cámara
    let llaveCam = '', cacheE = [], cacheS = [];
    function prepararEstatico() {
      const llave = `${yaw.toFixed(5)}|${pitch}|${W}|${H}|${esc.toFixed(4)}|${cx.toFixed(1)}|${cy.toFixed(1)}`;
      if (llave === llaveCam) return; llaveCam = llave;
      cacheE = proyectar(E, true).sort((a, b) => a.z - b.z);
      const grupos = new Map();
      for (const v of proyectar(S, false)) {
        let g = grupos.get(v.col); if (!g) { g = new Path2D(); grupos.set(v.col, g); }
        const p = v.pts; g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath();
      }
      cacheS = [...grupos];
      // pinta suelo + objetos fijos una vez en un lienzo aparte
      if (!capa) capa = document.createElement('canvas');
      capa.width = cv.width; capa.height = cv.height;
      const c2 = capa.getContext('2d'), real = ctx;
      ctx = c2; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const [col, path] of cacheS) { ctx.fillStyle = col; ctx.fill(path); ctx.strokeStyle = col; ctx.lineWidth = .7; ctx.stroke(path); }
      for (const v of cacheE) pintarPoly(v);
      ctx = real;
    }
    let capa = null;
    const CEL = 24;
    function chip(x, y, texto, color, numero) {
      const chico = W < 560;
      ctx.font = `600 ${chico ? 10 : 12}px Geist, system-ui, sans-serif`;
      const r = chico ? 8.5 : 10.5, num = String(numero), anchoN = num.length > 2 ? ctx.measureText(num).width + 10 : r * 2;
      const tw = texto ? ctx.measureText(texto).width : 0;
      const w = texto ? anchoN + 12 + tw + 10 : anchoN + 4, h = r * 2 + 4;
      const x0 = min(max(x - (texto ? anchoN / 2 + 2 : w / 2), 4), W - w - 4), y0 = y - h / 2;
      if (texto) { ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, h / 2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 1; ctx.stroke(); }
      ctx.beginPath(); ctx.roundRect(x0 + 2, y - r, anchoN, r * 2, r); ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.fillStyle = color === '#16181d' ? '#fff' : '#16181d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(num, x0 + 2 + anchoN / 2, y + .5);
      if (texto) { ctx.textAlign = 'left'; ctx.fillStyle = '#16181d'; ctx.fillText(texto, x0 + anchoN + 10, y + .5); }
    }
    function globo(x, y, tx) {
      ctx.font = `600 ${W < 560 ? 10 : 12}px Geist, system-ui, sans-serif`;
      const w = ctx.measureText(tx).width + 18, h = 22;
      ctx.fillStyle = '#16181d'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 11); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, x, y - h / 2 + .5);
    }
    function pintar() {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      encuadre();
      const L = [], Sd = [];
      modulos.forEach(m => m.dyn && m.dyn(L, Sd));
      for (const d of destacados) disco(Sd, d.x, d.z, d.r + sin(t * 6) * .08, .014, [47, 107, 255], 28);
      cosas.forEach(o => cosa(L, o.tipo, o.x, o.y, o.z, o.c));
      vehiculos.forEach(v => dibujarVehiculo(L, v));
      gente.forEach(g => figura(L, g));
      prepararEstatico();
      ctx.drawImage(capa, 0, 0, W, H);
      // lo que se mueve, más los objetos fijos que lo tocan (para que tapen bien)
      const pisoD = proyectar(Sd, false); pisoD.forEach(v => { v.z = -1e9; });
      const dyn = pisoD.concat(proyectar(L, true)).sort((a, b) => a.z - b.z);
      const cols = Math.ceil(W / CEL) + 1, marca = new Uint8Array(cols * (Math.ceil(H / CEL) + 1));
      const celdas = (b, f) => { const a0 = max(0, floor(b[0] / CEL)), a1 = min(cols - 1, floor(b[2] / CEL)), b0 = max(0, floor(b[1] / CEL)), b1 = min(floor(H / CEL), floor(b[3] / CEL)); for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) if (f(y * cols + x)) return true; return false; };
      for (const v of dyn) celdas(v.b, i => { marca[i] = 1; return false; });
      let j = 0;
      for (const v of cacheE) {
        if (!celdas(v.b, i => marca[i] === 1)) continue;
        while (j < dyn.length && dyn[j].z <= v.z) pintarPoly(dyn[j++]);
        pintarPoly(v);
      }
      while (j < dyn.length) pintarPoly(dyn[j++]);
      modulos.forEach(m => {
        if (!m.etiquetas) return;
        const e = m.etiquetas();
        (Array.isArray(e) ? e : (e.chips || [])).forEach(c => { if (!c) return; const [x, y] = P(...c.p); chip(x, y - 16, c.texto, c.color || '#16181d', c.n); });
        if (!Array.isArray(e)) (e.globos || []).forEach(g => { const [x, y] = P(...g.p); globo(x, y, g.texto); });
      });
      vehiculos.forEach(v => { if (v.globo && v.sale > .02 && v.sale < .95) { const [x, z] = posV(v); const [sx, sy] = P(x, 2.2, z); globo(sx, sy, v.globo); } });
      dibujarConexiones();
    }

    function avanzar(dt) {
      t += dt; reloj += dt * minPorSeg;
      for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers[i].f; timers.splice(i, 1); f(); } }
      prox -= dt; if (prox <= 0) { director(); prox = rnd(...(conf.ritmo || [3.2, 5.6])); }
      modulos.forEach(m => m.tick && m.tick(dt));
      tickVehiculos(dt); tickGente(dt);
      for (let i = destacados.length - 1; i >= 0; i--) { destacados[i].t -= dt; if (destacados[i].t <= 0) destacados.splice(i, 1); }
      clockEl.textContent = hora();
    }

    // ---------- Bucle, visibilidad e interacción ----------
    let visible = false, prev = 0, cuadro = 0, movil = false, costo = 0;
    function bucle(ts) {
      const dt = min(.05, (ts - prev) / 1000 || 0); prev = ts;
      if (visible && cv.offsetParent !== null && !document.hidden) {
        dtPintar = dt;
        if (!pausado) for (let k = 0; k < velocidad; k++) avanzar(dt);
        if (costo < 14 || (cuadro++ & 1) === 0) { const t0 = performance.now(); pintar(); costo = costo * .9 + (performance.now() - t0) * .1; }
      }
      requestAnimationFrame(bucle);
    }
    function medir() {
      const r = cv.getBoundingClientRect();
      const antes = W; W = r.width; H = r.height;
      movil = W < 700 || matchMedia('(pointer: coarse)').matches;
      dpr = min(movil ? 1.5 : 2, devicePixelRatio || 1);
      cv.width = round(W * dpr); cv.height = round(H * dpr);
      arriba = nodos.length ? (W < 560 ? 104 : 112) : 50;
      if (!antes) yaw = yawBase();
      pintar();
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: .05 }).observe(cv); else visible = true;
    cv.addEventListener('pointerdown', e => { arrastrando = true; ultimoX = e.clientX; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
    cv.addEventListener('pointermove', e => { if (!arrastrando) return; yaw += (e.clientX - ultimoX) * .008; ultimoX = e.clientX; ultimoToque = performance.now(); if (pausado) pintar(); });
    const soltar = () => { arrastrando = false; ultimoToque = performance.now(); cv.classList.remove('drag'); };
    cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
    pauseBtn.addEventListener('click', () => { pausado = !pausado; pauseBtn.setAttribute('aria-pressed', String(pausado)); pauseBtn.textContent = pausado ? 'Seguir' : 'Pausar'; });
    speedBtn.addEventListener('click', () => { velocidad = velocidad === 1 ? 2 : velocidad === 2 ? 4 : 1; speedBtn.textContent = '×' + velocidad; });
    new ResizeObserver(medir).observe(cv);
    clockEl.textContent = hora();
    if (reduce) { pausado = true; pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.textContent = 'Seguir'; }
    requestAnimationFrame(bucle);
  }
})();
