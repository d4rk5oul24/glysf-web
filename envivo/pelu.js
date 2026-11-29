// Salón Bella en vivo: citas por WhatsApp, puestos de corte, uñas y barbería, pagos y recordatorios.
EnVivo('pelu', a => {
  const { C, caja, prisma, E, salon, planta, silla, pick, pesos, evento, sumar, sin, hora, persona } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 8.5, h: 1.8 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [244, 238, 246], piso2: [234, 226, 238] });
  const lila = [227, 181, 255], puestos = [];
  const defs = [
    ...[0, 1, 2, 3].map(i => ({ x: -7 + i * 2.6, z: -4.6, nombre: `Silla ${i + 1} · Corte y color`, tipo: 'corte' })),
    { x: 3.8, z: -4.6, nombre: 'Barbería', tipo: 'barba' },
    { x: -6, z: 1.2, nombre: 'Uñas 1', tipo: 'unas' }, { x: -2.6, z: 1.2, nombre: 'Uñas 2', tipo: 'unas' }
  ];
  defs.forEach((d, i) => {
    if (d.tipo !== 'unas') {
      caja(E, d.x - .7, d.x + .7, 0, 1.8, -6.45, -6.3, [200, 220, 232], [230, 240, 246]);
      caja(E, d.x - .7, d.x + .7, .8, .9, -6.3, -5.9, C.blanco);
      prisma(E, d.x, d.z, .12, 0, .45, C.acero, null, 8);
      caja(E, d.x - .32, d.x + .32, .45, .6, d.z - .3, d.z + .3, d.tipo === 'barba' ? [120, 70, 50] : lila);
      caja(E, d.x - .32, d.x + .32, .6, 1.25, d.z + .25, d.z + .35, d.tipo === 'barba' ? [120, 70, 50] : lila);
      const est = persona(d.x - .55, d.z - .5, null, 'estilista'); est.anim = t => ({ x: sin(t * .9 + i) * .4, z: sin(t * .6 + i) * .15 });
      puestos.push({ n: i + 1, nombre: d.nombre, x: d.x, z: d.z, sitios: [{ x: d.x, z: d.z, a: Math.PI / 2 }] });
    } else {
      caja(E, d.x - .7, d.x + .7, 0, .75, d.z - .35, d.z + .35, C.blanco, [250, 250, 250]);
      silla(d.x, d.z + .9, Math.PI / 2, lila); silla(d.x, d.z - .9, -Math.PI / 2, [90, 90, 100]);
      persona(d.x, d.z - .9, null, 'estilista').sentado = true;
      puestos.push({ n: i + 1, nombre: d.nombre, x: d.x, z: d.z, sitios: [{ x: d.x, z: d.z + .9, a: Math.PI / 2 }] });
    }
  });
  // sala de espera, recepción, productos
  caja(E, 1.2, 4.2, 0, .45, 4.8, 5.6, lila); caja(E, 1.2, 4.2, .45, .9, 5.45, 5.6, lila);
  caja(E, 6, 8.4, 0, 1.05, 1.2, 1.9, C.oscuro, lila); caja(E, 6.8, 7.4, 1.05, 1.4, 1.35, 1.5, [40, 44, 56], [120, 210, 255]);
  persona(7.2, .6, null, 'estilista');
  caja(E, 8.6, 8.95, 0, 1.8, -4.5, -1, C.madera, C.madera); for (let k = 0; k < 8; k++) prisma(E, 8.78, -4.2 + k * .42, .09, 1.2, 1.45, k % 2 ? lila : [255, 210, 230], null, 6);
  [[-8.3, 5.8], [8.3, 5.8], [-0.6, 5.9]].forEach(([x, z]) => planta(x, z));
  const R = a.reservas({
    puestos, unidad: 'Puesto', entrada: [6.25, 7.4], grupo: [1, 1], duracion: [12, 18], reservaEn: [10, 15, 20, 25],
    ruta: (p, s) => [[6.25, 5], [6.4, 2.6, .8], [p.x + 1.3, 2.9], [p.x + 1.3, s.z + 1.1], [s.x, s.z + 1.1], [s.x, s.z]],
    aro: () => ({ r: 1.25 }), chipEn: p => [p.x, 1.9, p.z], radioResalte: 1.5, kpiOcupados: 'uso',
    nombres: ['Laura', 'Mariana', 'Catalina', 'Andrés', 'Juliana', 'Felipe', 'Daniela', 'Valentina', 'Santiago', 'Paula'],
    precio: p => p.nombre.startsWith('Uñas') ? 45000 : p.nombre === 'Barbería' ? 35000 : 120000,
    chipUso: p => `${Math.max(5, Math.round(p.t * 4))} min`,
    textos: {
      reserva: (r, p) => `${r.nombre} agendó por WhatsApp · ${p.nombre}, ${hora(r.hora)}`,
      llega: (r, p) => `${r.nombre} llegó · la estilista ya fue avisada · ${p.nombre}`,
      pago: (r, p, v) => `${r.nombre} pagó ${pesos(v)} · comisión de la estilista registrada`,
      libre: p => `${p.nombre} libre · se ofreció el espacio a quien pidió turno hoy`
    },
    rutas: { pago: ['pg', 'cm', 'pn'] },
    iniciales: { usando: [[0, 1, 10], [2, 1, 5], [4, 1, 12], [5, 1, 8]], reservadas: [[1, 6], [6, 12]] }
  });
  return {
    hora: 15 * 60 + 20, dia: 'Viernes',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [7.1, 1.3, 1.4] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ag', t: 'Agenda', col: '#FFB547', en: [-2, 1.2, -4.6] },
      { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'cm', t: 'Comisiones', col: '#E3B5FF' }, { id: 'pn', t: 'Tu panel', col: '#E3B5FF' }],
    kpis: [['uso', 'Puestos ocupados', '4/7'], ['citas', 'Citas hoy', 27], ['ventas', 'Ingresos hoy', 1940000, pesos], ['rec', 'Recordatorios', 22]],
    director: [[.85, () => { const ok = R.director(); if (ok) sumar('citas', 1); return ok; }],
      [.3, () => { sumar('rec', 1); evento('wa', `Recordatorio enviado a ${pick(['Camila', 'Sofía', 'Natalia'])}: "Tu cita es mañana a las 10"`, { ruta: ['ag', 'ia', 'wa'] }); }],
      [.2, () => evento('wa', 'Tinte rubio cenizo bajo de stock · pedido enviado al distribuidor', { ruta: ['ia', 'pn'] })]],
    inicio: [['pago', 'Juliana pagó $120.000 · comisión registrada'], ['wa', 'Mariana agendó corte y color para las 3:30 p. m.', { bar: true }]]
  };
});
