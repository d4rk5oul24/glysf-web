// Conjunto Altos del Bosque en vivo: zonas comunes reservadas por WhatsApp, portería, paquetes y cuotas.
EnVivo('admin', a => {
  const { C, caja, prisma, E, S, terreno, plano, linea, arbol, planta, pick, pesos, evento, sumar, sin, hora, persona, vehiculo, luego, kpi } = a;
  a.limites({ x0: -10, x1: 10, z0: -7.5, z1: 9.2, h: 3.4 });
  terreno({ x0: -10, x1: 10, z0: -7.5, z1: 7.5, reja: 1.4, puerta: [3.5, 6.5] });
  const ladrillo = [196, 120, 92], ladrillo2 = [180, 108, 82], azul = [142, 197, 255];
  // senderos
  plano(S, 3.5, 6.5, -1, 7.5, .01, [214, 208, 198]); plano(S, -9, 6.5, -1, .8, .01, [214, 208, 198]);
  // torres
  const torre = (x0, x1, z0, z1, pisos) => {
    caja(E, x0, x1, 0, pisos * .5, z0, z1, ladrillo, [170, 170, 170]);
    for (let p = 0; p < pisos; p++) for (let x = x0 + .4; x < x1 - .3; x += .9) {
      const y = .15 + p * .5, luz = (p * 3 + Math.round(x * 2)) % 5 === 0;
      caja(E, x, x + .5, y, y + .28, z1, z1 + .02, luz ? [255, 220, 150] : [120, 150, 180]);
    }
  };
  torre(-9, -4.6, -7, -4.4, 6); torre(-3.4, 1, -7, -4.4, 6);
  // portería
  caja(E, 6.8, 8.8, 0, 1.3, 5, 6.6, [240, 240, 236], azul); caja(E, 6.9, 8.7, .7, 1.1, 4.99, 5.01, [150, 200, 230]);
  const portero = persona(7.8, 4.6, null, 'portero');
  // zonas comunes: salón social, BBQ, cancha múltiple
  caja(E, -9, -5.4, 0, 1.4, 1.8, 4.6, [244, 238, 226], [140, 90, 60]); caja(E, -9, -5.4, 1.4, 1.6, 1.6, 4.8, [140, 90, 60]);
  caja(E, -4.4, -2.0, 0, 1.6, 2.2, 2.4, [120, 90, 70]); caja(E, -4.4, -2.0, 1.6, 1.8, 1.8, 4.6, [140, 90, 60]);
  for (const [x, z] of [[-4.3, 4.5], [-2.1, 4.5], [-4.3, 2.3], [-2.1, 2.3]]) caja(E, x - .08, x + .08, 0, 1.6, z - .08, z + .08, [120, 90, 70]);
  caja(E, -3.8, -2.6, 0, .9, 2.5, 2.9, [150, 150, 156], [70, 70, 76]);
  caja(E, -3.8, -2.6, .7, .78, 3.3, 4.2, C.madera);
  plano(S, -1, 2.8, 1.6, 6.6, .015, [90, 140, 200]); [[-1, 1.6, 2.8, 1.6], [-1, 6.6, 2.8, 6.6], [-1, 1.6, -1, 6.6], [2.8, 1.6, 2.8, 6.6], [-1, 4.1, 2.8, 4.1]].forEach(l => linea(S, l[0], l[1], l[2], l[3], .02, .06, [245, 245, 245]));
  caja(E, .85, .95, 0, 1.6, 1.5, 1.7, C.acero); caja(E, .85, .95, 0, 1.6, 6.5, 6.7, C.acero);
  const pun = [
    { n: 'S', nombre: 'Salón social', x: -7.2, z: 3.2, sitios: [[-8.2, 2.6], [-7.2, 2.6], [-6.2, 2.6], [-8.2, 3.8], [-7.2, 3.8], [-6.2, 3.8]] },
    { n: 'BBQ', nombre: 'BBQ', x: -3.2, z: 3.5, sitios: [[-3.9, 3.6], [-2.6, 3.6], [-3.9, 4.0], [-2.6, 4.0], [-3.2, 3.1]] },
    { n: 'C', nombre: 'Cancha múltiple', x: .9, z: 4.1, sitios: [[0, 3], [1.8, 3], [0, 5.2], [1.8, 5.2], [.9, 2.4], [.9, 5.8]] }
  ].map(p => Object.assign(p, { sitios: p.sitios.map(([x, z]) => ({ x, z, sentado: false })) }));
  [[9, -2], [9, 2.4], [5, -6.8], [2.4, -6.8]].forEach(([x, z]) => arbol(x, z, .9));
  const R = a.reservas({
    puestos: pun, unidad: 'Zona', entrada: [5, 8.6], grupo: [3, 6], sentado: false, duracion: [14, 20], reservaEn: [10, 15, 20],
    ruta: (p, s) => [[5, 4.6, .4], [5, .2], [s.x, .2], [s.x, s.z]],
    tipo: () => 'cliente', aro: p => p.n === 'C' ? { w: 4.2, d: 5.4, borde: .25 } : { r: 2 }, chipEn: p => [p.x, 2.2, p.z], radioResalte: 2.4, kpiOcupados: 'zon',
    nombres: ['Apto 502 · Torre 2', 'Apto 1203 · Torre 1', 'Apto 304 · Torre 2', 'Apto 801 · Torre 1', 'Apto 1104 · Torre 2', 'Apto 207 · Torre 1'],
    precio: p => p.n === 'C' ? 0 : 50000,
    chipUso: p => p.n === 'C' ? 'En uso' : 'Reunión', chipPago: 'Revisada',
    anim: (g, p, t, i) => p.n === 'C' ? { x: sin(t * 1.4 + i * 2) * .6, z: sin(t + i) * .5 } : { x: sin(t * .6 + i) * .15 },
    textos: {
      reserva: (r, p) => `${r.nombre} reservó el ${p.nombre} por WhatsApp para las ${hora(r.hora)} · depósito pagado`,
      tarde: (r, p, m) => `${r.nombre} pidió correr la reserva ${m} min · aprobado solo`,
      llega: (r, p) => `Portería: llegaron los invitados de ${r.nombre} · ${p.nombre} habilitado`,
      pago: (r, p, v) => p.n === 'C' ? `${p.nombre} liberada · ${r.nombre}` : `${p.nombre} revisado por el portero · depósito de ${pesos(v)} devuelto a ${r.nombre}`,
      libre: p => `${p.nombre} disponible de nuevo en el calendario del conjunto`
    },
    rutas: { reserva: ['wa', 'ia', 'ag', 'pn'], llega: ['pt', 'pn'], pago: ['pt', 'pg', 'pn'] },
    iniciales: { usando: [[1, 5, 12]], reservadas: [[0, 8]] }
  });
  // mensajería: llegan paquetes a portería
  const moto = vehiculo({ tipo: 'moto', x: 9.6, z: 8.2, dist: 6, fuera: true, globoVuelve: 'Mensajería', globoSale: 'Saliendo', color: [255, 197, 61] });
  let paquetes = 9; const caja2 = [];
  const paquete = () => {
    if (moto.estado !== 'fuera') return false;
    moto.traer(() => {
      const apto = pick(['502 · T2', '1203 · T1', '304 · T2', '907 · T1', '1101 · T2']);
      paquetes++; kpi('paq', paquetes);
      caja2.push(1);
      evento('paq', `Portería recibió un paquete para el apto ${apto} · aviso con foto por WhatsApp`, { ruta: ['pt', 'ia', 'wa'], en: [7.8, 1.2, 5], bar: true, botones: [['Ver portería', a.resaltar(7.8, 5.6, 1.6)]] });
      luego(2.5, () => moto.llevar());
      luego(9, () => { caja2.pop(); evento('paq', `Apto ${apto} reclamó su paquete · entrega registrada`, { ruta: ['pt', 'pn'] }); });
    });
  };
  a.modulo({ dyn: L => caja2.forEach((_, i) => a.cosa(L, 'caja', 6.6 - i * .5, 0, 5.4, [205, 160, 108])) });
  return {
    hora: 17 * 60 + 40, dia: 'Sábado',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [-5, 1.5, -4.4] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ag', t: 'Reservas', col: '#FFB547', en: [-3.2, 1.8, 3.4] },
      { id: 'pt', t: 'Portería', col: '#8EC5FF', en: [7.8, 1.3, 5.8] }, { id: 'pg', t: 'Cuotas', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#8EC5FF' }],
    kpis: [['rec', 'Recaudo del mes', '87%'], ['zon', 'Zonas en uso', '1/3'], ['paq', 'Paquetes hoy', 9], ['pqr', 'PQR abiertas', 2]],
    director: [[.7, () => R.director()], [.45, paquete],
      [.35, () => { const apto = pick(['1104 · T2', '602 · T1', '1003 · T2', '205 · T1']); evento('pago', `Apto ${apto} pagó la administración (${pesos(285000)}) · paz y salvo enviado`, { ruta: ['wa', 'pg', 'pn'] }); }],
      [.2, () => { sumar('pqr', 1); evento('wa', 'PQR por WhatsApp: luz dañada en el parqueadero · técnico agendado para mañana', { ruta: ['wa', 'ia', 'pn'] }); luego(10, () => { sumar('pqr', -1); evento('pago', 'PQR del parqueadero cerrada · foto del arreglo enviada al residente', { ruta: ['pn', 'wa'] }); }); }]],
    inicio: [['pago', 'Apto 1203 · T1 pagó la administración · paz y salvo enviado'], ['wa', 'Apto 502 · T2 reservó el BBQ para el sábado', { bar: true }]]
  };
});
