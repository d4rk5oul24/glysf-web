// Club Pádel Norte en vivo: reservas por WhatsApp, partidos, pagos e inventario.
EnVivo('padel', a => {
  const { C, caja, prisma, plano, linea, E, S, terreno, planta, arbol, pick, rnd, pesos, evento, sumar, sin, cos, hora, vehiculo } = a;
  a.limites({ x0: -10, x1: 10, z0: -6, z1: 9, h: 1.8 });
  terreno({ x0: -10, x1: 10, z0: -6, z1: 7.5, c1: [206, 210, 214], c2: [198, 202, 207], baldosa: 2, reja: 0 });
  const azul = [50, 108, 186], azul2 = [44, 98, 172], vid = [190, 225, 240];
  const XS = [-6.4, 0, 6.4], puestos = [];
  XS.forEach((x, i) => {
    const x0 = x - 2.6, x1 = x + 2.6, z0 = -5.2, z1 = 4.4;
    plano(S, x0, x1, z0, z1, .01, i === 1 ? azul2 : azul);
    [[x0 + .05, z0, x0 + .05, z1], [x1 - .05, z0, x1 - .05, z1], [x0, z0 + .05, x1, z0 + .05], [x0, z1 - .05, x1, z1 - .05], [x0, -2.6, x1, -2.6], [x0, 1.8, x1, 1.8], [x, -2.6, x, 1.8]].forEach(l => linea(S, l[0], l[1], l[2], l[3], .02, .07, [245, 245, 245]));
    // red
    caja(E, x0 - .1, x1 + .1, 0, .5, -.42, -.38, [40, 44, 52]);
    caja(E, x0 - .15, x0 - .05, 0, .55, -.5, -.3, [70, 74, 82]); caja(E, x1 + .05, x1 + .15, 0, .55, -.5, -.3, [70, 74, 82]);
    // vidrio al fondo y a los lados (abierto al frente)
    caja(E, x0, x1, 0, 1.7, z0 - .08, z0, vid);
    caja(E, x0 - .08, x0, 0, 1.7, z0, z0 + 2, vid); caja(E, x1, x1 + .08, 0, 1.7, z0, z0 + 2, vid);
    caja(E, x0 - .04, x0, 0, 1.2, z0 + 2, z1, [70, 74, 82]); caja(E, x1, x1 + .04, 0, 1.2, z0 + 2, z1, [70, 74, 82]);
    caja(E, x0, x0 + .6, 0, 1.7, z1 - .05, z1, vid); caja(E, x1 - .6, x1, 0, 1.7, z1 - .05, z1, vid);
    for (const xx of [x0, x1]) for (const zz of [z0, z0 + 2, z1]) caja(E, xx - .07, xx + .07, 0, 1.9, zz - .07, zz + .07, [40, 44, 52]);
    const sitios = [[-1.2, -3.2], [1.2, -3.2], [-1.2, 2.4], [1.2, 2.4]].map(([dx, dz]) => ({ x: x + dx, z: dz - .4, sentado: false }));
    puestos.push({ n: i + 1, nombre: ['Cancha 1 · Panorámica', 'Cancha 2 · Cubierta', 'Cancha 3 · Clases'][i], x, z: -.4, sitios });
  });
  // recepción del club al frente
  caja(E, -9.6, -6.6, 0, 1.1, 5.6, 6.6, C.oscuro, a.acc);
  caja(E, -9.3, -8.7, 1.1, 1.5, 5.8, 6.1, [40, 44, 56], [120, 210, 255]);
  a.persona(-8, 6.9, null, 'profe');
  [[-4.8, 6.8], [4.6, 6.8], [9.4, 6.4], [9.4, -5.4], [-9.4, -5.4]].forEach(([x, z]) => planta(x, z));
  arbol(-2.2, 7.2, .8); arbol(2.2, 7.2, .8);
  const moto = vehiculo({ tipo: 'moto', x: 8.4, z: 8.6, fuera: true, dist: 6, globoVuelve: 'Proveedor', globoSale: 'Saliendo' });

  let bola = { p: 0 };
  const R = a.reservas({
    puestos, unidad: 'Cancha', entrada: [3.2, 8.5], grupo: [4, 4], sentado: false, duracion: [14, 20], reservaEn: [10, 15, 20, 30],
    ruta: (p, s) => [[3.2, 5.6], [p.x + (s.x > p.x ? 1.6 : -1.6), 5.6], [p.x + (s.x > p.x ? 1.6 : -1.6), s.z], [s.x, s.z]],
    aro: () => ({ w: 5.3, d: 9.7, borde: .35 }), radioResalte: 3.4, chipEn: p => [p.x, 2.2, -5.2], kpiOcupados: 'ocup',
    nombres: ['Andrés y amigos', 'Laura P.', 'Juan D.', 'Camila R.', 'Los del jueves', 'Sebastián M.', 'Mateo y Felipe', 'Torneo interno'],
    precio: p => p.n === 1 ? 100000 : p.n === 2 ? 90000 : 80000,
    chipUso: p => `En juego · ${Math.max(5, Math.round(p.t * 4))} min`,
    anim: (g, p, t, i) => ({ x: sin(t * 1.6 + i * 1.7) * .7, z: cos(t * 1.1 + i) * .35 }),
    dyn: (L, p) => {
      if (p.estado !== 'usando') return;
      const t = a.tiempo(), f = (sin(t * 2.2 + p.n) + 1) / 2, z = -3.6 + f * 6.4, y = .5 + Math.abs(sin(t * 4.4 + p.n)) * 1.1;
      prisma(L, p.x + sin(t * 1.3 + p.n) * 1.2, z, .1, y, y + .18, [235, 245, 90], null, 6);
    },
    textos: {
      reserva: (r, p) => `${r.nombre} reservó por WhatsApp: ${p.nombre}, ${hora(r.hora)} · anticipo pagado`,
      llega: (r, p) => `${r.nombre} llegó a la ${p.nombre} · el asistente abrió el turno`,
      pago: (r, p, v) => `Partido terminado en la ${p.nombre} · saldo ${pesos(v / 2)} cobrado por link`,
      libre: p => `${p.nombre} libre · se avisó a la lista de espera por WhatsApp`
    },
    iniciales: { usando: [[0, 4, 8], [2, 4, 16]], reservadas: [[1, 8]] }
  });
  const extras = [
    [.35, () => { evento('wa', `Recordatorio enviado: "Tu partido es en 1 hora" a ${pick(['Laura P.', 'Juan D.', 'Camila R.'])}`, { ruta: ['ag', 'ia', 'wa'] }); }],
    [.25, () => {
      if (moto.estado !== 'fuera') return false;
      evento('inv', 'Tubos de pelotas por debajo de 10 · pedido automático al proveedor', { ruta: ['inv', 'ia', 'pn'], en: [-8, 1.2, 6] });
      a.luego(5, () => moto.traer(() => { evento('inv', 'Proveedor entregó 40 tubos de pelotas · inventario actualizado', { ruta: ['inv', 'pn'], en: [8.4, 1, 8.6] }); a.luego(3, () => moto.llevar()); }));
    }],
    [.3, () => { const v = 25000 * (1 + Math.floor(Math.random() * 3)); sumar('ventas', v); evento('pago', `Clase con el profe Camilo pagada por link · ${pesos(v)}`, { ruta: ['pg', 'pn'] }); }]
  ];
  return {
    hora: 17 * 60 + 52, dia: 'Martes',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [-8, 1.2, 6] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ag', t: 'Agenda', col: '#FFB547', en: [0, 1.8, -5.2] },
      { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'inv', t: 'Inventario', col: '#C8F560' }, { id: 'pn', t: 'Tu panel', col: '#D9EE2C' }],
    kpis: [['ocup', 'Canchas ocupadas', '2/3'], ['res', 'Reservas hoy', 23], ['ventas', 'Ingresos hoy', 2340000, pesos], ['occ', 'Ocupación', '82%']],
    director: [[.85, () => { const ok = R.director(); if (ok) sumar('res', 1); return ok; }], ...extras],
    inicio: [['pago', 'Cancha 1: anticipo de $50.000 recibido · Andrés y amigos'], ['wa', 'Laura P. reservó la Cancha 3 para las 7:00 p. m.', { bar: true }]]
  };
});
