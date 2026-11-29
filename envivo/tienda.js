// Ferretería Central en vivo: ventas en caja, pedidos por WhatsApp a domicilio, inventario y proveedores.
EnVivo('tienda', a => {
  const { C, caja, prisma, E, salon, planta, pick, pesos, evento, sumar, sin, hora, persona, ir, vehiculo, luego } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 9.2, h: 2 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [222, 224, 226], piso2: [212, 214, 217] });
  const verde = [200, 245, 96], cols = [[214, 96, 78], [94, 128, 196], [200, 245, 96], [255, 197, 61], [150, 156, 164], [86, 162, 140]];
  function estante(x0, x1, z) {
    caja(E, x0, x1, 0, .08, z - .4, z + .4, [70, 74, 82]);
    for (const h of [.6, 1.2, 1.8]) caja(E, x0, x1, h - .05, h, z - .4, z + .4, [120, 126, 136]);
    caja(E, x0, x0 + .08, 0, 1.85, z - .4, z + .4, [70, 74, 82]); caja(E, x1 - .08, x1, 0, 1.85, z - .4, z + .4, [70, 74, 82]);
    let k = 0;
    for (const h of [.08, .6, 1.2]) for (let x = x0 + .2; x < x1 - .4; x += .55) { const c = cols[Math.abs(k++ * 7 + Math.round(x * 3)) % cols.length]; caja(E, x, x + .42, h, h + .38, z - .3, z + .3, c); }
  }
  const filas = [-4.2, -1.4, 1.4];
  filas.forEach(z => { estante(-8, -3.2, z); estante(-2.2, 2.6, z); });
  estante(-8, 2.6, -6);
  // caja registradora y mostrador de despachos
  caja(E, 4.2, 7.6, 0, 1.05, 3.2, 3.9, C.oscuro, verde);
  caja(E, 6.6, 7.2, 1.05, 1.4, 3.35, 3.5, [40, 44, 56], [120, 210, 255]);
  persona(5.9, 2.6, null, 'operario');
  caja(E, 4.6, 8.4, 0, .95, -3.6, -2.8, C.madera, [236, 214, 178]);
  for (let i = 0; i < 4; i++) caja(E, 6.0 + i * .5, 6.4 + i * .5, 0, .4 + (i % 2) * .35, -5.8, -5.2, C.caja, [222, 184, 136]);
  [[-8.3, 5.8], [8.3, 5.8], [8.3, .3]].forEach(([x, z]) => planta(x, z));
  const spots = [];
  filas.forEach(z => [-5.6, .2].forEach(x => spots.push({ x, z: z + 1.4 })));
  const puestos = spots.map((s, i) => ({ n: i + 1, nombre: `Pasillo ${Math.floor(i / 2) + 1}`, x: s.x, z: s.z, sitios: [{ x: s.x, z: s.z, sentado: false }] }));
  const PROD = [['bultos de cemento', 32000], ['galones de pintura', 68000], ['tubos PVC', 18000], ['cajas de tornillos', 12000], ['brochas', 9000], ['taladro', 189000]];
  const R = a.reservas({
    puestos, unidad: 'Pasillo', entrada: [6.25, 7.4], grupo: [1, 1], duracion: [7, 11], walkin: true, reservar: false, tardes: false, minLibres: 0, chipsLibres: false,
    ruta: (p, s) => [[6.25, 5], [3.2, 4.6], [3.2, s.z], [s.x, s.z]],
    aro: () => ({ r: .8 }), chipEn: p => [p.x, 2, p.z], radioResalte: 1.2, avisoLibre: 0,
    anim: (g, p, t) => ({ x: sin(t * .7 + p.n) * .8 }),
    precio: () => pick([42000, 68000, 125000, 18000, 236000]), chipUso: () => 'Comprando',
    textos: { llega: (r, p) => `Cliente en la tienda · ${p.nombre}`, pago: (r, p, v) => `Venta en caja por ${pesos(v)} · factura electrónica enviada al correo` },
    rutas: { llega: ['pn'], pago: ['fe', 'inv', 'pn'] },
    iniciales: { usando: [[0, 1, 4], [3, 1, 7]] }
  });
  // pedidos por WhatsApp: el auxiliar arma el pedido y sale la moto
  const aux = persona(5.4, -2.4, null, 'operario');
  const moto = vehiculo({ tipo: 'moto', x: 9.4, z: 7.9, dist: 7 });
  const camion = vehiculo({ tipo: 'camion', x: -5.5, z: 8.4, dist: -10, fuera: true, globoVuelve: 'Proveedor', globoSale: 'Saliendo' });
  const cola = []; let auxLibre = true, num = 1046;
  a.modulo({
    tick: () => {
      a.kpi('ent', a.gente.filter(g => g.tipo === 'cliente' && !g.oculto).length);
      if (!auxLibre || !cola.length || moto.estado !== 'parqueado') return;
      const o = cola.shift(); auxLibre = false;
      const z = pick(filas) + 1.2, x = pick([-5, -.5]);
      ir(aux, [[3.2, -2.4], [3.2, z], [x, z, 1.2]], () => {
        aux.lleva = 'bolsa';
        ir(aux, [[3.2, z], [3.2, -2.4], [6, -2.4, 1]], () => {
          ir(aux, [[3.2, -2.4], [3.2, 4.6], [6.25, 5], [6.8, 6.9]], () => {
            aux.lleva = null;
            evento('moto', `Pedido #${o} salió a domicilio · el cliente recibió la guía por WhatsApp`, { ruta: ['dm', 'wa'], en: [9.4, 1, 7.9] });
            moto.viaje(6, () => evento('entregado', `Pedido #${o} entregado · pago contraentrega registrado`, { ruta: ['dm', 'pn'] }));
            ir(aux, [[6.25, 5], [3.2, 4.6], [3.2, -2.4], [5.4, -2.4]], () => { auxLibre = true; });
          });
        });
      });
    },
    etiquetas: () => ({ globos: auxLibre ? [] : [{ p: [aux.x, 2.2, aux.z], texto: 'Armando pedido' }] })
  });
  const pedido = () => {
    if (cola.length > 1) return false;
    const [p, v] = pick(PROD), k = 1 + Math.floor(Math.random() * 6), id = num++;
    cola.push(id); sumar('ped', 1); sumar('ventas', v * k);
    evento('wa', `Pedido #${id} por WhatsApp: ${k} ${p} · cotizado y pagado por link ${pesos(v * k)}`, { ruta: ['wa', 'ia', 'inv', 'pn'] });
  };
  const proveedor = () => {
    if (camion.estado !== 'fuera') return false;
    const p = pick(['bultos de cemento', 'galones de pintura blanca', 'tubos PVC de 1/2"']);
    evento('inv', `Stock bajo de ${p} · orden de compra enviada al proveedor`, { ruta: ['inv', 'ia', 'pn'] });
    luego(4, () => camion.traer(() => { evento('inv', `Llegó el proveedor: 60 ${p} · inventario actualizado solo`, { ruta: ['inv', 'pn'], en: [-5.5, 1.5, 8.4] }); luego(3.5, () => camion.llevar()); }));
  };
  return {
    hora: 10 * 60 + 30, dia: 'Sábado',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [6.9, 1.3, 3.4] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'inv', t: 'Inventario', col: '#C8F560', en: [-2.7, 1.9, -4.2] },
      { id: 'fe', t: 'Factura electrónica', col: '#FFB547', c: 'Facturas' }, { id: 'dm', t: 'Domicilios', col: '#ff6b6b', en: [9.4, 1.2, 7.9] }, { id: 'pn', t: 'Tu panel', col: '#C8F560' }],
    kpis: [['ventas', 'Ventas hoy', 6420000, pesos], ['ped', 'Pedidos por WhatsApp', 38], ['ent', 'En la tienda', '2'], ['al', 'Alertas de stock', 1]],
    director: [[.7, () => R.director()], [.6, pedido], [.25, proveedor]],
    inicio: [['wa', 'Pedido #1045 por WhatsApp: 4 galones de pintura · pagado'], ['inv', 'Brochas de 3" por debajo del mínimo · orden enviada', { bar: true }]]
  };
});
