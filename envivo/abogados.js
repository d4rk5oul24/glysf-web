// Rojas & Asociados en vivo: consultas por WhatsApp, citas con abogados, términos y documentos.
EnVivo('abogados', a => {
  const { C, caja, prisma, E, salon, planta, silla, pick, pesos, evento, sumar, sin, hora, persona } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 8.5, h: 1.8 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [214, 196, 170], piso2: [204, 186, 160] });
  const dorado = [232, 199, 122], vino = [110, 40, 50];
  // tres oficinas de abogados con escritorio y silla para el cliente
  const XS = [-6, 0, 6], puestos = [];
  XS.forEach((x, i) => {
    caja(E, x - 2.95, x - 2.8, 0, 1.4, -6.5, -1.4, [244, 240, 232], [200, 190, 176]);
    if (i === 2) caja(E, x + 2.8, x + 2.95, 0, 1.4, -6.5, -1.4, [244, 240, 232], [200, 190, 176]);
    caja(E, x - 2.95, x - 1.0, 0, 1.4, -1.55, -1.4, [244, 240, 232], [200, 190, 176]); caja(E, x + 1.0, x + 2.95, 0, 1.4, -1.55, -1.4, [244, 240, 232], [200, 190, 176]);
    caja(E, x - 1, x + 1, .72, .8, -4.6, -3.6, [110, 70, 44]); caja(E, x - .95, x + .95, 0, .72, -4.55, -4.45, [90, 56, 36]);
    caja(E, x - .3, x + .3, .8, 1.15, -4.5, -4.42, [40, 44, 56], [120, 210, 255]);
    caja(E, x - 2.6, x - 1.6, 0, 1.8, -6.3, -5.9, [110, 70, 44]); for (let k = 0; k < 5; k++) caja(E, x - 2.5 + k * .18, x - 2.38 + k * .18, 1.2, 1.55, -6.25, -5.95, k % 2 ? vino : dorado);
    silla(x, -5, -Math.PI / 2, vino); const ab = persona(x, -5, null, 'agente'); ab.sentado = true; ab.a = Math.PI / 2;
    silla(x - .45, -3.0, Math.PI / 2, [90, 90, 100]); silla(x + .45, -3.0, Math.PI / 2, [90, 90, 100]);
    puestos.push({ n: i + 1, nombre: ['Laboral · Dra. Rojas', 'Civil · Dr. Peña', 'Familia · Dra. Lozano'][i], x, z: -3.6, sitios: [{ x: x - .45, z: -3.0, a: -Math.PI / 2 }, { x: x + .45, z: -3.0, a: -Math.PI / 2 }] });
  });
  // recepción y sala de espera
  caja(E, 2.8, 6.4, 0, 1.05, 2.4, 3.1, [90, 56, 36], dorado); caja(E, 4.2, 4.8, 1.05, 1.4, 2.55, 2.7, [40, 44, 56], [120, 210, 255]);
  persona(4.5, 1.8, null, 'oficina');
  caja(E, -8.4, -4.6, 0, .45, 4.8, 5.6, vino); caja(E, -8.4, -4.6, .45, .9, 5.45, 5.6, vino);
  caja(E, -2.4, 1.6, 0, .9, 4.6, 5.4, [210, 214, 220], [90, 96, 110]);
  [[8.3, 5.8], [8.3, -0.2], [-8.3, 1]].forEach(([x, z]) => planta(x, z));
  const R = a.reservas({
    puestos, unidad: 'Oficina', entrada: [6.25, 7.4], grupo: [1, 2], duracion: [12, 16], reservaEn: [10, 15, 20],
    ruta: (p, s) => [[6.25, 5], [4.5, 3.6, .8], [p.x, .8], [p.x, -1.2], [s.x, -2.4], [s.x, s.z]],
    aro: () => ({ w: 5.6, d: 4.8 }), chipEn: p => [p.x, 1.6, -1.5], radioResalte: 2.6, kpiOcupados: 'ofi',
    nombres: ['Carlos M.', 'Familia Duarte', 'Ana Lucía R.', 'Empresa Textil Andes', 'Jorge P.', 'Marcela V.'],
    precio: p => p.n === 2 ? 250000 : 180000, chipUso: () => 'En consulta',
    textos: {
      reserva: (r, p) => `Consulta agendada por WhatsApp: ${r.nombre} · ${p.nombre}, ${hora(r.hora)} · caso precalificado por la IA`,
      tarde: (r, p, m) => `${r.nombre} avisó que llega ${m} min tarde · el abogado fue avisado`,
      llega: (r, p) => `${r.nombre} llegó · el expediente ya está abierto en el escritorio de ${p.nombre.split('· ')[1]}`,
      pago: (r, p, v) => `Consulta de ${r.nombre} pagada (${pesos(v)}) · resumen y próximos pasos enviados por correo`,
      libre: p => `${p.nombre.split('· ')[1]} libre para la próxima consulta`
    },
    rutas: { reserva: ['wa', 'ia', 'ag', 'pn'], llega: ['ag', 'ex', 'pn'], pago: ['pg', 'pn'] },
    iniciales: { usando: [[0, 1, 8]], reservadas: [[1, 6]] }
  });
  return {
    hora: 9 * 60 + 50, dia: 'Martes',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [4.5, 1.3, 2.6] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ag', t: 'Agenda', col: '#FFB547', en: [0, 1.4, -1.5] },
      { id: 'ex', t: 'Expedientes', col: '#E8C77A', en: [-.4, 1, 5] }, { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#E8C77A' }],
    kpis: [['con', 'Consultas hoy', 9], ['ofi', 'Oficinas ocupadas', '1/3'], ['ter', 'Términos en 7 días', 6], ['cas', 'Casos activos', 58]],
    director: [[.75, () => { const ok = R.director(); if (ok) sumar('con', 1); return ok; }],
      [.3, () => evento('tarde', `Término del proceso ${pick(['CIV-0118', 'LAB-0231', 'FAM-0092'])} vence en 3 días · aviso enviado al abogado`, { ruta: ['ex', 'ia', 'pn'], bar: true, botones: [['Ver el caso', b => { b.textContent = 'Caso abierto ✓'; }]] })],
      [.3, () => evento('ex', `${pick(['Contrato de arrendamiento', 'Poder especial', 'Derecho de petición'])} generado con la plantilla y enviado a firma digital`, { ruta: ['ia', 'ex', 'pn'], en: [-.4, 1, 5] })],
      [.2, () => evento('wa', 'Audiencia virtual mañana 9:00 a. m. · recordatorio y enlace enviados al cliente', { ruta: ['ag', 'wa'] })]],
    inicio: [['wa', 'Consulta nueva por WhatsApp: caso laboral · agendada'], ['ex', 'Contrato de prestación de servicios enviado a firma', { bar: true }]]
  };
});
