// Inmobiliaria Cumbre en vivo: leads por WhatsApp, visitas agendadas, inmuebles y contratos.
EnVivo('inmobiliaria', a => {
  const { C, caja, prisma, E, S, terreno, plano, arbol, planta, pick, pesos, evento, sumar, sin, hora, persona } = a;
  a.limites({ x0: -10, x1: 10, z0: -7, z1: 9.2, h: 2.6 });
  terreno({ x0: -10, x1: 10, z0: -7, z1: 7.5, reja: 0 });
  const naranja = [242, 166, 90];
  plano(S, -10, 10, 1, 2.6, .01, [150, 152, 158]); plano(S, -10, 10, .8, 1, .012, [230, 230, 230]); plano(S, -10, 10, 2.6, 2.8, .012, [230, 230, 230]);
  function casa(x, z, c, tejado, pisos) {
    caja(E, x - 1.6, x + 1.6, 0, pisos * 1.1, z - 1.4, z + 1.4, c, tejado);
    caja(E, x - 1.8, x + 1.8, pisos * 1.1, pisos * 1.1 + .25, z - 1.6, z + 1.6, tejado);
    for (let p = 0; p < pisos; p++) { caja(E, x - 1.2, x - .5, .45 + p * 1.1, .9 + p * 1.1, z + 1.4, z + 1.42, [150, 200, 230]); caja(E, x + .5, x + 1.2, .45 + p * 1.1, .9 + p * 1.1, z + 1.4, z + 1.42, [150, 200, 230]); }
    caja(E, x - .3, x + .3, 0, .85, z + 1.4, z + 1.43, [120, 80, 50]);
  }
  function aviso(x, z, venta) { caja(E, x - .04, x + .04, 0, 1.3, z - .04, z + .04, [70, 74, 82]); caja(E, x - .45, x + .45, .9, 1.4, z - .03, z + .03, venta ? naranja : [94, 128, 196], [250, 250, 250]); }
  const defs = [
    { x: -6.8, z: -3.8, nombre: 'Apto Cedritos · Arriendo', c: [236, 230, 220], t: [120, 120, 126], p: 2, venta: false },
    { x: -1.6, z: -3.8, nombre: 'Casa Chía · Venta', c: [246, 240, 226], t: [180, 90, 70], p: 2, venta: true },
    { x: 3.6, z: -3.8, nombre: 'Apto Chapinero · Venta', c: [226, 232, 238], t: [90, 96, 110], p: 2, venta: true },
    { x: 7.6, z: 5.4, nombre: 'Casa Cajicá · Arriendo', c: [244, 236, 214], t: [160, 100, 70], p: 1, venta: false }
  ];
  defs.forEach(d => { casa(d.x, d.z, d.c, d.t, d.p); aviso(d.x + (d.z > 0 ? -2.1 : 2.1), d.z + (d.z > 0 ? -1.6 : 1.8), d.venta); });
  // oficina
  caja(E, -9.4, -4.4, 0, 1.4, 4.2, 6.8, [250, 248, 244], naranja); caja(E, -9.2, -4.6, .5, 1.1, 4.19, 4.21, [150, 200, 230]);
  caja(E, -8.6, -7.2, .75, .8, 5.0, 5.8, C.madera); persona(-7.9, 5.9, null, 'agente');
  [[-3.4, 5.4], [3.6, 5.4], [9.2, -4], [-9.6, -1], [9.4, -0.5]].forEach(([x, z]) => arbol(x, z, .8));
  const puestos = defs.map((d, i) => ({ n: i + 1, nombre: d.nombre, x: d.x, z: d.z, d,
    sitios: d.z > 0 ? [{ x: d.x - .6, z: d.z - 2.1, sentado: false }, { x: d.x + .2, z: d.z - 2.2, sentado: false }] : [{ x: d.x - .4, z: d.z + 2.2, sentado: false }, { x: d.x + .5, z: d.z + 2.3, sentado: false }] }));
  const R = a.reservas({
    puestos, unidad: 'Inmueble', entrada: [-6.8, 8.6], grupo: [2, 2], sentado: false, duracion: [10, 14], reservaEn: [10, 15, 20],
    ruta: (p, s) => [[-6.8, 3.8, .6], [s.x, 1.8], [s.x, s.z]],
    tipo: i => i === 0 ? 'agente' : 'cliente', aro: () => ({ w: 4, d: 3.6 }), chipEn: p => [p.x, p.d.p * 1.1 + .7, p.z], radioResalte: 2.6, kpiOcupados: 'vis',
    nombres: ['Familia Rojas', 'Laura M.', 'Andrés y Paula', 'Jorge C.', 'Natalia S.', 'Pareja Gómez'],
    precio: () => 0, chipUso: () => 'Visita en curso', chipPago: 'Interesado',
    anim: (g, p, t, i) => ({ x: sin(t * .6 + i * 2) * .5 }),
    textos: {
      reserva: (r, p) => `Visita agendada por WhatsApp: ${r.nombre} · ${p.nombre}, ${hora(r.hora)}`,
      tarde: (r, p, m) => `${r.nombre} avisó que llega ${m} min tarde · el agente fue avisado`,
      llega: (r, p) => `El agente y ${r.nombre} llegaron a la visita · ${p.nombre}`,
      pago: (r, p) => `${r.nombre} quedó interesado en ${p.nombre} · el asistente le envió la carta de intención`,
      libre: p => `${p.nombre} disponible para nuevas visitas`
    },
    rutas: { reserva: ['wa', 'ia', 'ag', 'pn'], llega: ['ag', 'pn'], pago: ['ia', 'wa', 'pn'] },
    iniciales: { usando: [[1, 2, 9]], reservadas: [[0, 8], [2, 14]] }
  });
  const lead = () => {
    sumar('lead', 1);
    const q = pick(['apto de 2 habitaciones en Cedritos para arrendar', 'casa en Chía con jardín para comprar', 'apartaestudio cerca a la universidad', 'local comercial en Chapinero']);
    evento('wa', `Lead nuevo por WhatsApp: busca ${q} · calificado por la IA y enviado al agente`, { ruta: ['wa', 'ia', 'crm', 'pn'], bar: true, botones: [['Ver el lead', b => { b.textContent = 'Lead en tu CRM ✓'; }]] });
  };
  return {
    hora: 9 * 60 + 40, dia: 'Sábado',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [-7.9, 1.4, 4.2] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'crm', t: 'CRM', col: '#F2A65A' },
      { id: 'ag', t: 'Visitas', col: '#FFB547', en: [-1.6, 2.4, -3.8] }, { id: 'pg', t: 'Contratos', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#F2A65A' }],
    kpis: [['lead', 'Leads hoy', 9], ['vis', 'Visitas en curso', '1/4'], ['inm', 'Inmuebles activos', 26], ['con', 'Contratos del mes', 3]],
    director: [[.75, () => R.director()], [.55, lead],
      [.2, () => { sumar('con', 1); evento('pago', 'Contrato de arriendo firmado digitalmente · Apto Cedritos', { ruta: ['pg', 'pn'] }); }],
      [.25, () => evento('pago', `Canon de arriendo recibido · ${pick(['Apto 302 Usaquén', 'Casa Cajicá', 'Apto 1101 Rosales'])} · ${pesos(pick([1800000, 2400000, 3100000]))}`, { ruta: ['pg', 'pn'] })]],
    inicio: [['wa', 'Lead nuevo: busca casa en Chía · visita agendada'], ['llega', 'Visita en curso · Casa Chía', { bar: true }]]
  };
});
