function getBootstrapSe_(payload) {
  var session = seRequireSession_(payload.token);
  return seOk_({
    user: session,
    permissions: sePermissions_(session),
    catalogs: seCatalogs_(),
    fieldStatus: seInstrumentStatusMap_(),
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
  form = seFilterActiveForm_(form);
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

function listReferenceMicrodataSe_(payload) {
  seRequireSession_(payload.token);
  return seOk_({
    referenceMicrodata: seReferenceMicrodata_(Number(payload.offset || 0), Number(payload.limit || 120), payload.search || '')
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
    if (seIsInstrumentFieldActive_(item[0]) && !form[item[0]]) throw new Error('Falta campo obligatorio: ' + item[1]);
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

function seReferenceRawSheet_() {
  return seSpreadsheet_().getSheetByName('ENCUESTA_GENERAL_2025_RAW');
}

function seReferenceRawValues_() {
  var sh = seReferenceRawSheet_();
  if (!sh || sh.getLastRow() < 2 || sh.getLastColumn() < 2) return null;
  return sh.getDataRange().getDisplayValues();
}

function seReferenceMicrodata_(offset, limit, search) {
  var values = seReferenceRawValues_();
  if (!values) return { sourceSheet: 'ENCUESTA_GENERAL_2025_RAW', total: 0, offset: 0, limit: 0, columns: [], rows: [] };
  var headers = values.shift();
  var columns = headers.map(function(label, idx) {
    return {
      key: 'c' + (idx + 1),
      index: idx + 1,
      label: seCleanRawHeader_(label, idx + 1)
    };
  });
  var term = seNormalize_(search || '');
  var rows = values.map(function(row, idx) {
    return seRaw2025MicroRow_(row, idx + 2);
  }).filter(function(item) {
    if (!term) return true;
    return seNormalize_([
      item.id,
      item.fecha,
      item.comunidad,
      item.representante,
      item.searchText
    ].join(' ')).indexOf(term) !== -1;
  });
  var max = Math.max(1, Math.min(Number(limit || 120), 300));
  var start = Math.max(0, Number(offset || 0));
  return {
    sourceSheet: 'ENCUESTA_GENERAL_2025_RAW',
    total: rows.length,
    offset: start,
    limit: max,
    columns: columns,
    rows: rows.slice(start, start + max).map(function(item) {
      delete item.searchText;
      return item;
    })
  };
}

function seRaw2025MicroRow_(row, rowNumber) {
  var id = row[1] || ('fila-' + rowNumber);
  var comunidad = seDisplayCommunityName_(row[3] || '');
  var representante = row[4] || '';
  return {
    id: id,
    rowNumber: rowNumber,
    fecha: row[2] || '',
    comunidad: comunidad,
    representante: representante,
    values: row,
    searchText: row.join(' ')
  };
}

function seReferenceRecords_(limit) {
  var rawRecords = seReferenceRecordsFromRaw_(limit);
  if (rawRecords.length) return rawRecords;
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

function seReferenceRecordsFromRaw_(limit) {
  var values = seReferenceRawValues_();
  if (!values) return [];
  values.shift();
  var max = Number(limit || 1000);
  return values.slice(0, max).map(function(row, idx) {
    return seRaw2025Record_(row, idx + 2);
  });
}

function seRaw2025Record_(row, rowNumber) {
  var comunidad = seDisplayCommunityName_(row[3] || '');
  var form = {
    fecha_relevamiento: '2025',
    comunidad_indigena: comunidad,
    nombre_representante: row[4] || '',
    reside_desde: row[5] || '',
    comunidades_frecuenta: row[6] || '',
    latitud: row[432] || '',
    longitud: row[431] || '',
    fuente_alimentos: seSelectedFromBinaryCols_(row, [
      [8, 'Producción propia'],
      [9, 'Compra'],
      [10, 'Donación'],
      [11, 'Trueque']
    ], row[11]),
    lugar_obtencion_alimentos: seSelectedFromBinaryCols_(row, [
      [13, 'Su comunidad'],
      [14, 'Estancias vecinas']
    ], row[14]),
    metodo_coccion: seSelectedFromBinaryCols_(row, [
      [20, 'Fogón'],
      [21, 'Leña al ras del suelo'],
      [22, 'Leña con cocina/trípode'],
      [23, 'Fogón en alto'],
      [24, 'Cocina']
    ], row[24]),
    medio_obtencion_medicina: seSelectedFromBinaryCols_(row, [
      [32, 'Puestos de salud'],
      [33, 'Farmacias'],
      [34, 'Medicina natural']
    ], row[34]),
    miembro_hogar_celular: seDecodeSiNo_(row[35]),
    buena_senal: seDecodeSiNo_(row[36]),
    compania_telefonica: seDecodeCode_(row[37], seCodeMaps_().companiaTelefonica),
    electrodomesticos_hogar: seSelectedFromBinaryCols_(row, [
      [39, 'Radio'],
      [40, 'Televisión'],
      [41, 'Celular'],
      [42, 'Heladera'],
      [43, 'Lavarropas']
    ], row[43]),
    tipo_vivienda: seDecodeCode_(row[44], seCodeMaps_().tipoVivienda2025),
    material_pared: seDecodeCode_(row[48], seCodeMaps_().materialPared),
    material_piso: seDecodeCode_(row[50], seCodeMaps_().materialPiso),
    material_techo: seDecodeCode_(row[52], seCodeMaps_().materialTecho),
    disponibilidad_luz_electrica: seDecodeCode_(row[54], seCodeMaps_().luzElectrica),
    cuenta_bano: seDecodeSiNo_(row[56]),
    tipo_desague: seDecodeCode_(row[57], seCodeMaps_().tipoDesague),
    fuente_agua_hogar: seDecodeCode_(row[59], seCodeMaps_().fuenteAguaHogar),
    agua_24_horas: seDecodeSiNo_(row[61]),
    sistema_abastecimiento_agua_hogar: seDecodeCode_(row[62], seCodeMaps_().sistemaAbastecimientoAgua),
    fuente_agua_beber: seDecodeCode_(row[64], seCodeMaps_().fuenteAguaBeber),
    tipo_acceso_agua: seDecodeCode_(row[66], seCodeMaps_().sistemaAbastecimientoAgua),
    agua_obtenida_de: seDecodeCode_(row[68], seCodeMaps_().aguaObtenidaDe),
    medio_transporte_agua: seDecodeCode_(row[73], seCodeMaps_().medioTransporteAgua),
    usa_agua_natural: seDecodeSiNo_(row[74]),
    fuente_agua_natural: seDecodeCode_(row[75], seCodeMaps_().fuenteAguaNatural),
    uso_agua_natural: seDecodeCode_(row[77], seCodeMaps_().usoAguaNatural),
    frecuencia_agua: seDecodeCode_(row[78], seCodeMaps_().frecuenciaAguaNatural),
    tiempo_agua_natural: seDecodeCode_(row[79], seCodeMaps_().tiempoAguaNatural),
    cantidad_agua_natural_litros: row[80] || '',
    agua_natural_suficiente: seDecodeSiNo_(row[83]),
    cambios_agua: seDecodeCode_(row[84], seCodeMaps_().cambioDetectado),
    atribucion_cambio_agua: seDecodeCode_(row[85], seCodeMaps_().atribucionCambioAgua),
    riesgos_agua: seDecodeSiNo_(row[88]),
    usa_madera: seDecodeSiNo_(row[93]),
    lugar_madera: seDecodeCode_(row[94], seCodeMaps_().lugarMadera),
    uso_madera: seDecodeCode_(row[96], seCodeMaps_().usoMadera),
    frecuencia_madera: seDecodeCode_(row[98], seCodeMaps_().frecuenciaRecurso),
    metodo_madera: seSelectedFromBinaryCols_(row, [
      [101, 'Hacha'],
      [102, 'Motosierra'],
      [103, 'Machete']
    ], row[103]),
    madera_suficiente: seDecodeSiNo_(row[107]),
    cambios_madera: seDecodeCode_(row[108], seCodeMaps_().cambioDetectado),
    recolecta_recursos_entorno: seDecodeSiNo_(row[115]),
    uso_recursos_entorno: seDecodeCode_(row[120], seCodeMaps_().usoRecursosEntorno),
    recursos_suficientes: seDecodeSiNo_(row[125]),
    cambios_recursos: seDecodeSiNo_(row[126]),
    realiza_pesca: seDecodeRealiza_(row[133]),
    consume_pesca: seDecodeSiNo_(row[134]),
    cambios_pesca: seDecodeSiNo_(row[136]),
    vende_pesca: seDecodeSiNo_(row[137]),
    frecuencia_pesca: seDecodeCode_(row[138], seCodeMaps_().frecuenciaActividad),
    realiza_caza: seDecodeRealiza_(row[146]),
    consume_caza: seDecodeSiNo_(row[147]),
    cambios_caza: seDecodeSiNo_(row[149]),
    vende_caza: seDecodeSiNo_(row[150]),
    frecuencia_caza: seDecodeCode_(row[152], seCodeMaps_().frecuenciaActividad),
    realiza_recoleccion_alimentos: seDecodeRealiza_(row[159]),
    consume_recoleccion_alimentos: seDecodeSiNo_(row[160]),
    cambios_recoleccion_alimentos: seDecodeSiNo_(row[162]),
    vende_recoleccion_alimentos: seDecodeSiNo_(row[163]),
    frecuencia_recoleccion_alimentos: seDecodeCode_(row[164], seCodeMaps_().frecuenciaActividad),
    realiza_artesania: seDecodeRealiza_(row[172]),
    consume_artesania: seDecodeSiNo_(row[173]),
    vende_artesania: seDecodeSiNo_(row[175]),
    frecuencia_artesania: seDecodeCode_(row[176], seCodeMaps_().frecuenciaActividad),
    recolecta_miel: seDecodeRealiza_(row[184]),
    consume_miel: seDecodeSiNo_(row[185]),
    cambios_miel: seDecodeSiNo_(row[187]),
    vende_miel: seDecodeSiNo_(row[188]),
    frecuencia_miel: seDecodeCode_(row[189], seCodeMaps_().frecuenciaActividad),
    entrenamiento_genero: seDecodeSiNo_(row[197]),
    mujeres_aty_guasu: seDecodeSiNo_(row[198]),
    castigan_ninos: seDecodeSiNo_(row[199]),
    mujeres_decisiones_hogar: seDecodeSiNo_(row[201]),
    recibe_visitas_otras_comunidades: seDecodeSiNo_(row[205]),
    tiene_cultivos_agricolas: seDecodeSiNo_(row[234]),
    produccion_ganadera: seDecodeSiNo_(row[290]),
    accedio_credito_agropecuario: seDecodeSiNo_(row[334]),
    fondos_propios_organizacion: seDecodeSiNo_(row[417])
  };
  return {
    id_registro: row[1] ? 'BASE2025-' + row[1] : 'BASE2025-F' + rowNumber,
    local_id: '',
    created_at: row[2] || '',
    fecha_relevamiento: '2025',
    usuario_carga: 'base_2025',
    nombre_usuario: 'Base historica 2025',
    estado: 'BASE_2025',
    sync_status: 'BASE_2025',
    app_version: SE_CONFIG.APP_VERSION,
    instrument_version: '2025-base',
    comunidad_indigena: comunidad,
    nombre_representante: row[4] || '',
    source_row_excel: rowNumber,
    object_id: row[1] || '',
    longitud: row[431] || '',
    latitud: row[432] || '',
    form: form
  };
}

function seSelectedFromBinaryCols_(row, specs, otherValue) {
  var selected = [];
  specs.forEach(function(spec) {
    var col = spec[0] - 1;
    if (String(row[col] || '') === '1') selected.push(spec[1]);
  });
  if (otherValue) selected.push(String(otherValue));
  return selected;
}

function seDecodeSiNo_(value) {
  return seDecodeCode_(value, seCodeMaps_().siNo);
}

function seDecodeRealiza_(value) {
  return seDecodeCode_(value, { '1': 'Realiza', '2': 'No realiza' });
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
    { id: 'fuente_alimentos', section: 'Alimentos', title: 'Fuentes de alimentos', kind: 'distribution', field: 'fuente_alimentos', note: 'Selección múltiple; una ficha puede contar en más de una fuente.' },
    { id: 'recoleccion_alimentos', section: 'Alimentos', title: 'Recolección de alimentos', kind: 'boolean', positiveLabel: 'SI', custom: 'recoleccion_alimentos' },
    { id: 'metodo_coccion', section: 'Alimentos', title: 'Métodos de cocción', kind: 'distribution', field: 'metodo_coccion' },
    { id: 'medio_obtencion_medicina', section: 'Alimentos', title: 'Obtención de medicamentos o medicina', kind: 'distribution', field: 'medio_obtencion_medicina' },
    { id: 'miembro_hogar_celular', section: 'Conectividad', title: 'Hogar con celular', kind: 'boolean', field: 'miembro_hogar_celular', positiveLabel: 'SI' },
    { id: 'buena_senal', section: 'Conectividad', title: 'Buena señal telefónica', kind: 'boolean', field: 'buena_senal', positiveLabel: 'SI' },
    { id: 'compania_telefonica', section: 'Conectividad', title: 'Compañía telefónica', kind: 'distribution', field: 'compania_telefonica' },
    { id: 'electrodomesticos_hogar', section: 'Conectividad', title: 'Electrodomésticos del hogar', kind: 'distribution', field: 'electrodomesticos_hogar', note: 'Selección múltiple.' },
    { id: 'tipo_vivienda', section: 'Vivienda', title: 'Tipo de vivienda declarado', kind: 'distribution', field: 'tipo_vivienda', note: 'El catálogo 2025 conserva categorías originales del Excel.' },
    { id: 'material_pared', section: 'Vivienda', title: 'Material principal de paredes', kind: 'distribution', field: 'material_pared' },
    { id: 'material_piso', section: 'Vivienda', title: 'Material principal del piso', kind: 'distribution', field: 'material_piso' },
    { id: 'material_techo', section: 'Vivienda', title: 'Material principal del techo', kind: 'distribution', field: 'material_techo' },
    { id: 'cuenta_bano', section: 'Vivienda', title: 'Cuenta con baño', kind: 'boolean', field: 'cuenta_bano', positiveLabel: 'SI' },
    { id: 'tipo_desague', section: 'Vivienda', title: 'Tipo de desagüe sanitario', kind: 'distribution', field: 'tipo_desague' },
    { id: 'fuente_agua_hogar', section: 'Agua', title: 'Fuente principal de agua del hogar', kind: 'distribution', field: 'fuente_agua_hogar' },
    { id: 'fuente_agua_beber', section: 'Agua', title: 'Fuente principal de agua para beber', kind: 'distribution', field: 'fuente_agua_beber' },
    { id: 'tipo_acceso_agua', section: 'Agua', title: 'Cómo llega el agua para beber', kind: 'distribution', field: 'tipo_acceso_agua' },
    { id: 'agua_24_horas', section: 'Agua', title: 'Agua disponible 24 horas', kind: 'boolean', field: 'agua_24_horas', positiveLabel: 'SI' },
    { id: 'usa_agua_natural', section: 'Agua', title: 'Uso de fuentes naturales de agua', kind: 'boolean', custom: 'usa_agua_natural', positiveLabel: 'SI' },
    { id: 'fuente_agua_natural', section: 'Agua', title: 'Tipo de fuente natural de agua', kind: 'distribution', field: 'fuente_agua_natural' },
    { id: 'uso_agua_natural', section: 'Agua', title: 'Uso del agua natural', kind: 'distribution', field: 'uso_agua_natural' },
    { id: 'cambios_agua', section: 'Agua', title: 'Cambios percibidos en disponibilidad de agua', kind: 'distribution', field: 'cambios_agua' },
    { id: 'usa_madera', section: 'Madera', title: 'Uso de madera de origen natural', kind: 'boolean', field: 'usa_madera', positiveLabel: 'SI' },
    { id: 'lugar_madera', section: 'Madera', title: 'Lugar de obtención de madera', kind: 'distribution', field: 'lugar_madera' },
    { id: 'uso_madera', section: 'Madera', title: 'Uso de madera', kind: 'distribution', field: 'uso_madera' },
    { id: 'metodo_madera', section: 'Madera', title: 'Métodos para obtener madera', kind: 'distribution', field: 'metodo_madera' },
    { id: 'recolecta_recursos_entorno', section: 'Recursos', title: 'Recolecta frutos, semillas o plantas', kind: 'boolean', field: 'recolecta_recursos_entorno', positiveLabel: 'SI' },
    { id: 'realiza_pesca', section: 'Pesca y caza', title: 'Realiza pesca', kind: 'boolean', field: 'realiza_pesca', positiveLabel: 'SI' },
    { id: 'consume_pesca', section: 'Pesca y caza', title: 'Consume pesca', kind: 'boolean', field: 'consume_pesca', positiveLabel: 'SI' },
    { id: 'vende_pesca', section: 'Pesca y caza', title: 'Vende pesca', kind: 'boolean', field: 'vende_pesca', positiveLabel: 'SI' },
    { id: 'realiza_caza', section: 'Pesca y caza', title: 'Realiza caza', kind: 'boolean', field: 'realiza_caza', positiveLabel: 'SI' },
    { id: 'consume_caza', section: 'Pesca y caza', title: 'Consume caza', kind: 'boolean', field: 'consume_caza', positiveLabel: 'SI' },
    { id: 'vende_caza', section: 'Pesca y caza', title: 'Vende caza', kind: 'boolean', field: 'vende_caza', positiveLabel: 'SI' },
    { id: 'recolecta_miel', section: 'Miel y artesanía', title: 'Recolecta miel', kind: 'boolean', field: 'recolecta_miel', positiveLabel: 'SI' },
    { id: 'vende_miel', section: 'Miel y artesanía', title: 'Vende miel', kind: 'boolean', field: 'vende_miel', positiveLabel: 'SI' },
    { id: 'realiza_artesania', section: 'Miel y artesanía', title: 'Realiza artesanía', kind: 'boolean', field: 'realiza_artesania', positiveLabel: 'SI' },
    { id: 'vende_artesania', section: 'Miel y artesanía', title: 'Vende artesanía', kind: 'boolean', field: 'vende_artesania', positiveLabel: 'SI' },
    { id: 'mujeres_aty_guasu', section: 'Género', title: 'Participan mujeres en Aty Guasu', kind: 'boolean', field: 'mujeres_aty_guasu', positiveLabel: 'SI' },
    { id: 'mujeres_decisiones_hogar', section: 'Género', title: 'Mujeres participan en decisiones del hogar', kind: 'boolean', field: 'mujeres_decisiones_hogar', positiveLabel: 'SI' },
    { id: 'tiene_cultivos_agricolas', section: 'Producción', title: 'Tiene cultivos agrícolas', kind: 'boolean', field: 'tiene_cultivos_agricolas', positiveLabel: 'SI' },
    { id: 'produccion_ganadera', section: 'Producción', title: 'Producción ganadera', kind: 'boolean', field: 'produccion_ganadera', positiveLabel: 'SI' },
    { id: 'accedio_credito_agropecuario', section: 'Crédito', title: 'Accedió a crédito agropecuario', kind: 'boolean', field: 'accedio_credito_agropecuario', positiveLabel: 'SI' }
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

function seCleanRawHeader_(value, index) {
  var label = String(value || '').replace(/\s+/g, ' ').trim();
  label = label
    .replace(/Esribir/g, 'Escribir')
    .replace(/Producion/g, 'Producción')
    .replace(/Produccion/g, 'Producción')
    .replace(/Donacion/g, 'Donación')
    .replace(/Adoble/g, 'Adobe')
    .replace(/Antiguedad/g, 'Antigüedad')
    .replace(/Parentezco/g, 'Parentesco')
    .replace(/\bbano\b/gi, 'baño')
    .replace(/\bdesague\b/gi, 'desagüe')
    .replace(/\bsenal\b/gi, 'señal')
    .replace(/\bcoccion\b/gi, 'cocción')
    .replace(/\bobtencion\b/gi, 'obtención')
    .replace(/\bartesania\b/gi, 'artesanía')
    .replace(/\bgenero\b/gi, 'género')
    .replace(/\bcredito\b/gi, 'crédito');
  return label || ('Columna ' + index);
}

function seCodeMaps_() {
  return {
    siNo: { '1': 'SI', '2': 'NO' },
    companiaTelefonica: { '0': 'No aplica', '1': 'Tigo', '2': 'Personal', '3': 'Claro' },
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
    },
    materialPared: { '1': 'Estaqueo', '2': 'Adobe', '3': 'Madera', '4': 'Ladrillo', '5': 'Bloque de cemento', '6': 'Tronco de palma', '7': 'Carton, hule, madera de embalaje', '8': 'No tiene pared', '9': 'Otro' },
    materialPiso: { '1': 'Tierra', '2': 'Madera', '3': 'Ladrillo', '4': 'Lecherado', '5': 'Baldosa, mosaico o ceramica', '6': 'Porcelanato, marmol o granito', '7': 'Parquet', '8': 'Alfombra o vinilico', '9': 'Otro' },
    materialTecho: { '1': 'Teja', '2': 'Paja', '3': 'Fibrocemento', '4': 'Chapa de zinc', '5': 'Tablilla de madera', '6': 'Hormigon armado, loza o bovedilla', '7': 'Tronco de palma', '8': 'Carton, hule o madera de embalaje', '9': 'Otro' },
    luzElectrica: { '1': 'Cable', '2': 'Alambre', '3': 'Bateria', '4': 'Panel solar', '5': 'Generador comunitario', '6': 'Otro' },
    tipoDesague: { '1': 'Red cloacal', '2': 'Camara septica y pozo ciego', '3': 'Pozo ciego', '4': 'Superficie, hoyo abierto, zanja, arroyo o rio', '5': 'Letrina ventilada', '6': 'Otro' },
    fuenteAguaBeber: { '1': 'ESSAP', '2': 'Junta de Saneamiento', '3': 'Red comunitaria', '4': 'Red o prestador privado', '5': 'Pozo artesiano', '6': 'Pozo excavado protegido', '7': 'Pozo excavado sin proteccion', '8': 'Pozo sin brocal/tapa', '9': 'Manantial protegido', '10': 'Manantial sin proteccion', '11': 'Agua de lluvia', '12': 'Agua embotellada', '13': 'Aguatero', '14': 'Agua superficial', '15': 'Otro' },
    sistemaAbastecimientoAgua: { '1': 'Caneria dentro del terreno fuera de la vivienda', '2': 'Caneria dentro de la vivienda', '3': 'Canilla publica', '4': 'Pozo dentro del terreno', '5': 'Pozo fuera del terreno comunitario', '6': 'Vecino', '7': 'Aguatero', '8': 'Otro' },
    aguaObtenidaDe: { '1': 'De su comunidad', '2': 'Estancia vecina', '3': 'Otro' },
    medioTransporteAgua: { '1': 'Moto', '2': 'Caballo', '3': 'Automovil', '4': 'Bicicleta', '5': 'Carreta', '6': 'A pie' },
    fuenteAguaNatural: { '1': 'Pozo', '2': 'Arroyo', '3': 'Rio', '4': 'Manantial', '5': 'Captacion de lluvia', '6': 'Compra', '7': 'Otros' },
    usoAguaNatural: { '1': 'Consumo', '2': 'Coccion', '3': 'Riego', '4': 'Animales', '5': 'Otros' },
    frecuenciaAguaNatural: { '1': 'Diario', '2': 'Semanal', '3': 'Mensual' },
    tiempoAguaNatural: { '1': '<1h', '2': '1-3h', '3': '>3h' },
    cambioDetectado: { '1': 'Cambio detectado', '2': 'Sin cambio detectado', '3': 'No ha prestado atencion' },
    atribucionCambioAgua: { '1': 'Proximidad', '2': 'Calidad', '3': 'Costumbre', '4': 'Precio', '5': 'Otro' },
    lugarMadera: { '1': 'Bosque nativo', '2': 'Forestacion', '3': 'Compra', '4': 'Intercambio', '5': 'Otros' },
    usoMadera: { '1': 'Coccion', '2': 'Calefaccion', '3': 'Construccion', '4': 'Artesania', '5': 'Venta', '6': 'Otros' },
    frecuenciaRecurso: { '1': 'Diario', '2': 'Semanal', '3': 'Mensual', '4': 'Segun necesidad' },
    usoRecursosEntorno: { '1': 'Consumo', '2': 'Medicina', '3': 'Venta', '4': 'Ceremonial', '5': 'Otros' },
    frecuenciaActividad: { '1': 'Semanal', '2': 'Quincenal', '3': 'Mensual' }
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
