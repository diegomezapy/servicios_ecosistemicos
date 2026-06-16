function setupServiciosEcosistemicos() {
  seCoreReady_();
  seedSeConfig_();
  var tempPassword = Utilities.getUuid().slice(0, 8);
  var userSeed = seedSeUsers_(tempPassword);
  seedSeCatalogs_();
  seedSeInstrument_();
  seAppendObject_(SE_SHEETS.VERSIONES, {
    fecha_hora: seIso_(),
    version: SE_CONFIG.APP_VERSION,
    instrument_version: SE_CONFIG.INSTRUMENT_VERSION,
    descripcion: 'Setup inicial o actualizacion de Servicios Ecosistemicos',
    usuario: Session.getActiveUser().getEmail() || 'script'
  }, SE_HEADERS.VERSIONES);
  return seOk_({
    message: 'Estructura creada/actualizada',
    version: SE_CONFIG.APP_VERSION,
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
      password_hash: row && row.password_hash ? row.password_hash : seHashPassword_(tempPassword),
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
    if (seNormalize_(row.rol) === 'admin' && !seIsOfficialAdmin_(row.usuario)) {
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
  ['Diaria', 'Semanal', 'Quincenal', 'Mensual', 'Estacional', 'Ocasional', 'No realiza'].forEach(function(v, i) { add('frecuencia', v, v, i + 1); });
  ['Trementina', 'Gavilan', 'Zanja Moroti', 'Hermosa', 'Soledad', 'Recalde Cue', 'Rancho Z', 'Mandyju', 'San Liberato', 'Otros'].forEach(function(v, i) { add('estancias', v, v, i + 1); });
  items.forEach(function(item) {
    var key = [item.catalogo, item.valor].join('|');
    if (!existing[key]) seAppendObject_(SE_SHEETS.CATALOGOS, item, SE_HEADERS.CATALOGOS);
  });
}

function seedSeInstrument_() {
  var rows = seRows_(SE_SHEETS.INSTRUMENTO);
  var hasVersion = rows.some(function(r) { return String(r.version) === SE_CONFIG.INSTRUMENT_VERSION; });
  if (hasVersion) return;
  var fields = [
    ['Identificacion', 'fecha_relevamiento', 'Fecha del relevamiento', 'date', 'SI', '', 1],
    ['Identificacion', 'encuestador', 'Persona encuestadora', 'text', 'SI', '', 2],
    ['Identificacion', 'comunidad_indigena', 'Comunidad indigena', 'select', 'SI', 'comunidad_indigena', 3],
    ['Identificacion', 'nombre_representante', 'Nombre del representante de la familia', 'text', 'SI', '', 4],
    ['Agua', 'fuente_agua_hogar', 'Fuente principal de agua del hogar', 'multiselect', 'NO', 'fuente_agua', 5],
    ['Madera', 'usa_madera', 'Usa madera de origen natural', 'radio', 'NO', 'si_no', 6],
    ['Recursos', 'especies_recursos', 'Especies recolectadas', 'textarea', 'NO', '', 7],
    ['Pesca y caza', 'realiza_pesca', 'Realiza pesca', 'radio', 'NO', 'si_no', 8],
    ['Pesca y caza', 'realiza_caza', 'Realiza caza', 'radio', 'NO', 'si_no', 9],
    ['Miel y artesania', 'recolecta_miel', 'Recolecta miel', 'radio', 'NO', 'si_no', 10],
    ['Cierre', 'observaciones_generales', 'Observaciones generales', 'textarea', 'NO', '', 11]
  ];
  fields.forEach(function(f) {
    seAppendObject_(SE_SHEETS.INSTRUMENTO, {
      version: SE_CONFIG.INSTRUMENT_VERSION,
      seccion: f[0],
      campo: f[1],
      etiqueta: f[2],
      tipo: f[3],
      obligatorio: f[4],
      catalogo: f[5],
      orden: f[6],
      activo: 'SI'
    }, SE_HEADERS.INSTRUMENTO);
  });
}
