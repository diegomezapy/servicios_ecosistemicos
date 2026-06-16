function listUsersSe_(payload) {
  var session = seRequireSession_(payload.token);
  if (!seCan_(session, ['admin'])) throw new Error('Solo administradores.');
  var users = seRows_(SE_SHEETS.USUARIOS).map(function(u) {
    return {
      usuario: u.usuario,
      nombre: u.nombre,
      correo: u.correo,
      rol: seEffectiveRole_(u.usuario, u.rol),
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
  var role = seEffectiveRole_(usuario, user.rol || 'cargador');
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
