// Planta Industrial en vivo: línea de inyección, ensamble y empaque; órdenes, inventario y despachos solos.
EnVivo('manufactura', a => {
  const { C, caja, prisma, E, S, salon, plano, pick, pesos, evento, sumar, sin, abs, hora, persona, vehiculo, luego, kpi } = a;
  a.limites({ x0: -9, x1: 11.5, z0: -6.5, z1: 8.5, h: 2.4 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [176, 182, 188], piso2: [168, 174, 181] });
  const naranja = [255, 179, 71], gris = [120, 128, 140];
  plano(S, -8.6, 8.6, -.6, .6, .01, [230, 196, 80]);
  // tres máquinas a lo largo de la línea
  const maquina = (x, z, c, h) => { caja(E, x - 1.1, x + 1.1, 0, h, z - 1.6, z - .55, c, [200, 206, 214]); caja(E, x - .5, x + .5, h * .55, h * .85, z - .56, z - .5, [40, 44, 56], [120, 210, 255]); prisma(E, x + .8, z - 1.2, .08, h, h + .5, [255, 80, 70], [255, 120, 100], 6); };
  maquina(-4.5, -2.6, gris, 2.0); maquina(.5, -2.6, [90, 130, 170], 1.6); maquina(5.2, -2.6, [130, 150, 110], 1.4);
  // materia prima y producto terminado
  for (let i = 0; i < 6; i++) prisma(E, -7.8 + (i % 3) * .8, -5.2 + Math.floor(i / 3) * .8, .35, 0, 1.0, [90, 96, 110], [150, 160, 180], 10);
  caja(E, 7.2, 8.8, 0, .15, 3.4, 5.6, [150, 110, 70]);
  const camion = vehiculo({ tipo: 'camion', x: 10.6, z: 4.2, eje: 'z', dist: -12, color: naranja, globoSale: 'Despacho', globoVuelve: 'Volviendo' });
  const L = a.produccion({
    ruta: [[-8, -2], [-4.5, -2], [.5, -2], [5.2, -2], [7.6, -2], [7.6, 3]], y: .9, vel: 1.3, sep: .8, cada: [1.3, 2], max: 9,
    color: () => [150, 156, 164],
    paradas: [{ i: 1, t: 1.2, alLlegar: it => { it.c = naranja; } }, { i: 2, t: 1.2, alLlegar: it => { it.c = [214, 120, 60]; } }, { i: 3, t: 1, alLlegar: it => { it.c = [205, 160, 108]; } }],
    forma: it => it.hechas >= 3 ? 'caja' : (L2, x, y, z) => prisma(L2, x, z, .2, y, y + .25, it.c, null, 8),
    alSalir: () => { sumar('und', 120); if (Math.random() < .25) evento('lt', `Lote #${4200 + Math.floor(Math.random() * 99)} empacado: 120 unidades · etiqueta y trazabilidad generadas`, { ruta: ['lt', 'pn'], en: [7.6, 1.2, 3] }); },
    pila: { x: 7.4, z: 3.8 },
    despacho: { vehiculo: camion, cada: 6, fuera: 8,
      alSalir: n => evento('moto', `Despacho de ${n} estibas a Distribuidora Andina · remisión y factura enviadas`, { ruta: ['lt', 'ia', 'pn'], en: [10.6, 1.4, 4.2] }),
      alVolver: () => evento('entregado', 'Distribuidora Andina confirmó el recibido · cartera actualizada', { ruta: ['pn'] }) }
  });
  L.dibujarBanda();
  [-4.5, .5, 5.2].forEach((x, i) => { const g = persona(x + .2, -.9, null, 'operario'); g.anim = t => ({ x: sin(t * 2.4 + i) * .25, b: abs(sin(t * 3 + i)) * .03 }); });
  persona(-2, 3.2, null, 'agente').anim = t => ({ x: sin(t * .4) * 3 });
  caja(E, -8.8, -5.6, 0, 1.4, 3.6, 6.2, [240, 240, 236], naranja); caja(E, -8.6, -5.8, .6, 1.2, 3.59, 3.61, [150, 200, 230]);
  let mp = 72;
  a.modulo({ tick: () => {} });
  return {
    hora: 6 * 60 + 15, dia: 'Martes',
    nodos: [{ id: 'erp', t: 'ERP y pedidos', col: '#FFB547', c: 'ERP', en: [-7.2, 1.4, 3.6] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'mq', t: 'Máquinas', col: '#ff6b6b', en: [.5, 2, -2.6] },
      { id: 'lt', t: 'Lotes', col: '#C8F560', en: [7.6, 1.2, -2] }, { id: 'pn', t: 'Tu panel', col: '#FFB347' }],
    kpis: [['und', 'Unidades hoy', 4720], ['ef', 'Eficiencia', '91%'], ['def', 'Defectuosas', '0,9%'], ['mp', 'Materia prima', '72%']],
    director: [
      [.35, () => evento('erp', `Orden de producción #${7700 + Math.floor(Math.random() * 99)} recibida del ERP · programada en la Línea 1`, { ruta: ['erp', 'ia', 'mq'] })],
      [.3, () => { mp -= 6; kpi('mp', `${mp}%`); if (mp < 50) { evento('inv', 'Resina PP por debajo del 50% · orden de compra enviada al proveedor', { ruta: ['ia', 'erp', 'pn'], en: [-7, 1, -4.8] }); mp = 92; luego(6, () => kpi('mp', `${mp}%`)); } }],
      [.25, () => evento('tarde', 'Máquina 2 subió de temperatura · mantenimiento preventivo agendado para el cambio de turno', { ruta: ['mq', 'ia', 'pn'], en: [.5, 2, -2.6], bar: true, botones: [['Ver la máquina', a.resaltar(.5, -2.6, 1.8)]] })],
      [.2, () => evento('lt', 'Inspección de calidad: muestra del lote aprobada · 0 defectos', { ruta: ['lt', 'pn'] })]],
    ritmo: [4, 6.5],
    inicio: [['erp', 'Turno 1 arrancó · 3 órdenes de producción en cola'], ['lt', 'Lote #4188 empacado: 120 unidades', { bar: true }]]
  };
});
