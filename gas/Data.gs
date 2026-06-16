function getBootstrapSe_(payload) {
  var session = seRequireSession_(payload.token);
  return seOk_({
    user: session,
    catalogs: seCatalogs_(),
    recent: seRecentRecords_(session, 50),
    dashboard: seDashboard_(session)
  });
}

function saveSurveySe_(payload) {
  var session = seRequireSession_(payload.token);
  if (!seCan_(session, ['admin', 'supervisor', 'cargador'])) throw new Error('No tiene permiso para cargar fichas.');
  var record = payload.record || {};
  var form = record.form || {};
  validateSurvey_(form);

  var localId = String(record.local_id || '');
  if (localId) {
    var existing = seFindRecordByLocalId_(localId);
    if (existing) return seOk_({ id_registro: existing.id_registro, duplicate: true });
  }

  var id = 'SE-' + Utilities.getUuid();
  var now = seIso_();
  var flags = qualityFlags_(form);
  seAppendObject_(SE_SHEETS.REGISTROS, {
    id_registro: id,
    local_id: localId,
    fecha_creacion: now,
    fecha_relevamiento: form.fecha_relevamiento || '',
    usuario_carga: session.usuario,
    nombre_usuario: session.nombre,
    rol_usuario: session.rol,
    estado: 'SINCRONIZADO',
    origen: record.origin || 'online',
    sync_status: 'SINCRONIZADO',
    app_version: record.app_version || SE_CONFIG.APP_VERSION,
    instrument_version: record.instrument_version || SE_CONFIG.INSTRUMENT_VERSION,
    comunidad_indigena: form.comunidad_indigena || '',
    comunidad_indigena_otro: form.comunidad_indigena_otro || '',
    pueblo: form.pueblo || '',
    distrito: form.distrito || '',
    distrito_otro: form.distrito_otro || '',
    lider_comunitario: form.lider_comunitario || '',
    nombre_representante: form.nombre_representante || '',
    reside_desde: form.reside_desde || '',
    comunidades_frecuenta: form.comunidades_frecuenta || '',
    latitud: form.latitud || '',
    longitud: form.longitud || '',
    precision_gps: form.precision_gps || '',
    payload_json: JSON.stringify(form),
    calidad_flags_json: JSON.stringify(flags)
  }, SE_HEADERS.REGISTROS);
  seAppendResponses_(id, localId, now, session, record.instrument_version || SE_CONFIG.INSTRUMENT_VERSION, form);
  seLog_('save_survey', session.usuario, session.rol, id, 'registro', { comunidad: form.comunidad_indigena });
  return seOk_({ id_registro: id, flags: flags });
}

function listSurveysSe_(payload) {
  var session = seRequireSession_(payload.token);
  return seOk_({ records: seRecentRecords_(session, Number(payload.limit || 100)) });
}

function getDashboardSe_(payload) {
  var session = seRequireSession_(payload.token);
  return seOk_({ dashboard: seDashboard_(session), recent: seRecentRecords_(session, 100) });
}

function validateSurvey_(form) {
  var required = [
    ['fecha_relevamiento', 'Fecha del relevamiento'],
    ['encuestador', 'Persona encuestadora'],
    ['comunidad_indigena', 'Comunidad indigena'],
    ['distrito', 'Distrito'],
    ['nombre_representante', 'Nombre del representante de la familia'],
    ['consentimiento', 'Consentimiento']
  ];
  required.forEach(function(item) {
    if (!form[item[0]]) throw new Error('Falta campo obligatorio: ' + item[1]);
  });
}

function qualityFlags_(form) {
  var flags = [];
  if (!form.latitud || !form.longitud) flags.push('SIN_GPS');
  if (form.comunidad_indigena === 'Otros' && !form.comunidad_indigena_otro) flags.push('OTRA_COMUNIDAD_SIN_DETALLE');
  if (form.distrito === 'Otros' && !form.distrito_otro) flags.push('OTRO_DISTRITO_SIN_DETALLE');
  if (!form.observaciones_generales) flags.push('SIN_OBSERVACION_CIERRE');
  return flags;
}

function seFindRecordByLocalId_(localId) {
  var rows = seRows_(SE_SHEETS.REGISTROS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].local_id || '') === String(localId)) return rows[i];
  }
  return null;
}

function seRecentRecords_(session, limit) {
  var rows = seRows_(SE_SHEETS.REGISTROS).reverse();
  if (session.rol === 'cargador') {
    rows = rows.filter(function(r) { return seNormalize_(r.usuario_carga) === seNormalize_(session.usuario); });
  }
  var records = rows.slice(0, limit || 100).map(sePublicRecord_);
  if (records.length) return records;
  return seLegacySourceRecords_(limit || 100);
}

function sePublicRecord_(row) {
  var form = {};
  try {
    form = row.payload_json ? JSON.parse(row.payload_json) : {};
  } catch (err) {
    form = {};
  }
  return {
    id_registro: row.id_registro,
    local_id: row.local_id,
    created_at: row.fecha_creacion,
    fecha_relevamiento: row.fecha_relevamiento,
    usuario_carga: row.usuario_carga,
    nombre_usuario: row.nombre_usuario,
    estado: row.estado,
    sync_status: row.sync_status,
    app_version: row.app_version,
    instrument_version: row.instrument_version,
    comunidad_indigena: row.comunidad_indigena,
    nombre_representante: row.nombre_representante,
    form: form
  };
}

function seDashboard_(session) {
  var rows = seRows_(SE_SHEETS.REGISTROS);
  if (session.rol === 'cargador') {
    rows = rows.filter(function(r) { return seNormalize_(r.usuario_carga) === seNormalize_(session.usuario); });
  }
  if (!rows.length) {
    rows = seLegacySourceRecords_(1000).map(function(r) {
      return {
        comunidad_indigena: r.comunidad_indigena,
        usuario_carga: r.usuario_carga || 'base_2025'
      };
    });
  }
  var byCommunity = {};
  var byUser = {};
  rows.forEach(function(r) {
    var community = r.comunidad_indigena || 'Sin comunidad';
    byCommunity[community] = (byCommunity[community] || 0) + 1;
    byUser[r.usuario_carga || 'Sin usuario'] = (byUser[r.usuario_carga || 'Sin usuario'] || 0) + 1;
  });
  return {
    total: rows.length,
    byCommunity: byCommunity,
    byUser: byUser,
    generatedAt: seIso_()
  };
}

function seLegacySourceRecords_(limit) {
  var ss = seSpreadsheet_();
  var sh = ss.getSheetByName(SE_SOURCE_SHEET);
  if (!sh || sh.getLastRow() < 3) return [];
  var lastRow = Math.min(sh.getLastRow(), (limit || 100) + 2);
  var lastCol = Math.min(sh.getLastColumn(), 20);
  var values = sh.getRange(1, 1, lastRow, lastCol).getValues();
  var headers = values[1] || [];
  var out = [];
  for (var r = 2; r < values.length; r++) {
    var row = values[r];
    if (!row.some(function(v) { return v !== '' && v !== null; })) continue;
    var form = {
      fecha_relevamiento: row[2] ? seDateFromValue_(row[2]) : '',
      comunidad_indigena: row[3] || '',
      nombre_representante: row[4] || '',
      reside_desde: row[5] || '',
      comunidades_frecuenta: row[6] || '',
      fuente_alimentos: seLegacyMulti_(headers, row, ['Producion propia', ' Compra', 'Donacion', 'Trueque'], 7),
      lugar_obtencion_alimentos: seLegacyMulti_(headers, row, ['Su comunidad', 'Estancias Vecinas'], 12)
    };
    out.push({
      id_registro: 'BASE2025-' + (row[1] || (r + 1)),
      local_id: '',
      created_at: row[2] ? seIsoFromValue_(row[2]) : '',
      fecha_relevamiento: form.fecha_relevamiento,
      usuario_carga: 'base_2025',
      nombre_usuario: 'Base 2025',
      estado: 'BASE_2025',
      sync_status: 'BASE_2025',
      app_version: SE_CONFIG.APP_VERSION,
      instrument_version: '2025-base',
      comunidad_indigena: form.comunidad_indigena,
      nombre_representante: form.nombre_representante,
      form: form
    });
  }
  return out.reverse();
}

function seLegacyMulti_(headers, row, labels, startIndex) {
  var result = [];
  labels.forEach(function(label, idx) {
    var value = row[startIndex + idx];
    if (String(value) === '1' || value === 1 || value === true) result.push(String(label).trim());
  });
  return result;
}

function seDateFromValue_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') return seDate_(value);
  return String(value || '').slice(0, 10);
}

function seIsoFromValue_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') return seIso_(value);
  return String(value || '');
}

function seCatalogs_() {
  var result = {};
  seRows_(SE_SHEETS.CATALOGOS).forEach(function(r) {
    if (seNormalize_(r.activo) !== 'si') return;
    var key = String(r.catalogo || '');
    if (!key) return;
    if (!result[key]) result[key] = [];
    result[key].push({ value: String(r.valor || ''), label: String(r.etiqueta || r.valor || '') });
  });
  Object.keys(result).forEach(function(key) {
    result[key].sort(function(a, b) { return String(a.label).localeCompare(String(b.label)); });
  });
  return result;
}

function seAppendResponses_(id, localId, now, session, instrumentVersion, form) {
  var sh = seEnsureHeader_(SE_SHEETS.RESPUESTAS, SE_HEADERS.RESPUESTAS);
  var values = [];
  Object.keys(form).forEach(function(key) {
    var value = form[key];
    if (value === '' || value === null || value === undefined) return;
    if (Array.isArray(value) && !value.length) return;
    values.push([
      id,
      localId,
      now,
      session.usuario,
      instrumentVersion,
      sectionForField_(key),
      key,
      labelForField_(key),
      Array.isArray(value) ? value.join(' | ') : String(value)
    ]);
  });
  if (values.length) sh.getRange(sh.getLastRow() + 1, 1, values.length, SE_HEADERS.RESPUESTAS.length).setValues(values);
}

function sectionForField_(field) {
  if (/agua/.test(field)) return 'Agua';
  if (/madera/.test(field)) return 'Madera';
  if (/pesca|caza/.test(field)) return 'Pesca y caza';
  if (/miel|artesania/.test(field)) return 'Miel y artesania';
  if (/vivienda|gps|latitud|longitud|bano|techo|pared|piso|luz/.test(field)) return 'Vivienda y ubicacion';
  if (/alimento|coccion/.test(field)) return 'Alimentos';
  if (/recurso|especie/.test(field)) return 'Recursos no maderables';
  if (/mujer|aty|cedula|carnet|escolar|alfabet|responsable|visita/.test(field)) return 'Organizacion y documentacion';
  if (/cambio|amenaza|estrategia|recomendacion|observacion/.test(field)) return 'Percepcion y cierre';
  return 'Identificacion';
}

function labelForField_(field) {
  return String(field || '').replace(/_/g, ' ');
}
