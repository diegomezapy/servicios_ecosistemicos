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
  form = seStoreEvidencePhotos_(form, id, localId);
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
    comunidades_frecuenta: seCellValue_(form.comunidades_frecuenta),
    latitud: form.latitud || '',
    longitud: form.longitud || '',
    precision_gps: form.precision_gps || '',
    foto_ficha_url: form.foto_ficha_url || '',
    foto_ficha_file_id: form.foto_ficha_file_id || '',
    payload_json: JSON.stringify(form),
    calidad_flags_json: JSON.stringify(flags)
  }, SE_HEADERS.REGISTROS);
  seAppendResponses_(id, localId, now, session, record.instrument_version || SE_CONFIG.INSTRUMENT_VERSION, form);
  seLog_('save_survey', session.usuario, session.rol, id, 'registro', { comunidad: form.comunidad_indigena });
  return seOk_({
    id_registro: id,
    flags: flags,
    foto_ficha_url: form.foto_ficha_url || '',
    foto_ficha_file_id: form.foto_ficha_file_id || ''
  });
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
    ['nombre_representante', 'Nombre del representante de la familia']
  ];
  required.forEach(function(item) {
    if (!form[item[0]]) throw new Error('Falta campo obligatorio: ' + item[1]);
  });
}

function qualityFlags_(form) {
  var flags = [];
  if (!form.latitud || !form.longitud) flags.push('SIN_GPS');
  if (form.comunidad_indigena === 'Otros' && !form.comunidad_indigena_otro) flags.push('OTRA_COMUNIDAD_SIN_DETALLE');
  if (!form.observaciones_generales) flags.push('SIN_OBSERVACION_CIERRE');
  return flags;
}

function seStoreEvidencePhotos_(form, id, localId) {
  form = form || {};
  var photo = form.foto_ficha;
  if (!photo || typeof photo !== 'object' || !photo.data_url) return form;
  var match = String(photo.data_url || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return form;
  var mime = match[1] || 'image/jpeg';
  var ext = mime.indexOf('png') !== -1 ? 'png' : 'jpg';
  var safeName = String(photo.name || 'foto_ficha')
    .replace(/\.[^.]+$/, '')
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .slice(0, 48) || 'foto_ficha';
  var fileName = id + '_' + safeName + '.' + ext;
  var bytes = Utilities.base64Decode(match[2]);
  var blob = Utilities.newBlob(bytes, mime, fileName);
  var folder = DriveApp.getFolderById(SE_CONFIG.DRIVE_FOLDER_ID);
  var file = folder.createFile(blob);
  file.setDescription('Evidencia fotografica Servicios Ecosistemicos. Registro: ' + id + '. Local: ' + (localId || ''));
  form.foto_ficha_url = file.getUrl();
  form.foto_ficha_file_id = file.getId();
  form.foto_ficha = {
    name: photo.name || fileName,
    type: mime,
    original_size: photo.original_size || '',
    width: photo.width || '',
    height: photo.height || '',
    drive_file_id: file.getId(),
    url: file.getUrl()
  };
  return form;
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
    var fuenteAguaHogar = seDecodeCode_(row.fuente_agua_hogar_codigo, seCodeMaps_().fuenteAguaHogar);
    var agua24Horas = seDecodeCode_(row.agua_24_horas_codigo, seCodeMaps_().siNo);
    var usaAguaNatural = seDecodeCode_(row.usa_agua_natural_codigo, seCodeMaps_().siNo);
    var tipoVivienda = seDecodeCode_(row.tipo_vivienda_codigo, seCodeMaps_().tipoVivienda2025);
    var usaMadera = seDecodeCode_(row.uso_madera_natural_codigo, seCodeMaps_().siNo);
    var realizaPesca = seDecodeCode_(row.pesca_codigo, seCodeMaps_().siNo);
    var realizaCaza = seDecodeCode_(row.caza_codigo, seCodeMaps_().siNo);
    var recolectaAlimentos = seDecodeCode_(row.recoleccion_alimentos_codigo, seCodeMaps_().siNo);
    var realizaArtesania = seDecodeCode_(row.artesania_codigo, seCodeMaps_().siNo);
    var recolectaMiel = seDecodeCode_(row.recoleccion_miel_codigo, seCodeMaps_().siNo);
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
        tipo_vivienda: tipoVivienda,
        tipo_vivienda_codigo: row.tipo_vivienda_codigo || '',
        fuente_alimentos: row.fuente_alimentos || '',
        lugar_obtencion_alimentos: row.lugar_obtencion_alimentos || '',
        fuente_agua_hogar: fuenteAguaHogar,
        fuente_agua_hogar_codigo: row.fuente_agua_hogar_codigo || '',
        agua_24_horas: agua24Horas,
        agua_24_horas_codigo: row.agua_24_horas_codigo || '',
        usa_agua_natural: usaAguaNatural,
        usa_agua_natural_codigo: row.usa_agua_natural_codigo || '',
        usa_madera: usaMadera,
        uso_madera_natural_codigo: row.uso_madera_natural_codigo || '',
        realiza_pesca: realizaPesca,
        pesca_codigo: row.pesca_codigo || '',
        realiza_caza: realizaCaza,
        caza_codigo: row.caza_codigo || '',
        realiza_recoleccion_alimentos: recolectaAlimentos,
        recoleccion_alimentos_codigo: row.recoleccion_alimentos_codigo || '',
        realiza_artesania: realizaArtesania,
        artesania_codigo: row.artesania_codigo || '',
        recolecta_miel: recolectaMiel,
        recoleccion_miel_codigo: row.recoleccion_miel_codigo || ''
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
  var currentRecords = rows.map(sePublicRecord_);
  var referenceRecords = seReferenceRecords_(1000);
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
    dimensions: seDashboardDimensions_(referenceRecords, currentRecords),
    generatedAt: seIso_()
  };
}

function seDashboardDimensions_(referenceRecords, currentRecords) {
  var specs = seDimensionSpecs_();
  return {
    referenceTotal: referenceRecords.length,
    currentTotal: currentRecords.length,
    items: specs.map(function(spec) {
      var reference = seMetricCounts_(referenceRecords, spec, 'reference');
      var current = seMetricCounts_(currentRecords, spec, 'current');
      return {
        id: spec.id,
        section: spec.section,
        title: spec.title,
        kind: spec.kind,
        positiveLabel: spec.positiveLabel || '',
        note: spec.note || '',
        reference2025: reference,
        edition2026: current,
        deltaPositivePct: seDeltaPct_(reference.positivePct, current.positivePct),
        deltaAnswered: current.answered - reference.answered
      };
    })
  };
}

function seDimensionSpecs_() {
  return [
    { id: 'fuente_alimentos', section: 'Alimentos', title: 'Fuentes de alimentos', kind: 'distribution', field: 'fuente_alimentos', note: 'Multiple seleccion; una ficha puede contar en mas de una fuente.' },
    { id: 'recoleccion_alimentos', section: 'Alimentos', title: 'Recoleccion de alimentos', kind: 'boolean', positiveLabel: 'SI', custom: 'recoleccion_alimentos' },
    { id: 'tipo_vivienda', section: 'Vivienda', title: 'Tipo de vivienda declarado', kind: 'distribution', field: 'tipo_vivienda', note: 'El catalogo 2025 conserva categorias originales del Excel.' },
    { id: 'fuente_agua_hogar', section: 'Agua', title: 'Fuente principal de agua del hogar', kind: 'distribution', field: 'fuente_agua_hogar' },
    { id: 'agua_24_horas', section: 'Agua', title: 'Agua disponible 24 horas', kind: 'boolean', field: 'agua_24_horas', positiveLabel: 'SI' },
    { id: 'usa_agua_natural', section: 'Agua', title: 'Uso de fuentes naturales de agua', kind: 'boolean', custom: 'usa_agua_natural', positiveLabel: 'SI' },
    { id: 'usa_madera', section: 'Madera', title: 'Uso de madera de origen natural', kind: 'boolean', field: 'usa_madera', positiveLabel: 'SI' },
    { id: 'realiza_pesca', section: 'Pesca y caza', title: 'Realiza pesca', kind: 'boolean', field: 'realiza_pesca', positiveLabel: 'SI' },
    { id: 'realiza_caza', section: 'Pesca y caza', title: 'Realiza caza', kind: 'boolean', field: 'realiza_caza', positiveLabel: 'SI' },
    { id: 'recolecta_miel', section: 'Miel y artesania', title: 'Recolecta miel', kind: 'boolean', field: 'recolecta_miel', positiveLabel: 'SI' },
    { id: 'realiza_artesania', section: 'Miel y artesania', title: 'Realiza artesania', kind: 'boolean', field: 'realiza_artesania', positiveLabel: 'SI' }
  ];
}

function seMetricCounts_(records, spec, source) {
  var counts = {};
  var answered = 0;
  var positive = 0;
  records.forEach(function(record) {
    var values = seMetricValues_(record, spec, source);
    if (!values.length) return;
    answered++;
    values.forEach(function(value) {
      var label = seCleanMetricLabel_(value);
      if (!label) return;
      counts[label] = (counts[label] || 0) + 1;
    });
    if (spec.kind === 'boolean' && values.some(function(value) { return seIsPositiveMetric_(value, spec.positiveLabel || 'SI'); })) {
      positive++;
    }
  });
  return {
    total: records.length,
    answered: answered,
    missing: Math.max(records.length - answered, 0),
    counts: counts,
    top: seTopMetricEntries_(counts, answered, 6),
    positiveCount: positive,
    positivePct: answered ? positive / answered : ''
  };
}

function seMetricValues_(record, spec, source) {
  var form = record.form || record || {};
  if (spec.custom === 'recoleccion_alimentos') {
    if (source === 'reference') return seValueList_(form.realiza_recoleccion_alimentos);
    if (form.realiza_recoleccion_alimentos) return seValueList_(form.realiza_recoleccion_alimentos);
    var foods = seValueList_(form.fuente_alimentos);
    if (!foods.length) return [];
    return foods.some(function(value) { return /recoleccion|colecta/i.test(seMetricKey_(value)); }) ? ['SI'] : ['NO'];
  }
  if (spec.custom === 'usa_agua_natural') {
    if (source === 'reference') return seValueList_(form.usa_agua_natural);
    if (form.usa_agua_natural) return seValueList_(form.usa_agua_natural);
    return seValueList_(form.fuente_agua_natural).length ? ['SI'] : [];
  }
  return seValueList_(form[spec.field]);
}

function seValueList_(value) {
  if (value === null || value === undefined || value === '') return [];
  if (Array.isArray(value)) {
    return value.reduce(function(acc, item) {
      return acc.concat(seValueList_(item));
    }, []);
  }
  return String(value)
    .split(/\s*(?:;|\||,)\s*/)
    .map(function(item) { return seCleanMetricLabel_(item); })
    .filter(function(item) { return item; });
}

function seTopMetricEntries_(counts, answered, limit) {
  return Object.keys(counts || {}).map(function(label) {
    return {
      label: label,
      count: Number(counts[label] || 0),
      pct: answered ? Number(counts[label] || 0) / answered : ''
    };
  }).sort(function(a, b) {
    return b.count - a.count || String(a.label).localeCompare(String(b.label));
  }).slice(0, limit || 6);
}

function seDeltaPct_(base, current) {
  if (base === '' || current === '' || base === null || current === null || base === undefined || current === undefined) return '';
  return Number(current) - Number(base);
}

function seDecodeCode_(value, map) {
  var key = String(value || '').trim();
  if (!key) return '';
  return map[key] || key;
}

function seCodeMaps_() {
  return {
    siNo: { '1': 'SI', '2': 'NO' },
    fuenteAguaHogar: {
      '1': 'ESSAP',
      '2': 'Junta de saneamiento',
      '3': 'Red comunitaria',
      '4': 'Red o prestador privado',
      '5': 'Pozo artesiano',
      '6': 'Pozo con bomba',
      '7': 'Pozo sin bomba',
      '8': 'Manantial o naciente',
      '9': 'Tajamar, rio o arroyo',
      '10': 'Agua de lluvia',
      '11': 'Aguatero',
      '12': 'Otra fuente'
    },
    tipoVivienda2025: {
      '1': 'Casa',
      '2': 'Rancho',
      '3': 'Departamento o piso',
      '4': 'Pieza de inquilinato',
      '5': 'Vivienda improvisada',
      '6': 'Otro'
    }
  };
}

function seCleanMetricLabel_(value) {
  value = String(value === undefined || value === null ? '' : value).trim().replace(/^\d+\s*:\s*/, '');
  return String(value === undefined || value === null ? '' : value).trim().replace(/[´`’]/g, "'").replace(/\s+/g, ' ');
}

function seMetricKey_(value) {
  return seNormalize_(seCleanMetricLabel_(value));
}

function seIsPositiveMetric_(value, positiveLabel) {
  var key = seMetricKey_(value);
  var expected = seMetricKey_(positiveLabel || 'SI');
  if (key === expected) return true;
  if (expected === 'si' && ['si', 'realiza', 'cultiva', 'tiene', 'cuenta'].indexOf(key) !== -1) return true;
  return false;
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

function seCellValue_(value) {
  if (value === undefined || value === null) return '';
  if (Array.isArray(value)) return value.join(' | ');
  if (typeof value === 'object') return JSON.stringify(value);
  return value;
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
      seCellValue_(value)
    ]);
  });
  if (values.length) sh.getRange(sh.getLastRow() + 1, 1, values.length, SE_HEADERS.RESPUESTAS.length).setValues(values);
}

function sectionForField_(field) {
  if (/agua/.test(field)) return 'Agua';
  if (/madera/.test(field)) return 'Madera';
  if (/pesca|caza/.test(field)) return 'Pesca y caza';
  if (/miel|artesania/.test(field)) return 'Miel y artesania';
  if (/vivienda|gps|latitud|longitud|bano|techo|pared|piso|luz|foto/.test(field)) return 'Vivienda y ubicacion';
  if (/alimento|coccion/.test(field)) return 'Alimentos';
  if (/recurso|especie/.test(field)) return 'Recursos no maderables';
  if (/mujer|aty|cedula|carnet|escolar|alfabet|responsable|visita/.test(field)) return 'Organizacion y documentacion';
  if (/cambio|amenaza|estrategia|recomendacion|observacion/.test(field)) return 'Percepcion y cierre';
  return 'Identificacion';
}

function labelForField_(field) {
  return String(field || '').replace(/_/g, ' ');
}
