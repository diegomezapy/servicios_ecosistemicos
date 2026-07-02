function setupServiciosEcosistemicos() {
  seCoreReady_();
  seedSeConfig_();
  var tempPassword = Utilities.getUuid().slice(0, 8);
  var userSeed = seedSeUsers_(tempPassword);
  var catalogSeed = seedSeCatalogs_();
  var instrumentSeed = seedSeInstrument_();
  seAppendObject_(SE_SHEETS.VERSIONES, {
    fecha_hora: seIso_(),
    version: SE_CONFIG.APP_VERSION,
    instrument_version: SE_CONFIG.INSTRUMENT_VERSION,
    descripcion: 'Setup inicial o actualizacion de Servicios Ecosistemicos',
    usuario: 'setup'
  }, SE_HEADERS.VERSIONES);
  return seOk_({
    message: 'Estructura creada/actualizada',
    version: SE_CONFIG.APP_VERSION,
    catalogos_agregados: catalogSeed.added,
    instrumento_campos_agregados: instrumentSeed.added,
    instrumento_campos_esperados: instrumentSeed.expected,
    usuarios_creados: userSeed.created,
    password_temporal_si_creo_usuarios: userSeed.created.length ? tempPassword : ''
  });
}

function seedSeConfig_() {
  var rows = seRows_(SE_SHEETS.CONFIG);
  var existing = {};
  rows.forEach(function(r) { existing[String(r.parametro)] = true; });
  [
    ['APP_NAME', SE_CONFIG.APP_NAME, 'Nombre visible del sistema', 'SI'],
    ['APP_VERSION', SE_CONFIG.APP_VERSION, 'Version de la app', 'SI'],
    ['INSTRUMENT_VERSION', SE_CONFIG.INSTRUMENT_VERSION, 'Version del instrumento de relevamiento', 'SI'],
    ['SHEET_ID', SE_CONFIG.SHEET_ID, 'Planilla operativa', 'SI'],
    ['DRIVE_FOLDER_ID', SE_CONFIG.DRIVE_FOLDER_ID, 'Carpeta compartida de evidencias', 'SI'],
    ['PERMITIR_OFFLINE', 'SI', 'Permite cola offline en frontend', 'SI']
  ].forEach(function(row) {
    if (!existing[row[0]]) {
      seAppendObject_(SE_SHEETS.CONFIG, { parametro: row[0], valor: row[1], descripcion: row[2], activo: row[3] }, SE_HEADERS.CONFIG);
    }
  });
}

function seedSeUsers_(tempPassword) {
  var rows = seRows_(SE_SHEETS.USUARIOS);
  var existing = {};
  var created = [];
  rows.forEach(function(r) { existing[seNormalize_(r.usuario)] = r; });
  [
    ['admin', 'Administrador', SE_CONFIG.ADMIN_EMAIL, 'admin', 'Administrador operativo fijo.'],
    ['diego.meza', 'Diego Meza', SE_CONFIG.ADMIN_EMAIL, 'admin', 'Administrador principal. Cambiar contrasena temporal en produccion.'],
    ['osvaldo.gonzalez', 'Osvaldo Gonzalez', '', 'admin', 'Administrador autorizado. Cambiar contrasena temporal en produccion.'],
    ['latiffi.chelala', 'Latiffi Chelala', '', 'admin', 'Administrador autorizado. Cambiar contrasena temporal en produccion.'],
    ['noelia.mendoza', 'Noelia Mendoza', '', 'admin', 'Administrador autorizado. Cambiar contrasena temporal en produccion.'],
    ['rafael.bobadilla', 'Rafael Bobadilla', '', 'admin', 'Administrador autorizado. Cambiar contrasena temporal en produccion.']
  ].forEach(function(u) {
    var key = seNormalize_(u[0]);
    var row = existing[key];
    var data = {
      usuario: u[0],
      password_hash: key === 'admin' ? seFixedAdminPasswordHash_() : (row && row.password_hash ? row.password_hash : seHashPassword_(tempPassword)),
      nombre: u[1],
      correo: u[2],
      rol: 'admin',
      activo: 'SI',
      observacion: u[4]
    };
    if (row) {
      seUpdateRowObject_(SE_SHEETS.USUARIOS, row._row, data);
    } else {
      data.fecha_creacion = seIso_();
      data.ultimo_acceso = '';
      seAppendObject_(SE_SHEETS.USUARIOS, data, SE_HEADERS.USUARIOS);
      created.push(u[0]);
    }
  });
  rows.forEach(function(row) {
    if (seNormalize_(row.rol) === 'admin' && !seIsOfficialAdmin_(row.usuario) && !seIsOfficialAdmin_(row.correo)) {
      seUpdateRowObject_(SE_SHEETS.USUARIOS, row._row, { rol: 'cargador', observacion: 'Rol ajustado: solo lista oficial puede ser admin.' });
    }
  });
  return { created: created };
}

function seedSeCatalogs_() {
  var rows = seRows_(SE_SHEETS.CATALOGOS);
  var existing = {};
  rows.forEach(function(r) { existing[[r.catalogo, r.valor].join('|')] = true; });
  var items = [];
  function add(catalogo, valor, etiqueta, orden) {
    items.push({ catalogo: catalogo, valor: valor, etiqueta: etiqueta || valor, orden: orden || 1, activo: 'SI' });
  }
  ['Takuarita', "Vy'a Renda", 'Takuarendyju', 'Otros'].forEach(function(v, i) { add('comunidad_indigena', v, v, i + 1); });
  ['Mbya Guarani', 'Pai Tavytera', 'Otros'].forEach(function(v, i) { add('pueblo', v, v, i + 1); });
  ['Sargento Jose Felix Lopez', 'Concepcion', 'Belen', 'Horqueta', 'Otros'].forEach(function(v, i) { add('distrito', v, v, i + 1); });
  ['SI', 'NO'].forEach(function(v, i) { add('si_no', v, v === 'SI' ? 'Si' : 'No', i + 1); });
  ['Suficiente', 'Regular', 'Insuficiente', 'No sabe'].forEach(function(v, i) { add('disponibilidad', v, v, i + 1); });
  ['Mayor disponibilidad', 'Menor disponibilidad', 'No detectado'].forEach(function(v, i) { add('cambio_disponibilidad', v, v, i + 1); });
  ['Diaria', 'Semanal', 'Quincenal', 'Mensual', 'Estacional', 'Ocasional', 'No realiza'].forEach(function(v, i) { add('frecuencia', v, v, i + 1); });
  ['Produccion propia', 'Compra', 'Donacion', 'Trueque', 'Recoleccion del entorno', 'Otros'].forEach(function(v, i) { add('fuente_alimentos', v, v, i + 1); });
  ['Dentro de la comunidad', 'Estancias vecinas', 'Propiedades Paracel', 'Arroyo, río o naciente', 'Mercado o comercio local', 'Otros'].forEach(function(v, i) { add('lugar_recurso', v, v, i + 1); });
  ['Trementina', 'Gavilan', 'Zanja Moroti', 'Hermosa', 'Soledad', 'Recalde Cue', 'Rancho Z', 'Mandyju', 'San Liberato', 'Otros'].forEach(function(v, i) { add('estancias', v, v, i + 1); });
  [
    ['1: Casa', '1: Casa'],
    ['2: Rancho', '2: Rancho'],
    ['3: Dpto. o piso', '3: Dpto. o piso'],
    ['4: Pieza de inquilinato', '4: Pieza de inquilinato'],
    ['5: Vivienda improvisada', '5: Vivienda improvisada'],
    ['6: Otro', '6: Otro (especificar)']
  ].forEach(function(v, i) { add('tipo_vivienda', v[0], v[1], i + 1); });
  [
    ['1: Estaqueo', '1: Estaqueo'],
    ['2: Adobe', '2: Adobe'],
    ['3: Madera', '3: Madera'],
    ['4: Ladrillo', '4: Ladrillo'],
    ['5: Bloque de cemento', '5: Bloque de cemento'],
    ['6: Tronco de palma', '6: Tronco de palma'],
    ['7: Cartón, hule, madera de embalaje', '7: Cartón, hule, madera de embalaje'],
    ['8: No tiene pared', '8: No tiene pared'],
    ['9: Otro', '9: Otro (especificar)']
  ].forEach(function(v, i) { add('material_pared', v[0], v[1], i + 1); });
  [
    ['1: Teja', '1: Teja'],
    ['2: Fibrocemento', '2: Fibrocemento'],
    ['3: Chapa de zinc', '3: Chapa de zinc'],
    ['4: Paja, palma o karanday', '4: Paja, palma o karanday'],
    ['5: Cartón, hule o lona', '5: Cartón, hule o lona'],
    ['6: No tiene techo', '6: No tiene techo'],
    ['7: Otro', '7: Otro (especificar)']
  ].forEach(function(v, i) { add('material_techo', v[0], v[1], i + 1); });
  [
    ['1: Red cloacal', '1: Red cloacal'],
    ['2: Cámara séptica y pozo ciego', '2: Cámara séptica y pozo ciego'],
    ['3: Pozo ciego', '3: Pozo ciego'],
    ['4: Letrina común', '4: Letrina común'],
    ['5: Superficie o campo abierto', '5: Superficie o campo abierto'],
    ['6: Otro', '6: Otro (especificar)']
  ].forEach(function(v, i) { add('tipo_desague', v[0], v[1], i + 1); });
  [
    '1: ESSAP', '2: Junta de saneamiento', '3: Red comunitaria', '4: Red o prestador privado',
    '5: Pozo artesiano', '6: Pozo con bomba', '7: Pozo sin bomba', '8: Manantial o naciente',
    '9: Tajamar, río o arroyo', '10: Agua de lluvia', '11: Aguatero', '12: Otra fuente'
  ].forEach(function(v, i) {
    add('fuente_agua_hogar', v, v, i + 1);
    add('fuente_agua_beber', v, v, i + 1);
  });
  ['Cañería dentro de la vivienda', 'Cañería fuera de la vivienda, dentro del terreno', 'Acarreo desde una fuente cercana', 'Acarreo desde una fuente lejana', 'Entrega por aguatero o tercero', 'Otros'].forEach(function(v, i) { add('llega_agua_beber', v, v, i + 1); });
  ['Pozo común', 'Pozo en el terreno propio', 'Arroyo', 'Río', 'Captación de lluvia', 'Naciente', 'Tajamar', 'Otros'].forEach(function(v, i) { add('fuente_agua_natural', v, v, i + 1); });
  ['Beber', 'Cocinar', 'Higiene personal', 'Lavado de ropa', 'Animales', 'Riego o chacra', 'Construcción', 'Otros'].forEach(function(v, i) { add('uso_agua_natural', v, v, i + 1); });
  ['Fogón', 'Leña al ras del suelo', 'Leña con trípode', 'Carbón', 'Gas', 'Electricidad', 'Otros'].forEach(function(v, i) { add('metodo_coccion', v, v, i + 1); });
  var pending = [];
  items.forEach(function(item) {
    var key = [item.catalogo, item.valor].join('|');
    if (!existing[key]) pending.push(item);
  });
  return { added: seAppendObjects_(SE_SHEETS.CATALOGOS, pending, SE_HEADERS.CATALOGOS) };
}

function seedSeInstrument_() {
  var fields = (typeof SE_GENERATED_INSTRUMENT_FIELDS !== 'undefined' && SE_GENERATED_INSTRUMENT_VERSION === SE_CONFIG.INSTRUMENT_VERSION) ? SE_GENERATED_INSTRUMENT_FIELDS : [
    ['Identificacion', 'fecha_relevamiento', 'Fecha del relevamiento', 'date', 'SI', '', 1],
    ['Identificacion', 'encuestador', 'Persona encuestadora', 'text', 'SI', '', 2],
    ['Identificacion', 'comunidad_indigena', 'Comunidad indigena', 'radio', 'SI', 'comunidad_indigena', 3],
    ['Identificacion', 'nombre_representante', 'Nombre del representante de la familia', 'text', 'SI', '', 4],
    ['Identificacion', 'comunidades_frecuenta', 'Otra comunidad que frecuenta', 'multiselect', 'NO', 'comunidad_indigena', 5],
    ['Vivienda', 'latitud', 'Latitud', 'number', 'NO', '', 6],
    ['Vivienda', 'longitud', 'Longitud', 'number', 'NO', '', 7],
    ['Vivienda', 'foto_ficha', 'Foto de la FINCA', 'photo', 'NO', '', 8],
    ['Vivienda', 'tipo_vivienda', 'Tipo de vivienda', 'radio', 'NO', 'tipo_vivienda', 9],
    ['Vivienda', 'material_pared', 'Material principal de paredes', 'multiselect', 'NO', 'material_pared', 10],
    ['Vivienda', 'material_techo', 'Material principal del techo', 'radio', 'NO', 'material_techo', 11],
    ['Vivienda', 'cuenta_bano', 'Cuenta con baño', 'radio', 'NO', 'si_no', 12],
    ['Vivienda', 'tipo_desague', 'Tipo de desagüe sanitario', 'radio', 'NO', 'tipo_desague', 13],
    ['Agua', 'fuente_agua_hogar', 'Fuente principal de agua del hogar', 'multiselect', 'NO', 'fuente_agua_hogar', 14],
    ['Alimentos', 'fuente_alimentos', 'Fuentes de alimentos', 'ranked_multiselect', 'SI', 'fuente_alimentos', 15],
    ['Alimentos', 'lugar_obtencion_alimentos', 'Lugar de obtención de alimentos', 'ranked_multiselect', 'NO', 'lugar_recurso', 16],
    ['Alimentos', 'metodo_coccion', 'Métodos de cocción de alimentos', 'multiselect', 'NO', 'metodo_coccion', 17],
    ['Agua', 'fuente_agua_beber', 'Fuente principal de agua para beber', 'multiselect', 'NO', 'fuente_agua_beber', 18],
    ['Agua', 'tipo_acceso_agua', 'El agua que beben llega a través de...', 'radio', 'NO', 'llega_agua_beber', 19],
    ['Agua', 'usa_agua_natural', 'Utiliza agua de fuentes naturales', 'radio', 'NO', 'si_no', 20],
    ['Agua', 'fuente_agua_natural', 'Tipo de fuente natural de agua utilizada', 'multiselect', 'NO', 'fuente_agua_natural', 21],
    ['Agua', 'uso_agua_natural', 'Para qué utiliza el agua de la fuente natural', 'multiselect', 'NO', 'uso_agua_natural', 22],
    ['Agua', 'frecuencia_agua', 'Frecuencia de acceso a fuentes naturales de agua', 'radio', 'NO', 'frecuencia', 23],
    ['Agua', 'tiempo_agua_natural', 'Tiempo dedicado a obtener agua de fuentes naturales', 'text', 'NO', '', 24],
    ['Agua', 'cantidad_agua_natural_litros', 'Cantidad diaria de agua natural (litros)', 'number', 'NO', '', 25],
    ['Agua', 'cambios_agua', 'Cambios percibidos en acceso/disponibilidad de agua', 'radio', 'NO', 'cambio_disponibilidad', 26],
    ['Agua', 'atribucion_cambio_agua', 'A qué atribuye el cambio en la disponibilidad de agua', 'textarea', 'NO', '', 27],
    ['Madera', 'usa_madera', 'Usa madera de origen natural', 'radio', 'NO', 'si_no', 28],
    ['Recursos', 'especies_recursos', 'Especies recolectadas', 'textarea', 'NO', '', 29],
    ['Pesca y caza', 'realiza_pesca', 'Realiza pesca', 'radio', 'NO', 'si_no', 30],
    ['Pesca y caza', 'realiza_caza', 'Realiza caza', 'radio', 'NO', 'si_no', 31],
    ['Miel y artesania', 'recolecta_miel', 'Recolecta miel', 'radio', 'NO', 'si_no', 32],
    ['Cierre', 'observaciones_generales', 'Observaciones generales', 'textarea', 'NO', '', 33]
  ];
  var rows = seRows_(SE_SHEETS.INSTRUMENTO);
  var versionRows = rows.filter(function(r) { return String(r.version) === SE_CONFIG.INSTRUMENT_VERSION; });
  var existingFields = {};
  var existingActive = {};
  versionRows.forEach(function(r) { existingFields[String(r.campo || '')] = r; });
  versionRows.forEach(function(r) { existingActive[String(r.campo || '')] = seActiveFlag_(r.activo); });
  var complete = versionRows.length === fields.length && fields.every(function(f) {
    var row = existingFields[String(f[1])];
    return row &&
      String(row.seccion || '') === String(f[0]) &&
      String(row.etiqueta || '') === String(f[2]) &&
      String(row.tipo || '') === String(f[3]) &&
      String(row.obligatorio || '') === String(f[4]) &&
      String(row.catalogo || '') === String(f[5]) &&
      String(row.orden || '') === String(f[6]);
  });
  if (complete) return { added: 0, expected: fields.length };
  if (versionRows.length) {
    seDeleteRowsByNumbers_(SE_SHEETS.INSTRUMENTO, versionRows.map(function(r) { return r._row; }));
  }
  var objects = fields.map(function(f) {
    return {
      version: SE_CONFIG.INSTRUMENT_VERSION,
      seccion: f[0],
      campo: f[1],
      etiqueta: f[2],
      tipo: f[3],
      obligatorio: f[4],
      catalogo: f[5],
      orden: f[6],
      activo: existingActive[String(f[1])] || 'SI'
    };
  });
  return { added: seAppendObjects_(SE_SHEETS.INSTRUMENTO, objects, SE_HEADERS.INSTRUMENTO), expected: fields.length };
}

function seDeleteRowsByNumbers_(sheetName, rowNumbers) {
  if (!rowNumbers || !rowNumbers.length) return;
  var sh = seSheet_(sheetName);
  var rows = rowNumbers.slice().sort(function(a, b) { return b - a; });
  var start = rows[0];
  var count = 1;
  for (var i = 1; i < rows.length; i++) {
    if (rows[i] === start - count) {
      count++;
    } else {
      sh.deleteRows(start - count + 1, count);
      start = rows[i];
      count = 1;
    }
  }
  sh.deleteRows(start - count + 1, count);
}
