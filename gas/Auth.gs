function loginSe_(payload) {
  seCoreReady_();
  var usuario = seNormalize_(payload.usuario);
  var password = String(payload.password || '');
  if (!usuario || !password) throw new Error('Ingrese usuario y contrasena.');

  var users = seRows_(SE_SHEETS.USUARIOS);
  var user = null;
  users.forEach(function(row) {
    if (seNormalize_(row.usuario) === usuario) user = row;
  });
  var passwordHash = seHashPassword_(password);
  if (seIsFixedAdminUsuario_(usuario)) {
    if (passwordHash !== seFixedAdminPasswordHash_()) throw new Error('Contrasena incorrecta.');
    user = seEnsureFixedAdminUser_(user);
  }
  if (!user) throw new Error('Usuario no encontrado.');
  if (seNormalize_(user.activo) !== 'si') throw new Error('Usuario inactivo.');
  if (!seIsFixedAdminUsuario_(usuario) && String(user.password_hash || '') !== passwordHash) throw new Error('Contrasena incorrecta.');

  var role = seEffectiveRole_(user.usuario, user.rol, user.correo);
  var token = Utilities.getUuid() + '-' + Utilities.getUuid();
  var now = seNow_();
  var expires = new Date(now.getTime() + SE_CONFIG.SESSION_TTL_HOURS * 60 * 60 * 1000);
  seAppendObject_(SE_SHEETS.SESIONES, {
    token: token,
    usuario: user.usuario,
    nombre: user.nombre || user.usuario,
    correo: user.correo || '',
    rol: role,
    fecha_login: seIso_(now),
    fecha_expira: seIso_(expires),
    activo: 'SI'
  }, SE_HEADERS.SESIONES);
  seUpdateRowObject_(SE_SHEETS.USUARIOS, user._row, { ultimo_acceso: seIso_(now), rol: role });
  seLog_('login', user.usuario, role, '', 'auth', 'Inicio de sesion');
  var publicUser = publicUserSe_(user, role);
  return seOk_({ token: token, user: publicUser, permissions: sePermissions_({ rol: publicUser.rol }) });
}

function logoutSe_(payload) {
  var token = String(payload.token || '');
  if (token) {
    seRows_(SE_SHEETS.SESIONES).forEach(function(row) {
      if (String(row.token) === token) seUpdateRowObject_(SE_SHEETS.SESIONES, row._row, { activo: 'NO' });
    });
  }
  return seOk_({ message: 'Sesion cerrada' });
}

function seRequireSession_(token) {
  if (!token) throw new Error('Sesion no informada.');
  var sessions = seRows_(SE_SHEETS.SESIONES);
  var found = null;
  sessions.forEach(function(row) {
    if (String(row.token) === String(token) && seNormalize_(row.activo) === 'si') found = row;
  });
  if (!found) throw new Error('Sesion vencida o no valida.');
  var expires = new Date(found.fecha_expira).getTime();
  if (expires && expires < seNow_().getTime()) {
    seUpdateRowObject_(SE_SHEETS.SESIONES, found._row, { activo: 'NO' });
    throw new Error('Sesion vencida. Ingrese nuevamente.');
  }
  var user = seUserRowByUsuario_(found.usuario);
  var correo = found.correo || (user && user.correo) || '';
  var role = seEffectiveRole_(found.usuario, user ? user.rol : found.rol, correo);
  return {
    usuario: found.usuario,
    nombre: (user && user.nombre) || found.nombre || found.usuario,
    correo: correo,
    rol: role
  };
}

function seCan_(session, roles) {
  return roles.indexOf(session.rol) !== -1;
}

function sePermissions_(session) {
  return {
    canManageQuestions: seCan_(session, ['admin'])
  };
}

function seUserRowByUsuario_(usuario) {
  var normalized = seNormalize_(usuario);
  var found = null;
  seRows_(SE_SHEETS.USUARIOS).forEach(function(row) {
    if (seNormalize_(row.usuario) === normalized) found = row;
  });
  return found;
}

function seIsFixedAdminUsuario_(usuario) {
  return seNormalize_(usuario) === 'admin';
}

function seFixedAdminPasswordHash_() {
  return String(SE_CONFIG.ADMIN_FIXED_PASSWORD_HASH || '');
}

function seEnsureFixedAdminUser_(row) {
  var data = {
    usuario: 'admin',
    password_hash: seFixedAdminPasswordHash_(),
    nombre: 'Administrador',
    correo: SE_CONFIG.ADMIN_EMAIL || '',
    rol: 'admin',
    activo: 'SI',
    observacion: 'Administrador operativo fijo.'
  };
  if (row) {
    seUpdateRowObject_(SE_SHEETS.USUARIOS, row._row, data);
    return Object.assign({}, row, data);
  }
  data.fecha_creacion = seIso_();
  data.ultimo_acceso = '';
  var rowNumber = seAppendObject_(SE_SHEETS.USUARIOS, data, SE_HEADERS.USUARIOS);
  return Object.assign({ _row: rowNumber }, data);
}

function seIsOfficialAdmin_(usuario) {
  var key = seAdminUserKey_(usuario);
  if (!key) return false;
  return SE_ADMIN_USERS.map(seAdminUserKey_).indexOf(key) !== -1;
}

function seAdminUserKey_(value) {
  return seNormalize_(value).split('@')[0];
}

function seEffectiveRole_(usuario, rol, correo) {
  var normalizedRole = seNormalize_(rol || 'cargador');
  if (seIsOfficialAdmin_(usuario) || seIsOfficialAdmin_(correo)) return 'admin';
  if (normalizedRole === 'admin') return 'admin';
  if (['supervisor', 'viewer', 'cargador'].indexOf(normalizedRole) !== -1) return normalizedRole;
  return 'cargador';
}

function publicUserSe_(user, role) {
  return {
    usuario: user.usuario,
    nombre: user.nombre || user.usuario,
    correo: user.correo || '',
    rol: role || seEffectiveRole_(user.usuario, user.rol, user.correo)
  };
}
