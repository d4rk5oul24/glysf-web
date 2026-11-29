// Envíos Rápidos en vivo: bodega, banda de clasificación, guías, camiones que salen y entregas confirmadas.
EnVivo('logistica', a => {
  const { C, caja, prisma, E, S, salon, plano, pick, pesos, evento, sumar, sin, hora, persona, vehiculo, luego, kpi } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 9.4, h: 2.4 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [-3, 8.8], piso: [206, 208, 212], piso2: [198, 200, 205], letrero: false });
  const azul = [127, 212, 245], cols = [[205, 160, 108], [214, 180, 130], [190, 150, 100]];
  // estanterías de bodega al fondo
  for (let i = 0; i < 3; i++) {
    const x0 = -8.4 + i * 4.2, x1 = x0 + 3.4;
    for (const z of [-6, -4.2]) {
      caja(E, x0, x1, 0, .1, z - .45, z + .45, [255, 140, 40]);
      for (const h of [.8, 1.6, 2.4]) caja(E, x0, x1, h - .08, h, z - .45, z + .45, [80, 110, 170]);
      for (const xx of [x0, x1 - .1]) caja(E, xx, xx + .1, 0, 2.4, z - .45, z + .45, [80, 110, 170]);
      for (const h of [.1, .8, 1.6]) for (let x = x0 + .2; x < x1 - .5; x += .7) caja(E, x, x + .55, h, h + .5, z - .35, z + .35, cols[Math.abs(Math.round(x * 3 + h * 5)) % 3]);
    }
  }
  // muelles de carga al frente
  plano(S, -8.8, 8.8, 4.8, 6.4, .01, [230, 196, 80]);
  for (let x = -8; x < 9; x += 1.2) plano(S, x, x + .6, 4.8, 6.4, .012, [40, 40, 44]);
  const cam1 = vehiculo({ tipo: 'camion', x: -4.4, z: 8.0, dist: -10, color: [127, 212, 245], globoSale: 'Ruta Norte', globoVuelve: 'Volviendo' });
  const cam2 = vehiculo({ tipo: 'camion', x: 1.6, z: 8.0, dist: 10, color: [127, 212, 245], globoSale: 'Ruta Sur', globoVuelve: 'Volviendo' });
  const moto = vehiculo({ tipo: 'moto', x: 6.6, z: 7.6, dist: 6, globoSale: 'Ruta Centro' });
  const rutas = new Map([[cam1, 'Ruta Norte · Camión 12'], [cam2, 'Ruta Sur · Camión 07']]);
  const L = a.produccion({
    ruta: [[-8, -2], [-1, -2], [5.5, -2], [5.5, 2.6], [-1, 2.6]], y: .85, vel: 1.6, sep: .7, cada: [.9, 1.6], max: 10,
    color: () => pick(cols), paradas: [{ i: 1, t: .8, alLlegar: it => { if (Math.random() < .3) evento('gu', `Guía #${it.g} generada · el destinatario recibió el rastreo por WhatsApp`, { ruta: ['gu', 'wa'], en: [-1, 1.2, -2] }); } }, { i: 3, t: .6 }],
    alEntrar: it => { it.g = 88000 + Math.floor(Math.random() * 9999); },
    alSalir: () => sumar('bod', 1), pila: { x: -1.8, z: 3.6 },
    despacho: { vehiculo: [cam1, cam2], cada: 6, fuera: 9,
      alSalir: (n, v) => { sumar('ruta', 1); sumar('bod', -n); evento('moto', `${rutas.get(v)} salió con ${n} paquetes · clientes avisados con hora estimada`, { ruta: ['gu', 'ia', 'wa'], en: [v.x, 1.4, v.z] }); },
      alVolver: (n, v) => { sumar('ruta', -1); sumar('ent', n); evento('entregado', `${rutas.get(v)} terminó: ${n} de ${n} entregas confirmadas con foto`, { ruta: ['gu', 'pn'] }); } }
  });
  L.dibujarBanda();
  [[-1, -1.2], [3, -1.2], [5.5, .3]].forEach(([x, z], i) => { const g = persona(x, z, null, 'operario'); g.anim = t => ({ x: sin(t * 2 + i) * .2 }); });
  persona(-6.5, 3.4, null, 'operario').anim = t => ({ x: sin(t * .5) * 1.2 });
  // oficina de despacho
  caja(E, 6.2, 8.8, 0, 1.4, 1.4, 3.6, [240, 240, 236], azul); caja(E, 6.4, 8.6, .6, 1.2, 1.39, 1.41, [150, 200, 230]);
  const novedad = () => evento('tarde', `Novedad en Ruta Centro: el cliente no estaba · reprogramado para mañana y avisado por WhatsApp`, { ruta: ['gu', 'ia', 'wa', 'pn'], bar: true, botones: [['Ver la guía', b => { b.textContent = 'Guía reprogramada ✓'; }]] });
  const moteo = () => {
    if (moto.estado !== 'parqueado') return false;
    evento('moto', 'Moto 03 salió a Ruta Centro con 4 paquetes urgentes', { ruta: ['gu', 'wa'], en: [6.6, 1.2, 7.6] });
    sumar('ruta', 1); moto.viaje(6, () => { sumar('ruta', -1); sumar('ent', 4); evento('entregado', 'Moto 03: 4 entregas urgentes confirmadas', { ruta: ['gu', 'pn'] }); });
  };
  return {
    hora: 8 * 60 + 20, dia: 'Lunes',
    nodos: [{ id: 'wa', t: 'WhatsApp', col: '#25D366' }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' }, { id: 'gu', t: 'Guías y rastreo', col: '#7FD4F5', c: 'Guías', en: [-1, 1.2, -2] },
      { id: 'pn', t: 'Tu panel', col: '#7FD4F5', en: [7.5, 1.4, 1.4] }],
    kpis: [['ent', 'Entregas hoy', 42], ['bod', 'Paquetes listos', 0], ['ruta', 'Vehículos en ruta', 0], ['at', 'A tiempo', '94%']],
    director: [[.45, moteo], [.25, novedad], [.3, () => evento('wa', `Cliente preguntó "¿dónde va mi paquete?" · el bot respondió con la ubicación en vivo`, { ruta: ['wa', 'ia', 'gu'] })]],
    ritmo: [4, 6.5],
    inicio: [['entregado', 'Ruta Norte · Camión 12 cargado anoche · 12 entregas programadas'], ['gu', '140 guías del día generadas solas desde los pedidos', { bar: true }]]
  };
});
