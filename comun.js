/* ==========================================================================
   AUTÓNOMA MATCH – SERVICIO CULTURAL · Autoservicio — código común
   Versión del área v1.0 · diciembre 2026 (tablet y tótem)
   --------------------------------------------------------------------------
   1. CONFIG ........ lo único que normalmente se edita
   2. CONTENIDO ..... enlaces QR, espacios, elencos y preguntas (se pueden
                      reemplazar desde la hoja: «Enlaces», «Espacios», «Elencos»)
   3. API ........... conexión con la hoja del área (o sin conectar, para la instalación)
   4. DEMO .......... base de datos local de prueba (sin hoja conectada)
   5. Utilidades .... fechas, QR, SHA-256, códigos
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------------------------------------------------------------- 1. CONFIG */
  var CONFIG = {
    // Dirección de la aplicación web de la hoja del área (Apps Script, termina en /exec).
    // Ya viene puesta la del Servicio Cultural: todas las tablets se conectan solas.
    // Si algún día cambia, se puede pegar otra desde el panel → «Conexión» (solo afecta a esa tablet).
    API_URL: 'https://script.google.com/macros/s/AKfycbzOnLX2-xMDGQIxheF2mqp3TojPGQJ9nv8cnmzX78BRkTZvd-ndIPwV5prqNPY2sgg/exec',   // conexión del Servicio Cultural (se puede cambiar en el panel)

    NOMBRE: 'Autónoma Match – Servicio Cultural',
    NOMBRE_CORTO: 'Servicio Cultural',

    INACTIVIDAD_SEG: 120,          // 2 minutos sin tocar la pantalla: se cierra la sesión
    REFRESCO_PANEL_SEG: 10,        // cada cuánto se actualiza el panel del personal

    // PIN de instalación del panel, solo mientras no hay hoja conectada (6 dígitos: 739154).
    // Con la hoja conectada, el PIN es el de la pestaña «Configuración» de la hoja.
    PIN_DEMO_SHA256: '',
    MAPA_IMAGEN: '',               // ej.: 'mapa.jpg' (subir la imagen al repositorio)
    URL_PUBLICA: ''                // opcional: dirección de GitHub Pages. Vacío = se detecta sola
  };
  var CLAVE_API = 'cultura_api_url';
  try { CONFIG.API_URL = localStorage.getItem(CLAVE_API) || CONFIG.API_URL; } catch (e) {}

  /* ------------------------------------------------- Enlaces con código QR
     Se pueden cambiar desde la pestaña «Enlaces» de la hoja, sin tocar este archivo. */
  var ENLACES = {
    canal: { titulo: 'Canal de WhatsApp', texto: 'Únete y entérate de todos los eventos y actividades que el Match tiene para ti.',
      url: 'https://whatsapp.com/channel/0029VbBTLZX2phHNeq5LDh0C' },
    encuestas: [
      { id: 'experiencia', titulo: 'Califica tu experiencia en el Match', texto: 'Cuéntanos cómo te fue en el Servicio Cultural.',
        url: 'https://forms.gle/RJ4H9cTyzHREW2gX9' },
      { id: 'servicios', titulo: 'Satisfacción de servicios universitarios', texto: 'Déjanos tus comentarios sobre los servicios de la universidad.',
        url: 'https://docs.google.com/forms/d/e/1FAIpQLSccwX5-mWFySk8tde0yGcxxqqNKRxa6l4jSS9sWqZR7kz_JSw/viewform' }
    ],
    registro: { titulo: 'Regístrate para ingresar al Match', texto: 'Si vienes a una sala de ensayo u otro espacio, regístrate antes de ingresar.',
      url: 'https://forms.gle/pREVvakEefonJ98F9' }
  };

  /* ---------------------------------------------------------- 2. CONTENIDO */
  // Información de los espacios (solo para consultar; las reservas se hacen en el Campus Virtual).
  // Se puede reemplazar desde la pestaña «Espacios» de la hoja.
  var ESPACIOS = [
    { id: 'ensayo', grupo: 'Arte y cultura', nombre: 'Sala de ensayo', icono: 'mascaras',
      resumen: 'Donde ensayan los elencos y se dictan talleres.',
      incluye: ['Espejos', 'Equipos de sonido'],
      reglas: ['Uso de talleres y elencos en su horario', 'Regístrate antes de ingresar (Registro de ingreso al Match)'] },
    { id: 'multiusos', grupo: 'Arte y cultura', nombre: 'Sala multiusos', icono: 'grupo',
      resumen: 'Espacio para compartir, jugar y descansar.',
      incluye: ['Mesa de ping pong', 'Mesas y sillas', 'Microondas', 'Juegos de ajedrez'],
      reglas: ['Regístrate antes de ingresar (Registro de ingreso al Match)', 'Deja el espacio limpio y ordenado'] },
    { id: 'losa', grupo: 'Deportes', nombre: 'Losa deportiva', icono: 'balon',
      resumen: 'Losa multiuso para deportes colectivos.',
      incluye: ['Losa multiuso para deportes colectivos', 'Parantes y net de vóley: se entregan al validar la reserva en la oficina'],
      reglas: ['Hasta 10 personas, incluido el responsable', 'No hay préstamo de balones', 'Zapatillas deportivas; no se permiten chimpunes ni zapatos'] },
    { id: 'grass', grupo: 'Deportes', nombre: 'Campo de grass sintético', icono: 'cancha',
      resumen: 'Campo de grass sintético para fútbol.',
      incluye: ['Arcos de fútbol'],
      reglas: ['Hasta 10 personas, incluido el responsable', 'No hay préstamo de balones', 'No se permiten chimpunes ni zapatos'] },
    { id: 'gym', grupo: 'Gimnasio', nombre: 'Match Gym', icono: 'pesa',
      resumen: 'Gimnasio para entrenamiento de fuerza y cardio.',
      incluye: ['Máquinas de cardio y fuerza', 'Pesas libres'],
      reglas: ['Reserva individual', 'Uso obligatorio de toalla', 'Solo bebidas hidratantes en envase de plástico o metal'] },
    { id: 'gaming', grupo: 'Sala Gaming', nombre: 'Sala Gaming', icono: 'mando',
      resumen: 'Computadoras gamer y consolas PlayStation.',
      incluye: ['PC gamer con audífonos', 'Consolas PlayStation con 2 mandos'],
      reglas: ['PC: reserva individual', 'PlayStation: máximo 2 personas por consola', 'No se permiten alimentos ni bebidas'] }
  ];

  var ELENCOS = [
    { id: 'marinera', nombre: 'Elenco de Marinera', icono: 'panuelo',
      descripcion: 'Representa a la universidad en concursos y presentaciones de marinera norteña y limeña.',
      ensayos: 'Por confirmar', audiciones: 'Al inicio de cada ciclo' },
    { id: 'folklore', nombre: 'Elenco de Folklore', icono: 'tambor',
      descripcion: 'Danzas tradicionales de la costa, sierra y selva del Perú.',
      ensayos: 'Por confirmar', audiciones: 'Al inicio de cada ciclo' },
    { id: 'moderna', nombre: 'Elenco de Danza Moderna', icono: 'danza',
      descripcion: 'Danza contemporánea, urbana y montajes coreográficos.',
      ensayos: 'Por confirmar', audiciones: 'Al inicio de cada ciclo' }
  ];

  var PREGUNTAS = [
    ['¿Dónde reservo un espacio?', 'En el Campus Virtual, desde una computadora: Servicios universitarios → Autónoma Match. En «Cómo reservar» tienes la guía paso a paso y un QR para llevártela.'],
    ['¿Los talleres tienen cupo?', 'No: los talleres y experiencias no tienen límite de cupo. En «Talleres y experiencias» ves cuáles hay, cuándo y dónde.'],
    ['¿Cómo entro a un elenco?', 'Las audiciones abren al inicio de cada ciclo. En «Elencos» puedes dejar tu celular y te avisamos.'],
    ['Vengo a una sala de ensayo, ¿qué hago?', 'Regístrate en «Registro de ingreso al Match» (escaneas un QR) y muestra tu carné.'],
    ['¿Hay tópico?', 'Sí, al costado derecho de la oficina del Match.'],
    ['¿Qué necesito para ingresar?', 'Tu carné universitario físico o el carné digital de la app Soy Autónoma.'],
    ['¿Y si pierdo algo?', 'Cada usuario es responsable de sus objetos personales. Si encontraste o perdiste algo, pide un turno de atención.']
  ];

  var REGLAMENTO = [
    'Horario: lunes a viernes de 9:00 a 21:00 y sábados de 9:00 a 18:00.',
    'Las reservas de espacios se hacen en el Campus Virtual, con mínimo 3 días de anticipación y máximo 2 por semana.',
    'Turnos de 60 minutos con 15 minutos de tolerancia; luego se libera el espacio.',
    'Ingreso con carné universitario físico o digital (app Soy Autónoma).',
    'Prohibido el alcohol, sustancias y el tabaco (incluso electrónico).',
    'Cada usuario es responsable de sus objetos personales.',
    'Tópico: al costado derecho de la oficina del Match.',
    'Reporta daños o incumplimientos en la oficina administrativa.'
  ];

  /* Integrantes y docentes de los elencos — SOLO PARA PROBAR ANTES DE CONECTAR LA HOJA (datos ficticios).
     ⚠ No escribas aquí DNI reales: este archivo es público en GitHub Pages.
     La lista real va en la pestaña «Integrantes» de la hoja de Google del área. */
  var DEMO_INTEGRANTES = [
    { tipo: 'DNI', doc: '72451836', nombre: 'María Quispe Rojas', elenco: 'marinera', rol: 'Integrante' },
    { tipo: 'DNI', doc: '45678912', nombre: 'Luis Torres Huamán', elenco: 'folklore', rol: 'Integrante' },
    { tipo: 'DNI', doc: '45678912', nombre: 'Luis Torres Huamán', elenco: 'moderna', rol: 'Integrante' },
    { tipo: 'DNI', doc: '09876543', nombre: 'Rosa Medina Paredes', elenco: 'marinera', rol: 'Docente' },
    { tipo: 'CE', doc: '001234567', nombre: 'Valentina Gómez Ríos', elenco: 'moderna', rol: 'Integrante' }
  ];

  /* ------------------------------------------------------------ Utilidades */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function deISO(s) { var p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function sumarDias(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function hoy() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function fechaLarga(s) { var d = deISO(s); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function fechaCorta(s) { var d = deISO(s); return DIAS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + '/' + (d.getMonth() + 1); }
  function horaTxt(h) { return pad2(h) + ':00'; }
  function rangoHora(h) { return horaTxt(h) + ' – ' + horaTxt(h + 1); }
  function lunesDe(s) { var d = deISO(s); var dia = (d.getDay() + 6) % 7; return iso(sumarDias(d, -dia)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ocultarDoc(doc) { doc = String(doc); return doc.length <= 4 ? doc : doc.slice(0, 2) + '•'.repeat(doc.length - 4) + doc.slice(-2); }
  var ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  function codigo(n) { var s = '', a = new Uint32Array(n || 6); (global.crypto || global.msCrypto).getRandomValues(a); for (var i = 0; i < a.length; i++) s += ALFABETO[a[i] % ALFABETO.length]; return s; }
  function espacio(id) { for (var i = 0; i < ESPACIOS.length; i++) if (ESPACIOS[i].id === id) return ESPACIOS[i]; return null; }

  /* SHA-256 (para el PIN de instalación; no depende de HTTPS) */
  function sha256(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mp = Math.pow, mw = mp(2, 32), res = '', words = [], blen = ascii.length * 8, i, j;
    var hash = [], k = [], pc = 0, isC = {};
    for (var c = 2; pc < 64; c++) { if (!isC[c]) { for (i = 0; i < 313; i += c) isC[i] = c; hash[pc] = (mp(c, .5) * mw) | 0; k[pc++] = (mp(c, 1 / 3) * mw) | 0; } }
    hash = hash.slice(0, 8);
    ascii += '\x80'; while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) { j = ascii.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
    words[words.length] = ((blen / mw) | 0); words[words.length] = blen;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oh = hash; hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
          (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oh[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; res += (b < 16 ? '0' : '') + b.toString(16); }
    return res;
  }
  CONFIG.PIN_DEMO_SHA256 = sha256('match-demo:739154');   // PIN de instalación: 739154

  /* QR (modo byte, corrección M, versiones 1–10) — sin librerías */
  var QR = (function () {
    var EXP = [], LOG = [], x = 1, i;
    for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    function mul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
    function gen(n) { var p = [1]; for (var i = 0; i < n; i++) { var q = new Array(p.length + 1).fill(0); for (var j = 0; j < p.length; j++) { q[j] ^= p[j]; q[j + 1] ^= mul(p[j], EXP[i]); } p = q; } return p; }
    function resto(datos, n) { var g = gen(n), r = new Array(n).fill(0); datos.forEach(function (d) { var f = d ^ r.shift(); r.push(0); for (var i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f); }); return r; }
    var TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
    var EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
    var NB = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    var ALIN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
    function bit(v, i) { return ((v >>> i) & 1) !== 0; }

    function crear(texto) {
      var bytes = Array.prototype.slice.call(new TextEncoder().encode(texto));
      var v, cap;
      for (v = 1; v <= 9; v++) { cap = TOTAL[v] - EC[v] * NB[v]; if (4 + 8 + bytes.length * 8 <= cap * 8) break; }
      if (v > 9) throw new Error('Texto demasiado largo para el QR');
      // Flujo de bits
      var bits = [];
      function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
      put(4, 4); put(bytes.length, 8); bytes.forEach(function (b) { put(b, 8); });
      put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
      var datos = []; for (i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; datos.push(b); }
      for (var pad = 0xEC; datos.length < cap; pad ^= 0xEC ^ 0x11) datos.push(pad);
      // Bloques e intercalado
      var nb = NB[v], ec = EC[v], corto = Math.floor(cap / nb), largos = cap % nb, bloques = [], pos = 0;
      for (i = 0; i < nb; i++) { var len = corto + (i >= nb - largos ? 1 : 0); var d = datos.slice(pos, pos + len); pos += len; bloques.push({ d: d, e: resto(d, ec) }); }
      var final = [];
      for (i = 0; i <= corto; i++) bloques.forEach(function (bl) { if (i < bl.d.length) final.push(bl.d[i]); });
      for (i = 0; i < ec; i++) bloques.forEach(function (bl) { final.push(bl.e[i]); });
      // Matriz
      var n = 17 + 4 * v, m = [], f = [];
      for (i = 0; i < n; i++) { m.push(new Array(n).fill(false)); f.push(new Array(n).fill(false)); }
      function set(x, y, val) { m[y][x] = val; f[y][x] = true; }
      for (i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
      [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (c) {
        for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
          var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
          if (xx >= 0 && xx < n && yy >= 0 && yy < n) set(xx, yy, d !== 2 && d !== 4);
        }
      });
      var al = ALIN[v];
      for (i = 0; i < al.length; i++) for (var k = 0; k < al.length; k++) {
        if ((i === 0 && k === 0) || (i === 0 && k === al.length - 1) || (i === al.length - 1 && k === 0)) continue;
        for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) set(al[i] + dx2, al[k] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
      }
      function formato(mask) {
        var d = (0 << 3) | mask, r = d; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
        var b = ((d << 10) | r) ^ 0x5412;
        for (i = 0; i <= 5; i++) set(8, i, bit(b, i));
        set(8, 7, bit(b, 6)); set(8, 8, bit(b, 7)); set(7, 8, bit(b, 8));
        for (i = 9; i < 15; i++) set(14 - i, 8, bit(b, i));
        for (i = 0; i < 8; i++) set(n - 1 - i, 8, bit(b, i));
        for (i = 8; i < 15; i++) set(8, n - 15 + i, bit(b, i));
        set(8, n - 8, true);
      }
      formato(0);
      if (v >= 7) {
        var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
        var vb = (v << 12) | r;
        for (i = 0; i < 18; i++) { var a = n - 11 + i % 3, bb = Math.floor(i / 3); set(a, bb, bit(vb, i)); set(bb, a, bit(vb, i)); }
      }
      // Datos en zigzag
      var idx = 0;
      for (var der = n - 1; der >= 1; der -= 2) {
        if (der === 6) der = 5;
        for (var vert = 0; vert < n; vert++) for (var jj = 0; jj < 2; jj++) {
          var xx = der - jj, arriba = ((der + 1) & 2) === 0, yy = arriba ? n - 1 - vert : vert;
          if (!f[yy][xx] && idx < final.length * 8) { m[yy][xx] = bit(final[idx >>> 3], 7 - (idx & 7)); idx++; }
        }
      }
      var MASK = [
        function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; },
        function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; },
        function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
        function (x, y) { return x * y % 2 + x * y % 3 === 0; },
        function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; },
        function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }
      ];
      function aplicar(k) { for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (!f[y][x] && MASK[k](x, y)) m[y][x] = !m[y][x]; }
      function penal() {
        var p = 0, x, y, run, oscuros = 0;
        for (y = 0; y < n; y++) { run = 1; for (x = 1; x < n; x++) { if (m[y][x] === m[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
        for (x = 0; x < n; x++) { run = 1; for (y = 1; y < n; y++) { if (m[y][x] === m[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
        for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) { var c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
        for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (m[y][x]) oscuros++;
        p += Math.floor(Math.abs(oscuros * 20 - n * n * 10) / (n * n)) * 10;
        return p;
      }
      var mejor = 0, minP = Infinity;
      for (k = 0; k < 8; k++) { aplicar(k); formato(k); var pp = penal(); if (pp < minP) { minP = pp; mejor = k; } aplicar(k); }
      aplicar(mejor); formato(mejor);
      return m;
    }
    function svg(texto, px) {
      var m = crear(texto), n = m.length, q = 4, t = n + q * 2, path = '';
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) path += 'M' + (x + q) + ',' + (y + q) + 'h1v1h-1z';
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + t + ' ' + t + '" width="' + (px || 220) + '" height="' + (px || 220) + '" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect width="100%" height="100%" fill="#fff"/><path d="' + path + '" fill="#000"/></svg>';
    }
    return { crear: crear, svg: svg };
  })();

  /* ---------------------------------------------------------------- 4. DEMO */
  // Base de datos de prueba en el navegador. Imita exactamente al Apps Script.
  var DEMO_KEY = 'cultura_demo_db_v1';
  function demoCargar() {
    var db; try { db = JSON.parse(localStorage.getItem(DEMO_KEY)); } catch (e) { db = null; }
    if (!db) db = { personas: {}, visitas: [], inscripciones: [], turnos: [], intereses: [], sugerencias: [], ensayos: [], enlaces: [], seq: { turno: 0, visita: 0 } };
    db.ensayos = db.ensayos || []; db.enlaces = db.enlaces || [];
    return db;
  }
  function demoGuardar(db) { try { localStorage.setItem(DEMO_KEY, JSON.stringify(db)); } catch (e) {} }
  function demoTalleres(desde, hasta) {
    // Eventos de ejemplo (en producción vienen del Google Calendar del área)
    var plantillas = [
      { serie: 'teatro', titulo: 'Taller de Teatro', tipo: 'taller', dias: [2, 4], hora: 18, dur: 2, sala: 'Sala de ensayo', profesor: 'Por confirmar', desc: 'Expresión corporal, improvisación y montaje de una obra corta.' },
      { serie: 'guitarra', titulo: 'Taller de Guitarra', tipo: 'taller', dias: [1, 3], hora: 17, dur: 1.5, sala: 'Aula de música', profesor: 'Por confirmar', desc: 'Desde cero: acordes básicos y ritmos peruanos.' },
      { serie: 'marinera-inicial', titulo: 'Taller de Marinera Inicial', tipo: 'taller', dias: [5], hora: 16, dur: 2, sala: 'Sala de ensayo', profesor: 'Por confirmar', desc: 'Pasos básicos de marinera norteña. No necesitas experiencia.' },
      { serie: 'cine', titulo: 'Experiencia: Noche de Cine', tipo: 'experiencia', dias: [3], hora: 19, dur: 2, sala: 'Auditorio', profesor: '—', desc: 'Proyección y conversatorio. Una sola sesión.' },
      { serie: 'yoga', titulo: 'Experiencia: Yoga al aire libre', tipo: 'experiencia', dias: [6], hora: 10, dur: 1, sala: 'Campo de grass', profesor: 'Por confirmar', desc: 'Sesión para principiantes. Trae tu mat si tienes.' },
      { serie: 'ens-marinera', titulo: 'Ensayo: Elenco de Marinera', tipo: 'ensayo', elencoId: 'marinera', dias: [1, 3, 5], hora: 18, dur: 2, sala: 'Sala de ensayo', profesor: '', desc: '' },
      { serie: 'ens-folklore', titulo: 'Ensayo: Elenco de Folklore', tipo: 'ensayo', elencoId: 'folklore', dias: [2, 4], hora: 17, dur: 2, sala: 'Sala de ensayo', profesor: '', desc: '' },
      { serie: 'ens-moderna', titulo: 'Ensayo: Elenco de Danza Moderna', tipo: 'ensayo', elencoId: 'moderna', dias: [2, 6], hora: 16, dur: 2, sala: 'Sala de ensayo', profesor: '', desc: '' }
    ];
    var out = [], d = deISO(desde), fin = deISO(hasta);
    for (; d <= fin; d = sumarDias(d, 1)) {
      plantillas.forEach(function (p) {
        if (p.dias.indexOf(d.getDay()) < 0) return;
        var f = iso(d), hi = p.hora, mi = Math.round((p.hora % 1) * 60), finH = p.hora + p.dur;
        out.push({ id: p.serie + '_' + f, serie: p.serie, titulo: p.titulo, tipo: p.tipo, fecha: f,
          inicio: pad2(Math.floor(hi)) + ':' + pad2(mi), fin: pad2(Math.floor(finH)) + ':' + pad2(Math.round((finH % 1) * 60)),
          sala: p.sala, profesor: p.profesor, descripcion: p.desc, elencoId: p.elencoId || '' });
      });
    }
    return out;
  }
  function err(msg) { return { ok: false, error: msg }; }
  function okR(datos) { return { ok: true, datos: datos }; }
  function clavePersona(p) { return p.tipo + ':' + String(p.doc).toUpperCase(); }
  var PANEL_INTENTOS_KEY = 'cultura_demo_panel_intentos';
  function demoAPI(accion, d) {
    var db = demoCargar(), r, i, res;
    switch (accion) {
      case 'persona.buscar':
        var base = db.personas[clavePersona(d)] || null;
        var mios = DEMO_INTEGRANTES.filter(function (x) { return clavePersona(x) === clavePersona(d); });
        var nom = (base && base.nombre) || (mios[0] && mios[0].nombre) || '';
        if (!nom) return okR(null);
        return okR({ tipo: d.tipo, doc: String(d.doc).toUpperCase(), nombre: nom,
          elencos: mios.map(function (x) { return { id: x.elenco, rol: x.rol }; }) });
      case 'visita.iniciar':
        var prev = db.personas[clavePersona(d)];
        db.personas[clavePersona(d)] = { tipo: d.tipo, doc: d.doc, nombre: d.nombre || (prev && prev.nombre) || '' };
        var id = d.id || 'V' + (++db.seq.visita);
        if (db.visitas.some(function (v) { return v.id === id; })) return okR({ id: id });
        db.visitas.push({ id: id, inicio: new Date().toISOString(), tipo: d.tipo, doc: d.doc, nombre: d.nombre, motivos: [], fin: '', cierre: '' });
        demoGuardar(db); return okR({ id: id });
      case 'visita.motivo':
        r = db.visitas.filter(function (v) { return v.id === d.id; })[0];
        if (r && r.motivos.indexOf(d.motivo) < 0) { r.motivos.push(d.motivo); demoGuardar(db); }
        return okR(true);
      case 'visita.cerrar':
        r = db.visitas.filter(function (v) { return v.id === d.id; })[0];
        if (r && !r.cierre) { r.fin = new Date().toISOString(); r.cierre = d.cierre || 'Terminó'; demoGuardar(db); }
        return okR(true);
      case 'talleres.listar':
        return okR(demoTalleres(d.desde, d.hasta));
      case 'inscripcion.crear':
        var ya = db.inscripciones.some(function (x) { return x.estado === 'activa' && x.clave === d.clave && clavePersona(x.persona) === clavePersona(d.persona); });
        if (ya) return err('Ya estás inscrito(a) en esta actividad.');
        r = { id: 'I' + codigo(5), creado: new Date().toISOString(), clave: d.clave, titulo: d.titulo, tipo: d.tipo, detalle: d.detalle, persona: d.persona, estado: 'activa' };
        db.inscripciones.push(r); demoGuardar(db); return okR(r);
      case 'inscripciones.de':
        return okR(db.inscripciones.filter(function (x) { return x.estado === 'activa' && clavePersona(x.persona) === clavePersona(d); }));
      case 'inscripcion.cancelar':
        r = db.inscripciones.filter(function (x) { return x.id === d.id && clavePersona(x.persona) === clavePersona(d.persona); })[0];
        if (!r) return err('No encontramos esa inscripción.');
        r.estado = 'cancelada'; demoGuardar(db); return okR(true);
      case 'turno.crear':
        var num = ++db.seq.turno, enEspera = db.turnos.filter(function (t) { return t.estado === 'espera'; }).length;
        r = { numero: 'A-' + pad2(num % 100), creado: new Date().toISOString(), persona: d.persona, tema: d.tema, estado: 'espera' };
        db.turnos.push(r); demoGuardar(db); return okR({ numero: r.numero, delante: enEspera });
      case 'interes.crear':
        db.intereses.push({ creado: new Date().toISOString(), elenco: d.elenco, persona: d.persona, celular: d.celular || '' });
        demoGuardar(db); return okR(true);
      case 'ensayo.registrar':
        var yaE = db.ensayos.some(function (x) { return x.elencoId === d.elencoId && x.fecha === d.fecha && clavePersona(x.persona) === clavePersona(d.persona); });
        if (yaE) return err('Ya registraste tu asistencia a este ensayo hoy.');
        // Solo quien está en la lista del elenco puede firmar; el rol sale de la lista
        var miembro = DEMO_INTEGRANTES.filter(function (x) { return x.elenco === d.elencoId && clavePersona(x) === clavePersona(d.persona); })[0];
        if (!miembro) return err('No figuras en la lista de este elenco. Acércate al personal del Servicio Cultural.');
        d.rol = miembro.rol; d.persona = { tipo: d.persona.tipo, doc: d.persona.doc, nombre: miembro.nombre };
        if (!/^data:image\/png;base64,/.test(d.firma || '')) return err('Falta la firma.');
        r = { id: 'E' + codigo(6), creado: new Date().toISOString(), fecha: d.fecha, elencoId: d.elencoId, elenco: d.elenco, rol: d.rol, persona: d.persona, firma: d.firma };
        db.ensayos.push(r); demoGuardar(db); return okR({ id: r.id });
      case 'enlace.abrir':
        db.enlaces.push({ creado: new Date().toISOString(), enlace: d.enlace, persona: d.persona || null });
        demoGuardar(db); return okR(true);
      case 'sugerencia.crear':
        db.sugerencias.push({ creado: new Date().toISOString(), categoria: d.categoria, texto: d.texto, persona: d.persona });
        demoGuardar(db); return okR(true);
      /* ---- Panel del personal ---- */
      case 'panel.login':
        var st; try { st = JSON.parse(localStorage.getItem(PANEL_INTENTOS_KEY)) || { n: 0, hasta: 0 }; } catch (x) { st = { n: 0, hasta: 0 }; }
        if (Date.now() < st.hasta) return err('Demasiados intentos. Espera ' + Math.ceil((st.hasta - Date.now()) / 60000) + ' min.');
        if (sha256('match-demo:' + d.pin) !== CONFIG.PIN_DEMO_SHA256) {
          st.n++; if (st.n >= 5) { st.hasta = Date.now() + 5 * 60000; st.n = 0; }
          localStorage.setItem(PANEL_INTENTOS_KEY, JSON.stringify(st));
          return err(st.hasta > Date.now() ? 'Demasiados intentos. Bloqueado 5 minutos.' : 'PIN incorrecto.');
        }
        localStorage.removeItem(PANEL_INTENTOS_KEY);
        var tk = codigo(24); sessionStorage.setItem('cultura_demo_token', tk); return okR({ token: tk });
      default:
        if (accion.indexOf('panel.') === 0) {
          if (!d || d.token !== sessionStorage.getItem('cultura_demo_token')) return err('Sesión vencida. Ingresa el PIN otra vez.');
          if (accion === 'panel.datos') return okR({ enlaces: db.enlaces, visitas: db.visitas, inscripciones: db.inscripciones, turnos: db.turnos, intereses: db.intereses, sugerencias: db.sugerencias,
            ensayos: db.ensayos.map(function (x) { var c = JSON.parse(JSON.stringify(x)); delete c.firma; return c; }), ahora: new Date().toISOString() });
          if (accion === 'panel.ensayo') return okR(db.ensayos.filter(function (x) { return x.fecha === d.fecha; }));
          if (accion === 'panel.turno') { r = db.turnos.filter(function (x) { return x.numero === d.numero && x.estado !== 'atendido'; })[0]; if (r) { r.estado = d.estado; r.actualizado = new Date().toISOString(); demoGuardar(db); } return okR(true); }
        }
        return err('Acción desconocida: ' + accion);
    }
  }

  /* ----------------------------------------------------------------- 3. API */
  function enviar(accion, datos) {
    // text/plain evita la consulta previa CORS que Apps Script no admite
    return fetch(CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion: accion, datos: datos || {} }) })
      .then(function (r) { return r.json(); });
  }
  // El registro de visitas nunca se pierde: si no hay conexión, queda en cola y se reenvía solo
  var COLA_KEY = 'cultura_cola_visitas';
  function cola() { try { return JSON.parse(localStorage.getItem(COLA_KEY)) || []; } catch (e) { return []; } }
  function guardarCola(c) { try { localStorage.setItem(COLA_KEY, JSON.stringify(c)); } catch (e) {} }
  var vaciando = false;
  function vaciarCola() {
    if (vaciando || !CONFIG.API_URL) return; var c = cola(); if (!c.length) return;
    vaciando = true;
    enviar(c[0].accion, c[0].datos).then(function () { guardarCola(cola().slice(1)); vaciando = false; vaciarCola(); })
      .catch(function () { vaciando = false; });
  }
  function api(accion, datos) {
    if (!CONFIG.API_URL) {
      return new Promise(function (ok) { setTimeout(function () { ok(demoAPI(accion, datos || {})); }, 120); });
    }
    if (accion.indexOf('visita.') === 0 || accion === 'enlace.abrir') {
      if (cola().length) { var c = cola(); c.push({ accion: accion, datos: datos }); guardarCola(c); vaciarCola(); return Promise.resolve(okR(true)); }
      return enviar(accion, datos).catch(function () { var c = cola(); c.push({ accion: accion, datos: datos }); guardarCola(c); return okR(true); });
    }
    return enviar(accion, datos).catch(function () { return err('Sin conexión. Intenta de nuevo o pide ayuda al personal.'); });
  }
  if (typeof setInterval !== 'undefined') setInterval(vaciarCola, 30000);

  // Contenido editable desde la hoja (si existe); si no, se usa el de este archivo
  function cargarContenido() {
    if (!CONFIG.API_URL) return Promise.resolve();
    return api('contenido').then(function (r) {
      if (!r || !r.ok || !r.datos) return;
      if (r.datos.espacios && r.datos.espacios.length) { ESPACIOS.length = 0; Array.prototype.push.apply(ESPACIOS, r.datos.espacios); }
      if (r.datos.elencos && r.datos.elencos.length) { ELENCOS.length = 0; Array.prototype.push.apply(ELENCOS, r.datos.elencos); }
      var en = r.datos.enlaces;
      if (en) {
        if (en.canal && en.canal.url) ENLACES.canal = en.canal;
        if (en.registro && en.registro.url) ENLACES.registro = en.registro;
        if (en.encuestas && en.encuestas.length) ENLACES.encuestas = en.encuestas;
      }
    });
  }

  // Conexión con la hoja del área, guardada en este dispositivo (se configura desde el panel)
  function guardarConexion(url) {
    url = String(url || '').trim();
    try { if (url) localStorage.setItem(CLAVE_API, url); else localStorage.removeItem(CLAVE_API); } catch (e) {}
  }
  function probarConexion(url) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion: 'ping', datos: {} }) })
      .then(function (r) { return r.json(); }).catch(function () { return err('No se pudo conectar con esa dirección.'); });
  }

  global.MATCH = {
    CONFIG: CONFIG, ESPACIOS: ESPACIOS, ELENCOS: ELENCOS, ENLACES: ENLACES,
    grupo: function (id) { return ELENCOS.filter(function (x) { return x.id === id; })[0] || null; }, PREGUNTAS: PREGUNTAS, REGLAMENTO: REGLAMENTO,
    api: api, cargarContenido: cargarContenido, demo: !CONFIG.API_URL,
    guardarConexion: guardarConexion, probarConexion: probarConexion,
    util: { pad2: pad2, iso: iso, deISO: deISO, sumarDias: sumarDias, hoy: hoy, fechaLarga: fechaLarga, fechaCorta: fechaCorta,
      horaTxt: horaTxt, rangoHora: rangoHora, lunesDe: lunesDe, esc: esc, ocultarDoc: ocultarDoc, espacio: espacio, 
      sha256: sha256, codigo: codigo, DIAS: DIAS, MESES: MESES },
    QR: QR
  };
})(window);
