// Club Vóley Altamira en vivo: cancha principal, escuela y vóley playa con turnos y pagos solos.
EnVivo('voley', a => {
  const { C, caja, prisma, plano, linea, E, S, terreno, planta, arbol, pick, pesos, evento, sumar, sin, cos, hora } = a;
  a.limites({ x0: -10, x1: 10, z0: -6.5, z1: 9, h: 1.8 });
  terreno({ x0: -10, x1: 10, z0: -6.5, z1: 7.5, c1: [214, 206, 192], c2: [206, 198, 184], reja: 0 });
  const madera = [214, 150, 92], arena = [232, 208, 156], blanco = [245, 245, 245];
  const def = [{ x: -6.4, nombre: 'Cancha principal', piso: madera }, { x: 0, nombre: 'Escuela infantil', piso: [72, 130, 196] }, { x: 6.4, nombre: 'Vóley playa', piso: arena }];
  const puestos = def.map((c, i) => {
    const x0 = c.x - 2.5, x1 = c.x + 2.5, z0 = -5.4, z1 = 4.6;
    plano(S, x0 - .5, x1 + .5, z0 - .5, z1 + .5, .005, i === 2 ? [222, 198, 146] : [200, 120, 80]);
    plano(S, x0, x1, z0, z1, .01, c.piso);
    [[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1], [x0, -2.1, x1, -2.1], [x0, 1.3, x1, 1.3]].forEach(l => linea(S, l[0], l[1], l[2], l[3], .02, .07, blanco));
    caja(E, x0 - .4, x0 - .3, 0, 1.6, -.45, -.35, [60, 64, 72]); caja(E, x1 + .3, x1 + .4, 0, 1.6, -.45, -.35, [60, 64, 72]);
    caja(E, x0 - .3, x1 + .3, 1.05, 1.5, -.42, -.38, [30, 32, 38]);
    caja(E, x0 - .3, x1 + .3, 1.48, 1.55, -.43, -.37, blanco);
    const sitios = [];
    for (let k = 0; k < 6; k++) { const lado = k < 3 ? -1 : 1, j = k % 3; sitios.push({ x: c.x + (j - 1) * 1.5, z: -.4 + lado * (j === 1 ? 3.2 : 1.6), sentado: false }); }
    return { n: i + 1, nombre: c.nombre, x: c.x, z: -.4, sitios };
  });
  caja(E, -9.8, -6.8, 0, 1.0, 6.2, 7.1, C.oscuro, a.acc);
  caja(E, -9.5, -8.9, 1.0, 1.4, 6.4, 6.7, [40, 44, 56], [120, 210, 255]);
  a.persona(-8.2, 7.4, null, 'profe');
  [[9.4, 6.8], [3.4, 6.9], [-3.4, 6.9]].forEach(([x, z]) => planta(x, z));
  arbol(-11, -2, 1); arbol(11, 1, 1);
  const R = a.reservas({
    puestos, unidad: 'Cancha', entrada: [5, 8.6], grupo: [4, 6], sentado: false, duracion: [14, 20], reservaEn: [10, 15, 20, 30],
    ruta: (p, s) => [[5, 6.2], [p.x + 3.2, 6.2], [p.x + 3.2, s.z], [s.x, s.z]],
    ropa: (i, p) => p.n === 2 ? [255, 159, 90] : i < 3 ? [60, 100, 200] : [214, 70, 70],
    aro: () => ({ w: 5, d: 10, borde: .3 }), radioResalte: 3.6, chipEn: p => [p.x, 2, -5.6], kpiOcupados: 'ocup',
    nombres: ['Selección Altamira', 'Escuela sub-12', 'Las Panteras', 'Club Norte', 'Amigos de la U', 'Equipo mixto'],
    precio: p => p.n === 2 ? 0 : 70000,
    chipUso: p => p.n === 2 ? 'Clase en curso' : `Partido · ${Math.max(5, Math.round(p.t * 4))} min`,
    anim: (g, p, t, i) => ({ x: sin(t * 1.5 + i * 1.9) * .45, b: Math.max(0, sin(t * 3 + i * 2)) * .25 }),
    dyn: (L, p) => {
      if (p.estado !== 'usando') return;
      const t = a.tiempo(), f = (sin(t * 1.6 + p.n) + 1) / 2, z = -3.6 + f * 6.4, y = .9 + Math.sin(f * Math.PI) * 1.6;
      prisma(L, p.x + sin(t * .9 + p.n) * 1.2, z, .14, y, y + .26, [250, 230, 90], [70, 120, 220], 8);
    },
    textos: {
      reserva: (r, p) => `${r.nombre} reservó por WhatsApp la ${p.nombre} a las ${hora(r.hora)}`,
      llega: (r, p) => p.n === 2 ? 'Llegaron los alumnos de la escuela · asistencia registrada sola' : `${r.nombre} llegó a la ${p.nombre}`,
      pago: (r, p, v) => p.n === 2 ? 'Clase terminada · los papás recibieron el resumen por WhatsApp' : `${p.nombre}: turno pagado por link · ${pesos(v)}`,
      libre: p => `${p.nombre} libre · el asistente la ofrece por WhatsApp`
    },
    iniciales: { usando: [[1, 6, 10], [2, 4, 15]], reservadas: [[0, 8]] }
  });
  return {
    hora: 18 * 60 + 10, dia: 'Miércoles',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [-9, 1.2, 6.6] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ag', t: 'Horarios', col: '#FFB547', en: [0, 1.6, -5.6] },
      { id: 'pg', t: 'Mensualidades', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#FF9F5A' }],
    kpis: [['ocup', 'Canchas en uso', '2/3'], ['al', 'Alumnos activos', 42], ['ventas', 'Cobrado hoy', 980000, pesos], ['occ', 'Ocupación', '76%']],
    director: [[.85, () => R.director()],
      [.35, () => { sumar('ventas', 120000); sumar('al', 0); evento('pago', `Mensualidad de ${pick(['Sofía (sub-12)', 'Tomás (sub-14)', 'Valeria (sub-12)'])} pagada por link · $120.000`, { ruta: ['pg', 'pn'] }); }],
      [.25, () => evento('wa', 'Recordatorio de entrenamiento enviado a 18 alumnos y sus papás', { ruta: ['ag', 'ia', 'wa'] })]],
    inicio: [['pago', 'Mensualidad de Martina (sub-14) pagada · $120.000'], ['wa', 'La escuela sub-12 entra a las 6:00 p. m. · asistencia lista', { bar: true }]]
  };
});
