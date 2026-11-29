// Complejo La Sintética en vivo: canchas de fútbol que se reservan, se cobran y se liberan solas.
EnVivo('futbol', a => {
  const { C, caja, prisma, plano, linea, E, S, terreno, planta, arbol, pick, pesos, evento, sumar, sin, cos, hora } = a;
  a.limites({ x0: -10, x1: 10, z0: -7, z1: 9, h: 1.6 });
  terreno({ x0: -10, x1: 10, z0: -7, z1: 7.5, c1: [96, 104, 112], c2: [90, 98, 106], reja: 2.2, puerta: [1.5, 4.5] });
  const verde = [70, 168, 84], verde2 = [62, 154, 76], blanco = [245, 245, 245];
  function cancha(cx, cz, w, d) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    for (let i = 0; i < 6; i++) plano(S, x0, x1, z0 + i * d / 6, z0 + (i + 1) * d / 6, .01, i % 2 ? verde : verde2);
    [[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1], [x0, cz, x1, cz]].forEach(l => linea(S, l[0], l[1], l[2], l[3], .02, .08, blanco));
    a.disco(S, cx, cz, Math.min(w, d) * .16, .021, blanco, 24); a.disco(S, cx, cz, Math.min(w, d) * .16 - .08, .022, verde, 24);
    for (const z of [z0, z1]) { // arcos
      const s = z === z0 ? -1 : 1;
      caja(E, cx - 1.1, cx - 1, 0, 1, z - .05 + s * .2, z + .05 + s * .2, blanco); caja(E, cx + 1, cx + 1.1, 0, 1, z - .05 + s * .2, z + .05 + s * .2, blanco);
      caja(E, cx - 1.1, cx + 1.1, .95, 1.05, z - .05 + s * .2, z + .05 + s * .2, blanco);
    }
  }
  const def = [{ x: -4.6, z: -.2, w: 8, d: 12.6, n: 1, nombre: 'Cancha 1 · Fútbol 8', k: 8 }, { x: 4.8, z: -3.4, w: 7.4, d: 6.2, n: 2, nombre: 'Cancha 2 · Fútbol 5', k: 6 }, { x: 4.8, z: 3.2, w: 7.4, d: 6.2, n: 3, nombre: 'Cancha 3 · Fútbol 5', k: 6 }];
  def.forEach(c => cancha(c.x, c.z, c.w, c.d));
  const puestos = def.map(c => {
    const sitios = [];
    for (let i = 0; i < c.k; i++) { const lado = i % 2 ? 1 : -1, fila = Math.floor(i / 2); sitios.push({ x: c.x + ((fila % 3) - 1) * c.w * .28, z: c.z + lado * (c.d * .14 + (fila > 2 ? c.d * .18 : 0)), sentado: false }); }
    return Object.assign({ sitios }, c);
  });
  // tribuna y caseta
  caja(E, -9.8, -6.2, 0, 1.0, 6.2, 7.2, C.oscuro, a.acc);
  caja(E, -9.5, -8.9, 1.0, 1.4, 6.4, 6.7, [40, 44, 56], [120, 210, 255]);
  a.persona(-7.6, 7.5, null, 'portero');
  [[9.4, 6.8], [-4, 6.9], [7, 6.9]].forEach(([x, z]) => planta(x, z));
  arbol(-11, -3, 1); arbol(11, 0, 1); arbol(-11, 4, .9);
  const rojo = [214, 70, 70], azul = [60, 100, 200];
  const R = a.reservas({
    puestos, unidad: 'Cancha', entrada: [3, 8.6], grupo: [6, 8], sentado: false, duracion: [14, 20], reservaEn: [10, 15, 20, 30],
    ruta: (p, s) => [[3, 6.2], [p.x, 6.2], [s.x, s.z]],
    ropa: i => i % 2 ? rojo : azul,
    aro: p => ({ w: p.w, d: p.d, borde: .3 }), radioResalte: 4, chipEn: p => [p.x, 1.6, p.z - p.d / 2], kpiOcupados: 'ocup',
    nombres: ['Los Pumas FC', 'Oficina Bavaria', 'Amigos del barrio', 'Real Cedritos', 'Los de siempre', 'Equipo de Juan', 'Torneo empresarial', 'Deportivo Norte'],
    precio: p => p.n === 1 ? 180000 : 120000,
    chipUso: p => `Jugando · ${Math.max(5, Math.round(p.t * 4))} min`,
    anim: (g, p, t, i) => ({ x: sin(t * 1.2 + i * 2.1) * p.w * .16, z: cos(t * .9 + i * 1.3) * p.d * .1 }),
    dyn: (L, p) => { if (p.estado !== 'usando') return; const t = a.tiempo(); a.cosa(L, 'balon', p.x + sin(t * 1.4 + p.n) * p.w * .3, .0, p.z + cos(t * 1.1 + p.n) * p.d * .3); },
    textos: {
      reserva: (r, p) => `${r.nombre} reservó por WhatsApp: ${p.nombre}, ${hora(r.hora)} · anticipo pagado`,
      llega: (r, p) => `${r.nombre} llegó · ${p.nombre} lista`,
      pago: (r, p, v) => `${p.nombre}: partido terminado · saldo de ${pesos(v / 2)} cobrado por link`,
      libre: p => `${p.nombre} libre · el bot la ofrece en el grupo de WhatsApp`
    },
    iniciales: { usando: [[0, 8, 12], [2, 6, 6]], reservadas: [[1, 10]] }
  });
  return {
    hora: 19 * 60 + 40, dia: 'Jueves',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [-9, 1.2, 6.6] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ag', t: 'Agenda', col: '#FFB547', en: [-4.6, 1.2, -6.5] },
      { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#5BE37D' }],
    kpis: [['ocup', 'Canchas ocupadas', '2/3'], ['res', 'Reservas hoy', 14], ['ventas', 'Ingresos hoy', 1860000, pesos], ['occ', 'Ocupación', '88%']],
    director: [[.85, () => { const ok = R.director(); if (ok) sumar('res', 1); return ok; }],
      [.3, () => evento('wa', `Recordatorio enviado al capitán de ${pick(['Los Pumas FC', 'Real Cedritos', 'Deportivo Norte'])}: "Su partido es en 1 hora"`, { ruta: ['ag', 'ia', 'wa'] })],
      [.2, () => { sumar('ventas', 12000); evento('pago', 'Venta de hidratación en la caseta · $12.000 registrada', { ruta: ['pg', 'pn'], en: [-8, 1, 6.6] }); }]],
    inicio: [['pago', 'Cancha 1: anticipo de $90.000 recibido · Oficina Bavaria'], ['wa', 'Amigos del barrio reservaron la Cancha 2 para las 8:00 p. m.', { bar: true }]]
  };
});
