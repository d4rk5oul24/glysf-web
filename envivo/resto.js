// Restaurante La Brasa en vivo: reservas, pedidos desde la mesa, cocina, mesero, pagos y domicilios.
EnVivo('resto', a => {
  const { C, caja, prisma, E, planta, silla, salon, cos, sin, PI, pick, rnd, pesos, evento, sumar, luego, ir, persona, vehiculo, hora } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 8.5, h: 1.6 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5] });
  // cocina, pase y barra
  caja(E, -8.6, -1.2, 0, .95, -6.3, -5.5, C.gris, C.acero);
  caja(E, -6.2, -4.4, .95, 1.0, -6.2, -5.6, [62, 64, 70]);
  caja(E, -8.6, -7.6, 0, 2.1, -6.3, -5.4, C.acero, C.gris);
  caja(E, -8.4, -1.4, 0, 1.05, -4.0, -3.6, C.oscuro, [196, 64, 128]);
  caja(E, 3.2, 7.8, 0, 1.1, -5.4, -4.6, C.oscuro, [196, 64, 128]);
  caja(E, 3.2, 8.7, 0, 1.6, -6.4, -6.1, C.oscuro);
  for (let i = 0; i < 14; i++) prisma(E, 3.4 + i * .38, -6.2, .07, 1.6, 1.92 + (i % 3) * .06, i % 2 ? [120, 40, 70] : [70, 130, 90], null, 6);
  for (let i = 0; i < 5; i++) prisma(E, 3.8 + i, -4.1, .2, 0, .75, C.silla, [196, 64, 128], 8);
  caja(E, 7.9, 8.6, 1.1, 1.5, -5.2, -4.8, [40, 44, 56], [120, 210, 255]);
  [[-8.3, 5.8], [-6.6, 5.9], [8.3, 5.8], [8.3, -2.6], [-8.3, -2.2], [1.6, 5.9]].forEach(([x, z]) => planta(x, z));

  // mesas redondas con 4 sillas
  const MX = [-6.4, -2.9, .6, 4.1], MZ = [-1.4, 2.6], puestos = [];
  let n = 1;
  MZ.forEach((z, fila) => MX.forEach(x => {
    const sitios = [0, 1, 2, 3].map(k => { const an = PI / 4 + k * PI / 2; return { x: x + cos(an) * 1.05, z: z + sin(an) * 1.05, a: an }; });
    puestos.push({ n: n, nombre: `Mesa ${n++}`, x, z, fila, sitios });
    prisma(E, x, z, .09, 0, .72, [70, 62, 56], null, 6);
    prisma(E, x, z, .72, .72, .8, C.madera, null, 14);
    sitios.forEach(s => silla(s.x, s.z, s.a));
  }));
  const pasilloZ = .6, frente = 4.9, fondo = -3.1, der = 7.0, PUERTA = [6.25, 7.4];
  const ruta = (m, s) => {
    const lado = m.x + (s.x > m.x ? 1.75 : -1.75), r = [[6.25, 5]];
    if (m.fila === 1) r.push([lado, frente]); else r.push([der, frente], [der, pasilloZ], [lado, pasilloZ]);
    r.push([lado, s.z], [s.x, s.z]); return r;
  };
  const PLATOS = [['hamburguesas', 32000], ['picadas', 62000], ['churrascos', 48000], ['costillas BBQ', 46000], ['ensaladas', 26000]];
  let numPedido = 1289;

  // cocina y mesero
  const chef = persona(-5.3, -4.9, null, 'chef'), mesero = persona(-2.2, -3.0, null, 'mesero');
  const cola = [], listos = []; let cocinando = null, chefLibre = true, meseroLibre = true;
  const moto = vehiculo({ tipo: 'moto', x: 9.3, z: 7.9, dist: 7, globoSale: 'En camino', globoVuelve: 'Volviendo' });
  const R = a.reservas({
    puestos, unidad: 'Mesa', entrada: PUERTA, ruta, grupo: [2, 4], duracion: [10, 15], reservaEn: [10, 15, 20, 25],
    nombres: ['Laura', 'Andrés', 'Familia Rojas', 'Camila y Juan', 'Paco y amigos', 'Valentina', 'Sebastián', 'Familia Gómez', 'Mariana', 'Grupo de la oficina'],
    walkin: true, sinReserva: 'Pareja sin reserva', kpiOcupados: 'mesas',
    chipUso: p => p.espera ? (p.extra === 'cocina' ? 'En cocina' : 'Pidiendo') : (p.t < 3 ? 'Postre' : 'Comiendo'),
    precio: p => p.pedido ? p.pedido.total : 40000 * p.grupo.length,
    alUsar: p => {
      p.espera = true;
      luego(2.4, () => {
        const [plato, precio] = pick(PLATOS), k = p.grupo.length, id = numPedido++;
        p.pedido = { id, total: precio * k + 9000 * k }; p.extra = 'cocina';
        a.sumar('pedidos', 1);
        evento('mesa', `${p.nombre} pidió desde el móvil: ${k} ${plato} · enviado a cocina`, { ruta: ['ia', 'co', 'pn'], en: [p.x, 1, p.z] });
        cola.push({ tipo: 'mesa', p, id, texto: `#${id}` });
      });
    },
    dyn: (L, p) => { if (p.estado === 'usando' && !p.espera && p.grupo) p.grupo.forEach((g, i) => { const s = p.sitios[i]; prisma(L, p.x + (s.x - p.x) * .45, p.z + (s.z - p.z) * .45, .17, .8, .84, C.blanco, null, 10); }); },
    textos: {
      reserva: (r, p) => `Nueva reserva por WhatsApp: ${r.nombre}, ${r.personas} personas, ${hora(r.hora)} · ${p.nombre}`,
      pago: (r, p, v) => `${p.nombre} pidió la cuenta desde el móvil y pagó ${pesos(v)} · factura enviada`,
      libre: p => `${p.nombre} libre · el asistente ya la ofrece en WhatsApp`
    },
    iniciales: { usando: [[0, 4, 5], [3, 2, 14], [5, 3, 9]], reservadas: [[2, 6], [6, 14]] }
  });

  a.modulo({
    tick: dt => {
      if (cocinando) {
        cocinando.t -= dt;
        if (cocinando.t <= 0 && chefLibre) {
          chefLibre = false; const o = cocinando; cocinando = null;
          const slot = -7.6 + (listos.length % 6);
          ir(chef, [[slot, -4.45]], () => { o.x = slot; listos.push(o); ir(chef, [[-5.3, -4.9]], () => { chefLibre = true; }); });
        }
      } else if (cola.length && chefLibre) { cocinando = Object.assign(cola.shift(), { t: 4.2 }); ir(chef, [[-5.3, -4.9]]); }
      if (meseroLibre && listos.length) {
        const o = listos.shift(); meseroLibre = false;
        ir(mesero, [[o.x, -3.05]], () => {
          mesero.lleva = o.tipo === 'mesa' ? 'plato' : 'bolsa';
          if (o.tipo === 'mesa') {
            const p = o.p, hueco = p.x + 1.75;
            const ida = p.fila === 0 ? [[p.x, fondo], [p.x, p.z - 1.5]] : [[hueco, fondo], [hueco, pasilloZ], [p.x, pasilloZ + .25]];
            ir(mesero, ida, () => {
              mesero.lleva = null; p.espera = false; p.extra = null;
              evento('servido', `${p.nombre} servida · el asistente avisa si quieren algo más`, { ruta: ['co', 'pn'], en: [p.x, 1, p.z] });
              ir(mesero, ida.slice().reverse().slice(1).concat([[-2.2, -3.0]]), () => { meseroLibre = true; });
            });
          } else {
            ir(mesero, [[der, fondo], [der, frente], [6.25, 5], [6.6, 6.9]], () => {
              mesero.lleva = null;
              moto.viaje(6, () => evento('entregado', `Domicilio ${o.texto} entregado · el cliente calificó 5 ★`, { ruta: ['dm', 'pn'] }));
              evento('moto', `Domicilio ${o.texto} salió en moto · cliente avisado por WhatsApp`, { ruta: ['dm', 'wa'], en: [9.3, 1, 7.9] });
              ir(mesero, [[6.25, 5], [der, frente], [der, fondo], [-2.2, -3.0]], () => { meseroLibre = true; });
            });
          }
        });
      }
    },
    dyn: L => {
      listos.forEach(o => o.tipo === 'mesa' ? prisma(L, o.x, -3.8, .22, 1.05, 1.1, C.blanco, null, 10) : caja(L, o.x - .18, o.x + .18, 1.05, 1.45, -3.95, -3.65, [196, 150, 96]));
      const f = cocinando ? 1 : .25, t = a.tiempo();
      [[-5.8, -5.9], [-4.8, -5.9]].forEach(([x, z], i) => {
        const h = .1 + f * (.18 + .08 * sin(t * 18 + i * 2));
        prisma(L, x, z, .16, 1.0, 1.0 + h, [255, 140 + 60 * f, 40], [255, 220, 120], 6);
        if (cocinando) prisma(L, x, z, .28, 1.0 + h, 1.25 + h, [80, 80, 86], [110, 110, 116], 10);
      });
    },
    etiquetas: () => ({ globos: cocinando ? [{ p: [-5.3, 1.9, -5.9], texto: `Cocinando ${cocinando.texto}` }] : [] })
  });

  const domicilio = () => {
    if (cola.length + (cocinando ? 1 : 0) > 2 || moto.estado !== 'parqueado') return false;
    const [plato, precio] = pick(PLATOS), k = 1 + Math.floor(Math.random() * 3), id = numPedido++, v = precio * k + 6000;
    sumar('pedidos', 1); sumar('dom', 1); sumar('ventas', v);
    evento('wa', `Pedido a domicilio #${id} por WhatsApp: ${k} ${plato} · pagado ${pesos(v)}`, { ruta: ['wa', 'ia', 'co', 'pn'], en: [8.2, 1.5, -5] });
    cola.push({ tipo: 'domicilio', id, texto: `#${id}` });
  };

  return {
    hora: 20 * 60 + 48, dia: 'Sábado',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [8.2, 1.5, -5] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'co', t: 'Cocina', col: '#FF9F5A', en: [-5.3, 1.2, -5.9] },
      { id: 'dm', t: 'Domicilios', col: '#ff6b6b', en: [9.3, 1.2, 7.9] }, { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#FFB547' }],
    kpis: [['mesas', 'Mesas ocupadas', '3/8'], ['pedidos', 'Pedidos hoy', 86], ['ventas', 'Ventas hoy', 3870000, pesos], ['dom', 'Domicilios hoy', 41]],
    director: [[.8, () => R.director()], [.55, domicilio]],
    inicio: [['wa', 'Reserva confirmada por WhatsApp: Camila y Juan, 2 personas · Mesa 3'], ['servido', 'Mesa 1 servida: 4 hamburguesas de la casa'],
      ['tarde', 'Paco y amigos tienen reserva a las 21:02 · Mesa 7', { bar: true }]]
  };
});
