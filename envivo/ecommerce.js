// Tienda Nube en vivo: ventas online, carritos recuperados por WhatsApp, empaque y envíos.
EnVivo('ecommerce', a => {
  const { C, caja, prisma, E, salon, planta, pick, pesos, evento, sumar, sin, hora, persona, vehiculo } = a;
  a.limites({ x0: -9, x1: 9, z0: -6.5, z1: 9.2, h: 2 });
  salon({ x0: -9, x1: 9, z0: -6.5, z1: 6.5, puerta: [5, 7.5], piso: [246, 238, 244], piso2: [238, 228, 236] });
  const rosa = [255, 159, 208], cols = [[255, 159, 208], [127, 212, 245], [200, 245, 96], [255, 197, 61], [180, 150, 230]];
  // estantes de producto
  for (let i = 0; i < 4; i++) {
    const x0 = -8.4 + i * 3.2, x1 = x0 + 2.6;
    caja(E, x0, x1, 0, .08, -6.2, -5.4, [90, 90, 100]);
    for (const h of [.7, 1.4]) caja(E, x0, x1, h - .06, h, -6.2, -5.4, [140, 140, 150]);
    for (const h of [.08, .7, 1.4]) for (let x = x0 + .15; x < x1 - .4; x += .5) caja(E, x, x + .38, h, h + .4, -6.1, -5.5, cols[Math.abs(Math.round(x * 2 + h * 3)) % cols.length]);
  }
  // pantalla gigante de la tienda online
  caja(E, -8.8, -4.4, 0, .2, 4.4, 5.4, C.oscuro); caja(E, -8.6, -4.6, .2, 2.4, 4.8, 4.95, [30, 32, 40]);
  caja(E, -8.4, -4.8, .4, 2.2, 4.79, 4.8, [250, 250, 252]); caja(E, -8.4, -4.8, 1.6, 2.2, 4.78, 4.79, rosa);
  for (let k = 0; k < 3; k++) caja(E, -8.2 + k * 1.15, -7.3 + k * 1.15, .6, 1.4, 4.77, 4.78, cols[k + 1]);
  const moto = vehiculo({ tipo: 'moto', x: 9.4, z: 7.9, dist: 7, color: rosa });
  const van = vehiculo({ tipo: 'van', x: -6, z: 8.3, dist: -10, color: rosa, globoSale: 'Envíos nacionales' });
  let num = 2046;
  const L = a.produccion({
    ruta: [[-7.5, -3.8], [-2, -3.8], [3, -3.8], [3, 1.6], [6.6, 1.6]], y: .85, vel: 1.4, sep: .8, cada: null, max: 8,
    color: () => pick(cols),
    paradas: [{ i: 1, t: 1.2 }, { i: 2, t: 1.4, alLlegar: it => { it.empacado = true; } }],
    forma: it => it.empacado ? 'caja' : 'bolsa',
    alSalir: () => {}, pila: { x: 6.2, z: 2.4 },
    despacho: { vehiculo: [moto, van], cada: 3, fuera: 7,
      alSalir: (n, v) => evento('moto', `${n} pedidos salieron ${v === moto ? 'en moto (entrega hoy)' : 'con la transportadora'} · guías enviadas por WhatsApp`, { ruta: ['en', 'wa'], en: [v.x, 1.2, v.z] }),
      alVolver: n => { sumar('ent', n); evento('entregado', `${n} pedidos entregados · se pidió reseña a cada cliente`, { ruta: ['en', 'pn'] }); } }
  });
  L.dibujarBanda();
  [[-2, -3], [3, -3]].forEach(([x, z], i) => { const g = persona(x, z, null, 'operario'); g.anim = t => ({ x: sin(t * 2 + i) * .25 }); });
  caja(E, 2.2, 3.8, 0, .9, -3.2, -2.6, C.madera);
  [[8.3, 5.8], [-3.4, 5.8], [8.3, -5.8]].forEach(([x, z]) => planta(x, z));
  const venta = () => {
    if (L.items.length > 5) return false;
    const id = num++, v = pick([89000, 145000, 232000, 64000, 310000]), p = pick(['vestido de lino', 'tenis blancos', 'bolso de cuero', 'set de skincare', 'reloj']);
    sumar('ventas', v); sumar('ped', 1);
    evento('pago', `Venta online #${id}: ${p} · ${pesos(v)} · pago aprobado y orden enviada a bodega`, { ruta: ['tn', 'pg', 'ia', 'pn'], en: [-6.6, 1.8, 4.8] });
    L.nuevo({ id });
  };
  const carrito = () => {
    sumar('car', 1);
    const v = pick([120000, 76000, 198000]);
    evento('wa', `Carrito abandonado de ${pick(['Laura', 'Mateo', 'Sara', 'Felipe'])} recuperado por WhatsApp con un cupón · ${pesos(v)}`, { ruta: ['tn', 'ia', 'wa', 'pn'], bar: true, botones: [['Ver el mensaje', b => { b.textContent = 'Cupón del 10% enviado ✓'; }]] });
    a.luego(3, () => { sumar('ventas', v); L.nuevo({}); });
  };
  L.nuevo({}); a.luego(2, () => L.nuevo({}));
  return {
    hora: 11 * 60 + 30, dia: 'Viernes',
    nodos: [{ id: 'tn', t: 'Tienda online', col: '#FF9FD0', c: 'Tienda', en: [-6.6, 1.8, 4.8] }, { id: 'pg', t: 'Pagos', col: '#7FD4F5' }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' },
      { id: 'wa', t: 'WhatsApp', col: '#25D366' }, { id: 'en', t: 'Envíos', col: '#ff6b6b', en: [6.4, 1.4, 2] }, { id: 'pn', t: 'Tu panel', col: '#FF9FD0' }],
    kpis: [['ventas', 'Ventas hoy', 5230000, pesos], ['ped', 'Pedidos hoy', 63], ['car', 'Carritos recuperados', 9], ['ent', 'Entregados hoy', 41]],
    director: [[.8, venta], [.35, carrito], [.25, () => evento('wa', 'Cliente preguntó por tallas por Instagram · el asistente respondió y envió el link de compra', { ruta: ['ia', 'wa'] })]],
    inicio: [['pago', 'Venta online #2045: bolso de cuero · pago aprobado'], ['wa', 'Carrito abandonado recuperado por WhatsApp · $76.000', { bar: true }]]
  };
});
