// Constructora Roble en vivo: obra que avanza, cuadrilla, materiales que llegan y reportes que salen solos.
EnVivo('fabrica', a => {
  const { C, caja, prisma, E, S, terreno, arbol, pick, pesos, evento, sumar, sin, persona, ir, vehiculo, luego, kpi } = a;
  a.limites({ x0: -10, x1: 10, z0: -7, z1: 9.2, h: 3.2 });
  terreno({ x0: -10, x1: 10, z0: -7, z1: 7.5, c1: [182, 156, 122], c2: [174, 148, 114], reja: 1.6, puerta: [3, 7] });
  const gris = [196, 198, 200], gris2 = [176, 178, 182], amarillo = [255, 197, 61];
  const BX0 = -5, BX1 = 3, BZ0 = -6, BZ1 = -1.5, HP = .55;
  caja(E, BX0 - .3, BX1 + .3, 0, .15, BZ0 - .3, BZ1 + .3, gris2);
  let pisos = 5, avance = 0; const MAX = 8;
  // oficina de obra (contenedor)
  caja(E, 5.4, 9.4, 0, 1.6, -6.4, -4.4, [240, 240, 236], [210, 210, 206]);
  caja(E, 5.6, 9.2, 1.0, 1.35, -4.41, -4.39, [150, 200, 230]);
  caja(E, 5.4, 9.4, 1.6, 1.75, -6.5, -4.3, amarillo);
  persona(7.4, -3.8, null, 'agente');
  // pila de material
  const PX = -7.6, PZ = 3.2; let bultos = 18;
  caja(E, PX - 1.2, PX + 1.2, 0, .1, PZ - 1, PZ + 1, [150, 120, 90]);
  // mezcladora y conos
  prisma(E, 5.6, 2, .7, .4, 1.4, [255, 140, 40], [255, 170, 80], 10); caja(E, 5.2, 6, 0, .4, 1.6, 2.4, C.oscuro);
  [[1.5, 5.8], [-1.5, 5.8], [4.5, 5.8]].forEach(([x, z]) => { prisma(E, x, z, .22, 0, .12, [255, 120, 40], null, 8); prisma(E, x, z, .12, .12, .5, [255, 120, 40], [255, 255, 255], 8); });
  arbol(-11, -4, 1); arbol(11, 3, .9); arbol(-11, 5, .9);
  // cuadrilla
  const cuadrilla = [0, 1, 2, 3].map(i => persona(PX + 1.5, PZ - 1 + i * .5, null, 'obrero'));
  const enObra = [persona(-3, -1, null, 'obrero'), persona(1, -1, null, 'obrero')];
  enObra.forEach((g, i) => { g.anim = t => ({ x: sin(t * .7 + i * 2) * 1.6 }); });
  function viaje(g, i) {
    if (bultos <= 0) { luego(2, () => viaje(g, i)); return; }
    luego(i * 1.3, () => ir(g, [[PX + 1.4, PZ + (i - 1.5) * .4, 1]], () => {
      bultos--; kpi('bul', bultos * 10); g.lleva = 'caja';
      ir(g, [[-1, 1.5], [-1 + (i - 1.5) * 1.2, -1.1, 1.2]], () => { g.lleva = null; avance += .5; ir(g, [[-1, 1.5]], () => viaje(g, 0)); });
    }));
  }
  cuadrilla.forEach(viaje);
  const camion = vehiculo({ tipo: 'camion', x: -6, z: 8.4, dist: -11, fuera: true, globoVuelve: 'Material', globoSale: 'Saliendo', color: [255, 197, 61] });
  a.modulo({
    tick: () => {
      if (avance >= 12 && pisos < MAX) {
        avance = 0; pisos++;
        const pct = Math.round(40 + pisos / MAX * 55);
        kpi('pis', `${pisos}/${MAX}`); kpi('av', `${pct}%`);
        evento('obra', `Piso ${pisos} fundido · reporte con fotos enviado al cliente por WhatsApp`, { ruta: ['ob', 'ia', 'wa', 'pn'], en: [-1, pisos * HP + .4, BZ1], bar: true, botones: [['Ver la obra', a.resaltar(-1, -3.8, 3.4)]] });
        if (pisos === MAX) luego(9, () => { pisos = 3; kpi('pis', `${pisos}/${MAX}`); evento('obra', 'Obra Calle 80 lista para acabados · arrancó Casa Los Pinos', { ruta: ['ob', 'pn'] }); });
      }
    },
    dyn: L => {
      for (let p = 0; p < pisos; p++) {
        const y = .15 + p * HP;
        caja(L, BX0, BX1, y + HP - .1, y + HP, BZ0, BZ1, gris, [212, 214, 216]);
        for (let x = BX0; x <= BX1 + .01; x += 2) for (const z of [BZ0, BZ1 - .2]) caja(L, x, x + .2, y, y + HP - .1, z, z + .2, gris2);
      }
      const y = .15 + pisos * HP, f = Math.min(1, avance / 12);
      for (let x = BX0; x <= BX0 + (BX1 - BX0) * f + .01; x += 2) for (const z of [BZ0, BZ1 - .2]) caja(L, x, x + .2, y, y + HP * .9, z, z + .2, [150, 152, 156]);
      for (let x = BX0 - .5; x <= BX1 + .5; x += 1.6) caja(L, x, x + .06, 0, y + HP, BZ1 + .3, BZ1 + .36, amarillo);
      caja(L, BX0 - .5, BX1 + .56, y + HP - .06, y + HP, BZ1 + .3, BZ1 + .5, amarillo);
      for (let i = 0; i < Math.ceil(bultos / 3); i++) { const c = i % 4, fila = Math.floor(i / 4); caja(L, PX - .9 + c * .48, PX - .5 + c * .48, fila * .3 + .1, fila * .3 + .38, PZ - .7 + (i % 2) * .5, PZ - .3 + (i % 2) * .5, [214, 210, 196], [230, 226, 214]); }
    },
    etiquetas: () => ({ chips: [{ p: [-1, .15 + pisos * HP + .9, BZ1], n: 'Obra Calle 80', texto: `Piso ${pisos + 1} · ${Math.round(Math.min(1, avance / 12) * 100)}%`, color: '#FFC53D' }], globos: [] })
  });
  const material = () => {
    if (camion.estado !== 'fuera' || bultos > 14) return false;
    evento('inv', 'Cemento por debajo del mínimo en obra · pedido de 200 bultos confirmado', { ruta: ['inv', 'ia', 'pn'] });
    luego(4, () => camion.traer(() => {
      bultos += 20; kpi('bul', bultos * 10);
      evento('inv', 'Llegaron 200 bultos de cemento · remisión firmada y cargada al panel', { ruta: ['inv', 'pn'], en: [-6, 1.5, 8.4] });
      luego(3, () => camion.llevar());
    }));
  };
  return {
    hora: 7 * 60 + 30, dia: 'Martes',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366', en: [7.4, 1.4, -4.4] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'ob', t: 'Avance de obra', col: '#FFC53D', c: 'Obra', en: [-1, 2.4, -1.5] },
      { id: 'inv', t: 'Materiales', col: '#C8F560', en: [PX, .8, PZ] }, { id: 'nm', t: 'Nómina', col: '#7FD4F5' }, { id: 'pn', t: 'Tu panel', col: '#FFC53D' }],
    kpis: [['av', 'Avance Obra Calle 80', '62%'], ['pis', 'Pisos fundidos', `5/${MAX}`], ['bul', 'Bultos en obra', 180], ['cu', 'Cuadrilla hoy', 14]],
    director: [[.45, material],
      [.3, () => evento('pago', `Nómina de la cuadrilla calculada: 14 obreros · ${pesos(9800000)} listo para pagar`, { ruta: ['nm', 'pn'] })],
      [.3, () => evento('wa', `${pick(['Pedro (maestro)', 'Luis (oficial)', 'Jhon (ayudante)'])} reportó por WhatsApp con foto: formaleta lista en el eje 3`, { ruta: ['wa', 'ia', 'ob', 'pn'], en: [-1, 1.5, -1.5] })],
      [.25, () => evento('pago', 'Alquiler de la mezcladora vence hoy · cobro y renovación enviados', { ruta: ['ia', 'pn'], en: [5.6, 1.5, 2] })],
      [.2, () => evento('obra', 'Inspección de seguridad diaria registrada · 14 de 14 con dotación', { ruta: ['ob', 'pn'] })]],
    ritmo: [3.6, 6],
    inicio: [['obra', 'Obra Calle 80: piso 5 fundido ayer · reporte enviado'], ['inv', 'Llegaron 120 varillas de 1/2" · inventario de obra actualizado', { bar: true }]]
  };
});
