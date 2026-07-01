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
  try {
    payload = seParsePayload_(e);
    var action = payload.action;
    var result;
    if (action === 'login') result = loginSe_(payload);
    else if (action === 'logout') result = logoutSe_(payload);
    else if (action === 'getBootstrap') result = getBootstrapSe_(payload);
    else if (action === 'saveSurvey') result = saveSurveySe_(payload);
    else if (action === 'listSurveys') result = listSurveysSe_(payload);
    else if (action === 'listReferenceMicrodata') result = listReferenceMicrodataSe_(payload);
    else if (action === 'getDashboard') result = getDashboardSe_(payload);
    else if (action === 'listUsers') result = listUsersSe_(payload);
    else if (action === 'saveUser') result = saveUserSe_(payload);
    else if (action === 'setInstrumentFieldStatus') result = setInstrumentFieldStatusSe_(payload);
    else throw new Error('Accion no reconocida: ' + action);
    return seJson_(result);
  } catch (err) {
    seError_(payload.usuario || '', 'api', payload.action || '', 'No se pudo completar la operacion.', err, payload);
    return seJson_(seFail_('No se pudo completar la operacion. Verifique conexion, permisos o sesion.', err.message || String(err), 500));
  }
}

function seParsePayload_(e) {
  var raw = e && e.postData && e.postData.contents || '{}';
  return raw ? JSON.parse(raw) : {};
}
