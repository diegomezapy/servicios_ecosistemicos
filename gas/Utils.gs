function seSpreadsheet_() {
  return SpreadsheetApp.openById(SE_CONFIG.SHEET_ID);
}

function seNow_() {
  return new Date();
}

function seIso_(date) {
  return Utilities.formatDate(date || seNow_(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function seDate_(date) {
  return Utilities.formatDate(date || seNow_(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function seJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function seOk_(data) {
  return Object.assign({ success: true, appVersion: SE_CONFIG.APP_VERSION }, data || {});
}

function seFail_(message, detail, statusCode) {
  return {
    success: false,
    message: message || 'No se pudo completar la operacion.',
    detail: detail || '',
    statusCode: statusCode || 400,
    appVersion: SE_CONFIG.APP_VERSION
  };
}

function seNormalize_(value) {
  return String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function seHashPassword_(password) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(password || ''), Utilities.Charset.UTF_8);
  return raw.map(function(b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function seSheet_(name) {
  var ss = seSpreadsheet_();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  return sh;
}

function seEnsureHeader_(sheetName, headers) {
  if (!Array.isArray(headers)) {
    throw new Error('SE_HEADERS no define encabezados para la hoja: ' + sheetName);
  }
  var sh = seSheet_(sheetName);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.setFrozenRows(1);
    return sh;
  }
  var current = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), headers.length)).getValues()[0];
  var existing = {};
  current.forEach(function(h) { if (h) existing[String(h)] = true; });
  var missing = headers.filter(function(h) { return !existing[h]; });
  if (missing.length) sh.getRange(1, sh.getLastColumn() + 1, 1, missing.length).setValues([missing]);
  sh.setFrozenRows(1);
  return sh;
}

function seHeaderMap_(sh) {
  var values = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var map = {};
  values.forEach(function(h, i) { if (h) map[String(h)] = i + 1; });
  return map;
}

function seAppendObject_(sheetName, obj, preferredHeaders) {
  var sh = seEnsureHeader_(sheetName, preferredHeaders || []);
  var map = seHeaderMap_(sh);
  Object.keys(obj).forEach(function(k) {
    if (!map[k]) {
      sh.getRange(1, sh.getLastColumn() + 1).setValue(k);
      map = seHeaderMap_(sh);
    }
  });
  var row = new Array(sh.getLastColumn()).fill('');
  Object.keys(obj).forEach(function(k) {
    if (map[k]) row[map[k] - 1] = obj[k];
  });
  sh.appendRow(row);
  return sh.getLastRow();
}

function seAppendObjects_(sheetName, objects, preferredHeaders) {
  if (!objects || !objects.length) return 0;
  var sh = seEnsureHeader_(sheetName, preferredHeaders || []);
  var map = seHeaderMap_(sh);
  var missingHeaders = [];
  objects.forEach(function(obj) {
    Object.keys(obj).forEach(function(k) {
      if (!map[k] && missingHeaders.indexOf(k) === -1) missingHeaders.push(k);
    });
  });
  if (missingHeaders.length) {
    sh.getRange(1, sh.getLastColumn() + 1, 1, missingHeaders.length).setValues([missingHeaders]);
    map = seHeaderMap_(sh);
  }
  var rows = objects.map(function(obj) {
    var row = new Array(sh.getLastColumn()).fill('');
    Object.keys(obj).forEach(function(k) {
      if (map[k]) row[map[k] - 1] = obj[k];
    });
    return row;
  });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, sh.getLastColumn()).setValues(rows);
  return rows.length;
}

function seRows_(sheetName) {
  var sh = seSheet_(sheetName);
  if (sh.getLastRow() < 2) return [];
  var values = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues();
  var headers = values.shift().map(String);
  return values.map(function(row, idx) {
    var obj = { _row: idx + 2 };
    headers.forEach(function(h, i) { if (h) obj[h] = row[i]; });
    return obj;
  });
}

function seUpdateRowObject_(sheetName, rowNumber, obj) {
  var sh = seSheet_(sheetName);
  var map = seHeaderMap_(sh);
  Object.keys(obj).forEach(function(k) {
    if (!map[k]) {
      sh.getRange(1, sh.getLastColumn() + 1).setValue(k);
      map = seHeaderMap_(sh);
    }
  });
  Object.keys(obj).forEach(function(k) {
    if (map[k]) sh.getRange(rowNumber, map[k]).setValue(obj[k]);
  });
}

function seLog_(evento, usuario, rol, idRegistro, modulo, detalle) {
  seAppendObject_(SE_SHEETS.LOG, {
    fecha_hora: seIso_(),
    evento: evento,
    usuario: usuario || '',
    rol: rol || '',
    id_registro: idRegistro || '',
    modulo: modulo || '',
    detalle: detailToText_(detalle),
    app_version: SE_CONFIG.APP_VERSION
  }, SE_HEADERS.LOG);
}

function seError_(usuario, modulo, accion, mensaje, err, payload) {
  seAppendObject_(SE_SHEETS.ERRORES, {
    fecha_hora: seIso_(),
    usuario: usuario || '',
    modulo: modulo || '',
    accion: accion || '',
    mensaje_usuario: mensaje || 'Error',
    detalle_tecnico: err && err.stack ? err.stack : String(err || ''),
    payload_json: JSON.stringify(payload || {}, seSafeLogReplacer_),
    app_version: SE_CONFIG.APP_VERSION
  }, SE_HEADERS.ERRORES);
}

function seSafeLogReplacer_(key, value) {
  if (key === 'data_url') return '[imagen omitida]';
  if (/password|contrasena/i.test(String(key || ''))) return '[secreto omitido]';
  return value;
}

function detailToText_(detail) {
  if (detail === undefined || detail === null) return '';
  return typeof detail === 'string' ? detail : JSON.stringify(detail);
}

function seCoreReady_() {
  Object.keys(SE_SHEETS).forEach(function(key) {
    if (!SE_HEADERS[key]) {
      throw new Error('Falta SE_HEADERS.' + key + ' para la hoja ' + SE_SHEETS[key]);
    }
    seEnsureHeader_(SE_SHEETS[key], SE_HEADERS[key]);
  });
}
