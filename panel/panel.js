/* Panel interno de Glysf: clientes, consumo (tokens, servidor, WhatsApp) y contabilidad.
   Los datos se guardan en este navegador (localStorage). Haz copias desde Ajustes. */
(function () {
  'use strict';

  var CLAVE = 'glysf-panel-v1';
  var TIPOS_COSTO = { tokens: 'Tokens de IA', servidor: 'Servidor', whatsapp: 'WhatsApp (Meta)', otro: 'Otro' };
  var ESTADOS = { activo: 'Activo', implementacion: 'En implementación', pausado: 'Pausado', retirado: 'Retirado' };
  var CLASE_ESTADO = { activo: 'ok', implementacion: 'info', pausado: 'warn', retirado: '' };
  var SERVICIOS = ['Bot de WhatsApp', 'Bot de Instagram', 'Bot de Telegram', 'Panel web', 'Página web', 'Automatización de procesos', 'Agente de IA'];
  var CAT_INGRESO = ['Mensualidad', 'Instalación', 'Funciones nuevas', 'Página web', 'Otro ingreso'];
  var CAT_GASTO = ['Servidores', 'Tokens de IA', 'WhatsApp (Meta)', 'Dominios', 'Software', 'Publicidad', 'Impuestos', 'Trámites', 'Otro gasto'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  var vista = document.getElementById('vista');
  var modal = document.getElementById('modal');
  var form = document.getElementById('modalForm');
  var toastEl = document.getElementById('toast');
  var mesSel = mesActual();
  var filtroClientes = '';
  var alGuardar = null;
  var valores_foto = {};

  /* ---------- Datos ---------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function semilla() {
    return {
      version: 1, trm: 4000, clientes: [{
        id: uid(), nombre: 'Cuore', sector: 'Pilates Reformer', ciudad: 'Yopal', estado: 'activo', foto: '/img/cuore-logo.svg', fotoTipo: 'logo',
        mensualidad: 0, diaCobro: 5, inicio: '', contacto: '', telefono: '',
        servicios: ['Bot de WhatsApp', 'Panel web'], enlaces: { panel: '', n8n: '', servidor: '', whatsapp: '' },
        notas: 'Primer cliente. Completa la mensualidad, el día de cobro y los enlaces.', costos: []
      }], movimientos: [], socios: [{ nombre: 'José', pct: 50 }, { nombre: 'Noé', pct: 50 }], reservaPct: 0
    };
  }
  function normalizar(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.clientes)) return null;
    d.version = 1;
    d.trm = Number(d.trm) > 0 ? Number(d.trm) : 4000;
    // Reparto de ganancias entre socios (Ajustes): % de cada uno y % que se queda en la empresa
    if (!Array.isArray(d.socios) || !d.socios.length) d.socios = [{ nombre: 'José', pct: 50 }, { nombre: 'Noé', pct: 50 }];
    d.reservaPct = Math.min(100, Math.max(0, Number(d.reservaPct) || 0));
    // Servidor de Glysf (todos los clientes corren ahí): se descuenta solo cada mes, salvo que ese mes registres un gasto "Servidores"
    d.servidorMes = Number(d.servidorMes) >= 0 && d.servidorMes !== '' && d.servidorMes != null ? Number(d.servidorMes) : 70900;
    d.sim = Object.assign({ clientes: 5, mensualidad: 400000, tokensUSD: 5, implementaciones: 2, implementacion: 1500000, webs: 1, web: 1200000 }, d.sim || {});
    d.movimientos = Array.isArray(d.movimientos) ? d.movimientos : [];
    d.clientes.forEach(function (c) {
      c.id = c.id || uid();
      c.costos = Array.isArray(c.costos) ? c.costos : [];
      c.servicios = Array.isArray(c.servicios) ? c.servicios : [];
      c.enlaces = c.enlaces || {};
      if (!('foto' in c) && /^cuore$/i.test(c.nombre || '')) { c.foto = '/img/cuore-logo.svg'; c.fotoTipo = 'logo'; }
      c.costos.forEach(function (k) { k.id = k.id || uid(); });
    });
    d.movimientos.forEach(function (m) { m.id = m.id || uid(); });
    return d;
  }
  function cargar() {
    try { var d = normalizar(JSON.parse(localStorage.getItem(CLAVE))); if (d) return d; } catch (e) { /* sin datos */ }
    return normalizar(semilla());
  }
  var db = cargar();
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(db)); }
    catch (e) { toast('No se pudo guardar en este navegador'); }
  }
  function cliente(id) { return db.clientes.find(function (c) { return c.id === id; }); }

  /* ---------- Utilidades ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function urlSegura(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
  var fmtCOP = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  var fmtUSD = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
  function cop(n) { return fmtCOP.format(Math.round(n || 0)); }
  function dinero(n, moneda) { return moneda === 'USD' ? fmtUSD.format(n || 0) : cop(n); }
  function aCOP(n, moneda) { return (Number(n) || 0) * (moneda === 'USD' ? db.trm : 1); }
  function mesActual() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function hoy() { var d = new Date(); return mesActual() + '-' + String(d.getDate()).padStart(2, '0'); }
  function nombreMes(m, largo) {
    var p = m.split('-'); var n = MESES[Number(p[1]) - 1];
    return largo ? n + ' ' + p[0] : n;
  }
  function mesesAtras(base, n) {
    var p = base.split('-').map(Number), out = [];
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(p[0], p[1] - 1 - i, 1);
      out.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'));
    }
    return out;
  }
  function mesDe(fecha) { return (fecha || '').slice(0, 7); }
  function toast(t) {
    toastEl.textContent = t; toastEl.classList.add('ver');
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('ver'); }, 2200);
  }
  function descargar(nombre, contenido, tipo) {
    var url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    var a = document.createElement('a'); a.href = url; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------- Cálculos ---------- */
  function costosMes(c, mes) {
    var r = { tokens: 0, servidor: 0, whatsapp: 0, otro: 0, total: 0, glysf: 0 };
    c.costos.forEach(function (k) {
      if (k.mes !== mes) return;
      var v = aCOP(k.monto, k.moneda);
      r[k.tipo] = (r[k.tipo] || 0) + v; r.total += v;
      if (k.paga === 'glysf') r.glysf += v;
    });
    return r;
  }
  function costosTodos(mes) {
    var r = { tokens: 0, servidor: 0, whatsapp: 0, otro: 0, total: 0, glysf: 0 };
    db.clientes.forEach(function (c) {
      var x = costosMes(c, mes);
      Object.keys(r).forEach(function (k) { r[k] += x[k]; });
    });
    return r;
  }
  function movsMes(mes) {
    return db.movimientos.filter(function (m) { return mes === 'todo' || mesDe(m.fecha) === mes; });
  }
  function totales(movs) {
    var t = { ingresos: 0, gastos: 0, porCobrar: 0, porPagar: 0 };
    movs.forEach(function (m) {
      var v = aCOP(m.monto, m.moneda);
      if (m.tipo === 'reparto') return; // pago de ganancias a un socio: no es gasto de la empresa
      if (m.tipo === 'ingreso') { if (m.estado === 'pendiente') t.porCobrar += v; else t.ingresos += v; }
      else { if (m.estado === 'pendiente') t.porPagar += v; else t.gastos += v; }
    });
    t.utilidad = t.ingresos - t.gastos;
    return t;
  }
  // Reparto de ganancias. Modelo de Glysf:
  //  + mensualidades, implementación y páginas web (lo cobrado)
  //  − tokens de IA (los pone Glysf de la mensualidad): los registrados como gasto, o si no, el consumo de los clientes que paga Glysf
  //  − servidor de Glysf: los registrados como gasto "Servidores", o si no, el valor mensual de Ajustes
  //  − otros gastos pagados.  Meta (WhatsApp) lo paga cada cliente: no cuenta.
  //  = utilidad → se deja la reserva en la cuenta de Glysf → el resto se divide según el % de cada socio
  function mesesPeriodo(movs) {
    if (mesSel !== 'todo') return [mesSel];
    var ini = mesActual();
    movs.forEach(function (m) { var x = mesDe(m.fecha); if (x && x < ini) ini = x; });
    db.clientes.forEach(function (c) { c.costos.forEach(function (k) { if (k.mes && k.mes < ini) ini = k.mes; }); });
    var out = [], p = ini.split('-').map(Number), fin = mesActual();
    for (var d = new Date(p[0], p[1] - 1, 1); ; d.setMonth(d.getMonth() + 1)) {
      var m = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); out.push(m); if (m >= fin || out.length > 240) break;
    }
    return out;
  }
  function reparto(movs) {
    var r = { mensualidades: 0, implementacion: 0, webs: 0, otrosIng: 0, tokens: 0, servidor: 0, otrosGas: 0, tokensAuto: false, servidorAuto: false };
    var tokMes = {}, servMes = {};
    movs.forEach(function (m) {
      if (m.estado === 'pendiente' || m.tipo === 'reparto') return;
      var v = aCOP(m.monto, m.moneda), mes = mesDe(m.fecha);
      if (m.tipo === 'ingreso') {
        if (m.categoria === 'Mensualidad') r.mensualidades += v;
        else if (m.categoria === 'Instalación') r.implementacion += v;
        else if (m.categoria === 'Página web') r.webs += v;
        else r.otrosIng += v;
      } else if (m.categoria === 'Tokens de IA') { r.tokens += v; tokMes[mes] = 1; }
      else if (m.categoria === 'Servidores') { r.servidor += v; servMes[mes] = 1; }
      else if (m.categoria !== 'WhatsApp (Meta)') r.otrosGas += v;
    });
    mesesPeriodo(movs).forEach(function (mes) {
      if (!tokMes[mes]) db.clientes.forEach(function (c) {
        c.costos.forEach(function (k) { if (k.mes === mes && k.tipo === 'tokens' && k.paga === 'glysf') { r.tokens += aCOP(k.monto, k.moneda); r.tokensAuto = true; } });
      });
      if (!servMes[mes] && db.servidorMes > 0) { r.servidor += db.servidorMes; r.servidorAuto = true; }
    });
    r.ingresos = r.mensualidades + r.implementacion + r.webs + r.otrosIng;
    r.gastos = r.tokens + r.servidor + r.otrosGas;
    r.utilidad = r.ingresos - r.gastos;
    var base = Math.max(0, r.utilidad);
    r.reserva = base * db.reservaPct / 100;
    r.aRepartir = base - r.reserva;
    r.socios = db.socios.map(function (s) {
      var pagado = movs.filter(function (m) { return m.tipo === 'reparto' && m.socio === s.nombre && m.estado !== 'pendiente'; })
        .reduce(function (n, m) { return n + aCOP(m.monto, m.moneda); }, 0);
      var toca = r.aRepartir * (Number(s.pct) || 0) / 100;
      return { nombre: s.nombre, pct: Number(s.pct) || 0, toca: toca, pagado: pagado, falta: toca - pagado };
    });
    return r;
  }
  function simular() {
    var x = db.sim, trm = db.trm;
    var r = { mensualidades: x.clientes * x.mensualidad, implementacion: x.implementaciones * x.implementacion, webs: x.webs * x.web };
    r.ingresos = r.mensualidades + r.implementacion + r.webs;
    r.tokens = x.clientes * x.tokensUSD * trm; r.servidor = db.servidorMes;
    r.gastos = r.tokens + r.servidor;
    r.utilidad = r.ingresos - r.gastos;
    r.reserva = Math.max(0, r.utilidad) * db.reservaPct / 100;
    r.aRepartir = Math.max(0, r.utilidad) - r.reserva;
    r.socios = db.socios.map(function (s) { return { nombre: s.nombre, toca: r.aRepartir * (Number(s.pct) || 0) / 100 }; });
    return r;
  }
  // Pago de la mensualidad de un cliente en un mes: 'pagado' | 'pendiente' | 'vencido' | 'na'
  function estadoPago(c, mes) {
    if (c.estado !== 'activo' || !(Number(c.mensualidad) > 0)) return 'na';
    var pagado = db.movimientos.some(function (m) {
      return m.tipo === 'ingreso' && m.clienteId === c.id && m.categoria === 'Mensualidad' &&
        m.estado !== 'pendiente' && (m.periodo || mesDe(m.fecha)) === mes;
    });
    if (pagado) return 'pagado';
    var actual = mesActual();
    if (mes < actual) return 'vencido';
    if (mes === actual && new Date().getDate() > (Number(c.diaCobro) || 1)) return 'vencido';
    return 'pendiente';
  }
  var CHIP_PAGO = { pagado: ['ok', 'Pagado'], pendiente: ['info', 'Por cobrar'], vencido: ['bad', 'Vencido'], na: ['', '—'] };
  function chipPago(e) { var x = CHIP_PAGO[e]; return e === 'na' ? '<span class="chip">Sin cobro</span>' : '<span class="chip ' + x[0] + '">' + x[1] + '</span>'; }
  function iniciales(n) {
    return esc((n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase());
  }
  function fotoOK(c) { return c.foto && (/^data:image\//.test(c.foto) || /^\/img\//.test(c.foto)) ? c.foto : ''; }
  function imgFoto(c) { return '<img src="' + esc(fotoOK(c)) + '" alt=""' + (c.fotoTipo === 'logo' ? ' class="logo"' : '') + ' loading="lazy">'; }
  function avatar(c, xl) {
    return '<span class="av' + (xl ? ' xl' : '') + '" aria-hidden="true">' + (fotoOK(c) ? imgFoto(c) : iniciales(c.nombre)) + '</span>';
  }
  function portada(c) {
    return '<div class="portada">' + (fotoOK(c) ? imgFoto(c) : '<span class="ini">' + iniciales(c.nombre) + '</span>') + chipEstado(c.estado) + '</div>';
  }
  function chipEstado(e) { return '<span class="chip ' + (CLASE_ESTADO[e] || '') + '">' + esc(ESTADOS[e] || e) + '</span>'; }

  /* ---------- Piezas de interfaz ---------- */
  function selectorMes(conTodo) {
    var ops = mesesAtras(mesActual(), 18).reverse();
    if (ops.indexOf(mesSel) < 0 && mesSel !== 'todo') ops.unshift(mesSel);
    var h = '<label class="sr" for="mesSel">Mes</label><select id="mesSel" class="btn" data-cambio="mes">';
    if (conTodo) h += '<option value="todo"' + (mesSel === 'todo' ? ' selected' : '') + '>Todo</option>';
    ops.forEach(function (m) { h += '<option value="' + m + '"' + (m === mesSel ? ' selected' : '') + '>' + nombreMes(m, true) + '</option>'; });
    return h + '</select>';
  }
  function kpi(k, v, s, clase) {
    return '<div class="kpi"><div class="k">' + k + '</div><div class="v ' + (clase || '') + '">' + v + '</div>' + (s ? '<div class="s">' + s + '</div>' : '') + '</div>';
  }
  function barrasIngGas(base) {
    var meses = mesesAtras(base, 6);
    var datos = meses.map(function (m) { return totales(movsMes(m)); });
    var max = Math.max(1, Math.max.apply(null, datos.map(function (t) { return Math.max(t.ingresos, t.gastos); })));
    var h = '<div class="barras" role="img" aria-label="Ingresos y gastos de los últimos 6 meses">';
    meses.forEach(function (m, i) {
      var t = datos[i];
      h += '<div class="col"><div class="pila">' +
        '<div class="b c-ing" style="height:' + (t.ingresos / max * 100) + '%" title="Ingresos ' + nombreMes(m) + ': ' + cop(t.ingresos) + '"></div>' +
        '<div class="b c-gas" style="height:' + (t.gastos / max * 100) + '%" title="Gastos ' + nombreMes(m) + ': ' + cop(t.gastos) + '"></div>' +
        '</div><span class="mes">' + nombreMes(m) + '</span></div>';
    });
    return h + '</div><div class="leyenda"><span><i class="c-ing"></i>Ingresos</span><span><i class="c-gas"></i>Gastos</span></div>';
  }
  function barrasConsumo(fn, base) {
    var meses = mesesAtras(base, 6);
    var datos = meses.map(fn);
    var max = Math.max(1, Math.max.apply(null, datos.map(function (d) { return d.total; })));
    var h = '<div class="barras" role="img" aria-label="Consumo de los últimos 6 meses">';
    meses.forEach(function (m, i) {
      var d = datos[i], alto = d.total / max * 100;
      h += '<div class="col"><div class="pila"><div class="stack" style="height:' + alto + '%" title="' + nombreMes(m) + ': ' + cop(d.total) + '">';
      Object.keys(TIPOS_COSTO).forEach(function (t) {
        if (d[t] > 0) h += '<div class="c-' + t + '" style="height:' + (d[t] / d.total * 100) + '%"></div>';
      });
      h += '</div></div><span class="mes">' + nombreMes(m) + '</span></div>';
    });
    h += '</div><div class="leyenda">';
    Object.keys(TIPOS_COSTO).forEach(function (t) { h += '<span><i class="c-' + t + '"></i>' + TIPOS_COSTO[t] + '</span>'; });
    return h + '</div>';
  }
  function desglose(r) {
    var h = '<div class="desglose">';
    Object.keys(TIPOS_COSTO).forEach(function (t) {
      var p = r.total ? r[t] / r.total * 100 : 0;
      h += '<div class="fila"><span>' + TIPOS_COSTO[t] + '</span><div class="track"><div class="fill c-' + t + '" style="width:' + p + '%"></div></div><span class="num">' + cop(r[t]) + '</span></div>';
    });
    return h + '</div>';
  }

  /* ---------- Vistas ---------- */
  function vistaResumen() {
    var mes = mesSel === 'todo' ? mesActual() : mesSel;
    var activos = db.clientes.filter(function (c) { return c.estado === 'activo'; });
    var mensualidades = activos.reduce(function (s, c) { return s + (Number(c.mensualidad) || 0); }, 0);
    var t = totales(movsMes(mes));
    var cons = costosTodos(mes);

    var alertas = [];
    db.clientes.forEach(function (c) {
      var e = estadoPago(c, mes);
      if (e === 'vencido') alertas.push(['mal', '<a href="#cliente/' + c.id + '">' + esc(c.nombre) + '</a> no ha pagado la mensualidad de ' + nombreMes(mes, true) + ' (cobro el día ' + esc(c.diaCobro) + ').']);
      if (c.estado === 'activo' && !c.costos.some(function (k) { return k.mes === mes; }))
        alertas.push(['', 'Falta registrar el consumo de <a href="#cliente/' + c.id + '">' + esc(c.nombre) + '</a> en ' + nombreMes(mes, true) + '.']);
      if (c.estado === 'activo' && !urlSegura(c.enlaces.panel))
        alertas.push(['', '<a href="#cliente/' + c.id + '">' + esc(c.nombre) + '</a> no tiene el enlace de su panel.']);
    });
    alertasAuto(alertas);
    if (t.porPagar > 0) alertas.push(['', 'Hay ' + cop(t.porPagar) + ' en gastos pendientes por pagar este mes. <a href="#contabilidad">Ver</a>']);
    if (!alertas.length) alertas.push(['bien', 'Todo al día.']);

    var filas = db.clientes.filter(function (c) { return c.estado !== 'retirado'; }).map(function (c) {
      var x = costosMes(c, mes); var link = urlSegura(c.enlaces.panel);
      return '<tr><td><a class="fila quien" href="#cliente/' + c.id + '">' + avatar(c) + esc(c.nombre) + '</a></td><td>' + chipEstado(c.estado) + '</td>' +
        '<td class="num">' + cop(c.mensualidad) + '</td><td class="num">' + cop(x.tokens) + '</td><td class="num">' + cop(x.servidor) + '</td><td class="num">' + cop(x.whatsapp) + '</td>' +
        '<td>' + chipPago(estadoPago(c, mes)) + '</td><td>' + (link ? '<a class="btn mini" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">Entrar ↗</a>' : '') + '</td></tr>';
    }).join('');

    vista.innerHTML =
      '<div class="head"><div><h1>Resumen</h1><p>Cómo va Glysf en ' + nombreMes(mes, true) + '.</p></div><div class="acciones">' + selectorMes(false) +
      '<a class="btn pri" href="#clientes/nuevo">+ Cliente</a></div></div>' +
      '<div class="kpis">' +
      kpi('Clientes activos', activos.length, db.clientes.length + ' en total') +
      kpi('Mensualidades', cop(mensualidades), 'Lo que deberían pagar al mes') +
      kpi('Cobrado', cop(t.ingresos), t.porCobrar ? cop(t.porCobrar) + ' por cobrar' : 'Nada pendiente') +
      kpi('Gastos de Glysf', cop(t.gastos), t.porPagar ? cop(t.porPagar) + ' por pagar' : 'Nada pendiente') +
      kpi('Utilidad', cop(t.utilidad), 'Cobrado menos gastos', t.utilidad >= 0 ? 'pos' : 'neg') +
      kpi('Consumo de clientes', cop(cons.total), cons.glysf ? cop(cons.glysf) + ' lo paga Glysf' : 'Todo lo pagan los clientes') +
      '</div>' +
      '<div class="grid2"><section class="panel"><h2>Alertas</h2><ul class="alertas">' +
      alertas.map(function (a) { return '<li class="' + a[0] + '">' + a[1] + '</li>'; }).join('') + '</ul></section>' +
      '<section class="panel"><h2>Consumo del mes <small>todos los clientes</small></h2>' + desglose(cons) + '</section></div>' +
      '<section class="panel"><h2>Clientes <small>' + nombreMes(mes, true) + '</small></h2>' +
      (filas ? '<div class="tabla-wrap"><table><thead><tr><th>Cliente</th><th>Estado</th><th class="num">Mensualidad</th><th class="num">Tokens</th><th class="num">Servidor</th><th class="num">WhatsApp</th><th>Pago</th><th></th></tr></thead><tbody>' + filas + '</tbody></table></div>'
        : '<p class="vacio">Aún no hay clientes. <a href="#clientes/nuevo">Agrega el primero</a>.</p>') + '</section>' +
      '<div class="grid2"><section class="panel"><h2>Ingresos y gastos <small>últimos 6 meses</small></h2>' + barrasIngGas(mes) + '</section>' +
      '<section class="panel"><h2>Consumo de clientes <small>últimos 6 meses</small></h2>' + barrasConsumo(costosTodos, mes) + '</section></div>';
  }

  function vistaClientes() {
    var q = filtroClientes.toLowerCase();
    var lista = db.clientes.filter(function (c) {
      return !q || (c.nombre + ' ' + c.sector + ' ' + c.ciudad).toLowerCase().indexOf(q) >= 0;
    });
    var mes = mesActual();
    var cards = lista.map(function (c) {
      var x = costosMes(c, mes);
      return '<a class="ccard" href="#cliente/' + c.id + '">' + portada(c) + '<div class="cuerpo"><div><h3>' + esc(c.nombre) + '</h3><div class="sub">' +
        esc([c.sector, c.ciudad].filter(Boolean).join(' · ') || 'Sin sector') + '</div></div>' +
        '<dl><div><dt>Mensualidad</dt><dd>' + cop(c.mensualidad) + '</dd></div><div><dt>Consumo ' + nombreMes(mes) + '</dt><dd>' + cop(x.total) + '</dd></div>' +
        '<div><dt>Pago del mes</dt><dd>' + chipPago(estadoPago(c, mes)) + '</dd></div><div><dt>Servicios</dt><dd>' + c.servicios.length + '</dd></div></dl></div></a>';
    }).join('');
    vista.innerHTML = '<div class="head"><div><h1>Clientes</h1><p>Cada empresa con su bot, su servidor y su panel.</p></div><div class="acciones">' +
      '<label class="sr" for="buscar">Buscar cliente</label><input id="buscar" class="buscar" type="search" placeholder="Buscar…" value="' + esc(filtroClientes) + '" data-cambio="buscar">' +
      '<button class="btn pri" data-acc="nuevoCliente">+ Cliente</button></div></div>' +
      (cards ? '<div class="cards">' + cards + '</div>' : '<p class="vacio">No hay clientes' + (q ? ' con esa búsqueda' : '') + '.</p>');
  }

  function vistaCliente(id) {
    var c = cliente(id);
    if (!c) { location.hash = '#clientes'; return; }
    var mes = mesSel === 'todo' ? mesActual() : mesSel;
    var x = costosMes(c, mes);
    var link = urlSegura(c.enlaces.panel);
    var enl = [['panel', 'Panel del cliente'], ['n8n', 'Flujo en n8n'], ['servidor', 'Servidor (Easypanel)'], ['whatsapp', 'WhatsApp / Meta']]
      .filter(function (e) { return urlSegura(c.enlaces[e[0]]); })
      .map(function (e) { return '<a class="btn mini" href="' + esc(c.enlaces[e[0]]) + '" target="_blank" rel="noopener noreferrer">' + e[1] + ' ↗</a>'; }).join('');
    var costos = c.costos.slice().sort(function (a, b) { return b.mes < a.mes ? -1 : b.mes > a.mes ? 1 : 0; });
    var filasCostos = costos.map(function (k) {
      return '<tr><td>' + nombreMes(k.mes, true) + '</td><td>' + esc(TIPOS_COSTO[k.tipo] || k.tipo) + '</td><td>' + esc(k.nota || '') + '</td>' +
        '<td>' + (k.paga === 'glysf' ? '<span class="chip warn">Glysf</span>' : '<span class="chip">Cliente</span>') + '</td>' +
        '<td class="num">' + dinero(k.monto, k.moneda) + (k.moneda === 'USD' ? '<br><small>' + cop(aCOP(k.monto, k.moneda)) + '</small>' : '') + '</td>' +
        '<td class="num"><button class="btn mini" data-acc="editarCosto" data-id="' + k.id + '">Editar</button> <button class="btn mini peligro" data-acc="borrarCosto" data-id="' + k.id + '" aria-label="Borrar">✕</button></td></tr>';
    }).join('');
    var pagos = db.movimientos.filter(function (m) { return m.clienteId === c.id; })
      .sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var filasPagos = pagos.map(function (m) {
      return '<tr><td>' + esc(m.fecha) + '</td><td>' + esc(m.concepto) + '</td><td>' + esc(m.categoria) + '</td><td>' +
        (m.estado === 'pendiente' ? '<span class="chip warn">Pendiente</span>' : '<span class="chip ok">' + (m.tipo === 'ingreso' ? 'Cobrado' : 'Pagado') + '</span>') +
        '</td><td class="num">' + (m.tipo === 'gasto' ? '−' : '') + dinero(m.monto, m.moneda) + '</td></tr>';
    }).join('');

    vista.innerHTML = '<a class="crumb" href="#clientes">← Clientes</a>' +
      '<div class="head"><div class="titulo">' + avatar(c, true) + '<div><h1>' + esc(c.nombre) + '</h1><p>' + esc([c.sector, c.ciudad].filter(Boolean).join(' · ')) + ' ' + chipEstado(c.estado) + '</p></div></div><div class="acciones">' +
      (link ? '<a class="btn pri" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">Entrar a su panel ↗</a>' : '<button class="btn" data-acc="editarCliente" data-id="' + c.id + '">Agregar enlace del panel</button>') +
      '<button class="btn" data-acc="registrarPago" data-id="' + c.id + '">Registrar pago</button>' +
      '<button class="btn" data-acc="editarCliente" data-id="' + c.id + '">Editar</button></div></div>' +
      '<div class="kpis">' +
      kpi('Mensualidad', cop(c.mensualidad), 'Cobro el día ' + esc(c.diaCobro || '—')) +
      kpi('Pago de ' + nombreMes(mes), chipPago(estadoPago(c, mes))) +
      kpi('Tokens de IA', cop(x.tokens), auto[c.id] && auto[c.id].tokensUSD != null && mes === auto[c.id].mes ? 'US$' + auto[c.id].tokensUSD.toFixed(2) + ' · automático' : nombreMes(mes, true)) +
      (auto[c.id] && auto[c.id].saldoUSD != null ? kpi('Saldo OpenAI', 'US$' + auto[c.id].saldoUSD.toFixed(2), 'Aproximado · ' + esc(auto._actualizado ? auto._actualizado.slice(0, 10) : '')) : '') +
      kpi('Servidor', cop(x.servidor), nombreMes(mes, true)) +
      kpi('WhatsApp', cop(x.whatsapp), auto[c.id] && auto[c.id].whatsapp != null && mes === auto[c.id].mes ? 'Meta · automático' : nombreMes(mes, true)) +
      kpi('Consumo total', cop(x.total), x.glysf ? cop(x.glysf) + ' lo paga Glysf' : 'Lo paga el cliente') +
      '</div>' +
      '<div class="grid2"><section class="panel"><h2>Consumo <small>últimos 6 meses</small><span class="acciones">' + selectorMes(false) + '</span></h2>' +
      barrasConsumo(function (m) { return costosMes(c, m); }, mes) + '</section>' +
      '<section class="panel"><h2>Datos</h2><dl class="datos">' +
      '<div><dt>Contacto</dt><dd>' + esc(c.contacto || '—') + '</dd></div><div><dt>Teléfono</dt><dd>' + esc(c.telefono || '—') + '</dd></div>' +
      '<div><dt>Cliente desde</dt><dd>' + esc(c.inicio || '—') + '</dd></div><div><dt>Servicios</dt><dd>' + (esc(c.servicios.join(', ')) || '—') + '</dd></div></dl>' +
      (enl ? '<h2 style="margin-top:18px">Accesos</h2><div class="enlaces">' + enl + '</div>' : '') +
      (c.notas ? '<p class="notas">' + esc(c.notas) + '</p>' : '') + '</section></div>' +
      '<section class="panel"><h2>Costos registrados <button class="btn mini pri" data-acc="nuevoCosto" data-id="' + c.id + '">+ Costo</button></h2>' +
      (filasCostos ? '<div class="tabla-wrap"><table><thead><tr><th>Mes</th><th>Tipo</th><th>Nota</th><th>Paga</th><th class="num">Monto</th><th></th></tr></thead><tbody>' + filasCostos + '</tbody></table></div>'
        : '<p class="vacio">Registra lo que gasta este cliente en tokens, servidor y WhatsApp cada mes.</p>') + '</section>' +
      '<section class="panel"><h2>Pagos y movimientos</h2>' +
      (filasPagos ? '<div class="tabla-wrap"><table><thead><tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th>Estado</th><th class="num">Monto</th></tr></thead><tbody>' + filasPagos + '</tbody></table></div>'
        : '<p class="vacio">Sin pagos registrados.</p>') + '</section>' +
      '<p><button class="btn peligro" data-acc="borrarCliente" data-id="' + c.id + '">Borrar cliente</button></p>';
  }

  function vistaContabilidad() {
    var movs = movsMes(mesSel).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var t = totales(movs), rr = reparto(movs);
    t.gastos = rr.gastos; t.utilidad = rr.utilidad;
    var porCat = {};
    movs.forEach(function (m) {
      if (m.estado === 'pendiente' || m.tipo === 'reparto') return;
      var k = (m.tipo === 'ingreso' ? '+ ' : '− ') + m.categoria;
      porCat[k] = (porCat[k] || 0) + aCOP(m.monto, m.moneda);
    });
    var cats = Object.keys(porCat).sort(function (a, b) { return porCat[b] - porCat[a]; });
    var filas = movs.map(function (m) {
      var c = m.clienteId ? cliente(m.clienteId) : null;
      return '<tr><td>' + esc(m.fecha) + '</td><td>' + esc(m.concepto) + '</td><td>' + (c ? '<a class="fila quien" href="#cliente/' + c.id + '">' + avatar(c) + esc(c.nombre) + '</a>' : '—') + '</td><td>' + esc(m.categoria) + '</td>' +
        '<td>' + (m.estado === 'pendiente' ? '<span class="chip warn">Pendiente</span>' : '<span class="chip ok">' + (m.tipo === 'ingreso' ? 'Cobrado' : 'Pagado') + '</span>') + (m.tipo === 'reparto' ? ' <span class="chip info">Reparto · ' + esc(m.socio) + '</span>' : '') + '</td>' +
        '<td class="num" style="color:' + (m.tipo === 'ingreso' ? 'var(--ok)' : m.tipo === 'reparto' ? 'inherit' : 'var(--pink)') + '">' + (m.tipo === 'ingreso' ? '+' : '−') + dinero(m.monto, m.moneda) + '</td>' +
        '<td class="num"><button class="btn mini" data-acc="editarMov" data-id="' + m.id + '">Editar</button> <button class="btn mini peligro" data-acc="borrarMov" data-id="' + m.id + '" aria-label="Borrar">✕</button></td></tr>';
    }).join('');
    vista.innerHTML = '<div class="head"><div><h1>Contabilidad</h1><p>El dinero de Glysf: lo que entra y lo que sale.</p></div><div class="acciones">' + selectorMes(true) +
      '<button class="btn" data-acc="exportarCSV">Exportar CSV</button><button class="btn" data-acc="nuevoMov" data-tipo="gasto">+ Gasto</button><button class="btn pri" data-acc="nuevoMov" data-tipo="ingreso">+ Ingreso</button></div></div>' +
      '<div class="kpis">' + kpi('Ingresos', cop(t.ingresos), 'Cobrado') + kpi('Gastos', cop(t.gastos), 'Tokens, servidor y otros') +
      kpi('Utilidad', cop(t.utilidad), mesSel === 'todo' ? 'Desde el inicio' : nombreMes(mesSel, true), t.utilidad >= 0 ? 'pos' : 'neg') +
      kpi('Por cobrar', cop(t.porCobrar)) + kpi('Por pagar', cop(t.porPagar)) +
      '</div>' + seccionReparto(movs) +
      (cats.length ? '<section class="panel"><h2>Por categoría</h2><div class="desglose">' + cats.map(function (k) {
        var max = porCat[cats[0]] || 1;
        return '<div class="fila"><span>' + esc(k) + '</span><div class="track"><div class="fill ' + (k[0] === '+' ? 'c-ing' : 'c-gas') + '" style="width:' + (porCat[k] / max * 100) + '%"></div></div><span class="num">' + cop(porCat[k]) + '</span></div>';
      }).join('') + '</div></section>' : '') +
      '<section class="panel"><h2>Movimientos <small>' + movs.length + '</small></h2>' +
      (filas ? '<div class="tabla-wrap"><table><thead><tr><th>Fecha</th><th>Concepto</th><th>Cliente</th><th>Categoría</th><th>Estado</th><th class="num">Monto</th><th></th></tr></thead><tbody>' + filas + '</tbody></table></div>'
        : '<p class="vacio">No hay movimientos en este periodo.</p>') + '</section>';
  }

  function filaCascada(label, v, max, clase, extra) {
    return '<div class="cas-fila ' + clase + '"><span>' + label + '</span><div class="track"><div class="fill" style="width:' + (max ? Math.min(100, Math.abs(v) / max * 100) : 0) + '%"></div></div>' +
      '<span class="num">' + (clase === 'menos' && v ? '−' : '') + cop(v) + '</span>' + (extra || '') + '</div>';
  }
  function htmlReparto(r) {
    var max = Math.max(r.ingresos, r.gastos, 1);
    var h = '<div class="cascada">' +
      filaCascada('Mensualidades', r.mensualidades, max, 'mas') +
      filaCascada('Implementación', r.implementacion, max, 'mas') +
      filaCascada('Páginas web', r.webs, max, 'mas') +
      (r.otrosIng ? filaCascada('Otros ingresos', r.otrosIng, max, 'mas') : '') +
      filaCascada('Tokens de IA', r.tokens, max, 'menos', r.tokensAuto ? '<small>del consumo</small>' : '') +
      filaCascada('Servidor', r.servidor, max, 'menos', r.servidorAuto ? '<small>de Ajustes</small>' : '') +
      (r.otrosGas ? filaCascada('Otros gastos', r.otrosGas, max, 'menos') : '') +
      '<div class="cas-total"><span>Utilidad</span><b class="' + (r.utilidad >= 0 ? 'pos' : 'neg') + '">' + cop(r.utilidad) + '</b></div></div>';
    if (r.utilidad <= 0) return h + '<p class="vacio">' + (r.utilidad < 0 ? 'Hay pérdida de ' + cop(-r.utilidad) + ': no hay ganancias para repartir.' : 'Todavía no hay ganancias para repartir.') + '</p>';
    // reserva + reparto entre socios (deslizadores en vivo)
    var a = db.socios[0], b = db.socios[1];
    h += '<div class="deslizas">' +
      '<label class="desliza"><span>Se queda en la cuenta de Glysf <b data-vivo-txt="reservaPct">' + db.reservaPct + '% · ' + cop(r.reserva) + '</b></span>' +
      '<input type="range" min="0" max="100" step="5" value="' + db.reservaPct + '" data-vivo="reservaPct" aria-label="Porcentaje que se queda en Glysf"></label>' +
      (b ? '<label class="desliza"><span>' + esc(a.nombre) + ' / ' + esc(b.nombre) + ' <b data-vivo-txt="split">' + a.pct + '% / ' + b.pct + '%</b></span>' +
        '<input type="range" min="0" max="100" step="5" value="' + a.pct + '" data-vivo="split" aria-label="Porcentaje de ' + esc(a.nombre) + '"></label>' : '') +
      '</div>' +
      '<div class="socios">' + r.socios.map(function (s) {
        var falta = Math.round(s.falta);
        return '<div class="socio"><div class="k">' + esc(s.nombre) + ' · ' + s.pct + '%</div><div class="v">' + cop(s.toca) + '</div>' +
          (mesSel === 'sim' ? '' : '<div class="s">Pagado ' + cop(s.pagado) + ' · ' + (falta > 0 ? 'falta <b>' + cop(falta) + '</b>' : falta < 0 ? 'se le pagó ' + cop(-falta) + ' de más' : 'al día') + '</div>' +
          (falta > 0 ? '<button class="btn mini pri" data-acc="pagarReparto" data-socio="' + esc(s.nombre) + '" data-monto="' + falta + '">Registrar pago</button>' : '')) + '</div>';
      }).join('') + '</div>';
    return h;
  }
  function seccionReparto(movs) {
    var periodo = mesSel === 'todo' ? 'desde el inicio' : nombreMes(mesSel, true);
    return '<section class="panel" id="reparto"><h2>Reparto de ganancias <small>' + esc(periodo) + '</small></h2>' +
      '<div id="repartoCuerpo">' + htmlReparto(reparto(movs)) + '</div>' +
      '<p class="nota-reparto">Meta lo paga cada cliente. Los tokens salen del consumo que paga Glysf y el servidor del valor en Ajustes (' + cop(db.servidorMes) + '/mes), salvo que ese mes registres el gasto. El pago a un socio no cuenta como gasto.</p></section>' +
      seccionSimulador();
  }
  function seccionSimulador() {
    var x = db.sim;
    function d(k, label, min, max, step, fmt) {
      return '<label class="desliza"><span>' + label + ' <b data-sim-txt="' + k + '">' + fmt(x[k]) + '</b></span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + x[k] + '" data-sim="' + k + '"></label>';
    }
    var n = function (v) { return String(v); }, usd = function (v) { return 'US$' + v; };
    return '<section class="panel"><h2>Simulador <small>¿cuánto le queda a cada uno en un mes?</small></h2><div class="deslizas sim">' +
      d('clientes', 'Clientes con mensualidad', 0, 40, 1, n) + d('mensualidad', 'Mensualidad promedio', 0, 3000000, 50000, cop) +
      d('tokensUSD', 'Tokens por cliente al mes', 0, 50, 1, usd) + d('implementaciones', 'Implementaciones en el mes', 0, 10, 1, n) +
      d('implementacion', 'Valor de cada implementación', 0, 8000000, 100000, cop) + d('webs', 'Páginas web en el mes', 0, 10, 1, n) +
      d('web', 'Valor de cada página web', 0, 6000000, 100000, cop) +
      '</div><div id="simCuerpo">' + htmlSim() + '</div></section>';
  }
  function htmlSim() {
    var r = simular(), margen = r.ingresos ? Math.round(r.utilidad / r.ingresos * 100) : 0;
    return '<div class="kpis">' + kpi('Entra', cop(r.ingresos)) + kpi('Gastos', cop(r.gastos), 'Tokens ' + cop(r.tokens) + ' · servidor ' + cop(r.servidor)) +
      kpi('Utilidad', cop(r.utilidad), margen + '% de margen', r.utilidad >= 0 ? 'pos' : 'neg') + kpi('Queda en Glysf', cop(r.reserva), db.reservaPct + '%') +
      r.socios.map(function (s) { return kpi(esc(s.nombre), cop(s.toca), 'le queda en el mes', 'pos'); }).join('') + '</div>';
  }

  function vistaAjustes() {
    vista.innerHTML = '<div class="head"><div><h1>Ajustes</h1><p>Tasa de cambio y copias de seguridad.</p></div></div>' +
      '<div class="aviso">Los datos del panel se guardan en este navegador. Descarga una copia seguido y, si tu socio usa otro equipo, pásale el archivo para que la importe.</div>' +
      '<section class="panel"><h2>Tasa de cambio</h2><div class="campos"><div class="campo"><label for="trm">Pesos por dólar (TRM)</label>' +
      '<input id="trm" type="number" min="1" step="1" value="' + esc(db.trm) + '" data-cambio="trm"><span class="ayuda">Se usa para pasar a pesos los costos en dólares (tokens, Meta).</span></div></div></section>' +
      '<section class="panel"><h2>Reparto de ganancias</h2><div class="campos">' +
      db.socios.map(function (s, i) {
        return '<div class="campo"><label for="socio' + i + '">Socio ' + (i + 1) + '</label><input id="socio' + i + '" type="text" value="' + esc(s.nombre) + '" data-cambio="socioNombre" data-i="' + i + '"></div>' +
          '<div class="campo"><label for="pct' + i + '">% de ' + esc(s.nombre) + '</label><input id="pct' + i + '" type="number" min="0" max="100" step="1" value="' + esc(s.pct) + '" data-cambio="socioPct" data-i="' + i + '"></div>';
      }).join('') +
      '<div class="campo"><label for="servidorMes">Servidor de Glysf al mes (COP)</label><input id="servidorMes" type="number" min="0" step="100" value="' + esc(db.servidorMes) + '" data-cambio="servidorMes"><span class="ayuda">Todos los clientes corren en este servidor. Se descuenta solo cada mes.</span></div>' +
      '<div class="campo"><label for="reservaPct">% que se queda en Glysf</label><input id="reservaPct" type="number" min="0" max="100" step="1" value="' + esc(db.reservaPct) + '" data-cambio="reservaPct"><span class="ayuda">Reserva para la empresa antes de repartir (0 = se reparte todo).</span></div>' +
      '</div>' + (sumaPct() !== 100 ? '<p class="aviso">Los % de los socios suman ' + sumaPct() + '%; deberían sumar 100%.</p>' : '') + '</section>' +
      '<section class="panel"><h2>Copia de seguridad</h2><div class="acciones">' +
      '<button class="btn pri" data-acc="exportarJSON">Descargar copia</button>' +
      '<label class="btn" for="importar">Importar copia</label><input id="importar" type="file" accept="application/json,.json" hidden data-cambio="importar">' +
      '</div></section>' +
      '<section class="panel"><h2>Zona peligrosa</h2><button class="btn peligro" data-acc="borrarTodo">Borrar todos los datos</button></section>';
  }

  function sumaPct() { return db.socios.reduce(function (n, s) { return n + (Number(s.pct) || 0); }, 0); }

  /* ---------- Formularios ---------- */
  function campoHTML(c, v) {
    var id = 'f_' + c.k, val = v == null ? (c.def == null ? '' : c.def) : v;
    var h = '<div class="campo' + (c.full ? ' full' : '') + '"><label for="' + id + '">' + esc(c.label) + '</label>';
    if (c.type === 'select') {
      h += '<select id="' + id + '" name="' + c.k + '">' + c.options.map(function (o) {
        var ov = Array.isArray(o) ? o[0] : o, ol = Array.isArray(o) ? o[1] : o;
        return '<option value="' + esc(ov) + '"' + (String(ov) === String(val) ? ' selected' : '') + '>' + esc(ol) + '</option>';
      }).join('') + '</select>';
    } else if (c.type === 'textarea') {
      h += '<textarea id="' + id + '" name="' + c.k + '">' + esc(val) + '</textarea>';
    } else if (c.type === 'foto') {
      form._foto = { foto: valores_foto.foto || '', fotoTipo: valores_foto.fotoTipo || '' };
      h += '<div class="fotoCampo"><span id="fotoPrev">' + avatar({ nombre: valores_foto.nombre, foto: form._foto.foto, fotoTipo: form._foto.fotoTipo }, true) + '</span>' +
        '<label class="btn" for="' + id + '">Subir foto o logo</label><input id="' + id + '" type="file" accept="image/*" hidden data-cambio="foto">' +
        '<button type="button" class="btn" data-acc="quitarFoto">Quitar</button></div>';
    } else if (c.type === 'checks') {
      h += '<div class="checks">' + c.options.map(function (o, i) {
        return '<label><input type="checkbox" name="' + c.k + '" value="' + esc(o) + '"' + ((val || []).indexOf(o) >= 0 ? ' checked' : '') + '>' + esc(o) + '</label>';
      }).join('') + '</div>';
    } else {
      h += '<input id="' + id + '" name="' + c.k + '" type="' + (c.type || 'text') + '" value="' + esc(val) + '"' +
        (c.type === 'number' ? ' step="any" min="0" inputmode="decimal"' : '') + (c.req ? ' required' : '') + (c.ph ? ' placeholder="' + esc(c.ph) + '"' : '') + '>';
    }
    if (c.ayuda) h += '<span class="ayuda">' + esc(c.ayuda) + '</span>';
    return h + '</div>';
  }
  function abrirForm(titulo, campos, valores, onGuardar) {
    valores = valores || {};
    valores_foto = valores;
    form.innerHTML = '<h2 id="modalTitulo">' + esc(titulo) + '</h2><div class="campos">' +
      campos.map(function (c) { return campoHTML(c, valores[c.k]); }).join('') +
      '</div><div class="pie"><button type="button" class="btn" data-acc="cerrar">Cancelar</button><button type="submit" class="btn pri">Guardar</button></div>';
    form._campos = campos;
    alGuardar = onGuardar;
    modal.showModal();
    var primero = form.querySelector('input,select,textarea'); if (primero) primero.focus();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var vals = {}, ok = true;
    form._campos.forEach(function (c) {
      if (c.type === 'foto') { vals.foto = form._foto.foto; vals.fotoTipo = form._foto.fotoTipo; return; }
      if (c.type === 'checks') {
        vals[c.k] = Array.prototype.map.call(form.querySelectorAll('input[name="' + c.k + '"]:checked'), function (i) { return i.value; });
        return;
      }
      var el = form.elements[c.k];
      var v = el.value.trim();
      if (c.type === 'number') v = v === '' ? 0 : Number(v.replace(',', '.'));
      if (c.req && (v === '' || (c.type === 'number' && !(v > 0)))) { el.setAttribute('aria-invalid', 'true'); ok = false; }
      else el.removeAttribute('aria-invalid');
      if (c.type === 'url' && v && !urlSegura(v)) { el.setAttribute('aria-invalid', 'true'); ok = false; }
      vals[c.k] = v;
    });
    if (!ok) { toast('Revisa los campos marcados'); return; }
    alGuardar(vals);
    guardar(); modal.close(); render();
  });

  var CAMPOS_CLIENTE = [
    { k: 'foto', label: 'Foto o logo de la empresa', type: 'foto', full: true, ayuda: 'Una foto del local o el logo (por ejemplo la foto de perfil de su Instagram).' },
    { k: 'nombre', label: 'Nombre de la empresa', req: true },
    { k: 'sector', label: 'Sector', ph: 'Pilates, restaurante…' },
    { k: 'ciudad', label: 'Ciudad', def: 'Yopal' },
    { k: 'estado', label: 'Estado', type: 'select', options: Object.keys(ESTADOS).map(function (k) { return [k, ESTADOS[k]]; }), def: 'implementacion' },
    { k: 'mensualidad', label: 'Mensualidad (COP)', type: 'number' },
    { k: 'diaCobro', label: 'Día de cobro', type: 'number', def: 5 },
    { k: 'inicio', label: 'Cliente desde', type: 'date' },
    { k: 'contacto', label: 'Persona de contacto' },
    { k: 'telefono', label: 'Teléfono', type: 'tel' },
    { k: 'servicios', label: 'Servicios', type: 'checks', options: SERVICIOS, full: true },
    { k: 'e_panel', label: 'Enlace de su panel', type: 'url', ph: 'https://', full: true, ayuda: 'El botón "Entrar a su panel" abre esta dirección.' },
    { k: 'e_n8n', label: 'Enlace del flujo en n8n', type: 'url', ph: 'https://' },
    { k: 'e_servidor', label: 'Enlace del servidor (Easypanel)', type: 'url', ph: 'https://' },
    { k: 'e_whatsapp', label: 'Enlace de WhatsApp Manager / Meta', type: 'url', ph: 'https://', full: true },
    { k: 'notas', label: 'Notas', type: 'textarea', full: true }
  ];
  function formCliente(c) {
    var v = c ? Object.assign({}, c, { e_panel: c.enlaces.panel, e_n8n: c.enlaces.n8n, e_servidor: c.enlaces.servidor, e_whatsapp: c.enlaces.whatsapp }) : {};
    abrirForm(c ? 'Editar cliente' : 'Nuevo cliente', CAMPOS_CLIENTE, v, function (x) {
      var obj = c || { id: uid(), costos: [] };
      ['foto', 'fotoTipo', 'nombre', 'sector', 'ciudad', 'estado', 'mensualidad', 'diaCobro', 'inicio', 'contacto', 'telefono', 'servicios', 'notas'].forEach(function (k) { obj[k] = x[k]; });
      obj.diaCobro = Math.min(31, Math.max(1, Math.round(obj.diaCobro) || 1));
      obj.enlaces = { panel: x.e_panel, n8n: x.e_n8n, servidor: x.e_servidor, whatsapp: x.e_whatsapp };
      if (!c) { db.clientes.push(obj); location.hash = '#cliente/' + obj.id; }
      toast(c ? 'Cliente actualizado' : 'Cliente agregado');
    });
  }
  function formCosto(c, k) {
    abrirForm(k ? 'Editar costo' : 'Costo de ' + c.nombre, [
      { k: 'mes', label: 'Mes', type: 'month', def: mesSel === 'todo' ? mesActual() : mesSel, req: true },
      { k: 'tipo', label: 'Tipo', type: 'select', options: Object.keys(TIPOS_COSTO).map(function (t) { return [t, TIPOS_COSTO[t]]; }) },
      { k: 'monto', label: 'Monto', type: 'number', req: true },
      { k: 'moneda', label: 'Moneda', type: 'select', options: ['COP', 'USD'], def: 'COP' },
      { k: 'paga', label: '¿Quién lo paga?', type: 'select', options: [['cliente', 'El cliente'], ['glysf', 'Glysf']], def: 'cliente' },
      { k: 'nota', label: 'Nota', ph: 'Ej: OpenAI, 1,2 M tokens' }
    ], k, function (x) {
      var obj = k || { id: uid() };
      Object.assign(obj, x);
      if (!k) c.costos.push(obj);
      toast('Costo guardado');
    });
  }
  function formReparto(m, socio, monto) {
    abrirForm(m ? 'Editar pago a socio' : 'Pago de ganancias a socio', [
      { k: 'fecha', label: 'Fecha', type: 'date', def: hoy(), req: true },
      { k: 'socio', label: 'Socio', type: 'select', options: db.socios.map(function (s) { return s.nombre; }), def: socio || '' },
      { k: 'monto', label: 'Monto', type: 'number', req: true, def: monto || '' },
      { k: 'moneda', label: 'Moneda', type: 'select', options: ['COP', 'USD'], def: 'COP' },
      { k: 'periodo', label: 'Ganancias del mes', type: 'month', def: mesSel === 'todo' ? '' : mesSel },
      { k: 'concepto', label: 'Nota', full: true, def: '' }
    ], m, function (x) {
      var obj = m || { id: uid(), tipo: 'reparto', estado: 'pagado', categoria: 'Reparto a socio' };
      Object.assign(obj, x);
      obj.concepto = obj.concepto || ('Reparto de ganancias a ' + obj.socio + (obj.periodo ? ' (' + nombreMes(obj.periodo, true) + ')' : ''));
      if (!m) db.movimientos.push(obj);
      toast('Pago a ' + obj.socio + ' registrado');
    });
  }
  function formMov(m, tipo, clienteId) {
    if (m && m.tipo === 'reparto') return formReparto(m);
    tipo = m ? m.tipo : tipo;
    var ops = [['', '— Ninguno —']].concat(db.clientes.map(function (c) { return [c.id, c.nombre]; }));
    abrirForm(m ? 'Editar movimiento' : (tipo === 'ingreso' ? 'Nuevo ingreso' : 'Nuevo gasto'), [
      { k: 'fecha', label: 'Fecha', type: 'date', def: hoy(), req: true },
      { k: 'categoria', label: 'Categoría', type: 'select', options: tipo === 'ingreso' ? CAT_INGRESO : CAT_GASTO },
      { k: 'concepto', label: 'Concepto', req: true, full: true },
      { k: 'monto', label: 'Monto', type: 'number', req: true },
      { k: 'moneda', label: 'Moneda', type: 'select', options: ['COP', 'USD'], def: 'COP' },
      { k: 'clienteId', label: 'Cliente', type: 'select', options: ops, def: clienteId || '' },
      { k: 'estado', label: 'Estado', type: 'select', options: [['pagado', tipo === 'ingreso' ? 'Cobrado' : 'Pagado'], ['pendiente', 'Pendiente']], def: 'pagado' },
      { k: 'periodo', label: 'Mes que cubre', type: 'month', ayuda: 'Para mensualidades: el mes que se está pagando.' }
    ], m, function (x) {
      var obj = m || { id: uid(), tipo: tipo };
      Object.assign(obj, x);
      if (!m) db.movimientos.push(obj);
      toast('Movimiento guardado');
    });
  }

  /* ---------- Acciones ---------- */
  function buscarCosto(id) {
    for (var i = 0; i < db.clientes.length; i++) {
      var k = db.clientes[i].costos.find(function (x) { return x.id === id; });
      if (k) return [db.clientes[i], k];
    }
    return [];
  }
  var acciones = {
    cerrar: function () { modal.close(); },
    quitarFoto: function () { form._foto = { foto: '', fotoTipo: '' }; pintarPrev(); },
    nuevoCliente: function () { formCliente(null); },
    editarCliente: function (d) { formCliente(cliente(d.id)); },
    borrarCliente: function (d) {
      var c = cliente(d.id);
      if (!c || !confirm('¿Borrar a ' + c.nombre + ' y sus costos? Sus movimientos de contabilidad se conservan.')) return;
      db.clientes = db.clientes.filter(function (x) { return x.id !== c.id; });
      guardar(); toast('Cliente borrado'); location.hash = '#clientes';
    },
    nuevoCosto: function (d) { formCosto(cliente(d.id), null); },
    editarCosto: function (d) { var r = buscarCosto(d.id); if (r[0]) formCosto(r[0], r[1]); },
    borrarCosto: function (d) {
      var r = buscarCosto(d.id); if (!r[0] || !confirm('¿Borrar este costo?')) return;
      r[0].costos = r[0].costos.filter(function (x) { return x.id !== d.id; });
      guardar(); render();
    },
    registrarPago: function (d) {
      var c = cliente(d.id); var mes = mesSel === 'todo' ? mesActual() : mesSel;
      formMov(null, 'ingreso', c.id);
      prellenar({ categoria: 'Mensualidad', concepto: 'Mensualidad ' + nombreMes(mes, true) + ' · ' + c.nombre, monto: c.mensualidad || '', periodo: mes });
    },
    nuevoMov: function (d) { formMov(null, d.tipo); },
    pagarReparto: function (d) { formReparto(null, d.socio, d.monto); },
    editarMov: function (d) { formMov(db.movimientos.find(function (m) { return m.id === d.id; })); },
    borrarMov: function (d) {
      if (!confirm('¿Borrar este movimiento?')) return;
      db.movimientos = db.movimientos.filter(function (m) { return m.id !== d.id; });
      guardar(); render();
    },
    exportarCSV: function () {
      var filas = [['Fecha', 'Tipo', 'Categoría', 'Concepto', 'Cliente', 'Estado', 'Monto', 'Moneda', 'Monto COP']];
      movsMes(mesSel).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; }).forEach(function (m) {
        var c = m.clienteId ? cliente(m.clienteId) : null;
        filas.push([m.fecha, m.tipo, m.categoria, m.concepto, c ? c.nombre : '', m.estado, m.monto, m.moneda, Math.round(aCOP(m.monto, m.moneda))]);
      });
      var csv = filas.map(function (f) { return f.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
      descargar('glysf-contabilidad-' + mesSel + '.csv', '﻿' + csv, 'text/csv;charset=utf-8');
    },
    exportarJSON: function () {
      descargar('glysf-panel-' + hoy() + '.json', JSON.stringify(db, null, 2), 'application/json');
      toast('Copia descargada');
    },
    borrarTodo: function () {
      if (!confirm('¿Borrar TODOS los datos del panel en este navegador? Descarga una copia antes.')) return;
      db = normalizar(semilla()); guardar(); toast('Datos borrados'); render();
    }
  };
  function prellenar(v) {
    Object.keys(v).forEach(function (k) { var el = form.elements[k]; if (el && v[k] != null) el.value = v[k]; });
  }

  function pintarPrev() {
    var n = form.elements.nombre ? form.elements.nombre.value : '';
    document.getElementById('fotoPrev').innerHTML = avatar({ nombre: n, foto: form._foto.foto, fotoTipo: form._foto.fotoTipo }, true);
  }
  // Achica la imagen en el navegador: fotos -> cuadrado recortado JPG; logos (PNG/SVG/WebP) -> completos en PNG.
  function procesarFoto(archivo) {
    if (!/^image\//.test(archivo.type)) { toast('Ese archivo no es una imagen'); return; }
    if (archivo.size > 15 * 1024 * 1024) { toast('La imagen pesa más de 15 MB'); return; }
    var lector = new FileReader();
    lector.onload = function () {
      var img = new Image();
      img.onload = function () {
        var esLogo = /png|svg|webp|gif/.test(archivo.type);
        var L = 480, cv = document.createElement('canvas'), ctx = cv.getContext('2d');
        var w = img.naturalWidth || L, h = img.naturalHeight || L;
        if (esLogo) {
          var f = Math.min(1, L / Math.max(w, h)); cv.width = Math.round(w * f); cv.height = Math.round(h * f);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
        } else {
          var lado = Math.min(w, h), lf = Math.min(L, lado); cv.width = cv.height = lf;
          ctx.drawImage(img, (w - lado) / 2, (h - lado) / 2, lado, lado, 0, 0, lf, lf);
        }
        form._foto = { foto: esLogo ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.85), fotoTipo: esLogo ? 'logo' : 'foto' };
        pintarPrev();
      };
      img.onerror = function () { toast('No se pudo leer la imagen'); };
      img.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-acc]');
    if (!b || !acciones[b.dataset.acc]) return;
    e.preventDefault();
    acciones[b.dataset.acc](b.dataset);
  });
  document.addEventListener('input', function (e) {
    var el = e.target, k = el.dataset && (el.dataset.vivo || el.dataset.sim);
    if (!k) return;
    var v = Number(el.value) || 0;
    if (el.dataset.sim) {
      db.sim[k] = v;
      var t = document.querySelector('[data-sim-txt="' + k + '"]');
      if (t) t.textContent = /mensualidad|implementacion$|^web$/.test(k) ? cop(v) : k === 'tokensUSD' ? 'US$' + v : String(v);
    } else if (k === 'reservaPct') db.reservaPct = v;
    else if (k === 'split' && db.socios[1]) { db.socios[0].pct = v; db.socios[1].pct = 100 - v; }
    var cuerpo = document.getElementById('repartoCuerpo');
    if (el.dataset.vivo && cuerpo) {
      var r = reparto(movsMes(mesSel));
      var txt = cuerpo.querySelector('[data-vivo-txt="' + k + '"]');
      if (txt) txt.textContent = k === 'reservaPct' ? db.reservaPct + '% · ' + cop(r.reserva) : db.socios[0].pct + '% / ' + db.socios[1].pct + '%';
      var socios = cuerpo.querySelector('.socios');
      if (socios) { var tmp = document.createElement('div'); tmp.innerHTML = htmlReparto(r); socios.replaceWith(tmp.querySelector('.socios')); }
    }
    var sim = document.getElementById('simCuerpo'); if (sim) sim.innerHTML = htmlSim();
    clearTimeout(guardar.t); guardar.t = setTimeout(guardar, 300);
  });
  document.addEventListener('change', function (e) {
    var t = e.target.dataset && e.target.dataset.cambio;
    if (t === 'foto' && e.target.files[0]) { procesarFoto(e.target.files[0]); e.target.value = ''; return; }
    if (t === 'mes') { mesSel = e.target.value; render(); }
    if (t === 'servidorMes') { db.servidorMes = Math.max(0, Number(e.target.value) || 0); guardar(); toast('Servidor actualizado'); return; }
    if (t === 'socioNombre' || t === 'socioPct' || t === 'reservaPct') {
      var i = Number(e.target.dataset.i), v = e.target.value;
      if (t === 'socioNombre') {
        var viejo = db.socios[i].nombre, nuevo = v.trim();
        if (!nuevo) { render(); return; }
        db.socios[i].nombre = nuevo;
        db.movimientos.forEach(function (m) { if (m.tipo === 'reparto' && m.socio === viejo) m.socio = nuevo; });
      } else if (t === 'socioPct') db.socios[i].pct = Math.min(100, Math.max(0, Number(v) || 0));
      else db.reservaPct = Math.min(100, Math.max(0, Number(v) || 0));
      guardar(); toast('Reparto actualizado'); render(); return;
    }
    if (t === 'trm') { var n = Number(e.target.value); if (n > 0) { db.trm = n; guardar(); toast('Tasa actualizada'); } }
    if (t === 'importar' && e.target.files[0]) {
      var lector = new FileReader();
      lector.onload = function () {
        try {
          var d = normalizar(JSON.parse(lector.result));
          if (!d) throw new Error('formato');
          if (!confirm('Esto reemplaza los datos actuales de este navegador por los del archivo. ¿Seguir?')) return;
          db = d; guardar(); toast('Copia importada'); location.hash = '#resumen'; render();
        } catch (err) { toast('El archivo no es una copia válida del panel'); }
      };
      lector.readAsText(e.target.files[0]);
    }
  });
  document.addEventListener('input', function (e) {
    if (e.target.dataset && e.target.dataset.cambio === 'buscar') {
      filtroClientes = e.target.value;
      var pos = e.target.selectionStart;
      render();
      var el = document.getElementById('buscar'); el.focus(); el.setSelectionRange(pos, pos);
    }
  });

  /* ---------- Rutas ---------- */
  function render() {
    var partes = (location.hash || '#resumen').slice(1).split('/');
    var ruta = partes[0] || 'resumen';
    document.querySelectorAll('.nav a').forEach(function (a) {
      var activa = a.dataset.ruta === ruta || (ruta === 'cliente' && a.dataset.ruta === 'clientes');
      if (activa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (ruta === 'clientes' && partes[1] === 'nuevo') { vistaClientes(); history.replaceState(null, '', '#clientes'); formCliente(null); return; }
    if (ruta === 'clientes') vistaClientes();
    else if (ruta === 'cliente') vistaCliente(partes[1]);
    else if (ruta === 'contabilidad') vistaContabilidad();
    else if (ruta === 'ajustes') vistaAjustes();
    else vistaResumen();
    document.title = (ruta === 'cliente' && cliente(partes[1]) ? cliente(partes[1]).nombre : ruta.charAt(0).toUpperCase() + ruta.slice(1)) + ' · Panel Glysf';
  }
  var rutaPrevia = '';
  window.addEventListener('hashchange', function () {
    var r = location.hash.split('/')[0];
    if (r !== rutaPrevia) { rutaPrevia = r; vista.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    if (mesSel === 'todo' && r !== '#contabilidad') mesSel = mesActual();
    render();
  });
  /* ---------- Consumo automático (n8n) ----------
     /panel/api/consumo lo sirve nginx desde n8n ("Glysf - Consumo de clientes para el panel").
     Cuore: lo que deja cada día "Cuore - Pagos del bot" (WhatsApp de Meta y OpenAI). Los costos que llegan
     solos quedan marcados como automáticos y se reemplazan en cada carga; los que escribas a mano no se tocan. */
  var auto = {};
  function sincronizarConsumo() {
    fetch('/panel/api/consumo', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !Array.isArray(d.clientes)) throw new Error('sin datos');
        d.clientes.forEach(function (x) {
          var c = db.clientes.find(function (k) { return String(k.nombre || '').trim().toLowerCase() === String(x.nombre || '').trim().toLowerCase(); });
          if (!c || !x.mes) return;
          auto[c.id] = x;
          c.costos = c.costos.filter(function (k) { return !(k.auto && k.mes === x.mes && (k.tipo === 'tokens' || k.tipo === 'whatsapp')); });
          if (x.tokensUSD != null) c.costos.push({ id: uid(), auto: true, mes: x.mes, tipo: 'tokens', monto: x.tokensUSD, moneda: 'USD', paga: 'glysf', nota: 'OpenAI · automático' + (x.saldoUSD != null ? ' · saldo aprox. US$' + x.saldoUSD.toFixed(2) : '') });
          if (x.whatsapp != null) c.costos.push({ id: uid(), auto: true, mes: x.mes, tipo: 'whatsapp', monto: x.whatsapp, moneda: 'COP', paga: 'cliente', nota: 'Meta · automático' });
        });
        auto._actualizado = d.actualizado; auto._error = '';
        guardar(); render();
      })
      .catch(function () { auto._error = 'No pude traer el consumo automático desde n8n.'; render(); });
  }
  function alertasAuto(alertas) {
    if (auto._error) alertas.push(['', esc(auto._error)]);
    db.clientes.forEach(function (c) {
      var x = auto[c.id];
      if (x && x.saldoUSD != null && x.saldoUSD < 1) alertas.push(['mal', 'A <a href="#cliente/' + c.id + '">' + esc(c.nombre) + '</a> le quedan US$' + x.saldoUSD.toFixed(2) + ' en OpenAI: recarga para que el bot no se quede sin IA.']);
    });
  }

  if (!localStorage.getItem(CLAVE)) guardar();
  render();
  sincronizarConsumo();
})();
