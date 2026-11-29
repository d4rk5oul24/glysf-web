// Contadores Asociados en vivo: facturas que llegan y se causan solas, citas con clientes y cierres.
EnVivo('contable', a => {
  const { C, caja, prisma, E, salon, planta, silla, pick, pesos, evento, sumar, sin, hora, persona, kpi } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 8.5, h: 1.6 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [232, 236, 240], piso2: [222, 228, 234] });
  const menta = [155, 231, 196];
  const escritorio = (x, z) => { caja(E, x - .8, x + .8, .72, .78, z - .4, z + .4, C.madera); caja(E, x - .75, x - .7, 0, .72, z - .35, z + .35, C.oscuro); caja(E, x + .7, x + .75, 0, .72, z - .35, z + .35, C.oscuro); caja(E, x - .3, x + .3, .78, 1.15, z - .3, z - .25, [40, 44, 56], [120, 210, 255]); };
  // escáner / buzón de facturas y archivo
  caja(E, -8.4, -7.2, 0, 1.0, -5.8, -4.6, [210, 214, 220], [90, 96, 110]);
  caja(E, 7.6, 8.8, 0, 1.6, -6.2, -3.4, [140, 146, 156], [170, 176, 186]);
  // cadena de documentos: entra → IA → contadores → archivo
  const ruta = [[-7.8, -4], [-4.5, -4], [-1, -4], [2.5, -4], [7, -4]];
  const P = a.produccion({
    ruta, y: .8, vel: 1.4, sep: .8, cada: [1.6, 2.6], max: 6, forma: () => 'papel',
    paradas: [{ i: 1, t: 1.2, alLlegar: it => { if (Math.random() < .35) evento('fe', `Factura de ${it.prov} leída por la IA · ${pesos(it.v)} · causada a ${it.cli}`, { ruta: ['co', 'ia', 'pn'], en: [-4.5, 1, -4] }); } }, { i: 2, t: 1.6 }, { i: 3, t: 1.4 }],
    alEntrar: it => { Object.assign(it, { prov: pick(['Claro', 'Codensa', 'Éxito', 'Homecenter', 'Rappi', 'Avianca', 'Terpel']), cli: pick(['Comercial Andina', 'Clínica Sonrisa', 'Gym Fuerza', 'Ferretería Central']), v: pick([86000, 240000, 1200000, 58000, 412000]) }); },
    alSalir: (it, M) => { sumar('fac', 1); if (M.pila.length > 6) M.pila.splice(0, 3); }, pila: { x: 7.8, z: -2.6 }
  });
  P.dibujarBanda();
  [-1, 2.5].forEach((x, i) => { escritorio(x, -2.4); const g = persona(x, -1.6, null, 'oficina'); g.sentado = true; g.anim = t => ({ x: sin(t * 1.4 + i) * .1 }); silla(x, -1.6, Math.PI / 2); });
  persona(-4.5, -2.9, null, 'oficina').anim = t => ({ x: sin(t) * .3 });
  // sala de reuniones con clientes
  caja(E, -8.6, -3.4, 0, 1.3, .6, .75, [250, 250, 250], [214, 208, 198]);
  caja(E, -7.2, -4.8, .72, .8, 2.2, 3.8, C.madera); for (const z of [2.4, 3.6]) caja(E, -6.05, -5.95, 0, .72, z - .05, z + .05, C.oscuro);
  const sit = [[-7.7, 2.6, 0], [-7.7, 3.4, 0], [-4.3, 2.6, Math.PI], [-4.3, 3.4, Math.PI]];
  sit.forEach(([x, z, an]) => silla(x, z, an + Math.PI));
  const contadora = persona(-4.3, 3.0, null, 'agente'); contadora.sentado = true;
  const puestos = [{ n: 'Sala', nombre: 'Sala de reuniones', x: -6, z: 3, sitios: [{ x: -7.7, z: 2.6, a: Math.PI }, { x: -7.7, z: 3.4, a: Math.PI }] }];
  [3, 6.2].forEach((x, i) => { escritorio(x, 3.4); const g = persona(x, 4.2, null, 'oficina'); g.sentado = true; silla(x, 4.2, Math.PI / 2); });
  [[8.3, 5.8], [-8.3, 5.8], [8.3, -0.6]].forEach(([x, z]) => planta(x, z));
  const R = a.reservas({
    puestos, unidad: 'Sala', entrada: [6.25, 7.4], grupo: [1, 2], duracion: [12, 16], reservaEn: [10, 15], minLibres: 0,
    ruta: (p, s) => [[6.25, 5.2], [-3.2, 5.2], [-3.2, 1.4], [s.x, 1.4], [s.x, s.z]],
    aro: () => ({ w: 5, d: 2.4 }), chipEn: p => [p.x, 1.6, p.z], radioResalte: 2.4,
    nombres: ['Comercial Andina', 'Clínica Sonrisa', 'Gym Fuerza', 'Ferretería Central', 'Muebles Nogal'],
    precio: () => 0, chipUso: () => 'Revisando cierre', chipPago: 'Listo',
    textos: {
      reserva: (r, p) => `${r.nombre} agendó por WhatsApp la revisión del cierre · ${hora(r.hora)}`,
      llega: r => `${r.nombre} llegó a la reunión · su carpeta del mes ya está lista`,
      pago: r => `Cierre de ${r.nombre} aprobado · estados financieros enviados por correo`,
      libre: () => 'Sala de reuniones libre'
    },
    rutas: { reserva: ['wa', 'ia', 'pn'], llega: ['pn'], pago: ['ci', 'pn'] }, avisoLibre: 0,
    alTerminar: () => { const k = a.kpi; sumar('cie', 1); },
    iniciales: { reservadas: [[0, 6]] }
  });
  return {
    hora: 9 * 60 + 15, dia: 'Lunes',
    nodos: [{ id: 'co', t: 'Correo', col: '#FFB547', en: [-7.8, 1.1, -5.2] }, { id: 'wa', t: 'WhatsApp', col: '#25D366' }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF', en: [-4.5, 1.2, -4] },
      { id: 'ci', t: 'Cierres', col: '#9BE7C4', en: [7.8, 1.7, -4.8] }, { id: 'pn', t: 'Tu panel', col: '#9BE7C4' }],
    kpis: [['fac', 'Facturas leídas hoy', 64], ['cie', 'Cierres listos', 31], ['cli', 'Clientes', 48], ['al', 'Alertas DIAN', 0]],
    director: [[.5, () => R.director()],
      [.35, () => evento('wa', `${pick(['Comercial Andina', 'Gym Fuerza', 'Clínica Sonrisa'])} preguntó por WhatsApp por su IVA · el asistente envió el valor y la fecha límite`, { ruta: ['wa', 'ia', 'pn'] })],
      [.25, () => evento('ci', `Declaración de IVA de ${pick(['Ferretería Central', 'Muebles Nogal', 'Comercial Andina'])} lista para firmar`, { ruta: ['ci', 'pn'] })],
      [.2, () => evento('pago', `Honorarios de ${pick(['Clínica Sonrisa', 'Gym Fuerza'])} pagados · ${pesos(pick([850000, 1200000]))} conciliados solos`, { ruta: ['pn'] })]],
    inicio: [['fe', 'Factura de Codensa leída por la IA · causada a Comercial Andina'], ['ci', 'Cierre de Gym Fuerza listo para revisión', { bar: true }]]
  };
});
