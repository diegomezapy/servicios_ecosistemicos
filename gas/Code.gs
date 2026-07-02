function doGet(e) {
  return seJson_(seOk_({
    status: 'online',
    name: SE_CONFIG.APP_NAME,
    version: SE_CONFIG.APP_VERSION,
    instrumentVersion: SE_CONFIG.INSTRUMENT_VERSION,
    timestamp: seIso_()
  }));
}

function doPost(e) {
  var payload = {};
  var bridge = e && e.parameter && String(e.parameter.bridge || '') === '1';
  try {
    payload = seParsePayload_(e);
    var result = seDispatch_(payload);
    return bridge ? seBridge_(result, payload) : seJson_(result);
  } catch (err) {
    seError_(payload.usuario || '', 'api', payload.action || '', 'No se pudo completar la operacion.', err, payload);
    var failed = seFail_('No se pudo completar la operacion. Verifique conexion, permisos o sesion.', err.message || String(err), 500);
    return bridge ? seBridge_(failed, payload) : seJson_(failed);
  }
}

function seParsePayload_(e) {
  if (e && e.parameter && e.parameter.payload) return JSON.parse(e.parameter.payload);
  var raw = e && e.postData && e.postData.contents || '{}';
  return raw ? JSON.parse(raw) : {};
}

function seDispatch_(payload) {
  var action = payload.action;
  if (action === 'login') return loginSe_(payload);
  if (action === 'logout') return logoutSe_(payload);
  if (action === 'getBootstrap') return getBootstrapSe_(payload);
  if (action === 'saveSurvey') return saveSurveySe_(payload);
  if (action === 'listSurveys') return listSurveysSe_(payload);
  if (action === 'listReferenceMicrodata') return listReferenceMicrodataSe_(payload);
  if (action === 'getDashboard') return getDashboardSe_(payload);
  if (action === 'listUsers') return listUsersSe_(payload);
  if (action === 'saveUser') return saveUserSe_(payload);
  if (action === 'setInstrumentFieldStatus') return setInstrumentFieldStatusSe_(payload);
  throw new Error('Accion no reconocida: ' + action);
}

function seBridge_(result, payload) {
  var message = {
    source: 'servicios-ecosistemicos-gas',
    id: payload && payload._bridge_id || '',
    payload: result
  };
  var json = JSON.stringify(message).replace(/</g, '\\u003c');
  return HtmlService
    .createHtmlOutput('<!doctype html><meta charset="utf-8"><script>try{top.postMessage(' + json + ', "*");}catch(e){} try{parent.postMessage(' + json + ', "*");}catch(e){}</script>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
