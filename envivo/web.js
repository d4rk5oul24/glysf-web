// Página web en vivo: visitantes que llegan, el chatbot que atiende y los contactos que caen al panel.
EnVivo('web', a => {
  const { C, caja, prisma, E, S, terreno, plano, arbol, planta, pick, pesos, evento, sumar, sin, hora, persona } = a;
  a.limites({ x0: -10, x1: 10, z0: -5, z1: 9, h: 6.2 });
  a.camara({ pitch: .55, yaw: -.22, yawRetrato: -.12 });
  terreno({ x0: -10, x1: 10, z0: -7, z1: 7.5, c1: [222, 228, 240], c2: [214, 220, 234], reja: 0 });
  const azul = [143, 179, 255], navy = [11, 31, 75];
  // portátil gigante: teclado y pantalla
  caja(E, -6, 6, 0, .25, -3.4, 1.2, [200, 206, 216], [220, 226, 236]);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 12; k++) caja(E, -5.4 + k * .9, -4.7 + k * .9, .25, .32, -2.8 + r * .8, -2.3 + r * .8, [170, 176, 190]);
  caja(E, -1.2, 1.2, .25, .28, -.2, .9, [180, 186, 200]);
  caja(E, -6, 6, .25, 6.4, -3.6, -3.35, [180, 186, 200]);
  const pan = (x0, x1, y0, y1, c) => caja(E, x0, x1, y0, y1, -3.36, -3.3, c);
  pan(-5.6, 5.6, .6, 6.0, [250, 250, 252]);
  pan(-5.6, 5.6, 5.4, 6.0, navy); pan(-5.2, -3.6, 5.55, 5.85, [255, 255, 255]);
  pan(-5.2, .4, 3.6, 4.9, navy); pan(-4.8, -1.4, 3.0, 3.35, azul);
  pan(.8, 5.2, 2.8, 5.0, [210, 222, 246]);
  for (let k = 0; k < 3; k++) pan(-5.2 + k * 3.6, -2.2 + k * 3.6, .9, 2.4, [236, 240, 248]);
  pan(3.2, 5.2, .9, 1.9, [37, 211, 102]);
  // banca y matas en la plaza
  caja(E, -9.4, -6.8, 0, .45, 4.2, 4.8, C.madera); caja(E, 6.8, 9.4, 0, .45, 4.2, 4.8, C.madera);
  [[-8.8, -5.6], [8.8, -5.6], [-8.8, 1.8], [8.8, 1.8]].forEach(([x, z]) => arbol(x, z, .9));
  // visitantes: cada puesto es un "lugar" frente a la página
  const spots = [[-4.4, 3.2], [-1.6, 3.6], [1.4, 3.2], [4.2, 3.6], [-3, 5.4], [2.8, 5.4]];
  const puestos = spots.map(([x, z], i) => ({ n: i + 1, nombre: `Visitante ${i + 1}`, x, z, sitios: [{ x, z, sentado: false }] }));
  const ORIG = ['Google', 'Instagram', 'Facebook', 'un QR del local', 'Google Maps'];
  const R = a.reservas({
    puestos, unidad: 'Visitante', entrada: [0, 8.4], grupo: [1, 1], duracion: [6, 10], walkin: true, reservar: false, tardes: false, minLibres: 0, chipsLibres: false,
    ruta: (p, s) => [[0, 6.6], [s.x, 6.6], [s.x, s.z]],
    aro: () => ({ r: .9 }), chipEn: p => [p.x, 2, p.z], radioResalte: 1.2, avisoLibre: 0,
    anim: (g, p, t) => ({ x: sin(t * .5 + p.n) * .4 }),
    chipUso: p => p.extra || 'Navegando', chipPago: 'Contacto',
    precio: () => 0,
    alUsar: p => { a.luego(2.5, () => { p.extra = 'Chateando'; evento('wa', `El chatbot respondió a un visitante de ${pick(ORIG)}: "${pick(['¿Cuánto cuesta?', '¿Tienen cita hoy?', '¿Dónde quedan?', '¿Hacen envíos?'])}"`, { ruta: ['web', 'cb', 'ia'], en: [p.x, 1.6, p.z] }); }); },
    textos: {
      llega: (r, p) => `Visita nueva desde ${pick(ORIG)} · la página cargó en 0,8 s`,
      pago: () => pick(['Visitante dejó sus datos en el formulario · contacto creado en tu CRM', 'El chatbot agendó una cita desde la página · confirmada por WhatsApp', 'Pedido hecho desde la página · pago aprobado'])
    },
    rutas: { llega: ['web', 'pn'], pago: ['cb', 'crm', 'wa', 'pn'] },
    alTerminar: () => { sumar('con', 1); },
    alLiberar: p => { p.extra = null; },
    iniciales: { usando: [[0, 1, 4], [2, 1, 7], [4, 1, 3]] }
  });
  const origLlegar = R.llegar; R.llegar = p => { sumar('vis', 1); origLlegar(p); };
  return {
    hora: 14 * 60 + 10, dia: 'Hoy',
    nodos: [{ id: 'web', t: 'Tu página', col: '#8FB3FF', en: [-2.4, 4.2, -3.3] }, { id: 'cb', t: 'Chatbot', col: '#25D366', en: [4.2, 1.4, -3.3] }, { id: 'ia', t: 'IA Glysf', col: '#7FB2FF' },
      { id: 'crm', t: 'CRM', col: '#FFB547' }, { id: 'wa', t: 'WhatsApp', col: '#25D366' }, { id: 'pn', t: 'Tu panel', col: '#8FB3FF' }],
    kpis: [['vis', 'Visitas hoy', 214], ['con', 'Contactos nuevos', 9], ['vel', 'Carga de la página', '0,8 s'], ['seo', 'En Google', 'Top 3']],
    director: [[.9, () => R.director()], [.2, () => evento('web', 'Copia de seguridad diaria hecha · certificado SSL vigente', { ruta: ['web', 'pn'] })]],
    ritmo: [2.4, 4],
    inicio: [['web', 'Tu página está en línea · 214 visitas hoy'], ['wa', 'El chatbot agendó una cita a las 3:00 p. m.', { bar: true }]]
  };
});
