function listUsersSe_(payload) {
  var session = seRequireSession_(payload.token);
  if (!seCan_(session, ['admin'])) throw new Error('Solo administradores.');
  var users = seRows_(SE_SHEETS.USUARIOS).map(function(u) {
    return {
      usuario: u.usuario,
      nombre: u.nombre,
      correo: u.correo,
      rol: seEffectiveRole_(u.usuario, u.rol, u.correo),
      activo: u.activo,
      ultimo_acceso: u.ultimo_acceso,
      observacion: u.observacion
    };
  });
  return seOk_({ users: users });
}

function saveUserSe_(payload) {
  var session = seRequireSession_(payload.token);
  if (!seCan_(session, ['admin'])) throw new Error('Solo administradores.');
  var user = payload.user || {};
  var usuario = seNormalize_(user.usuario);
  if (!usuario) throw new Error('Usuario requerido.');
  var role = seEffectiveRole_(usuario, user.rol || 'cargador', user.correo || '');
  var rows = seRows_(SE_SHEETS.USUARIOS);
  var found = null;
  rows.forEach(function(r) { if (seNormalize_(r.usuario) === usuario) found = r; });
  var data = {
    usuario: usuario,
    nombre: user.nombre || usuario,
    correo: user.correo || '',
    rol: role,
    activo: user.activo || 'SI',
    observacion: user.observacion || ''
  };
  if (user.password) data.password_hash = seHashPassword_(user.password);
  if (usuario === 'admin') {
    data.password_hash = seFixedAdminPasswordHash_();
    data.rol = 'admin';
    data.activo = 'SI';
    data.observacion = data.observacion || 'Administrador operativo fijo.';
  }
  if (found) {
    seUpdateRowObject_(SE_SHEETS.USUARIOS, found._row, data);
  } else {
    var tempPassword = Utilities.getUuid().slice(0, 8);
    data.password_hash = data.password_hash || seHashPassword_(tempPassword);
    data.fecha_creacion = seIso_();
    data.ultimo_acceso = '';
    seAppendObject_(SE_SHEETS.USUARIOS, data, SE_HEADERS.USUARIOS);
  }
  seLog_('save_user', session.usuario, session.rol, '', 'admin', usuario);
  return seOk_({ user: data, password_temporal_si_creo_usuario: tempPassword || '' });
}

function setInstrumentFieldStatusSe_(payload) {
  var session = seRequireSession_(payload.token);
  if (!seCan_(session, ['admin'])) throw new Error('Solo administradores.');
  var field = String(payload.field || payload.campo || '').trim();
  if (!field) throw new Error('Campo requerido.');
  var active = seActiveFlag_(payload.active);
  var row = seInstrumentRowByField_(field);
  if (!row) throw new Error('Campo no encontrado en INSTRUMENTO: ' + field);
  seUpdateRowObject_(SE_SHEETS.INSTRUMENTO, row._row, { activo: active });
  seLog_('instrument_field_status', session.usuario, session.rol, '', 'admin', { campo: field, activo: active });
  return seOk_({ fieldStatus: seInstrumentStatusMap_() });
}

function seInstrumentStatusMap_() {
  var map = {};
  seGeneratedInstrumentFields_().forEach(function(field) {
    map[String(field[1] || '')] = 'SI';
  });
  seRows_(SE_SHEETS.INSTRUMENTO).forEach(function(row) {
    if (String(row.version || '') !== SE_CONFIG.INSTRUMENT_VERSION) return;
    var field = String(row.campo || '');
    if (!field) return;
    map[field] = seActiveFlag_(row.activo);
  });
  return map;
}

function seFilterActiveForm_(form) {
  form = form || {};
  var status = seInstrumentStatusMap_();
  var cleaned = {};
  Object.keys(form).forEach(function(key) {
    if (status[key] === 'NO') return;
    cleaned[key] = form[key];
  });
  return cleaned;
}

function seIsInstrumentFieldActive_(field) {
  return seInstrumentStatusMap_()[field] !== 'NO';
}

function seInstrumentRowByField_(field) {
  var rows = seRows_(SE_SHEETS.INSTRUMENTO);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].version || '') === SE_CONFIG.INSTRUMENT_VERSION && String(rows[i].campo || '') === field) return rows[i];
  }
  return null;
}

function seGeneratedInstrumentFields_() {
  if (typeof SE_GENERATED_INSTRUMENT_FIELDS !== 'undefined' && SE_GENERATED_INSTRUMENT_VERSION === SE_CONFIG.INSTRUMENT_VERSION) {
    return SE_GENERATED_INSTRUMENT_FIELDS;
  }
  return [
    ['Identificacion', 'fecha_relevamiento', 'Fecha del relevamiento', 'date', 'SI', '', 1],
    ['Identificacion', 'encuestador', 'Persona encuestadora', 'text', 'SI', '', 2],
    ['Identificacion', 'comunidad_indigena', 'Comunidad indigena', 'radio', 'SI', 'comunidad_indigena', 3],
    ['Identificacion', 'nombre_representante', 'Nombre del representante de la familia', 'text', 'SI', '', 4],
    ['Identificacion', 'comunidades_frecuenta', 'Otra comunidad que frecuenta', 'multiselect', 'NO', 'comunidad_indigena', 5],
    ['Vivienda', 'latitud', 'Latitud', 'number', 'NO', '', 6],
    ['Vivienda', 'longitud', 'Longitud', 'number', 'NO', '', 7],
    ['Vivienda', 'foto_ficha', 'Foto de la FINCA', 'photo', 'NO', '', 8]
  ];
}

function seActiveFlag_(value) {
  return String(value || 'SI').toUpperCase() === 'NO' ? 'NO' : 'SI';
}
