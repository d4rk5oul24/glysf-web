// Estudio Pilates en vivo: cupos por WhatsApp, lista de espera, clase en reformer y pagos.
EnVivo('pilates', a => {
  const { C, caja, prisma, E, salon, planta, pick, pesos, evento, sumar, sin, hora, persona } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 8.5, h: 1.6 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [226, 196, 160], piso2: [216, 186, 150] });
  const durazno = [242, 198, 160], puestos = [];
  let n = 1;
  for (let f = 0; f < 2; f++) for (let i = 0; i < 5; i++) {
    const x = -6.8 + i * 3.0, z = -3.4 + f * 3.6;
    caja(E, x - .45, x + .45, 0, .35, z - 1.2, z + 1.2, [236, 232, 226], [250, 248, 244]);
    caja(E, x - .4, x + .4, .35, .45, z - .3, z + .7, durazno);
    caja(E, x - .45, x + .45, .35, .9, z - 1.25, z - 1.15, C.acero);
    puestos.push({ n: n++, nombre: `Reformer ${n - 1}`, x, z, sitios: [{ x, z: z + .2, a: Math.PI / 2, acostado: true }] });
  }
  // espejo y profe al frente
  caja(E, -8.8, 8.8, 0, 1.6, -6.45, -6.3, [200, 220, 232], [230, 240, 246]);
  const profe = persona(0, -5.5, null, 'profe'); profe.anim = t => ({ x: sin(t * .5) * 3 });
  caja(E, 3.6, 5.2, 0, 1.05, 4.6, 5.3, [250, 248, 244], durazno);
  caja(E, 4.1, 4.7, 1.05, 1.4, 4.75, 4.9, [40, 44, 56], [120, 210, 255]);
  [[-8.3, 5.8], [8.3, 5.8], [-8.3, 2], [8.3, 2], [1.6, 5.9]].forEach(([x, z]) => planta(x, z));
  const R = a.reservas({
    puestos, unidad: 'Reformer', entrada: [6.25, 7.4], grupo: [1, 1], duracion: [14, 18], reservaEn: [10, 15, 20], minLibres: 2,
    ruta: (p, s) => [[6.25, 5], [p.x + 1.5, 5], [p.x + 1.5, s.z], [s.x, s.z]],
    aro: () => ({ w: 1.6, d: 3.2 }), chipEn: p => [p.x, 1.2, p.z - 1.2], radioResalte: 1.6, kpiOcupados: 'cupos',
    nombres: ['Sara M.', 'Daniela F.', 'Isabel G.', 'Lucía P.', 'Mónica R.', 'Carolina V.', 'Juliana T.', 'Andrea B.', 'Paola C.', 'Manuela S.'],
    precio: () => 45000, chipUso: () => '', avisoLibre: .4,
    anim: (g, p, t, i) => ({ z: sin(t * 1.4 + p.n * .3) * .35 }),
    textos: {
      reserva: (r, p) => `${r.nombre} reservó cupo por WhatsApp · clase de ${hora(r.hora)} · ${p.nombre}`,
      tarde: (r, p, m) => `${r.nombre} avisó que llega ${m} min tarde · la profe ya sabe`,
      llega: (r, p) => `${r.nombre} llegó · asistencia marcada sola en ${p.nombre}`,
      pago: (r, p, v) => `${r.nombre} terminó la clase · se descontó 1 clase de su paquete`,
      libre: p => `${p.nombre} libre · cupo ofrecido a la lista de espera`
    },
    rutas: { pago: ['pq', 'pn'] },
    iniciales: { usando: [[0, 1, 9], [1, 1, 10], [2, 1, 9], [5, 1, 12], [7, 1, 11], [8, 1, 12]], reservadas: [[3, 6], [9, 8]] }
  });
  return {
    hora: 7 * 60 + 5, dia: 'Martes',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [4.4, 1.3, 4.8] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ag', t: 'Cupos', col: '#FFB547', en: [0, 1, -3.4] },
      { id: 'pq', t: 'Paquetes', col: '#F2C6A0' }, { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#F2C6A0' }],
    kpis: [['cupos', 'Reformers ocupados', '6/10'], ['esp', 'Lista de espera', 4], ['ventas', 'Cobrado hoy', 1260000, pesos], ['occ', 'Ocupación semana', '91%']],
    director: [[.85, () => R.director()],
      [.3, () => { sumar('ventas', 380000); evento('pago', `${pick(['Valeria H.', 'Natalia O.', 'Laura K.'])} compró paquete de 8 clases por link · $380.000`, { ruta: ['wa', 'pg', 'pq', 'pn'] }); }],
      [.25, () => { sumar('esp', -1); evento('wa', `${pick(['Clara M.', 'Diana P.', 'Elena R.'])} tomó el cupo de la lista de espera para mañana 7 a. m.`, { ruta: ['ag', 'ia', 'wa'] }); a.luego(8, () => sumar('esp', 1)); }]],
    inicio: [['wa', 'Recordatorio enviado a las alumnas de la clase de 7:00 a. m.'], ['llega', 'Clase de Reformer con Sara M. en curso', { bar: true }]]
  };
});
