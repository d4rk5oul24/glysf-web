// Muebles Nogal en vivo: clientes en el showroom, cotizaciones por WhatsApp, taller y entregas en camión.
EnVivo('muebleria', a => {
  const { C, caja, prisma, E, salon, planta, pick, pesos, evento, sumar, sin, hora, persona, vehiculo, luego } = a;
  a.limites({ x0: -9, x1: 12, z0: -6.5, z1: 9.2, h: 1.8 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [236, 228, 216], piso2: [228, 218, 204] });
  const nogal = [150, 100, 64], tela = [232, 185, 138], tela2 = [120, 130, 150];
  // showroom (adelante): sofás, comedor, cama
  const sofa = (x, z, c) => { caja(E, x - 1.1, x + 1.1, 0, .45, z - .45, z + .45, c); caja(E, x - 1.1, x + 1.1, .45, .95, z - .45, z - .25, c); caja(E, x - 1.1, x - .9, .45, .7, z - .45, z + .45, c); caja(E, x + .9, x + 1.1, .45, .7, z - .45, z + .45, c); };
  sofa(-6.5, 4.2, tela); sofa(-6.5, 1.4, tela2);
  caja(E, -3.4, -1.4, .7, .78, 1.8, 3.4, nogal); for (const [x, z] of [[-3.3, 1.9], [-1.5, 1.9], [-3.3, 3.3], [-1.5, 3.3]]) caja(E, x - .05, x + .05, 0, .7, z - .05, z + .05, nogal);
  caja(E, .4, 2.6, 0, .45, 1.4, 3.8, nogal); caja(E, .5, 2.5, .45, .6, 1.5, 3.7, [246, 244, 240]); caja(E, .4, 2.6, .45, 1.1, 1.4, 1.55, nogal);
  const puestos = [{ x: -6.5, z: 4.3, nombre: 'Sofá Oslo' }, { x: -6.5, z: 1.5, nombre: 'Sofá Nórdico' }, { x: -2.4, z: 2.6, nombre: 'Comedor Roble' }, { x: 1.5, z: 2.4, nombre: 'Cama King' }]
    .map((p, i) => Object.assign({ n: i + 1, sitios: [{ x: p.x, z: p.z, a: -Math.PI / 2 }] }, p));
  persona(4, 3.4, null, 'agente').anim = t => ({ x: sin(t * .5) * 1.2 });
  caja(E, 4.6, 7.6, 0, 1.05, 4.4, 5.1, C.oscuro, tela); caja(E, 5.8, 6.4, 1.05, 1.4, 4.55, 4.7, [40, 44, 56], [120, 210, 255]);
  // muro del taller
  caja(E, -9, 4.5, 0, 1.2, -1.15, -1, [250, 248, 244], [214, 208, 198]);
  // taller (atrás): banda de trabajo con bancos
  const camion = vehiculo({ tipo: 'camion', x: 10.8, z: -3.6, eje: 'z', dist: -10, globoSale: 'Entregando', globoVuelve: 'Volviendo', color: [150, 100, 64] });
  caja(E, 9, 9.2, 0, 2.4, -6.5, -2, [70, 74, 82]);
  const forma = it => (L, x, y, z) => {
    const f = it.hechas;
    if (f === 0) caja(L, x - .5, x + .5, y, y + .12, z - .3, z + .3, [214, 180, 130]);
    else if (f === 1) { caja(L, x - .5, x + .5, y, y + .4, z - .3, z + .3, nogal); }
    else { caja(L, x - .55, x + .55, y, y + .45, z - .35, z + .35, it.c); caja(L, x - .55, x + .55, y + .45, y + .8, z - .35, z - .2, it.c); }
  };
  const L = a.produccion({
    ruta: [[-7.8, -3.6], [-2, -3.6], [3, -3.6], [5.6, -3.6]], y: .85, vel: .9, sep: 1.4, max: 4, cada: null,
    paradas: [{ i: 1, t: 3 }, { i: 2, t: 3 }], forma, color: () => pick([tela, tela2, [196, 120, 110]]),
    pila: { x: 5.9, z: -5.6 },
    alSalir: it => evento('taller', `${it.nombre} terminado en el taller · listo para despacho`, { ruta: ['tl', 'pn'], en: [5.6, 1.2, -3.6] }),
    despacho: { vehiculo: camion, cada: 2, fuera: 7,
      alSalir: n => evento('moto', `Camión salió con ${n} entregas · los clientes recibieron la hora estimada por WhatsApp`, { ruta: ['tl', 'ia', 'wa'], en: [10.8, 1.2, -3.6] }),
      alVolver: n => evento('entregado', `${n} entregas confirmadas con foto y firma · saldos cobrados`, { ruta: ['pg', 'pn'] }) }
  });
  L.dibujarBanda();
  [-2, 3].forEach((x, i) => { const g = persona(x, -2.7, null, 'operario'); g.anim = t => ({ x: sin(t * 2 + i) * .25 }); });
  [[-8.3, 5.8], [8.3, 5.8], [8.3, 1.4]].forEach(([x, z]) => planta(x, z));
  let ped = 2044;
  const R = a.reservas({
    puestos, unidad: 'Mueble', entrada: [6.25, 7.4], grupo: [1, 1], duracion: [8, 12], walkin: true, reservar: false, tardes: false, minLibres: 0, chipsLibres: false,
    ruta: (p, s) => [[6.25, 5.6], [s.x, 5.6], [s.x, s.z]],
    aro: () => ({ r: 1.4 }), chipEn: p => [p.x, 1.5, p.z], radioResalte: 1.6, avisoLibre: 0,
    precio: p => ({ 'Sofá Oslo': 1200000, 'Sofá Nórdico': 980000, 'Comedor Roble': 2400000, 'Cama King': 1650000 })[p.nombre] * .5,
    chipUso: () => 'Mirando', chipPago: 'Anticipo',
    textos: { llega: (r, p) => `Cliente mirando el ${p.nombre} en el showroom`, pago: (r, p, v) => `Pedido #${ped} · ${p.nombre}: anticipo de ${pesos(v)} recibido · enviado al taller` },
    rutas: { llega: ['pn'], pago: ['pg', 'tl', 'pn'] },
    alTerminar: p => { L.nuevo({ nombre: `Pedido #${ped++} · ${p.nombre}` }); sumar('ped', 1); },
    iniciales: { usando: [[0, 1, 5]] }
  });
  L.nuevo({ nombre: 'Pedido #2041 · Sofá Oslo' }); luego(3, () => L.nuevo({ nombre: 'Pedido #2042 · Comedor' }));
  const cotiza = () => {
    const m = pick(['sofá en L', 'comedor de 6 puestos', 'cama doble con cajones', 'biblioteca a la medida']);
    evento('wa', `Cotización por WhatsApp: ${m} · el asistente envió fotos, medidas y precio`, { ruta: ['wa', 'ia', 'pn'] });
  };
  return {
    hora: 11 * 60, dia: 'Sábado',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [6.1, 1.3, 4.6] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'tl', t: 'Taller', col: '#E8B98A', en: [-2, 1.2, -3.6] },
      { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#E8B98A' }],
    kpis: [['ventas', 'Ventas hoy', 8420000, pesos], ['ped', 'Pedidos en taller', 3], ['cot', 'Cotizaciones hoy', 12], ['ent', 'Entregas a tiempo', '96%']],
    director: [[.75, () => R.director()], [.5, () => { sumar('cot', 1); cotiza(); }]],
    inicio: [['pago', 'Pedido #2043 · Cama King: anticipo recibido'], ['taller', 'Pedido #2041 · Sofá Oslo en tapizado', { bar: true }]]
  };
});
