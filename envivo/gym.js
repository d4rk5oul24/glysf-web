// Gym Fuerza en vivo: ingreso con QR, máquinas, clases, mensualidades y recordatorios.
EnVivo('gym', a => {
  const { C, caja, prisma, E, salon, planta, pick, pesos, evento, sumar, sin, abs, hora, persona } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 8.5, h: 1.8 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [64, 68, 76], piso2: [58, 62, 70] });
  const naranja = [255, 138, 76], puestos = [];
  let n = 1;
  // caminadoras al fondo
  for (let i = 0; i < 6; i++) {
    const x = -7.5 + i * 1.7;
    caja(E, x - .4, x + .4, 0, .22, -5.9, -4.4, [40, 42, 48], [70, 72, 80]);
    caja(E, x - .42, x - .34, .22, 1.2, -5.9, -5.75, [40, 42, 48]); caja(E, x + .34, x + .42, .22, 1.2, -5.9, -5.75, [40, 42, 48]);
    caja(E, x - .42, x + .42, 1.2, 1.32, -6.0, -5.7, naranja);
    puestos.push({ n: n++, nombre: `Caminadora ${i + 1}`, x, z: -5, tipo: 'corre', sitios: [{ x, z: -5, sentado: false }] });
  }
  // bicicletas de spinning
  for (let i = 0; i < 6; i++) {
    const x = -7.5 + (i % 3) * 1.6, z = -1.2 + Math.floor(i / 3) * 1.8;
    caja(E, x - .1, x + .1, 0, .7, z - .45, z + .45, [40, 42, 48]); prisma(E, x, z - .35, .28, .1, .14, naranja, null, 10);
    caja(E, x - .18, x + .18, .7, .78, z - .1, z + .1, C.oscuro); caja(E, x - .25, x + .25, .95, 1.0, z - .55, z - .4, [40, 42, 48]);
    puestos.push({ n: n++, nombre: `Bici ${i + 1}`, x, z, tipo: 'bici', sitios: [{ x, z }] });
  }
  // zona de pesas
  for (let i = 0; i < 4; i++) {
    const x = 1.6 + (i % 2) * 3.2, z = -1.6 + Math.floor(i / 2) * 3.4;
    caja(E, x - 1, x - .9, 0, 1.9, z - .5, z - .4, C.acero); caja(E, x + .9, x + 1, 0, 1.9, z - .5, z - .4, C.acero);
    caja(E, x - 1.2, x + 1.2, 1.35, 1.42, z - .48, z - .42, [200, 204, 210]);
    prisma(E, x - 1.05, z - .45, .26, 1.25, 1.52, C.oscuro, null, 10); prisma(E, x + 1.05, z - .45, .26, 1.25, 1.52, C.oscuro, null, 10);
    caja(E, x - .35, x + .35, 0, .4, z - .3, z + .5, [60, 64, 72], naranja);
    puestos.push({ n: n++, nombre: `Rack ${i + 1}`, x, z: z + .1, tipo: 'pesa', sitios: [{ x, z: z + .1, sentado: false }] });
  }
  // recepción con torniquete
  caja(E, 2.6, 4.4, 0, 1.05, 4.6, 5.3, C.oscuro, naranja);
  caja(E, 3.2, 3.8, 1.05, 1.4, 4.75, 4.9, [40, 44, 56], [120, 210, 255]);
  caja(E, 5.1, 5.3, 0, 1, 4.6, 5.0, C.acero); caja(E, 7.2, 7.4, 0, 1, 4.6, 5.0, C.acero);
  persona(3.5, 5.8, null, 'profe');
  const coach = persona(-5.9, .2, null, 'profe'); coach.anim = t => ({ x: sin(t * .6) * 1.3, z: sin(t * .4) * .5 });
  [[-8.3, 5.8], [8.3, 5.8], [8.3, -5.8]].forEach(([x, z]) => planta(x, z));
  const R = a.reservas({
    puestos, unidad: 'Máquina', entrada: [6.25, 7.4], grupo: [1, 1], duracion: [10, 16], walkin: true, reservar: false, tardes: false, minLibres: 0,
    ruta: (p, s) => { const x = p.x + (p.tipo === 'pesa' ? 1.5 : .9); return [[6.25, 4.8, .6], [6.25, 3], [x, 3], [x, s.z + .9], [s.x, s.z + .9], [s.x, s.z]]; },
    aro: p => p.tipo === 'corre' ? { w: 1.2, d: 2 } : { r: p.tipo === 'pesa' ? 1.3 : .8 }, chipEn: p => [p.x, p.tipo === 'pesa' ? 2.1 : 1.5, p.z], radioResalte: 1.4, kpiOcupados: 'uso',
    nombres: ['Andrés V.', 'Natalia C.', 'Kevin P.', 'Laura M.', 'Sebastián R.', 'Camila T.', 'Mateo G.', 'Valentina H.', 'Juan D.', 'Paula S.'],
    sinReserva: '', chipsLibres: false, chipUso: p => `${Math.max(5, Math.round(p.t * 3))} min`, avisoLibre: 0,
    anim: (g, p, t, i) => p.tipo === 'corre' ? { b: abs(sin(t * 9)) * .1, z: sin(t * 9) * .05 } : p.tipo === 'bici' ? { b: abs(sin(t * 7)) * .05 } : { b: abs(sin(t * 2.2)) * .12 },
    textos: {
      llega: (r, p) => `${r.nombre || 'Socio'} ingresó con QR · mensualidad al día · ${p.nombre}`,
      pago: (r, p) => `${r.nombre || 'Socio'} terminó · el asistente le envió su rutina de mañana`
    },
    rutas: { llega: ['qr', 'pn'], pago: ['ia', 'wa'] },
    iniciales: { usando: [[0, 1, 6], [2, 1, 12], [6, 1, 9], [7, 1, 4], [12, 1, 10]] }
  });
  // los socios sin reserva usan un nombre real
  const origLlegar = R.llegar;
  R.llegar = p => { p.r.nombre = pick(['Andrés V.', 'Natalia C.', 'Kevin P.', 'Laura M.', 'Sebastián R.', 'Camila T.', 'Mateo G.', 'Valentina H.']); sumar('ing', 1); origLlegar(p); };
  return {
    hora: 6 * 60 + 40, dia: 'Lunes',
    nodos: [{ id: 'qr', t: 'Ingreso QR', col: '#FFB547', en: [6.25, 1, 4.8] }, { id: 'wa', t: 'WhatsApp', col: '#25D366', en: [3.5, 1.3, 4.8] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' },
      { id: 'pg', t: 'Mensualidades', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#FF8A4C' }],
    kpis: [['uso', 'Máquinas en uso', '5/16'], ['ing', 'Ingresos hoy', 128], ['ventas', 'Mensualidades hoy', 2150000, pesos], ['act', 'Socios activos', 312]],
    director: [[.9, () => R.director()],
      [.35, () => { sumar('ventas', 120000); sumar('act', 1); evento('pago', `${pick(['Juliana R.', 'Esteban M.', 'Daniela P.'])} renovó su mensualidad por link · $120.000`, { ruta: ['wa', 'pg', 'pn'] }); }],
      [.25, () => evento('wa', `Mensualidad de ${pick(['Mario L.', 'Sara B.', 'Iván C.'])} vence en 3 días · recordatorio enviado`, { ruta: ['pg', 'ia', 'wa'] })],
      [.2, () => evento('wa', 'Clase de spinning 7 p. m.: 18 de 20 cupos · 2 en lista de espera', { ruta: ['ia', 'pn'] })]],
    inicio: [['llega', 'Kevin P. ingresó con QR · Rack 1'], ['pago', 'Natalia C. renovó su mensualidad · $120.000', { bar: true }]]
  };
});
