// Clínica Dental Sonrisa en vivo: citas por WhatsApp, recordatorios, check-in, consulta y pago.
EnVivo('clinica', a => {
  const { C, caja, prisma, E, salon, planta, silla, pick, pesos, evento, sumar, sin, hora, persona } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 8.5, h: 1.8 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [236, 242, 241], piso2: [226, 234, 233] });
  const menta = [126, 224, 195], muroC = [244, 248, 248];
  // tres consultorios al fondo con muros divisorios
  const XS = [-6, 0, 6], puestos = [];
  XS.forEach((x, i) => {
    caja(E, x - 2.95, x - 2.8, 0, 1.4, -6.5, -1.6, muroC, [210, 220, 220]);
    if (i === 2) caja(E, x + 2.8, x + 2.95, 0, 1.4, -6.5, -1.6, muroC, [210, 220, 220]);
    caja(E, x - 2.95, x - 1.0, 0, 1.4, -1.75, -1.6, muroC, [210, 220, 220]); caja(E, x + 1.0, x + 2.95, 0, 1.4, -1.75, -1.6, muroC, [210, 220, 220]);
    // sillón odontológico
    caja(E, x - .35, x + .35, 0, .55, -4.4, -3.0, [230, 232, 236]);
    caja(E, x - .4, x + .4, .55, .75, -4.6, -2.8, menta, [150, 236, 210]);
    prisma(E, x + .9, -4.8, .06, 0, 1.7, C.acero, null, 6); caja(E, x + .5, x + 1.1, 1.65, 1.75, -4.5, -4.1, C.blanco);
    caja(E, x - 2.6, x - 1.4, 0, .85, -6.3, -5.7, C.madera, [240, 240, 236]);
    caja(E, x - 2.4, x - 1.9, .85, 1.25, -6.2, -6.05, [40, 44, 56], [120, 210, 255]);
    const doc = persona(x + .9, -3.7, null, 'medico'); doc.anim = t => ({ x: sin(t * .8 + i) * .2 });
    puestos.push({ n: i + 1, nombre: ['Consultorio 1 · General', 'Consultorio 2 · Ortodoncia', 'Consultorio 3 · Higiene'][i], x, z: -3.7, sitios: [{ x, z: -3.7, a: Math.PI / 2, acostado: true }] });
  });
  // recepción y sala de espera
  caja(E, 3, 7.4, 0, 1.05, 2.2, 2.9, [250, 250, 248], menta);
  caja(E, 6.2, 6.9, 1.05, 1.45, 2.35, 2.5, [40, 44, 56], [120, 210, 255]);
  persona(5.2, 1.6, menta, 'medico');
  const espera = [];
  for (let k = 0; k < 6; k++) { const x = -7.4 + k * 1.0; silla(x, 5.5, Math.PI / 2, [120, 200, 180]); espera.push([x, 5.5]); }
  caja(E, -8.6, -5.4, 0, .5, 3.4, 4.2, C.madera);
  [[-8.3, 1.2], [8.3, 5.8], [1.6, 5.9], [8.3, -0.5]].forEach(([x, z]) => planta(x, z));
  let iEspera = 0;
  const R = a.reservas({
    puestos, unidad: 'Consultorio', entrada: [6.25, 7.4], grupo: [1, 1], duracion: [11, 16], reservaEn: [10, 15, 20],
    ruta: p => { const e = espera[iEspera++ % espera.length]; return [[6.25, 5], [5.2, 3.4, 1.2], [e[0], e[1] - .6], [e[0], e[1] - .6, 1.4], [p.x, .2], [p.x, -1.2], [p.x, -2.6], [p.x, -3.7]]; },
    aro: () => ({ w: 5.6, d: 4.6 }), chipEn: p => [p.x, 1.6, -1.7], radioResalte: 2.4, kpiOcupados: 'cons',
    nombres: ['Laura Gómez', 'Andrés Pinto', 'Sofía Ramírez', 'Carlos Ruiz', 'Paula Méndez', 'Diego Torres', 'Ana María López', 'Jorge Castro'],
    precio: p => [90000, 150000, 80000][p.n - 1],
    chipUso: p => `En consulta · ${Math.max(5, Math.round(p.t * 2.5))} min`, chipPago: 'Pagó',
    textos: {
      reserva: (r, p) => `Cita agendada por WhatsApp: ${r.nombre}, ${hora(r.hora)} · ${p.nombre}`,
      tarde: (r, p, m) => `${r.nombre} avisó que llega ${m} min tarde · la agenda se reacomodó sola`,
      llega: (r, p) => `${r.nombre} llegó · check-in automático y aviso al consultorio`,
      pago: (r, p, v) => `${r.nombre} pagó ${pesos(v)} · historia clínica y factura actualizadas`,
      libre: p => `${p.nombre} libre · se ofreció el espacio a la lista de espera`
    },
    rutas: { llega: ['ag', 'pn'], pago: ['pg', 'hc', 'pn'] },
    iniciales: { usando: [[0, 1, 9], [2, 1, 4]], reservadas: [[1, 6]] }
  });
  return {
    hora: 10 * 60 + 5, dia: 'Lunes',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [6.5, 1.3, 2.4] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ag', t: 'Agenda', col: '#FFB547', en: [0, 1.4, -1.7] },
      { id: 'hc', t: 'Historias clínicas', col: '#B8A6FF', c: 'Historias' }, { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#7EE0C3' }],
    kpis: [['cons', 'Consultorios ocupados', '2/3'], ['citas', 'Citas hoy', 34], ['ventas', 'Ingresos hoy', 2760000, pesos], ['rec', 'Recordatorios enviados', 41]],
    director: [[.85, () => { const ok = R.director(); if (ok) sumar('citas', 1); return ok; }],
      [.4, () => { sumar('rec', 1); evento('wa', `Recordatorio de mañana enviado a ${pick(['Paula Méndez', 'Diego Torres', 'Jorge Castro', 'Ana María López'])} · confirmó con un toque`, { ruta: ['ag', 'ia', 'wa'] }); }],
      [.2, () => evento('wa', 'Paciente preguntó por blanqueamiento · el asistente envió precios y agendó valoración', { ruta: ['wa', 'ia', 'ag'] })]],
    inicio: [['wa', 'Cita confirmada: Sofía Ramírez, 10:11 a. m. · Ortodoncia'], ['pago', 'Carlos Ruiz pagó $80.000 · factura enviada'], ['llega', 'Laura Gómez está en consulta · Consultorio 1', { bar: true }]]
  };
});
