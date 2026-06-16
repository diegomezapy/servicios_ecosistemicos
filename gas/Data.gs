function getBootstrapSe_(payload) {
  var session = seRequireSession_(payload.token);
  return seOk_({
    user: session,
    catalogs: seCatalogs_(),
    recent: seRecentRecords_(session, 50),
    referenceRecords: seReferenceRecords_(120),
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
  return seOk_({
    records: seRecentRecords_(session, Number(payload.limit || 100)),
    referenceRecords: seReferenceRecords_(Number(payload.referenceLimit || 120))
  });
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
  return records;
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

function seReferenceRecords_(limit) {
  var rows = seRows_(SE_SHEETS.REFERENCIA_2025);
  var max = Number(limit || 120);
  return rows.slice(0, max).map(function(row) {
    var comunidad = seDisplayCommunityName_(row.comunidad_indigena || '');
    return {
      id_registro: row.id_historico || '',
      local_id: '',
      created_at: row.fecha_creacion || '',
      fecha_relevamiento: '2025',
      usuario_carga: 'base_2025',
      nombre_usuario: 'Base historica 2025',
      estado: 'BASE_2025',
      sync_status: 'BASE_2025',
      app_version: SE_CONFIG.APP_VERSION,
      instrument_version: '2025-base',
      comunidad_indigena: comunidad,
      nombre_representante: row.nombre_representante || '',
      source_row_excel: row.source_row_excel || '',
      object_id: row.object_id || '',
      longitud: row.longitud_x || '',
      latitud: row.latitud_y || '',
      form: {
        fecha_relevamiento: '2025',
        comunidad_indigena: comunidad,
        nombre_representante: row.nombre_representante || '',
        reside_desde: row.reside_desde || '',
        comunidades_frecuenta: row.comunidades_frecuenta || '',
        latitud: row.latitud_y || '',
        longitud: row.longitud_x || '',
        fuente_alimentos: row.fuente_alimentos || '',
        fuente_agua_hogar_codigo: row.fuente_agua_hogar_codigo || '',
        uso_madera_natural_codigo: row.uso_madera_natural_codigo || '',
        pesca_codigo: row.pesca_codigo || '',
        caza_codigo: row.caza_codigo || ''
      }
    };
  });
}

function seDashboard_(session) {
  var rows = seRows_(SE_SHEETS.REGISTROS);
  if (session.rol === 'cargador') {
    rows = rows.filter(function(r) { return seNormalize_(r.usuario_carga) === seNormalize_(session.usuario); });
  }
  var byCommunity = {};
  var byUser = {};
  rows.forEach(function(r) {
    var community = seDisplayCommunityName_(r.comunidad_indigena || 'Sin comunidad');
    byCommunity[community] = (byCommunity[community] || 0) + 1;
    byUser[r.usuario_carga || 'Sin usuario'] = (byUser[r.usuario_carga || 'Sin usuario'] || 0) + 1;
  });
  var reference2025 = seReference2025_();
  return {
    total: rows.length,
    byCommunity: byCommunity,
    byUser: byUser,
    edition2026: {
      total: rows.length,
      byCommunity: byCommunity
    },
    reference2025: reference2025,
    comparison: seComparison2025_2026_(reference2025.byCommunity, byCommunity),
    generatedAt: seIso_()
  };
}

function seReference2025_() {
  var byCommunity = {};
  var source = 'RESUMEN_REFERENCIA_2025';
  var rows = seRows_(SE_SHEETS.RESUMEN_REFERENCIA_2025);
  rows.forEach(function(r) {
    var label = seDisplayCommunityName_(r.comunidad_indigena || '');
    if (!label || seNormalize_(label) === 'total') return;
    var count = Number(r.registros_historicos || 0);
    if (!count) return;
    byCommunity[label] = (byCommunity[label] || 0) + count;
  });
  if (!Object.keys(byCommunity).length) {
    source = 'REFERENCIA_2025';
    seRows_(SE_SHEETS.REFERENCIA_2025).forEach(function(r) {
      var label = seDisplayCommunityName_(r.comunidad_indigena || 'Sin comunidad');
      byCommunity[label] = (byCommunity[label] || 0) + 1;
    });
  }
  var total = Object.keys(byCommunity).reduce(function(sum, key) {
    return sum + Number(byCommunity[key] || 0);
  }, 0);
  return {
    year: 2025,
    sourceSheet: source,
    total: total,
    byCommunity: byCommunity
  };
}

function seComparison2025_2026_(referenceCounts, currentCounts) {
  var rows = [];
  var labels = {};
  [referenceCounts || {}, currentCounts || {}].forEach(function(counts) {
    Object.keys(counts).forEach(function(label) {
      labels[seCommunityKey_(label)] = seDisplayCommunityName_(label);
    });
  });
  Object.keys(labels).forEach(function(key) {
    var label = labels[key];
    var base2025 = seCountForCommunity_(referenceCounts, key);
    var edition2026 = seCountForCommunity_(currentCounts, key);
    rows.push({
      comunidad: label,
      base2025: base2025,
      edition2026: edition2026,
      diferencia: edition2026 - base2025,
      avancePct: base2025 ? edition2026 / base2025 : ''
    });
  });
  rows.sort(function(a, b) {
    return (b.base2025 + b.edition2026) - (a.base2025 + a.edition2026) || String(a.comunidad).localeCompare(String(b.comunidad));
  });
  return rows;
}

function seCountForCommunity_(counts, key) {
  counts = counts || {};
  var found = 0;
  Object.keys(counts).forEach(function(label) {
    if (seCommunityKey_(label) === key) found += Number(counts[label] || 0);
  });
  return found;
}

function seCommunityKey_(value) {
  return seNormalize_(String(value || '').replace(/[´`’]/g, "'")).replace(/\s+/g, ' ');
}

function seDisplayCommunityName_(value) {
  return String(value || '').trim().replace(/[´`’]/g, "'");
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
