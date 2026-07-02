(function () {
  'use strict';

  var CFG = window.SE_CONFIG || {};
  var INSTRUMENT = window.SE_INSTRUMENT || { catalogs: {}, sections: [] };
  var HISTORICAL_MAP = window.SE_HISTORICAL_MAP || { featureCollection: { features: [] }, totalRecords: 0 };
  var BRIDGE_SOURCE = 'servicios-ecosistemicos-gas';
  var leafletMaps = {};
  var locationMarker = null;
  var STORE = {
    session: 'se_session_v1',
    draft: 'se_draft_v1',
    pending: 'se_pending_v1',
    records: 'se_records_v1',
    referenceRecords: 'se_reference_records_v1',
    referenceMicrodata: 'se_reference_microdata_v1',
    dashboard: 'se_dashboard_v1',
    fieldStatus: 'se_field_status_v1',
    lastSync: 'se_last_sync_v1'
  };

  var NAV = [
    { id: 'inicio', label: 'Inicio', icon: 'home', roles: ['admin', 'supervisor', 'cargador', 'viewer'] },
    { id: 'instrumento', label: 'Instrumento', icon: 'clipboard', roles: ['admin', 'supervisor', 'cargador'] },
    { id: 'registros', label: 'Registros', icon: 'table', roles: ['admin', 'supervisor', 'cargador', 'viewer'] },
    { id: 'dashboard', label: 'Dashboard', icon: 'chart', roles: ['admin', 'supervisor', 'viewer'] },
    { id: 'mapa', label: 'Mapa', icon: 'map', roles: ['admin', 'supervisor', 'cargador', 'viewer'] },
    { id: 'sync', label: 'Sincronizacion', icon: 'sync', roles: ['admin', 'supervisor', 'cargador'] },
    { id: 'admin', label: 'Administracion', icon: 'settings', roles: ['admin'] },
    { id: 'ayuda', label: 'Ayuda', icon: 'help', roles: ['admin', 'supervisor', 'cargador', 'viewer'] }
  ];

  var OFFICIAL_ADMINS = [
    'diego.meza',
    'monitorimpactosocial',
    'monitorimpactosocial@gmail.com',
    'osvaldo.gonzalez',
    'latiffi.chelala',
    'noelia.mendoza',
    'rafael.bobadilla'
  ];

  var state = {
    view: 'inicio',
    token: '',
    user: null,
    catalogs: INSTRUMENT.catalogs || {},
    records: loadJson(STORE.records, []),
    referenceRecords: loadJson(STORE.referenceRecords, []),
    referenceMicrodata: loadJson(STORE.referenceMicrodata, null),
    referenceMicrodataSearch: '',
    selectedReferenceRow: null,
    dashboard: loadJson(STORE.dashboard, null),
    fieldStatus: loadJson(STORE.fieldStatus, {}),
    pending: loadJson(STORE.pending, []),
    photos: {},
    photoTasks: {},
    rankOrder: {},
    locationPrecision: '',
    formRendered: false,
    saving: false,
    permissions: {}
  };

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    bindVersionLabels();
    bindLogin();
    bindConnectivity();
    registerServiceWorker();

    var session = loadSession();
    if (shouldResetSessionFromUrl()) {
      clearLocalSession();
      showLogin();
      setLoginMessage('Sesion local limpiada. Ingrese nuevamente.');
      return;
    }
    if (sessionIsLocal(session) && isApiConfigured()) {
      clearLocalSession();
      showLogin();
      setLoginMessage('Sesion local anterior limpiada. Ingrese usuario y contrasena del backend.');
      return;
    }
    if (session && session.token && session.user) {
      state.token = session.token;
      state.user = session.user;
      state.permissions = session.permissions || {};
      showApp();
      bootstrap();
    } else {
      showLogin();
    }
  }

  function bindVersionLabels() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-version]'), function (el) {
      el.textContent = CFG.APP_VERSION || '';
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-instrument-version]'), function (el) {
      el.textContent = CFG.INSTRUMENT_VERSION || INSTRUMENT.version || '';
    });
  }

  function bindLogin() {
    var form = document.getElementById('login-form');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      login();
    });
    var reset = document.getElementById('reset-session-btn');
    if (reset) reset.onclick = resetLocalBrowserSession;
    var refresh = document.getElementById('refresh-login-btn');
    if (refresh) refresh.onclick = refreshAppVersion;
  }

  function setLoginMessage(message) {
    var msg = document.getElementById('login-message');
    if (msg) msg.textContent = message || '';
  }

  function bindConnectivity() {
    window.addEventListener('online', function () {
      updateBadges();
      toast('success', 'Conexion restablecida.');
    });
    window.addEventListener('offline', function () {
      updateBadges();
      toast('warn', 'Sin conexion. Las fichas se guardaran como pendientes.');
    });
    updateBadges();
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('service-worker-20260702i.js').catch(function () {});
    }
  }

  async function login() {
    var userInput = document.getElementById('login-user');
    var passInput = document.getElementById('login-pass');
    var msg = document.getElementById('login-message');
    var usuario = (userInput.value || '').trim();
    var password = passInput.value || '';
    msg.textContent = '';
    if (!usuario || !password) {
      msg.textContent = 'Ingrese usuario y contraseña.';
      return;
    }
    try {
      var data = await api({ action: 'login', usuario: usuario, password: password });
      state.token = data.token;
      state.user = data.user;
      state.permissions = data.permissions || {};
      saveSession();
      showApp();
      await bootstrap();
    } catch (err) {
      msg.textContent = friendlyError(err);
    }
  }

  function startLocalSession(usuario) {
    var normalized = String(usuario || '').trim().toLowerCase();
    var role = isOfficialAdminUser(normalized) ? 'admin' : 'cargador';
    state.token = 'LOCAL-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    state.permissions = { canManageQuestions: role === 'admin' };
    state.user = {
      usuario: normalized,
      nombre: normalized,
      correo: '',
      rol: role,
      localOnly: true
    };
    saveSession();
  }

  function logout() {
    var oldToken = state.token;
    state.token = '';
    state.user = null;
    state.permissions = {};
    localStorage.removeItem(STORE.session);
    if (oldToken && oldToken.indexOf('LOCAL-') !== 0 && isApiConfigured()) {
      api({ action: 'logout', token: oldToken }).catch(function () {});
    }
    showLogin();
  }

  function showLogin() {
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('app-shell').classList.add('hidden');
  }

  function showApp() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    var logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) logoutBtn.onclick = logout;
    var refreshBtn = document.getElementById('refresh-version-btn');
    if (refreshBtn) refreshBtn.onclick = refreshAppVersion;
    renderNav();
    updateBadges();
    render();
  }

  async function bootstrap() {
    if (isLocalSession()) {
      render();
      return;
    }
    try {
      var data = await api({ action: 'getBootstrap', token: state.token });
      if (data.user) {
        state.user = Object.assign({}, state.user || {}, data.user);
      }
      state.permissions = data.permissions || {};
      saveSession();
      if (data.catalogs) state.catalogs = mergeCatalogs(INSTRUMENT.catalogs || {}, data.catalogs);
      if (data.fieldStatus) {
        state.fieldStatus = normalizeFieldStatus(data.fieldStatus);
        safeSetJson(STORE.fieldStatus, state.fieldStatus);
        state.formRendered = false;
      }
      if (data.recent) {
        state.records = data.recent;
        safeSetJson(STORE.records, state.records);
      }
      if (data.referenceRecords) {
        state.referenceRecords = data.referenceRecords;
        safeSetJson(STORE.referenceRecords, state.referenceRecords);
      }
      if (data.dashboard) {
        state.dashboard = data.dashboard;
        safeSetJson(STORE.dashboard, state.dashboard);
      }
      setLastSync();
      render();
    } catch (err) {
      toast('warn', 'Se usaran datos locales. ' + friendlyError(err));
      render();
    }
  }

  async function api(payload) {
    if (!isApiConfigured()) throw new Error('Falta configurar la URL /exec de Apps Script en config.js.');
    try {
      return await fetchApi(payload);
    } catch (err) {
      if (isBackendAccessError(err)) return bridgeApi(payload);
      throw err;
    }
  }

  async function fetchApi(payload) {
    var response = await fetch(CFG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload || {})
    });
    var text = await response.text();
    var data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      if (/<html/i.test(text)) throw new Error('El backend devolvio HTML. Revise permisos o deployment de Apps Script.');
      throw new Error('Respuesta no JSON del backend.');
    }
    if (!data.success) throw new Error(apiErrorMessage(data));
    return data;
  }

  function bridgeApi(payload) {
    return new Promise(function (resolve, reject) {
      var id = 'se-bridge-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      var bridgePayload = Object.assign({}, payload || {}, { _bridge_id: id });
      var iframe = document.createElement('iframe');
      var form = document.createElement('form');
      var mode = document.createElement('input');
      var body = document.createElement('textarea');
      var timeoutMs = bridgePayload.action === 'saveSurvey' ? 120000 : 45000;
      var timer;

      iframe.name = id;
      iframe.title = 'Backend Apps Script';
      iframe.style.display = 'none';
      form.method = 'POST';
      form.action = CFG.API_URL;
      form.target = id;
      form.enctype = 'application/x-www-form-urlencoded';
      form.style.display = 'none';
      mode.type = 'hidden';
      mode.name = 'bridge';
      mode.value = '1';
      body.name = 'payload';
      body.value = JSON.stringify(bridgePayload);
      form.appendChild(mode);
      form.appendChild(body);

      function cleanup() {
        clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        if (form.parentNode) form.parentNode.removeChild(form);
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }

      function onMessage(ev) {
        var msg = ev.data || {};
        if (typeof msg === 'string') {
          try {
            msg = JSON.parse(msg);
          } catch (err) {
            msg = {};
          }
        }
        if (!msg || msg.source !== BRIDGE_SOURCE || msg.id !== id) return;
        cleanup();
        var data = msg.payload || {};
        if (!data.success) {
          reject(new Error(apiErrorMessage(data)));
          return;
        }
        resolve(data);
      }

      timer = setTimeout(function () {
        cleanup();
        reject(new Error('Backend Apps Script sin respuesta. Use Actualizar version y vuelva a intentar.'));
      }, timeoutMs);

      window.addEventListener('message', onMessage);
      document.body.appendChild(iframe);
      document.body.appendChild(form);
      form.submit();
    });
  }

  function saveSession() {
    if (!state.token || !state.user) return;
    var payload = sessionPayload();
    if (safeSetJson(STORE.session, payload)) {
      clearSessionFallback();
      return;
    }
    saveSessionFallback(payload);
  }

  function sessionPayload() {
    return {
      token: String(state.token || ''),
      user: compactUser(state.user),
      permissions: compactPermissions(state.permissions)
    };
  }

  function compactUser(user) {
    user = user || {};
    return {
      usuario: String(user.usuario || ''),
      nombre: String(user.nombre || user.usuario || ''),
      correo: String(user.correo || ''),
      rol: String(user.rol || '')
    };
  }

  function compactPermissions(permissions) {
    permissions = permissions || {};
    return {
      canManageQuestions: Boolean(permissions.canManageQuestions)
    };
  }

  function recoverableStoreKeys() {
    return [
      STORE.referenceMicrodata,
      STORE.dashboard,
      STORE.referenceRecords,
      STORE.records,
      STORE.fieldStatus,
      STORE.lastSync
    ];
  }

  function isStorageQuotaError(err) {
    var text = String((err && err.name) || '') + ' ' + String((err && err.message) || err || '');
    return /QuotaExceeded|NS_ERROR_DOM_QUOTA_REACHED|quota|exceeded/i.test(text);
  }

  function clearRecoverableLocalStore() {
    recoverableStoreKeys().forEach(function (key) {
      try {
        localStorage.removeItem(key);
      } catch (err) {}
    });
  }

  function safeSetJson(key, value, required) {
    return safeSetItem(key, JSON.stringify(value), required);
  }

  function safeSetItem(key, value, required) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      if (!isStorageQuotaError(err)) {
        if (required) throw err;
        return false;
      }
      clearRecoverableLocalStore();
      try {
        localStorage.setItem(key, value);
        return true;
      } catch (retryErr) {
        if (required) throw retryErr;
        return false;
      }
    }
  }

  function apiErrorMessage(data) {
    data = data || {};
    return data.detail || data.message || 'Operacion rechazada por backend.';
  }

  function shouldResetSessionFromUrl() {
    return /(?:[?&])reset_session=1(?:&|$)/.test(window.location.search || '');
  }

  function clearLocalSession() {
    state.token = '';
    state.user = null;
    state.permissions = {};
    localStorage.removeItem(STORE.session);
    clearSessionFallback();
  }

  function resetLocalBrowserSession() {
    clearLocalSession();
    clearAppShellAndReload();
  }

  function refreshAppVersion() {
    clearAppShellAndReload();
  }

  function clearAppShellAndReload() {
    clearRecoverableLocalStore();
    var cleanup = Promise.resolve();
    if ('caches' in window) {
      cleanup = cleanup.then(function () {
        return caches.keys().then(function (keys) {
          return Promise.all(keys.filter(function (key) {
            return /^servicios-ecosistemicos-/.test(key);
          }).map(function (key) { return caches.delete(key); }));
        });
      });
    }
    if ('serviceWorker' in navigator) {
      cleanup = cleanup.then(function () {
        return navigator.serviceWorker.getRegistrations().then(function (registrations) {
          return Promise.all(registrations.map(function (registration) { return registration.unregister(); }));
        });
      });
    }
    cleanup.finally(function () {
      window.location.replace(cleanPublicUrl());
    });
  }

  function cleanPublicUrl() {
    if (CFG.PUBLIC_URL) return CFG.PUBLIC_URL;
    var path = window.location.pathname || '/';
    if (!/\/$/.test(path)) path = path.replace(/[^\/]+$/, '');
    return window.location.origin + path;
  }

  function isApiConfigured() {
    return CFG.API_URL && CFG.API_URL.indexOf('PASTE_APPS_SCRIPT') === -1;
  }

  function isLocalSession() {
    return sessionIsLocal({ token: state.token });
  }

  function sessionIsLocal(session) {
    return !!(session && session.token && String(session.token).indexOf('LOCAL-') === 0);
  }

  function requireBackendSession(message) {
    if (!isLocalSession()) return true;
    clearLocalSession();
    showLogin();
    setLoginMessage(message || 'Esta accion requiere ingresar nuevamente con el backend activo.');
    return false;
  }

  function isBackendAccessError(err) {
    var msg = friendlyError(err);
    return /Failed to fetch|Respuesta no JSON|devolvio HTML|deployment|permiso|Sign in|NetworkError|Load failed/i.test(msg);
  }

  var ICONS = {
    home: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5v8a1 1 0 0 1-1 1h-5.2v-6.2H9.2v6.2H4a1 1 0 0 1-1-1v-8Z"/></svg>',
    clipboard: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 4.5A2.5 2.5 0 0 1 11 2h2a2.5 2.5 0 0 1 2.5 2.5H18a2 2 0 0 1 2 2V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h2.5Zm1.8 2h3.4v-2h-3.4v2ZM8 11h8V9.2H8V11Zm0 4h8v-1.8H8V15Z"/></svg>',
    table: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13ZM6 9h12V6H6v3Zm0 4h4.8v-2.2H6V13Zm6.5 0H18v-2.2h-5.5V13ZM6 18h4.8v-3.2H6V18Zm6.5 0H18v-3.2h-5.5V18Z"/></svg>',
    chart: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19h14v2H3V4h2v15Zm3.2-2.5H6.4v-5.2h1.8v5.2Zm4.5 0h-1.8V7.2h1.8v9.3Zm4.6 0h-1.8v-7h1.8v7Zm4.2-8.8-1.3 1.3-3.1-3.1-3.4 3.4-2.4-2.4-4.4 4.4-1.3-1.3 5.7-5.7 2.4 2.4 3.4-3.4 4.4 4.4Z"/></svg>',
    sync: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.7 6.3A7.8 7.8 0 0 0 4.6 10H2.4A10 10 0 0 1 19.2 4.8L22 2v7h-7l2.7-2.7ZM6.3 17.7A7.8 7.8 0 0 0 19.4 14h2.2A10 10 0 0 1 4.8 19.2L2 22v-7h7l-2.7 2.7Z"/></svg>',
    settings: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m20.4 13.4-2.1.8a7.2 7.2 0 0 1-.8 1.9l.9 2-2.3 2.3-2-.9a7.2 7.2 0 0 1-1.9.8l-.8 2.1H8.6l-.8-2.1a7.2 7.2 0 0 1-1.9-.8l-2 .9-2.3-2.3.9-2a7.2 7.2 0 0 1-.8-1.9l-2.1-.8v-3.2l2.1-.8c.2-.7.5-1.3.8-1.9l-.9-2 2.3-2.3 2 .9c.6-.4 1.2-.6 1.9-.8l.8-2.1h3.2l.8 2.1c.7.2 1.3.5 1.9.8l2-.9 2.3 2.3-.9 2c.4.6.6 1.2.8 1.9l2.1.8v3.2ZM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/></svg>',
    help: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 .1 0H12Zm0 17.8a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm1.2-5.1v1H10.8v-1.5c0-1.1.6-1.8 1.6-2.4.9-.6 1.5-1 1.5-1.9 0-1-.8-1.6-1.9-1.6-1.2 0-2 .7-2 1.9H7.7c0-2.4 1.8-4 4.4-4 2.5 0 4.2 1.5 4.2 3.7 0 1.8-1 2.7-2.2 3.4-.6.4-.9.7-.9 1.4Z"/></svg>',
    leaf: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 3.2c-5.8.2-10.4 1.9-13.3 4.8C4.9 10.6 4 14.2 5 18.1L2.6 20.5l1.4 1.4 2.3-2.3c3.9 1 7.5.2 10.1-2.4 2.9-2.9 4.5-7.8 4.4-14Zm-5.9 12.6c-1.8 1.8-4.2 2.4-6.9 1.9 2.1-2.8 4.5-5.1 7.3-6.8-2.1 2-4.1 4.1-5.8 6.4 1.5-3.4 4.3-7.3 8.9-11.1-.4 4-1.6 7.2-3.5 9.6Z"/></svg>',
    map: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 8-2 5 2v16l-5-2-8 2-5-2V2l5 2Zm1 13.7 6-1.5V4.3L9 5.8v11.9Zm-2-.1V5.8L5 5v11.7l2 .9Zm10-1.9 2 .8V5.3l-2-.8v11.2Z"/></svg>',
    cloud: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.8 19.5A5.8 5.8 0 0 1 7 8.1 7 7 0 0 1 20.2 11a4.5 4.5 0 0 1-.7 8.9h-3.1v-2.1h3.1a2.4 2.4 0 0 0 0-4.8h-1.2l-.1-1.2a4.9 4.9 0 0 0-9.5-1.4l-.4 1.1-1.2.1A3.7 3.7 0 0 0 7.8 17.4H10v2.1H7.8Zm5.2.9-3.4-3.4 1.4-1.4 1 1V12h2v4.6l1-1 1.4 1.4-3.4 3.4Z"/></svg>',
    refresh: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.6 7.4A8 8 0 1 0 20 12h-2.2a5.8 5.8 0 1 1-1-3.2L14 11.6h7V4.6l-2.4 2.8Z"/></svg>',
    download: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3v9.2l3.2-3.2 1.4 1.4L12 16 6.4 10.4 7.8 9l3.2 3.2V3h2Zm-8 14h2v2h10v-2h2v4H5v-4Z"/></svg>',
    gps: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2v2.1a8 8 0 0 1 6.9 6.9H22v2h-2.1a8 8 0 0 1-6.9 6.9V22h-2v-2.1A8 8 0 0 1 4.1 13H2v-2h2.1A8 8 0 0 1 11 4.1V2h2Zm-1 15.9a5.9 5.9 0 1 0 0-11.8 5.9 5.9 0 0 0 0 11.8Zm0-3.4a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z"/></svg>',
    save: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h12.2L21 6.8V21H3V5a2 2 0 0 1 2-2Zm1 2v5h10V5H6Zm1 14h10v-5H7v5Zm11 0h1V7.6L17.4 6H18v13Z"/></svg>',
    spark: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.4 6.2L21 10.5l-6.6 2.3L12 19l-2.4-6.2L3 10.5l6.6-2.3L12 2Z"/></svg>'
  };

  function icon(name) {
    return ICONS[name] || ICONS.spark;
  }

  function renderNav() {
    var nav = document.getElementById('main-nav');
    var role = currentRole();
    nav.innerHTML = NAV.filter(function (item) {
      return item.roles.indexOf(role) !== -1;
    }).map(function (item) {
      return '<button type="button" data-view="' + item.id + '" class="' + (state.view === item.id ? 'active' : '') + '">' + icon(item.icon) + '<span>' + esc(item.label) + '</span></button>';
    }).join('');
    Array.prototype.forEach.call(nav.querySelectorAll('button'), function (btn) {
      btn.addEventListener('click', function () {
        state.view = btn.getAttribute('data-view');
        renderNav();
        render();
      });
    });
  }

  function render() {
    Array.prototype.forEach.call(document.querySelectorAll('.view'), function (view) {
      view.classList.add('hidden');
    });
    var active = document.getElementById('view-' + state.view);
    if (active) active.classList.remove('hidden');

    updateBadges();
    if (state.view === 'inicio') renderHome();
    if (state.view === 'instrumento') renderSurvey();
    if (state.view === 'registros') renderRecords();
    if (state.view === 'dashboard') renderDashboard();
    if (state.view === 'mapa') renderMap();
    if (state.view === 'sync') renderSync();
    if (state.view === 'admin') renderAdmin();
    if (state.view === 'ayuda') renderHelp();
  }

  function renderHome() {
    var el = document.getElementById('view-inicio');
    var totals = computeLocalTotals();
    el.innerHTML =
      '<div class="home-hero">' +
        '<div class="hero-copy"><p class="eyebrow">Resumen territorial</p><h2>' + esc(CFG.APP_NAME || 'Servicios Ecosistemicos') + '</h2>' +
        '<p>Relevamiento comunitario repetible basado en el instrumento ATP-Paracel 2025, preparado para campo, offline y trazabilidad.</p>' +
        '<div class="hero-badges"><span>Campo offline</span><span>Google Sheets</span><span>Version auditable</span></div></div>' +
        '<div class="hero-visual" aria-hidden="true">' + ecoFigure() + '</div>' +
      '</div>' +
      '<div class="kpi-grid">' +
        kpi('Registros visibles', totals.records) +
        kpi('Pendientes offline', state.pending.length) +
        kpi('Comunidades', totals.communities) +
        kpi('Instrumento', esc(CFG.INSTRUMENT_VERSION || INSTRUMENT.version || '')) +
      '</div>' +
      '<div class="home-grid">' +
      '<div class="card feature-card feature-actions">' +
        '<div class="card-title">' + icon('spark') + '<h3>Acciones rapidas</h3></div>' +
        '<div class="quick-actions">' +
          actionButton('Nueva ficha', 'instrumento', 'primary') +
          actionButton('Enviar pendientes', 'sync', 'secondary') +
          actionButton('Mapa anterior', 'mapa', 'secondary') +
          actionButton('Ver registros', 'registros', 'secondary') +
          actionButton('Descargar instrumento CSV', 'download', 'ghost') +
        '</div>' +
      '</div>' +
      '<div class="card feature-card feature-source">' +
        '<div class="card-title">' + icon('cloud') + '<h3>Fuente operativa</h3></div>' +
        '<p>Planilla viva: <a href="' + esc(CFG.SHEET_URL) + '" target="_blank" rel="noopener">Google Sheets</a>. ' +
        'Carpeta compartida: <a href="' + esc(CFG.DRIVE_FOLDER_URL) + '" target="_blank" rel="noopener">Google Drive</a>.</p>' +
      '</div></div>';
    bindActionButtons(el);
  }

  function renderSurvey() {
    if (!state.formRendered) {
      buildSurveyForm();
      state.formRendered = true;
      restoreDraft();
    }
    updateConditionalFields();
    updateLocationMapPin();
  }

  function buildSurveyForm() {
    var form = document.getElementById('survey-form');
    var progress = document.getElementById('form-progress');
    progress.innerHTML = INSTRUMENT.sections.map(function (section, idx) {
      return '<button type="button" data-section="' + esc(section.id) + '" class="' + (idx === 0 ? 'active' : '') + '">' + icon(sectionIcon(section.id)) + '<span>' + esc(section.title) + '</span></button>';
    }).join('');
    progress.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-section]');
      if (!btn) return;
      var section = document.getElementById('section-' + btn.getAttribute('data-section'));
      if (section) {
        section.open = true;
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(btn.getAttribute('data-section'));
        setTimeout(refreshVisibleLeafletMaps, 160);
      }
    });

    form.innerHTML = INSTRUMENT.sections.map(function (section, idx) {
      var fields = fieldsForSection(section);
      return '<details class="form-section section-tone-' + (idx % 6) + '" id="section-' + esc(section.id) + '" ' + (idx === 0 ? 'open' : '') + '>' +
        '<summary><div class="section-summary"><span class="section-icon">' + icon(sectionIcon(section.id)) + '</span><div><h3>' + esc(section.title) + '</h3><p class="muted">' + esc(section.description || '') + '</p></div></div><span class="field-count">' + fields.length + ' campos</span></summary>' +
        '<div class="section-body">' + sectionExtraHtml(section) + '<div class="field-grid">' +
          renderSectionFields(section) +
        '</div></div>' +
      '</details>';
    }).join('') +
    '<div class="form-actions">' +
      '<button type="button" class="secondary" id="form-save-draft">' + icon('save') + '<span>Guardar borrador</span></button>' +
      '<button type="button" class="ghost" id="form-download">' + icon('download') + '<span>Descargar instrumento CSV</span></button>' +
      '<button type="submit" class="primary">' + icon('clipboard') + '<span>Guardar ficha</span></button>' +
    '</div>';

    Array.prototype.forEach.call(form.querySelectorAll('details.form-section'), function (section) {
      section.addEventListener('toggle', function () {
        if (section.open) setTimeout(refreshVisibleLeafletMaps, 160);
      });
    });
    form.addEventListener('input', function () {
      updateConditionalFields();
      updateLocationMapPin();
      autosaveDraft();
    });
    form.addEventListener('change', function (ev) {
      var target = ev.target;
      var changedField = target && target.getAttribute ? fieldByName(target.getAttribute('data-field')) : null;
      if (changedField && changedField.type === 'photo') {
        handlePhotoInput(target);
        return;
      }
      if (changedField && changedField.type === 'ranked_multiselect') {
        updateRankedField(changedField.name, target.value, target.checked);
      }
      updateConditionalFields();
      updateLocationMapPin();
      autosaveDraft();
    });
    form.addEventListener('click', function (ev) {
      var toggle = ev.target.closest('[data-field-toggle]');
      if (toggle) {
        toggleFieldStatus(toggle.getAttribute('data-field-toggle'), toggle.getAttribute('aria-pressed') !== 'true');
        return;
      }
      var clear = ev.target.closest('[data-photo-clear]');
      if (!clear) return;
      clearPhotoField(clear.getAttribute('data-photo-clear'));
      autosaveDraft();
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      saveSurvey();
    });
    decorateButton('gps-btn', 'gps', 'Tomar GPS');
    decorateButton('draft-btn', 'save', 'Guardar borrador');
    decorateButton('clear-form-btn', 'spark', 'Limpiar');
    form.querySelector('#form-save-draft').onclick = saveDraft;
    form.querySelector('#form-download').onclick = downloadInstrumentCsv;
    document.getElementById('draft-btn').onclick = saveDraft;
    document.getElementById('clear-form-btn').onclick = clearForm;
    document.getElementById('gps-btn').onclick = captureGps;
    bindLocationMap();
  }

  function renderSectionFields(section) {
    var currentSubsection = '';
    var fields = fieldsForSection(section);
    if (!fields.length) {
      return '<div class="empty-section-message">No hay preguntas activas en esta seccion.</div>';
    }
    return fields.map(function (field) {
      var heading = '';
      if (field.subsection && field.subsection !== currentSubsection) {
        currentSubsection = field.subsection;
        heading = '<div class="subsection-heading"><span>' + esc(field.subsection) + '</span></div>';
      }
      return heading + renderField(field);
    }).join('');
  }

  function sectionExtraHtml(section) {
    if (!/ubicacion|identificacion/.test(String(section.id || ''))) return '';
    return locationMapHtml();
  }

  function renderField(field) {
    var inactive = !fieldIsActive(field);
    var visibleAttrs = '';
    var rules = fieldVisibilityRules(field);
    if (rules.length) {
      visibleAttrs = ' data-show-rules="' + esc(JSON.stringify(rules)) + '"';
    }
    var full = field.type === 'textarea' || field.type === 'multiselect' || field.type === 'ranked_multiselect' || field.type === 'radio' || field.type === 'photo';
    return '<div class="field ' + (full ? 'full ' : '') + (inactive ? 'inactive-field' : '') + '" data-field-wrap="' + esc(field.name) + '"' + visibleAttrs + '>' +
      '<div class="field-head">' +
        '<label class="' + (field.required && !inactive ? 'required' : '') + '" for="field-' + esc(field.name) + '">' +
          (field.number ? '<span class="question-number">' + esc(field.number) + '</span>' : '') +
          '<span>' + esc(field.label) + '</span>' + fieldInfoHtml(field) +
        '</label>' +
        fieldToggleHtml(field, !inactive) +
      '</div>' +
      (inactive ? '<p class="field-off-note">Pregunta desactivada. Solo administracion puede verla y activarla.</p>' : '') +
      fieldControl(field, inactive) +
      (field.help ? '<small>' + esc(field.help) + '</small>' : '') +
      '<span class="field-error">Campo obligatorio.</span>' +
    '</div>';
  }

  function fieldToggleHtml(field, active) {
    if (!canManageQuestions()) return '';
    return '<button type="button" class="field-toggle ' + (active ? 'is-on' : 'is-off') + '" data-field-toggle="' + esc(field.name) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
      '<span>' + (active ? 'ON' : 'OFF') + '</span>' +
    '</button>';
  }

  function fieldControl(field, disabled) {
    var id = 'field-' + field.name;
    var disabledAttr = disabled ? ' disabled' : '';
    if (field.type === 'textarea') {
      return '<textarea id="' + esc(id) + '" data-field="' + esc(field.name) + '" placeholder="' + esc(field.placeholder || '') + '"' + disabledAttr + '></textarea>';
    }
    if (field.type === 'select') {
      return '<div class="choice-grid" id="' + esc(id) + '">' + optionsFor(field.catalog).map(function (opt) {
        return '<label class="choice"><input type="radio" data-field="' + esc(field.name) + '" name="' + esc(field.name) + '" value="' + esc(opt.value) + '"' + disabledAttr + '><span>' + esc(opt.label) + '</span></label>';
      }).join('') + '</div>';
    }
    if (field.type === 'radio') {
      return '<div class="choice-grid" id="' + esc(id) + '">' + optionsFor(field.catalog).map(function (opt) {
        return '<label class="choice"><input type="radio" data-field="' + esc(field.name) + '" name="' + esc(field.name) + '" value="' + esc(opt.value) + '"' + disabledAttr + '><span>' + esc(opt.label) + '</span></label>';
      }).join('') + '</div>';
    }
    if (field.type === 'multiselect') {
      return '<div class="choice-grid" id="' + esc(id) + '">' + optionsFor(field.catalog).map(function (opt) {
        return '<label class="choice"><input type="checkbox" data-field="' + esc(field.name) + '" value="' + esc(opt.value) + '"' + disabledAttr + '><span>' + esc(opt.label) + '</span></label>';
      }).join('') + '</div>';
    }
    if (field.type === 'ranked_multiselect') {
      return '<div class="choice-grid ranked-choice-grid" id="' + esc(id) + '">' + optionsFor(field.catalog).map(function (opt) {
        return '<label class="choice ranked-choice"><input type="checkbox" data-field="' + esc(field.name) + '" value="' + esc(opt.value) + '"' + disabledAttr + '><span class="choice-rank" data-rank-badge="' + esc(field.name + '|' + opt.value) + '"></span><span>' + esc(opt.label) + '</span></label>';
      }).join('') + '</div>';
    }
    if (field.type === 'photo') {
      return '<div class="photo-control" data-photo-control="' + esc(field.name) + '">' +
        '<input id="' + esc(id) + '" data-field="' + esc(field.name) + '" type="file" accept="image/*" capture="environment"' + disabledAttr + '>' +
        '<div class="photo-preview empty" data-photo-preview="' + esc(field.name) + '">Sin foto adjunta</div>' +
        '<button type="button" class="ghost photo-clear" data-photo-clear="' + esc(field.name) + '"' + disabledAttr + '>Quitar foto</button>' +
      '</div>';
    }
    var attrs = '';
    if (field.min !== undefined) attrs += ' min="' + esc(field.min) + '"';
    if (field.max !== undefined) attrs += ' max="' + esc(field.max) + '"';
    if (field.step !== undefined) attrs += ' step="' + esc(field.step) + '"';
    return '<input id="' + esc(id) + '" data-field="' + esc(field.name) + '" type="' + esc(field.type || 'text') + '"' + attrs + ' placeholder="' + esc(field.placeholder || '') + '"' + disabledAttr + '>';
  }

  function optionsHtml(catalog) {
    return optionsFor(catalog).map(function (opt) {
      return '<option value="' + esc(opt.value) + '">' + esc(opt.label) + '</option>';
    }).join('');
  }

  function optionsFor(catalog) {
    return state.catalogs[catalog] || [];
  }

  function setActiveSection(sectionId) {
    Array.prototype.forEach.call(document.querySelectorAll('#form-progress button'), function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-section') === sectionId);
    });
  }

  function collectForm() {
    var data = {};
    submittableFields().forEach(function (field) {
      var wrap = document.querySelector('[data-field-wrap="' + cssEscape(field.name) + '"]');
      if (!wrap || wrap.classList.contains('hidden')) return;
      data[field.name] = getFieldValue(field);
    });
    return data;
  }

  function getFieldValue(field) {
    if (field.type === 'multiselect') {
      return Array.prototype.slice.call(document.querySelectorAll('[data-field="' + cssEscape(field.name) + '"]:checked')).map(function (input) {
        return input.value;
      });
    }
    if (field.type === 'ranked_multiselect') {
      return rankedValues(field.name);
    }
    if (field.type === 'radio') {
      var checked = document.querySelector('[data-field="' + cssEscape(field.name) + '"]:checked');
      return checked ? checked.value : '';
    }
    if (field.type === 'photo') {
      return state.photos[field.name] || '';
    }
    var input = document.querySelector('[data-field="' + cssEscape(field.name) + '"]');
    return input ? input.value.trim() : '';
  }

  function setFieldValue(field, value) {
    if (field.type === 'multiselect') {
      var values = Array.isArray(value) ? value : [];
      Array.prototype.forEach.call(document.querySelectorAll('[data-field="' + cssEscape(field.name) + '"]'), function (input) {
        input.checked = values.indexOf(input.value) !== -1;
      });
      return;
    }
    if (field.type === 'ranked_multiselect') {
      var ranked = Array.isArray(value) ? value : [];
      state.rankOrder[field.name] = ranked.slice();
      Array.prototype.forEach.call(document.querySelectorAll('[data-field="' + cssEscape(field.name) + '"]'), function (input) {
        input.checked = ranked.indexOf(input.value) !== -1;
      });
      updateRankBadges(field.name);
      return;
    }
    if (field.type === 'radio') {
      Array.prototype.forEach.call(document.querySelectorAll('[data-field="' + cssEscape(field.name) + '"]'), function (input) {
        input.checked = input.value === value;
      });
      return;
    }
    if (field.type === 'photo') {
      if (value && typeof value === 'object') state.photos[field.name] = value;
      else delete state.photos[field.name];
      updatePhotoPreview(field.name);
      return;
    }
    var input = document.querySelector('[data-field="' + cssEscape(field.name) + '"]');
    if (input) input.value = value || '';
  }

  function allFields() {
    return INSTRUMENT.sections.reduce(function (acc, section) {
      return acc.concat(section.fields.map(function (field) {
        return Object.assign({ sectionId: section.id, sectionTitle: section.title }, field);
      }));
    }, []);
  }

  function fieldsForSection(section) {
    var fields = (section.fields || []).map(function (field) {
      return Object.assign({ sectionId: section.id, sectionTitle: section.title }, field);
    });
    if (canManageQuestions()) return fields;
    return fields.filter(fieldIsActive);
  }

  function submittableFields() {
    return allFields().filter(fieldIsActive);
  }

  function fieldIsActive(field) {
    if (!field || !field.name) return true;
    return String(state.fieldStatus[field.name] || 'SI').toUpperCase() !== 'NO';
  }

  function normalizeFieldStatus(map) {
    var source = map || {};
    var normalized = {};
    allFields().forEach(function (field) {
      normalized[field.name] = String(source[field.name] || 'SI').toUpperCase() === 'NO' ? 'NO' : 'SI';
    });
    return normalized;
  }

  function setLocalFieldStatus(name, active) {
    var next = Object.assign({}, state.fieldStatus);
    next[name] = active ? 'SI' : 'NO';
    state.fieldStatus = normalizeFieldStatus(next);
    safeSetJson(STORE.fieldStatus, state.fieldStatus);
    state.formRendered = false;
  }

  async function toggleFieldStatus(name, active) {
    if (!canManageQuestions()) return;
    var field = fieldByName(name);
    if (!field) return;
    if (!requireBackendSession('La activacion de preguntas requiere ingresar nuevamente con usuario y contrasena del backend activo.')) {
      toast('warn', 'Ingrese nuevamente para activar o desactivar preguntas.');
      return;
    }
    if (state.view === 'instrumento') autosaveDraft();
    var previous = fieldIsActive(field);
    setLocalFieldStatus(name, active);
    render();
    try {
      var data = await api({ action: 'setInstrumentFieldStatus', token: state.token, field: name, active: active ? 'SI' : 'NO' });
      if (data.fieldStatus) {
        state.fieldStatus = normalizeFieldStatus(data.fieldStatus);
        safeSetJson(STORE.fieldStatus, state.fieldStatus);
        state.formRendered = false;
        render();
      }
      toast('success', 'Pregunta ' + (active ? 'activada.' : 'desactivada.'));
    } catch (err) {
      setLocalFieldStatus(name, previous);
      render();
      toast('warn', friendlyError(err));
    }
  }

  function fieldByName(name) {
    if (!name) return null;
    return allFields().filter(function (field) { return field.name === name; })[0] || null;
  }

  function validateForm() {
    var firstInvalid = null;
    submittableFields().forEach(function (field) {
      var wrap = document.querySelector('[data-field-wrap="' + cssEscape(field.name) + '"]');
      if (!wrap || wrap.classList.contains('hidden')) return;
      var value = getFieldValue(field);
      var missing = field.required && (Array.isArray(value) ? value.length === 0 : !value);
      wrap.classList.toggle('invalid', !!missing);
      if (missing && !firstInvalid) firstInvalid = { field: field, wrap: wrap };
    });
    if (firstInvalid) {
      var details = firstInvalid.wrap.closest('details');
      if (details) details.open = true;
      firstInvalid.wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var control = firstInvalid.wrap.querySelector('input,select,textarea');
      if (control) setTimeout(function () { control.focus(); }, 280);
      toast('error', 'Falta completar: ' + firstInvalid.field.label);
      return false;
    }
    return true;
  }

  async function saveSurvey() {
    if (state.saving) return;
    state.saving = true;
    var record = null;
    try {
      await waitForPhotoTasks();
      if (!validateForm()) return;
      record = buildRecord();
      if (!navigator.onLine || !isApiConfigured() || isLocalSession()) {
        enqueue(record, isLocalSession() ? 'Sesion local: pendiente hasta habilitar backend GAS.' : 'Sin conexion o backend no configurado.');
        clearDraftOnly();
        clearFormControls();
        state.view = 'sync';
        renderNav();
        render();
        return;
      }
      var data = await api({ action: 'saveSurvey', token: state.token, record: record });
      record.id_registro = data.id_registro || record.id_registro;
      record.sync_status = 'SINCRONIZADO';
      applySaveResponseToRecord(record, data);
      state.records.unshift(record);
      state.records = state.records.slice(0, 100);
      safeSetJson(STORE.records, state.records);
      clearDraftOnly();
      clearFormControls();
      toast('success', 'Ficha guardada en la planilla.');
      await bootstrap();
      state.view = 'registros';
      renderNav();
      render();
    } catch (err) {
      if (record) enqueue(record, friendlyError(err));
      clearDraftOnly();
      state.view = 'sync';
      renderNav();
      render();
      toast('warn', 'No se pudo enviar ahora. Quedo pendiente local.');
    } finally {
      state.saving = false;
    }
  }

  function buildRecord() {
    var form = collectForm();
    if (state.locationPrecision) form.precision_gps = state.locationPrecision;
    var now = new Date();
    return {
      local_id: 'local-' + now.getTime() + '-' + Math.random().toString(36).slice(2, 8),
      created_at: now.toISOString(),
      app_version: CFG.APP_VERSION,
      instrument_version: CFG.INSTRUMENT_VERSION || INSTRUMENT.version,
      origin: navigator.onLine ? 'online' : 'offline',
      form: form
    };
  }

  function enqueue(record, reason) {
    record.sync_status = 'PENDIENTE_SYNC';
    record.last_error = reason || '';
    state.pending.push(record);
    savePending();
  }

  function applySaveResponseToRecord(record, data) {
    if (!record || !record.form || !data || !data.foto_ficha_url) return;
    record.form.foto_ficha_url = data.foto_ficha_url;
    record.form.foto_ficha_file_id = data.foto_ficha_file_id || '';
    if (record.form.foto_ficha && typeof record.form.foto_ficha === 'object') {
      delete record.form.foto_ficha.data_url;
      record.form.foto_ficha.url = data.foto_ficha_url;
      record.form.foto_ficha.drive_file_id = data.foto_ficha_file_id || '';
    }
  }

  function savePending() {
    if (!safeSetJson(STORE.pending, state.pending)) {
      toast('error', 'No hay espacio local para guardar pendientes. Use Actualizar version y reintente.');
    }
    updateBadges();
  }

  async function syncPending() {
    if (!state.pending.length) {
      toast('success', 'No hay fichas pendientes.');
      return;
    }
    if (!navigator.onLine) {
      toast('warn', 'Sin conexion. Mantengo los pendientes.');
      return;
    }
    if (isLocalSession()) {
      toast('warn', 'Estas en modo captura local. Cierra sesion e ingresa de nuevo cuando el backend GAS quede habilitado.');
      return;
    }
    var remaining = [];
    var sent = 0;
    for (var i = 0; i < state.pending.length; i++) {
      var item = state.pending[i];
      try {
        var data = await api({ action: 'saveSurvey', token: state.token, record: item });
        item.id_registro = data.id_registro || item.id_registro;
        item.sync_status = 'SINCRONIZADO';
        applySaveResponseToRecord(item, data);
        state.records.unshift(item);
        sent++;
      } catch (err) {
        item.last_error = friendlyError(err);
        remaining.push(item);
        if (/sesion|token|login/i.test(item.last_error)) {
          toast('warn', 'La sesion parece vencida. Ingrese nuevamente; los pendientes siguen guardados.');
          break;
        }
      }
    }
    state.pending = remaining.concat(state.pending.slice(sent + remaining.length));
    state.records = state.records.slice(0, 100);
    safeSetJson(STORE.records, state.records);
    savePending();
    if (sent) setLastSync();
    toast(sent ? 'success' : 'warn', sent + ' ficha(s) sincronizada(s).');
    render();
  }

  function saveDraft() {
    if (safeSetJson(STORE.draft, { saved_at: new Date().toISOString(), form: collectForm() })) {
      toast('success', 'Borrador guardado en este dispositivo.');
    } else {
      toast('error', 'No hay espacio local para guardar el borrador. Use Actualizar version y reintente.');
    }
  }

  function autosaveDraft() {
    safeSetJson(STORE.draft, { saved_at: new Date().toISOString(), form: collectForm(), auto: true });
  }

  function restoreDraft() {
    var draft = loadJson(STORE.draft, null);
    if (!draft || !draft.form) return;
    allFields().forEach(function (field) {
      if (Object.prototype.hasOwnProperty.call(draft.form, field.name)) setFieldValue(field, draft.form[field.name]);
    });
    updateConditionalFields();
  }

  function clearDraftOnly() {
    localStorage.removeItem(STORE.draft);
  }

  function clearForm() {
    if (!confirm('Limpiar el formulario actual?')) return;
    clearFormControls();
    clearDraftOnly();
    toast('success', 'Formulario limpio.');
  }

  function clearFormControls() {
    allFields().forEach(function (field) {
      setFieldValue(field, field.type === 'multiselect' || field.type === 'ranked_multiselect' ? [] : '');
    });
    state.locationPrecision = '';
    Array.prototype.forEach.call(document.querySelectorAll('.field.invalid'), function (el) { el.classList.remove('invalid'); });
    updateConditionalFields();
    updateLocationMapPin();
  }

  function updateConditionalFields() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-show-rules]'), function (wrap) {
      var rules = [];
      try {
        rules = JSON.parse(wrap.getAttribute('data-show-rules') || '[]');
      } catch (err) {
        rules = [];
      }
      var show = rules.every(conditionMatches);
      wrap.classList.toggle('hidden', !show);
    });
  }

  function fieldVisibilityRules(field) {
    if (Array.isArray(field.showWhenAll)) return field.showWhenAll;
    return field.showWhen ? [field.showWhen] : [];
  }

  function conditionMatches(rule) {
    var source = fieldByName(rule.field);
    var value = source ? getFieldValue(source) : '';
    if (Array.isArray(value)) return value.indexOf(rule.contains) !== -1;
    return value === rule.contains;
  }

  function fieldInfoHtml(field) {
    var text = field.help || defaultFieldHelp(field);
    return '<span class="field-info" title="' + esc(text) + '" aria-label="' + esc(text) + '">i</span>';
  }

  function defaultFieldHelp(field) {
    if (field.type === 'ranked_multiselect') return 'Marque las opciones en orden de importancia; el número muestra la prioridad registrada.';
    if (field.type === 'multiselect') return 'Puede marcar una o más opciones; use Otro cuando corresponda y especifique el detalle.';
    if (field.type === 'radio' || field.type === 'select') return 'Seleccione la opción que corresponda según la respuesta de la persona entrevistada.';
    if (field.type === 'photo') return 'Tomar o adjuntar una foto cuando exista evidencia asociada a la FINCA.';
    if (field.type === 'number') return 'Registrar solo números; si el dato no aplica, dejar vacío.';
    return 'Registrar la respuesta de forma breve y fiel a lo indicado en campo.';
  }

  function updateRankedField(name, value, checked) {
    var order = (state.rankOrder[name] || []).filter(function (item) { return item !== value; });
    if (checked) order.push(value);
    state.rankOrder[name] = order;
    updateRankBadges(name);
  }

  function rankedValues(name) {
    var checked = Array.prototype.slice.call(document.querySelectorAll('[data-field="' + cssEscape(name) + '"]:checked')).map(function (input) {
      return input.value;
    });
    var order = (state.rankOrder[name] || []).filter(function (value) {
      return checked.indexOf(value) !== -1;
    });
    checked.forEach(function (value) {
      if (order.indexOf(value) === -1) order.push(value);
    });
    state.rankOrder[name] = order;
    return order;
  }

  function updateRankBadges(name) {
    var values = rankedValues(name);
    Array.prototype.forEach.call(document.querySelectorAll('[data-field="' + cssEscape(name) + '"]'), function (input) {
      var badge = document.querySelector('[data-rank-badge="' + cssEscape(name + '|' + input.value) + '"]');
      if (!badge) return;
      var idx = values.indexOf(input.value);
      badge.textContent = idx === -1 ? '' : String(idx + 1);
      badge.classList.toggle('active', idx !== -1);
    });
  }

  function handlePhotoInput(input) {
    var name = input.getAttribute('data-field');
    var file = input.files && input.files[0];
    if (!name || !file) return;
    toast('warn', 'Preparando foto...');
    state.photoTasks[name] = compressPhoto(file).then(function (photo) {
      state.photos[name] = photo;
      updatePhotoPreview(name);
      autosaveDraft();
      toast('success', 'Foto lista para guardar.');
    }).catch(function (err) {
      input.value = '';
      toast('warn', 'No se pudo preparar la foto: ' + friendlyError(err));
    }).then(function () {
      delete state.photoTasks[name];
    });
  }

  function waitForPhotoTasks() {
    var tasks = Object.keys(state.photoTasks).map(function (name) { return state.photoTasks[name]; });
    return tasks.length ? Promise.all(tasks) : Promise.resolve();
  }

  function compressPhoto(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\//i.test(file.type || '')) {
        reject(new Error('El archivo seleccionado no es una imagen.'));
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var maxSide = 1280;
          var ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
          var width = Math.max(1, Math.round(img.width * ratio));
          var height = Math.max(1, Math.round(img.height * ratio));
          var canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          var dataUrl = canvas.toDataURL('image/jpeg', 0.74);
          resolve({
            name: file.name || 'foto_ficha.jpg',
            type: 'image/jpeg',
            original_type: file.type || '',
            original_size: file.size || 0,
            width: width,
            height: height,
            data_url: dataUrl
          });
        };
        img.onerror = function () { reject(new Error('Imagen no legible.')); };
        img.src = reader.result;
      };
      reader.onerror = function () { reject(new Error('No se pudo leer el archivo.')); };
      reader.readAsDataURL(file);
    });
  }

  function updatePhotoPreview(name) {
    var preview = document.querySelector('[data-photo-preview="' + cssEscape(name) + '"]');
    if (!preview) return;
    var photo = state.photos[name];
    if (!photo || !photo.data_url) {
      preview.className = 'photo-preview empty';
      preview.innerHTML = 'Sin foto adjunta';
      return;
    }
    preview.className = 'photo-preview';
    preview.innerHTML = '<img src="' + esc(photo.data_url) + '" alt="Foto adjunta"><span>' + esc(photo.name || 'Foto adjunta') + '</span>';
  }

  function clearPhotoField(name) {
    if (!name) return;
    delete state.photos[name];
    var input = document.querySelector('[data-field="' + cssEscape(name) + '"]');
    if (input) input.value = '';
    updatePhotoPreview(name);
    toast('success', 'Foto quitada.');
  }

  function captureGps() {
    if (!navigator.geolocation) {
      toast('warn', 'Este dispositivo no expone GPS al navegador.');
      return;
    }
    navigator.geolocation.getCurrentPosition(function (pos) {
      setLocationFields({ lat: pos.coords.latitude, lon: pos.coords.longitude }, pos.coords.accuracy);
      updateLocationMapPin();
      saveDraft();
      toast('success', 'GPS capturado.');
    }, function (err) {
      toast('warn', 'No se pudo tomar GPS: ' + err.message);
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
  }

  function setFieldByName(name, value) {
    var field = fieldByName(name);
    if (field) setFieldValue(field, String(value));
  }

  function locationMapHtml() {
    var features = historicalMapFeatures();
    return '<div class="location-map-card" data-location-map>' +
      '<div class="location-map-head"><div><h4>Mapa de ubicacion de la ficha</h4><p class="muted">Toque el mapa para colocar el pin o arrastrelo si necesita corregir la posicion.</p></div>' +
      '<button type="button" class="secondary" data-location-gps>' + icon('gps') + '<span>Usar GPS</span></button></div>' +
      '<div class="location-map-canvas">' +
        '<div id="location-real-map" class="leaflet-real-map location-real-map" aria-label="Mapa real para ubicar la ficha"></div>' +
        '<div class="location-map-fallback">' + locationMapSvg(features) + '</div>' +
      '</div>' +
      '<div class="location-map-status" data-location-status>Sin pin confirmado.</div>' +
    '</div>';
  }

  function locationMapSvg(features) {
    if (!features.length) return '<div class="empty-map">Sin referencia territorial disponible.</div>';
    var projection = createMapProjection(features, 1000, 520, 86);
    var pinPoint = projection.project(coordToFeature(defaultLocationCoord(features)));
    return '<svg class="location-map-svg" viewBox="0 0 1000 520" focusable="false" aria-label="Mapa para ubicar la ficha">' +
      '<defs><pattern id="location-grid" width="72" height="72" patternUnits="userSpaceOnUse"><path d="M72 0H0V72" fill="none" stroke="rgba(15,118,110,0.11)" stroke-width="1"/></pattern></defs>' +
      '<rect class="map-bg" x="0" y="0" width="1000" height="520" rx="18"></rect>' +
      '<rect x="28" y="28" width="944" height="464" rx="14" fill="url(#location-grid)"></rect>' +
      features.map(function (feature, idx) { return locationReferenceMarker(feature, idx, projection); }).join('') +
      '<g class="survey-pin" data-survey-pin transform="translate(' + round(pinPoint.x) + ' ' + round(pinPoint.y) + ')" tabindex="0" role="button" aria-label="Pin de ubicacion">' +
        '<path class="survey-pin-shadow" d="M0 38c28 0 50 5 50 12S28 62 0 62s-50-5-50-12 22-12 50-12Z"></path>' +
        '<path class="survey-pin-body" d="M0-64c33 0 60 26 60 58 0 45-60 98-60 98S-60 39-60-6c0-32 27-58 60-58Z"></path>' +
        '<circle class="survey-pin-core" cx="0" cy="-7" r="21"></circle>' +
        '<text class="survey-pin-text" x="0" y="0">PIN</text>' +
      '</g>' +
      '<g class="north-arrow location-north"><path d="M916 62 938 112 916 102 894 112Z"></path><text x="916" y="50">N</text></g>' +
      '<text class="map-note location-note" x="42" y="484">Referencia offline. El pin actualiza los campos Latitud y Longitud.</text>' +
    '</svg>';
  }

  function locationReferenceMarker(feature, idx, projection) {
    var props = feature.properties || {};
    var p = projection.project(feature);
    var labelLeft = p.x > 790;
    var labelX = labelLeft ? p.x - 18 : p.x + 18;
    var anchor = labelLeft ? 'end' : 'start';
    var labelY = p.y + 5 + (idx === 2 ? 18 : 0);
    return '<g class="location-ref-marker">' +
      '<circle cx="' + round(p.x) + '" cy="' + round(p.y) + '" r="12" style="fill:' + mapColor(feature, idx) + '"></circle>' +
      '<text x="' + round(labelX) + '" y="' + round(labelY) + '" text-anchor="' + anchor + '">' + esc(props.comunidad || '') + '</text>' +
    '</g>';
  }

  function bindLocationMap() {
    var holder = document.querySelector('[data-location-map]');
    if (!holder) return;
    var gps = holder.querySelector('[data-location-gps]');
    if (gps) gps.onclick = captureGps;
    if (initLocationLeafletMap(holder)) {
      updateLocationMapPin();
      return;
    }
    var svg = holder.querySelector('.location-map-svg');
    var pin = holder.querySelector('[data-survey-pin]');
    if (!svg || !pin) return;
    var dragging = false;

    function applyEvent(ev) {
      var point = svgPoint(svg, ev);
      var projection = locationProjection();
      var coord = projection.invert(point.x, point.y);
      setLocationFields(coord, 'manual');
      updateLocationMapPin();
      autosaveDraft();
    }

    svg.addEventListener('click', function (ev) {
      if (dragging) return;
      applyEvent(ev);
    });
    pin.addEventListener('pointerdown', function (ev) {
      dragging = true;
      pin.setPointerCapture(ev.pointerId);
      applyEvent(ev);
      ev.preventDefault();
    });
    pin.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      applyEvent(ev);
      ev.preventDefault();
    });
    pin.addEventListener('pointerup', function (ev) {
      dragging = false;
      try { pin.releasePointerCapture(ev.pointerId); } catch (err) {}
      applyEvent(ev);
    });
    updateLocationMapPin();
  }

  function initLocationLeafletMap(holder) {
    var el = document.getElementById('location-real-map');
    var features = historicalMapFeatures();
    if (!el || !leafletAvailable()) return false;
    resetLeafletMap('location-real-map');
    locationMarker = null;
    var map = L.map(el, { scrollWheelZoom: false, tap: true });
    addBaseTiles(map);
    var bounds = [];
    features.forEach(function (feature, idx) {
      var coord = featureCoords(feature);
      var props = feature.properties || {};
      var latLng = [coord[1], coord[0]];
      bounds.push(latLng);
      L.circleMarker(latLng, {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: mapColor(feature, idx),
        fillOpacity: 0.86
      }).addTo(map).bindTooltip(esc(props.comunidad || ''), { permanent: true, direction: 'top', offset: [0, -8], className: 'leaflet-label' });
    });
    var coord = currentLocationCoord() || defaultLocationCoord(features);
    var markerLatLng = [coord.lat, coord.lon];
    bounds.push(markerLatLng);
    locationMarker = L.marker(markerLatLng, { draggable: true, autoPan: true }).addTo(map).bindPopup('Pin de la ficha');
    locationMarker.on('click', function () {
      var latLng = locationMarker.getLatLng();
      setLocationFields({ lat: latLng.lat, lon: latLng.lng }, 'manual');
      updateLocationMapPin();
      autosaveDraft();
    });
    locationMarker.on('dragend', function () {
      var latLng = locationMarker.getLatLng();
      setLocationFields({ lat: latLng.lat, lon: latLng.lng }, 'manual');
      updateLocationMapPin();
      autosaveDraft();
    });
    map.on('click', function (ev) {
      setLocationFields({ lat: ev.latlng.lat, lon: ev.latlng.lng }, 'manual');
      updateLocationMapPin();
      autosaveDraft();
    });
    if (bounds.length === 1) map.setView(bounds[0], 12);
    else map.fitBounds(bounds, { padding: [28, 28], maxZoom: 13 });
    leafletMaps['location-real-map'] = map;
    holder.classList.add('leaflet-loaded');
    setTimeout(function () { map.invalidateSize(); }, 220);
    return true;
  }

  function updateLocationMapPin() {
    var holder = document.querySelector('[data-location-map]');
    if (!holder) return;
    var pin = holder.querySelector('[data-survey-pin]');
    var status = holder.querySelector('[data-location-status]');
    var current = currentLocationCoord();
    var coord = current || defaultLocationCoord(historicalMapFeatures());
    if (locationMarker && leafletMaps['location-real-map']) {
      locationMarker.setLatLng([coord.lat, coord.lon]);
      if (status) {
        status.textContent = current ? 'Pin: Lat ' + current.lat.toFixed(6) + ' / Lon ' + current.lon.toFixed(6) : 'Pin sugerido en el centro del area. Toque o arrastre para confirmar.';
      }
      return;
    }
    if (!pin) return;
    var p = locationProjection().project(coordToFeature(coord));
    pin.setAttribute('transform', 'translate(' + round(p.x) + ' ' + round(p.y) + ')');
    if (status) {
      status.textContent = current ? 'Pin: Lat ' + current.lat.toFixed(6) + ' / Lon ' + current.lon.toFixed(6) : 'Pin sugerido en el centro del area. Toque o arrastre para confirmar.';
    }
  }

  function svgPoint(svg, ev) {
    var pt = svg.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    var matrix = svg.getScreenCTM();
    var local = matrix ? pt.matrixTransform(matrix.inverse()) : { x: 500, y: 260 };
    return {
      x: clamp(local.x, 86, 914),
      y: clamp(local.y, 86, 434)
    };
  }

  function locationProjection() {
    return createMapProjection(historicalMapFeatures(), 1000, 520, 86);
  }

  function currentLocationCoord() {
    var lat = numberFieldValue('latitud');
    var lon = numberFieldValue('longitud');
    if (!isFinite(lat) || !isFinite(lon)) return null;
    return { lat: lat, lon: lon };
  }

  function defaultLocationCoord(features) {
    var coords = (features || []).map(featureCoords);
    if (!coords.length) return { lon: -56.9, lat: -22.75 };
    var sum = coords.reduce(function (acc, coord) {
      acc.lon += coord[0];
      acc.lat += coord[1];
      return acc;
    }, { lon: 0, lat: 0 });
    return { lon: sum.lon / coords.length, lat: sum.lat / coords.length };
  }

  function coordToFeature(coord) {
    return { geometry: { coordinates: [coord.lon, coord.lat] }, properties: {} };
  }

  function setLocationFields(coord, precision) {
    setFieldByName('latitud', coord.lat.toFixed(6));
    setFieldByName('longitud', coord.lon.toFixed(6));
    if (precision === 'manual') {
      state.locationPrecision = '';
    } else if (precision !== undefined) {
      state.locationPrecision = isFinite(Number(precision)) ? Number(precision).toFixed(1) : String(precision || '');
    }
  }

  function numberFieldValue(name) {
    var input = document.querySelector('[data-field="' + cssEscape(name) + '"]');
    if (!input || input.value === '') return NaN;
    return Number(String(input.value).replace(',', '.'));
  }

  function renderRecords() {
    var el = document.getElementById('view-registros');
    var rows = liveRecords(state.records || []);
    var referenceRows = referenceRecordRows();
    var referenceTotal = referenceRowsTotal(referenceRows);
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Revision</p><h2>Registros cargados</h2></div>' +
      '<div class="action-row"><button id="refresh-records" class="secondary" type="button">' + icon('refresh') + '<span>Actualizar</span></button></div></div>' +
      '<div class="kpi-grid">' +
        kpi('Línea base 2025', referenceTotal) +
        kpi('Edicion 2026', rows.length) +
        kpi('Pendientes', state.pending.length) +
        kpi('Total visible', referenceTotal + rows.length) +
      '</div>' +
      (!rows.length ? '<p class="message-inline warn">Aun no hay fichas sincronizadas de la edicion 2026. Abajo se muestra la linea base 2025 cargada desde el libro online para consulta y comparacion.</p>' : '') +
      '<div class="card records-section-card"><div class="card-title">' + icon('table') + '<h3>Edicion 2026 - registros sincronizados</h3></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Comunidad</th><th>Representante</th><th>Encuestador</th><th>Estado</th><th>Version</th></tr></thead><tbody>' +
      (rows.length ? rows.map(recordRow).join('') : '<tr><td colspan="6">Sin registros 2026 sincronizados desde REGISTROS.</td></tr>') +
      '</tbody></table></div></div>' +
      '<div class="card reference-card records-section-card"><div class="card-title">' + icon('leaf') + '<h3>Línea base 2025 - registros históricos</h3></div>' +
        '<p class="muted">Estos registros vienen de la hoja REFERENCIA_2025 del libro online. Se muestran para consulta y comparación, separados de REGISTROS 2026.</p>' +
        '<div class="table-wrap"><table><thead><tr><th>ID</th><th>Comunidad</th><th>Representante</th><th>Reside desde</th><th>Comunidades que frecuenta</th><th>Coordenadas</th></tr></thead><tbody>' +
        (referenceRows.length ? referenceRows.map(referenceRecordRow).join('') : '<tr><td colspan="6">Sin referencia 2025 disponible.</td></tr>') +
        '</tbody></table></div>' +
      '</div>' +
      renderReferenceMicrodataViewer();
    document.getElementById('refresh-records').onclick = refreshRecords;
    bindReferenceMicrodataViewer();
  }

  function referenceRecordRows() {
    return (state.referenceRecords && state.referenceRecords.length) ? state.referenceRecords : historicalRecordRows();
  }

  function referenceRowsTotal(rows) {
    if (state.referenceRecords && state.referenceRecords.length) return state.referenceRecords.length;
    return historicalRecordsTotal() || (rows || []).length;
  }

  function referenceRecordRow(record) {
    var f = record.form || record;
    var coord = [];
    if (f.latitud || record.latitud) coord.push('Lat ' + (f.latitud || record.latitud));
    if (f.longitud || record.longitud) coord.push('Lon ' + (f.longitud || record.longitud));
    return '<tr>' +
      '<td>' + esc(record.id_registro || record.object_id || '') + '</td>' +
      '<td>' + esc(f.comunidad_indigena || record.comunidad_indigena || '') + '</td>' +
      '<td>' + esc(f.nombre_representante || record.nombre_representante || '') + '</td>' +
      '<td>' + esc(f.reside_desde || record.reside_desde || '') + '</td>' +
      '<td>' + esc(f.comunidades_frecuenta || record.comunidades_frecuenta || '') + '</td>' +
      '<td>' + esc(coord.join(' / ')) + '</td>' +
    '</tr>';
  }

  function renderReferenceMicrodataViewer() {
    var data = state.referenceMicrodata;
    var rows = filteredReferenceMicrodataRows(data);
    return '<div class="card reference-card records-section-card microdata-card">' +
      '<div class="card-title">' + icon('table') + '<h3>Microdatos 2025 completos</h3></div>' +
      '<p class="muted">Visor autenticado de la hoja ENCUESTA_GENERAL_2025_RAW. La tabla muestra columnas clave; el detalle abre todas las respuestas no vacías de la ficha.</p>' +
      '<div class="microdata-toolbar">' +
        '<button type="button" class="secondary" id="load-reference-microdata">' + icon('refresh') + '<span>' + (data ? 'Recargar microdatos 2025' : 'Cargar microdatos 2025') + '</span></button>' +
        '<input id="reference-microdata-search" type="search" placeholder="Buscar en microdatos 2025" value="' + esc(state.referenceMicrodataSearch || '') + '">' +
        (data ? '<span class="pill">' + esc((rows.length || 0) + ' de ' + (data.total || 0) + ' fichas') + '</span>' : '') +
      '</div>' +
      (!data ? '<p class="message-inline warn">Los microdatos completos no se cargan automáticamente para no exponer ni transferir datos sensibles sin acción del usuario.</p>' : referenceMicrodataTable(data, rows)) +
      referenceMicrodataDetail(data) +
    '</div>';
  }

  function bindReferenceMicrodataViewer() {
    var load = document.getElementById('load-reference-microdata');
    if (load) load.onclick = loadReferenceMicrodata;
    var search = document.getElementById('reference-microdata-search');
    if (search) {
      search.oninput = function () {
        state.referenceMicrodataSearch = search.value || '';
        state.selectedReferenceRow = null;
        renderRecords();
      };
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-reference-row]'), function (btn) {
      btn.onclick = function () {
        state.selectedReferenceRow = btn.getAttribute('data-reference-row');
        renderRecords();
      };
    });
  }

  async function loadReferenceMicrodata() {
    try {
      var data = await api({ action: 'listReferenceMicrodata', token: state.token, limit: 300, search: state.referenceMicrodataSearch || '' });
      state.referenceMicrodata = data.referenceMicrodata || null;
      state.selectedReferenceRow = null;
      try {
        localStorage.removeItem(STORE.referenceMicrodata);
      } catch (err) {}
      setLastSync();
      renderRecords();
      toast('success', 'Microdatos 2025 cargados.');
    } catch (err) {
      toast('warn', friendlyError(err));
    }
  }

  function filteredReferenceMicrodataRows(data) {
    if (!data || !Array.isArray(data.rows)) return [];
    var term = metricKey(state.referenceMicrodataSearch || '');
    if (!term) return data.rows;
    return data.rows.filter(function (row) {
      return metricKey([row.id, row.fecha, row.comunidad, row.representante].concat(row.values || []).join(' ')).indexOf(term) !== -1;
    });
  }

  function referenceMicrodataTable(data, rows) {
    var cols = data.columns || [];
    var keyCols = [2, 3, 4, 5, 6, 7, 45, 60, 65, 75, 94, 134, 147, 160, 173, 185, 432, 433];
    return '<div class="table-wrap microdata-table-wrap"><table><thead><tr>' +
      '<th>Detalle</th>' +
      keyCols.map(function (idx) {
        var col = cols[idx - 1] || { label: 'Columna ' + idx };
        return '<th>' + esc(shortColumnLabel(col.label)) + '</th>';
      }).join('') +
      '</tr></thead><tbody>' +
      (rows.length ? rows.map(function (row) {
        return '<tr>' +
          '<td><button type="button" class="ghost compact" data-reference-row="' + esc(String(row.rowNumber)) + '">Ver</button></td>' +
          keyCols.map(function (idx) { return '<td>' + esc(valueAtColumn(row, idx)) + '</td>'; }).join('') +
        '</tr>';
      }).join('') : '<tr><td colspan="' + (keyCols.length + 1) + '">Sin filas para el filtro aplicado.</td></tr>') +
      '</tbody></table></div>';
  }

  function referenceMicrodataDetail(data) {
    if (!data || !state.selectedReferenceRow) return '';
    var row = (data.rows || []).filter(function (item) { return String(item.rowNumber) === String(state.selectedReferenceRow); })[0];
    if (!row) return '';
    var cols = data.columns || [];
    var values = row.values || [];
    var items = cols.map(function (col, idx) {
      var value = values[idx];
      if (value === undefined || value === null || value === '') return '';
      return '<div class="microdata-detail-item"><span>' + esc(col.index + '. ' + shortColumnLabel(col.label)) + '</span><strong>' + esc(value) + '</strong></div>';
    }).filter(Boolean);
    return '<div class="microdata-detail">' +
      '<div class="microdata-detail-head"><strong>' + esc('Ficha 2025 ' + (row.id || row.rowNumber)) + '</strong><span>' + esc((row.comunidad || '') + ' / ' + (row.representante || '')) + '</span></div>' +
      '<div class="microdata-detail-grid">' + items.join('') + '</div>' +
    '</div>';
  }

  function valueAtColumn(row, index) {
    var values = row && row.values || [];
    return values[index - 1] === undefined || values[index - 1] === null ? '' : values[index - 1];
  }

  function shortColumnLabel(label) {
    label = normalizeMetricLabel(label || '');
    label = label.replace(/^Escribir\s+/i, '');
    if (label.length > 80) return label.slice(0, 77) + '...';
    return label;
  }

  function historicalRecordRows() {
    return historicalMapFeatures().map(function (feature) {
      var props = feature.properties || {};
      return {
        fecha_relevamiento: 'Base 2025',
        comunidad_indigena: props.comunidad || '',
        nombre_representante: (props.registros || 0) + ' fichas historicas',
        reside_desde: '',
        comunidades_frecuenta: '',
        usuario_carga: 'ATP-Paracel',
        estado: 'BASE_2025',
        sync_status: 'BASE_2025',
        instrument_version: '2025-base'
      };
    });
  }

  async function refreshRecords() {
    try {
      var data = await api({ action: 'listSurveys', token: state.token, limit: 200, referenceLimit: 200 });
      state.records = data.records || [];
      if (data.referenceRecords) state.referenceRecords = data.referenceRecords;
      safeSetJson(STORE.records, state.records);
      safeSetJson(STORE.referenceRecords, state.referenceRecords);
      setLastSync();
      renderRecords();
      toast('success', 'Registros actualizados.');
    } catch (err) {
      toast('warn', friendlyError(err));
    }
  }

  function recordRow(record) {
    var f = record.form || record;
    return '<tr>' +
      '<td>' + esc(f.fecha_relevamiento || record.fecha_relevamiento || record.created_at || '') + '</td>' +
      '<td>' + esc(f.comunidad_indigena || record.comunidad_indigena || '') + '</td>' +
      '<td>' + esc(f.nombre_representante || record.nombre_representante || '') + '</td>' +
      '<td>' + esc(f.encuestador || record.encuestador || record.usuario_carga || '') + '</td>' +
      '<td>' + esc(record.sync_status || record.estado || 'SINCRONIZADO') + '</td>' +
      '<td>' + esc(record.instrument_version || '') + '</td>' +
    '</tr>';
  }

  function renderDashboard() {
    var el = document.getElementById('view-dashboard');
    var currentCounts = dashboardCurrentCounts();
    var currentTotal = dashboardCurrentTotal(currentCounts);
    var currentCommunities = Object.keys(currentCounts).length;
    var referenceCounts = dashboardReferenceCounts();
    var referenceTotal = dashboardReferenceTotal(referenceCounts);
    var comparison = comparisonRows(referenceCounts, currentCounts);
    var dimensions = dashboardDimensions();
    var features = historicalMapFeatures();
    var hasLiveCounts = currentTotal > 0;
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Indicadores</p><h2>Dashboard operativo</h2></div>' +
      '<button id="refresh-dashboard" class="secondary" type="button">' + icon('refresh') + '<span>Actualizar</span></button></div>' +
      '<div class="kpi-grid">' +
        kpi('Línea base 2025', referenceTotal) +
        kpi('Edicion 2026', currentTotal) +
        kpi('Cobertura 2026', referenceTotal ? formatPercent(currentTotal / referenceTotal) : '') +
        kpi('Diferencia 2026', formatSigned(currentTotal - referenceTotal)) +
        kpi('Comunidades comparadas', comparison.length) +
        kpi('Dimensiones seguidas', dimensions.length) +
      '</div>' +
      (!hasLiveCounts ? '<p class="message-inline warn">Todavia no hay registros sincronizados de la edicion 2026. Se muestra la linea base 2025 para que el tablero quede listo para comparar cuando ingresen nuevas fichas.</p>' : '') +
      '<div class="dashboard-grid">' +
        '<div class="card chart-card comparison-card"><div class="card-title">' + icon('chart') + '<h3>Comparacion 2025 vs 2026 por comunidad</h3></div>' + comparisonBars(comparison) + comparisonTable(comparison) + '</div>' +
        '<div class="card chart-card dimension-matrix-card"><div class="card-title">' + icon('spark') + '<h3>Matriz comparativa por dimensiones</h3></div>' + dimensionMatrix(dimensions) + '</div>' +
        '<div class="card chart-card dimension-detail-card"><div class="card-title">' + icon('leaf') + '<h3>Distribuciones principales</h3></div>' + dimensionDistributionBlocks(dimensions) + '</div>' +
        '<div class="card chart-card insight-card"><div class="card-title">' + icon('help') + '<h3>Lecturas para seguimiento 2026</h3></div>' + dashboardInsightList(dimensions, currentTotal) + '</div>' +
        '<div class="card chart-card"><div class="card-title">' + icon('chart') + '<h3>Edicion 2026 sincronizada</h3></div><div class="bar-list">' + bars(currentCounts) + '</div></div>' +
        '<div class="card chart-card reference-card"><div class="card-title">' + icon('leaf') + '<h3>Línea base 2025</h3></div><div class="bar-list">' + bars(referenceCounts) + '</div></div>' +
        '<div class="card dashboard-map-card"><div class="card-title">' + icon('map') + '<h3>Mapa real de referencia 2025</h3></div>' + leafletMapShell('dashboard-real-map', features, 'Referencia territorial 2025') + '</div>' +
      '</div>';
    initReferenceLeafletMap('dashboard-real-map', features);
    document.getElementById('refresh-dashboard').onclick = async function () {
      try {
        var data = await api({ action: 'getDashboard', token: state.token });
        state.dashboard = data.dashboard;
        if (data.recent) state.records = data.recent;
        safeSetJson(STORE.dashboard, state.dashboard);
        safeSetJson(STORE.records, state.records);
        setLastSync();
        renderDashboard();
      } catch (err) {
        toast('warn', friendlyError(err));
      }
    };
  }

  function dimensionMatrix(dimensions) {
    if (!dimensions.length) return '<p class="muted">Sin dimensiones comparables disponibles.</p>';
    return '<div class="dimension-matrix">' +
      '<div class="dimension-matrix-head"><span>Dimension</span><span>2025</span><span>2026</span><span>Diferencia</span><span>Base respondida</span></div>' +
      dimensions.map(function (item) {
        return '<div class="dimension-matrix-row">' +
          '<div><span class="dimension-section">' + esc(item.section || '') + '</span><strong>' + esc(item.title || '') + '</strong>' + (item.note ? '<small>' + esc(item.note) + '</small>' : '') + '</div>' +
          '<div data-label="2025">' + dimensionMetricText(item.reference2025, item) + '</div>' +
          '<div data-label="2026">' + dimensionMetricText(item.edition2026, item) + '</div>' +
          '<div data-label="Diferencia">' + dimensionDeltaText(item) + '</div>' +
          '<div data-label="Base respondida">' + esc((item.reference2025 && item.reference2025.answered || 0) + ' / ' + (item.reference2025 && item.reference2025.total || 0)) + '</div>' +
        '</div>';
      }).join('') +
      '</div>';
  }

  function dimensionDistributionBlocks(dimensions) {
    if (!dimensions.length) return '<p class="muted">Sin distribuciones para mostrar.</p>';
    return '<div class="dimension-grid">' + dimensions.map(function (item) {
      return '<section class="dimension-block">' +
        '<div class="dimension-block-head"><span>' + esc(item.section || '') + '</span><strong>' + esc(item.title || '') + '</strong></div>' +
        '<div class="dimension-pair">' +
          '<div><em>2025</em>' + metricMiniBars(item.reference2025) + '</div>' +
          '<div><em>2026</em>' + metricMiniBars(item.edition2026) + '</div>' +
        '</div>' +
      '</section>';
    }).join('') + '</div>';
  }

  function dashboardInsightList(dimensions, currentTotal) {
    var insights = [];
    if (!currentTotal) insights.push('La edicion 2026 aun no tiene fichas sincronizadas; las brechas se activaran al ingresar los primeros registros nuevos.');
    dimensions.forEach(function (item) {
      if (insights.length >= 5) return;
      var ref = item.reference2025 || {};
      var cur = item.edition2026 || {};
      if (item.kind === 'boolean' && ref.positivePct !== '' && Number(ref.positivePct) >= 0.7) {
        insights.push('Línea base alta en ' + item.title + ': ' + formatPercent(ref.positivePct) + ' en 2025.');
      } else if (cur.answered === 0 && ref.answered > 0 && currentTotal > 0) {
        insights.push('Falta respuesta 2026 para ' + item.title + '; revisar completitud del instrumento en campo.');
      }
    });
    if (!insights.length) insights.push('Las dimensiones principales ya tienen estructura comparable para seguimiento anual.');
    return '<ul class="insight-list">' + insights.map(function (text) { return '<li>' + esc(text) + '</li>'; }).join('') + '</ul>';
  }

  function dimensionMetricText(metric, item) {
    metric = metric || {};
    if (!metric.answered) return '<span class="muted">Sin datos</span>';
    if (item.kind === 'boolean') {
      return '<strong>' + esc(metric.positiveCount || 0) + '</strong><span>' + esc(' de ' + metric.answered + ' (' + formatPercent(metric.positivePct) + ')') + '</span>';
    }
    var top = (metric.top || [])[0];
    if (!top) return '<span class="muted">Sin datos</span>';
    return '<strong>' + esc(top.label) + '</strong><span>' + esc(' ' + top.count + ' (' + formatPercent(top.pct) + ')') + '</span>';
  }

  function dimensionDeltaText(item) {
    if (!item || item.kind !== 'boolean') return '<span class="muted">Distribucion</span>';
    var delta = item.deltaPositivePct;
    if (delta === '' || delta === null || delta === undefined || !isFinite(Number(delta))) return '<span class="muted">Pendiente</span>';
    var n = Number(delta);
    return '<span class="' + (n < 0 ? 'delta negative' : 'delta positive') + '">' + esc(formatPctPoints(n)) + '</span>';
  }

  function metricMiniBars(metric) {
    metric = metric || {};
    var top = metric.top || [];
    if (!top.length) return '<p class="muted small">Sin datos</p>';
    var max = Math.max.apply(null, top.map(function (row) { return Number(row.count || 0); })) || 1;
    return '<div class="metric-mini-list">' + top.map(function (row, idx) {
      var pct = Math.max(2, Math.round((Number(row.count || 0) / max) * 100));
      return '<div class="metric-mini-row"><span>' + esc(row.label) + '</span><div class="metric-mini-track"><i class="bar-fill-' + (idx % 6) + '" style="width:' + pct + '%"></i></div><em>' + esc(row.count + ' · ' + formatPercent(row.pct)) + '</em></div>';
    }).join('') + '</div>';
  }

  function renderMap() {
    var el = document.getElementById('view-mapa');
    var features = historicalMapFeatures();
    var total = features.reduce(function (sum, feature) {
      return sum + Number((feature.properties || {}).registros || 0);
    }, 0);
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Línea de base territorial</p><h2>Mapa del relevamiento anterior</h2></div></div>' +
      '<div class="kpi-grid">' +
        kpi('Registros históricos', total || HISTORICAL_MAP.totalRecords || 0) +
        kpi('Comunidades', features.length) +
        kpi('Fuente GIS', 'EPSG:32721') +
        kpi('Vista', 'Mapa real') +
      '</div>' +
      '<div class="map-layout">' +
        '<div class="map-panel">' +
          '<div class="card-title">' + icon('map') + '<h3>' + esc(HISTORICAL_MAP.title || 'Relevamiento anterior') + '</h3></div>' +
          '<p class="muted">' + esc(HISTORICAL_MAP.summary || '') + '</p>' +
          leafletMapShell('historical-real-map', features, 'Comunidades del relevamiento anterior') +
        '</div>' +
        '<aside class="map-sidebar">' +
          '<div class="card map-source-card"><div class="card-title">' + icon('leaf') + '<h3>Comunidades relevadas</h3></div>' +
            '<p class="muted">Cada punto corresponde al centroide GIS del poligono comunitario usado como referencia.</p>' +
          '</div>' +
          mapCommunityCards(features) +
          '<div class="card map-source-card"><h3>Fuentes usadas</h3>' +
            '<p><strong>Registros:</strong> ' + esc(HISTORICAL_MAP.sourceRecords || '') + '</p>' +
            '<p><strong>GIS:</strong> ' + esc(HISTORICAL_MAP.sourceGis || '') + '</p>' +
            '<p class="small">' + esc(HISTORICAL_MAP.crs || '') + '</p>' +
          '</div>' +
        '</aside>' +
      '</div>';
    bindMapInteractions(el, features);
    initReferenceLeafletMap('historical-real-map', features);
  }

  function historicalMapFeatures() {
    return ((HISTORICAL_MAP.featureCollection || {}).features || []).filter(function (feature) {
      return feature && feature.geometry && Array.isArray(feature.geometry.coordinates);
    });
  }

  function leafletMapShell(id, features, label) {
    return '<div class="leaflet-map-shell" data-map-shell="' + esc(id) + '">' +
      '<div id="' + esc(id) + '" class="leaflet-real-map" role="img" aria-label="' + esc(label || 'Mapa real') + '"></div>' +
      '<div class="leaflet-map-fallback">' +
        '<p class="message-inline warn">No se pudo cargar el mapa base. Se muestra una referencia esquematica.</p>' +
        mapSvg(features) +
      '</div>' +
    '</div>';
  }

  function initReferenceLeafletMap(id, features) {
    var el = document.getElementById(id);
    if (!el || !features.length) return false;
    if (!leafletAvailable()) return false;
    resetLeafletMap(id);
    var map = L.map(el, { scrollWheelZoom: false, tap: true });
    addBaseTiles(map);
    var bounds = [];
    features.forEach(function (feature, idx) {
      var coord = featureCoords(feature);
      var props = feature.properties || {};
      var latLng = [coord[1], coord[0]];
      bounds.push(latLng);
      var records = Number(props.registros || 0);
      L.circleMarker(latLng, {
        radius: Math.max(9, Math.min(22, 7 + Math.sqrt(Math.max(records, 1)) * 1.8)),
        color: '#ffffff',
        weight: 3,
        fillColor: mapColor(feature, idx),
        fillOpacity: 0.92
      }).addTo(map).bindPopup(
        '<strong>' + esc(props.comunidad || '') + '</strong><br>' +
        esc(records + ' fichas de referencia 2025') + '<br>' +
        esc((props.distrito || '') + ', ' + (props.departamento || ''))
      ).bindTooltip(esc(props.comunidad || ''), { permanent: true, direction: 'top', offset: [0, -12], className: 'leaflet-label' });
    });
    if (bounds.length === 1) map.setView(bounds[0], 12);
    else map.fitBounds(bounds, { padding: [34, 34], maxZoom: 12 });
    leafletMaps[id] = map;
    var shell = el.closest('.leaflet-map-shell');
    if (shell) shell.classList.add('leaflet-loaded');
    setTimeout(function () { map.invalidateSize(); }, 180);
    return true;
  }

  function leafletAvailable() {
    return !!(window.L && L.map && L.tileLayer);
  }

  function resetLeafletMap(id) {
    if (leafletMaps[id]) {
      leafletMaps[id].remove();
      delete leafletMaps[id];
    }
  }

  function refreshVisibleLeafletMaps() {
    Object.keys(leafletMaps).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.offsetParent === null) return;
      leafletMaps[id].invalidateSize();
    });
    updateLocationMapPin();
  }

  function addBaseTiles(map) {
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
  }

  function mapSvg(features) {
    if (!features.length) return '<div class="empty-map">Sin datos GIS disponibles.</div>';
    var projection = createMapProjection(features, 1000, 620, 92);
    var route = features.map(function (feature, idx) {
      var p = projection.project(feature);
      return (idx ? 'L' : 'M') + Math.round(p.x) + ' ' + Math.round(p.y);
    }).join(' ');
    return '<div class="map-canvas" role="img" aria-label="Mapa de comunidades del relevamiento anterior">' +
      '<svg class="historical-map-svg" viewBox="0 0 1000 620" focusable="false" aria-hidden="true">' +
        '<defs>' +
          '<pattern id="map-grid" width="72" height="72" patternUnits="userSpaceOnUse"><path d="M72 0H0V72" fill="none" stroke="rgba(15,118,110,0.12)" stroke-width="1"/></pattern>' +
        '</defs>' +
        '<rect class="map-bg" x="0" y="0" width="1000" height="620" rx="18"></rect>' +
        '<rect x="28" y="28" width="944" height="564" rx="14" fill="url(#map-grid)"></rect>' +
        '<path class="map-route" d="' + route + '"></path>' +
        features.map(function (feature, idx) { return mapMarker(feature, idx, projection); }).join('') +
        '<g class="north-arrow"><path d="M918 74 940 126 918 116 896 126Z"></path><text x="918" y="62">N</text></g>' +
        '<text class="map-note" x="42" y="574">Centroides GIS WGS84. Los tamanos representan cantidad de fichas 2025.</text>' +
      '</svg>' +
    '</div>';
  }

  function createMapProjection(features, width, height, padding) {
    var coords = features.map(featureCoords);
    var lons = coords.map(function (coord) { return coord[0]; });
    var lats = coords.map(function (coord) { return coord[1]; });
    var minLon = Math.min.apply(null, lons);
    var maxLon = Math.max.apply(null, lons);
    var minLat = Math.min.apply(null, lats);
    var maxLat = Math.max.apply(null, lats);
    if (minLon === maxLon) {
      minLon -= 0.01;
      maxLon += 0.01;
    }
    if (minLat === maxLat) {
      minLat -= 0.01;
      maxLat += 0.01;
    }
    return {
      project: function (feature) {
        var coord = featureCoords(feature);
        var x = padding + ((coord[0] - minLon) / (maxLon - minLon)) * (width - padding * 2);
        var y = height - padding - ((coord[1] - minLat) / (maxLat - minLat)) * (height - padding * 2);
        x = clamp(x, padding, width - padding);
        y = clamp(y, padding, height - padding);
        return { x: x, y: y, lon: coord[0], lat: coord[1] };
      },
      invert: function (x, y) {
        var safeX = clamp(x, padding, width - padding);
        var safeY = clamp(y, padding, height - padding);
        return {
          lon: minLon + ((safeX - padding) / (width - padding * 2)) * (maxLon - minLon),
          lat: minLat + (((height - padding) - safeY) / (height - padding * 2)) * (maxLat - minLat)
        };
      }
    };
  }

  function featureCoords(feature) {
    var coord = (feature.geometry || {}).coordinates || [0, 0];
    return [Number(coord[0]) || 0, Number(coord[1]) || 0];
  }

  function mapMarker(feature, idx, projection) {
    var props = feature.properties || {};
    var p = projection.project(feature);
    var id = props.id || ('comunidad-' + idx);
    var color = mapColor(feature, idx);
    var records = Number(props.registros || 0);
    var radius = Math.max(14, Math.min(34, 11 + Math.sqrt(Math.max(records, 1)) * 2.6));
    var labelX = clamp(p.x + Number(props.labelDx || 28), 34, 778);
    var labelY = clamp(p.y + Number(props.labelDy || -38), 42, 540);
    return '<g class="map-marker" data-community-id="' + esc(id) + '" tabindex="0" role="button" aria-label="' + esc(props.comunidad || '') + '">' +
      '<line class="map-leader" x1="' + round(p.x) + '" y1="' + round(p.y) + '" x2="' + round(labelX) + '" y2="' + round(labelY) + '"></line>' +
      '<circle class="map-pulse" cx="' + round(p.x) + '" cy="' + round(p.y) + '" r="' + round(radius + 9) + '" style="fill:' + color + '"></circle>' +
      '<circle class="map-dot" cx="' + round(p.x) + '" cy="' + round(p.y) + '" r="' + round(radius) + '" style="fill:' + color + '"></circle>' +
      '<text class="map-count" x="' + round(p.x) + '" y="' + round(p.y + 5) + '">' + esc(records) + '</text>' +
      '<g class="map-label" transform="translate(' + round(labelX) + ' ' + round(labelY) + ')">' +
        '<rect x="0" y="-30" width="184" height="60" rx="8"></rect>' +
        '<text x="12" y="-7">' + esc(props.comunidad || '') + '</text>' +
        '<text class="map-label-sub" x="12" y="16">' + esc(records + ' fichas - ' + (props.distrito || '')) + '</text>' +
      '</g>' +
    '</g>';
  }

  function mapCommunityCards(features) {
    return '<div class="map-community-list">' + features.map(function (feature, idx) {
      var props = feature.properties || {};
      var coord = featureCoords(feature);
      var color = mapColor(feature, idx);
      return '<button type="button" class="community-map-card" data-community-id="' + esc(props.id || idx) + '" style="--point-color:' + color + '">' +
        '<span class="community-rank">' + esc(props.registros || 0) + '</span>' +
        '<span class="community-card-body"><strong>' + esc(props.comunidad || '') + '</strong>' +
          '<span>' + esc((props.distrito || '') + ', ' + (props.departamento || '')) + '</span>' +
          '<span>' + esc((props.pueblo || '') + ' - ' + (props.familia || '')) + '</span>' +
          '<span class="small">' + esc('Lat ' + coord[1].toFixed(6) + ' / Lon ' + coord[0].toFixed(6)) + '</span>' +
        '</span>' +
      '</button>';
    }).join('') + '</div>';
  }

  function bindMapInteractions(root, features) {
    function selectCommunity(id) {
      Array.prototype.forEach.call(root.querySelectorAll('[data-community-id]'), function (node) {
        node.classList.toggle('is-active', node.getAttribute('data-community-id') === id);
      });
    }
    Array.prototype.forEach.call(root.querySelectorAll('[data-community-id]'), function (node) {
      node.addEventListener('click', function () {
        selectCommunity(node.getAttribute('data-community-id'));
      });
      node.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectCommunity(node.getAttribute('data-community-id'));
        }
      });
    });
    if (features[0] && features[0].properties) selectCommunity(features[0].properties.id);
  }

  function mapColor(feature, idx) {
    var colors = ['#0f766e', '#0891b2', '#d99a18', '#e45d43', '#4f46e5'];
    var color = ((feature.properties || {}).color || colors[idx % colors.length]);
    return /^#[0-9a-f]{6}$/i.test(color) ? color : colors[idx % colors.length];
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function round(value) {
    return Math.round(value * 10) / 10;
  }

  function renderSync() {
    var el = document.getElementById('view-sync');
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Offline</p><h2>Sincronizacion</h2></div>' +
      '<div class="action-row"><button id="sync-now" class="primary" type="button">' + icon('sync') + '<span>Enviar pendientes</span></button></div></div>' +
      '<div class="kpi-grid">' + kpi('Pendientes', state.pending.length) + kpi('Estado', navigator.onLine ? 'Online' : 'Offline') + '</div>' +
      '<div class="card"><h3>Cola local</h3><div class="sync-list">' +
      (state.pending.length ? state.pending.map(function (item) {
        var f = item.form || {};
        return '<div class="sync-item"><span class="sync-icon">' + icon('cloud') + '</span><div><strong>' + esc(f.comunidad_indigena || 'Sin comunidad') + '</strong><br>' +
          '<span class="muted">' + esc(f.nombre_representante || '') + ' · ' + esc(item.created_at || '') + '</span>' +
          (item.last_error ? '<p class="small danger">' + esc(item.last_error) + '</p>' : '') + '</div></div>';
      }).join('') : '<p class="muted">No hay fichas pendientes.</p>') +
      '</div></div>';
    document.getElementById('sync-now').onclick = syncPending;
  }

  function renderAdmin() {
    var el = document.getElementById('view-admin');
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Administracion</p><h2>Recursos del sistema</h2></div></div>' +
      '<div class="card"><h3>Enlaces operativos</h3>' +
      '<p><a href="' + esc(CFG.SHEET_URL) + '" target="_blank" rel="noopener">Abrir Google Sheets</a></p>' +
      '<p><a href="' + esc(CFG.GAS_PROJECT_URL) + '" target="_blank" rel="noopener">Abrir Apps Script</a></p>' +
      '<p><a href="' + esc(CFG.DRIVE_FOLDER_URL) + '" target="_blank" rel="noopener">Abrir carpeta Drive</a></p>' +
      '<p class="message-inline warn">Ejecutar setupServiciosEcosistemicos() solo en el backend standalone. El script antiguo asociado a la planilla puede pedir permisos innecesarios de usuario.</p>' +
      '<p class="muted">Los usuarios se administran en la hoja USUARIOS o mediante el setup GAS.</p></div>' +
      renderQuestionStatusAdmin();
    bindQuestionStatusAdmin(el);
  }

  function renderQuestionStatusAdmin() {
    return '<div class="card admin-question-card">' +
      '<div class="card-title">' + icon('settings') + '<h3>Preguntas activas del cuestionario</h3></div>' +
      '<p class="muted">OFF oculta la pregunta para encuestadores y bloquea su carga. Los administradores la siguen viendo y pueden activarla nuevamente.</p>' +
      '<div class="admin-question-list">' +
        INSTRUMENT.sections.map(function (section) {
          var rows = (section.fields || []).map(function (field) {
            var active = fieldIsActive(field);
            return '<div class="admin-question-row ' + (active ? '' : 'inactive-field') + '">' +
              '<div><span class="dimension-section">' + esc(section.title) + '</span><strong>' + esc((field.number ? field.number + ' ' : '') + field.label) + '</strong><small>' + esc(field.name) + '</small></div>' +
              fieldToggleHtml(field, active) +
            '</div>';
          }).join('');
          return '<section class="admin-question-section"><h4>' + esc(section.title) + '</h4>' + rows + '</section>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  function bindQuestionStatusAdmin(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-field-toggle]'), function (btn) {
      btn.onclick = function () {
        toggleFieldStatus(btn.getAttribute('data-field-toggle'), btn.getAttribute('aria-pressed') !== 'true');
      };
    });
  }

  function renderHelp() {
    var el = document.getElementById('view-ayuda');
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Ayuda</p><h2>Uso del instrumento</h2></div></div>' +
      '<div class="card"><h3>Flujo recomendado</h3>' +
      '<ol><li>Iniciar sesion antes de salir a campo.</li><li>Completar la ficha por secciones.</li><li>Tomar GPS si el dispositivo lo permite.</li><li>Guardar. Si no hay conexion, queda pendiente local.</li><li>Al recuperar internet, abrir Sincronizacion y usar Enviar pendientes.</li></ol>' +
      '<p>Los campos obligatorios llevan directo al primer dato faltante y lo resaltan.</p></div>' +
      '<div class="card"><h3>Instrumento</h3><p>La version activa es <strong>' + esc(CFG.INSTRUMENT_VERSION || INSTRUMENT.version) + '</strong>. El instrumento se derivo del informe ATP-Paracel 2025 y de la base Excel del relevamiento.</p></div>';
  }

  function actionButton(label, target, klass) {
    return '<button type="button" class="' + klass + '" data-action="' + target + '">' + icon(actionIcon(target)) + '<span>' + esc(label) + '</span></button>';
  }

  function decorateButton(id, iconName, label) {
    var btn = document.getElementById(id);
    if (btn && !btn.querySelector('.icon')) btn.innerHTML = icon(iconName) + '<span>' + esc(label) + '</span>';
  }

  function bindActionButtons(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-action]'), function (btn) {
      btn.onclick = function () {
        var action = btn.getAttribute('data-action');
        if (action === 'download') return downloadInstrumentCsv();
        state.view = action;
        renderNav();
        render();
      };
    });
  }

  function downloadInstrumentCsv() {
    var rows = [['version', 'seccion', 'subseccion', 'numero', 'campo', 'etiqueta', 'tipo', 'obligatorio', 'activo', 'catalogo', 'columnas_excel']];
    INSTRUMENT.sections.forEach(function (section) {
      fieldsForSection(section).forEach(function (field) {
        rows.push([
          CFG.INSTRUMENT_VERSION || INSTRUMENT.version || '',
          section.title,
          field.subsection || '',
          field.number || '',
          field.name,
          field.label,
          field.type || 'text',
          field.required ? 'SI' : 'NO',
          fieldIsActive(field) ? 'SI' : 'NO',
          field.catalog || '',
          Array.isArray(field.source_columns) ? field.source_columns.join('|') : ''
        ]);
      });
    });
    var csv = rows.map(function (row) {
      return row.map(function (cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'instrumento_servicios_ecosistemicos_' + (CFG.INSTRUMENT_VERSION || INSTRUMENT.version || 'v') + '.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function computeLocalTotals() {
    var records = liveRecords(state.records || []);
    return {
      records: records.length,
      communities: Object.keys(countByCommunity(records)).length || 0
    };
  }

  function countByCommunity(records) {
    return liveRecords(records || []).reduce(function (acc, record) {
      var f = record.form || record;
      var key = f.comunidad_indigena || record.comunidad_indigena || 'Sin comunidad';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }

  function liveRecords(records) {
    return (records || []).filter(function (record) {
      return !isReferenceRecord(record);
    });
  }

  function isReferenceRecord(record) {
    var status = String(record.sync_status || record.estado || '').toUpperCase();
    return status === 'BASE_2025' || String(record.instrument_version || '') === '2025-base' || String(record.id_registro || '').indexOf('BASE2025-') === 0;
  }

  function dashboardCurrentCounts() {
    var dashboard = state.dashboard || {};
    if (dashboard.byCommunity && Object.keys(dashboard.byCommunity).length) {
      return normalizeCountObject(dashboard.byCommunity);
    }
    if (dashboard.edition2026 && dashboard.edition2026.byCommunity && Object.keys(dashboard.edition2026.byCommunity).length) {
      return normalizeCountObject(dashboard.edition2026.byCommunity);
    }
    return countByCommunity(liveRecords(state.records || []));
  }

  function dashboardCurrentTotal(counts) {
    var dashboard = state.dashboard || {};
    if (isFinite(Number(dashboard.total))) return Number(dashboard.total);
    if (dashboard.edition2026 && isFinite(Number(dashboard.edition2026.total))) return Number(dashboard.edition2026.total);
    return sumCounts(counts || {});
  }

  function dashboardReferenceCounts() {
    var dashboard = state.dashboard || {};
    if (dashboard.reference2025 && dashboard.reference2025.byCommunity && Object.keys(dashboard.reference2025.byCommunity).length) {
      return normalizeCountObject(dashboard.reference2025.byCommunity);
    }
    return historicalCommunityCounts();
  }

  function dashboardReferenceTotal(counts) {
    var dashboard = state.dashboard || {};
    if (dashboard.reference2025 && isFinite(Number(dashboard.reference2025.total))) return Number(dashboard.reference2025.total);
    return sumCounts(counts || {}) || historicalRecordsTotal();
  }

  function dashboardDimensions() {
    var dashboard = state.dashboard || {};
    if (dashboard.dimensions && Array.isArray(dashboard.dimensions.items) && dashboard.dimensions.items.length) {
      return dashboard.dimensions.items;
    }
    return buildDashboardDimensions(referenceRecordRows(), liveRecords(state.records || []));
  }

  function buildDashboardDimensions(referenceRecords, currentRecords) {
    return dimensionSpecs().map(function (spec) {
      var reference = metricCounts(referenceRecords || [], spec, 'reference');
      var current = metricCounts(currentRecords || [], spec, 'current');
      return {
        id: spec.id,
        section: spec.section,
        title: spec.title,
        kind: spec.kind,
        positiveLabel: spec.positiveLabel || '',
        note: spec.note || '',
        reference2025: reference,
        edition2026: current,
        deltaPositivePct: metricDelta(reference.positivePct, current.positivePct),
        deltaAnswered: current.answered - reference.answered
      };
    }).filter(function (item) {
      return (item.reference2025 && item.reference2025.answered) || (item.edition2026 && item.edition2026.answered);
    });
  }

  function dimensionSpecs() {
    return [
      { id: 'fuente_alimentos', section: 'Alimentos', title: 'Fuentes de alimentos', kind: 'distribution', field: 'fuente_alimentos', note: 'Selección múltiple; una ficha puede contar en más de una fuente.' },
      { id: 'recoleccion_alimentos', section: 'Alimentos', title: 'Recolección de alimentos', kind: 'boolean', positiveLabel: 'SI', custom: 'recoleccion_alimentos' },
      { id: 'metodo_coccion', section: 'Alimentos', title: 'Métodos de cocción', kind: 'distribution', field: 'metodo_coccion' },
      { id: 'medio_obtencion_medicina', section: 'Alimentos', title: 'Obtención de medicamentos o medicina', kind: 'distribution', field: 'medio_obtencion_medicina' },
      { id: 'miembro_hogar_celular', section: 'Conectividad', title: 'Hogar con celular', kind: 'boolean', field: 'miembro_hogar_celular', positiveLabel: 'SI' },
      { id: 'buena_senal', section: 'Conectividad', title: 'Buena señal telefónica', kind: 'boolean', field: 'buena_senal', positiveLabel: 'SI' },
      { id: 'compania_telefonica', section: 'Conectividad', title: 'Compañía telefónica', kind: 'distribution', field: 'compania_telefonica' },
      { id: 'electrodomesticos_hogar', section: 'Conectividad', title: 'Electrodomésticos del hogar', kind: 'distribution', field: 'electrodomesticos_hogar', note: 'Selección múltiple.' },
      { id: 'tipo_vivienda', section: 'Vivienda', title: 'Tipo de vivienda declarado', kind: 'distribution', field: 'tipo_vivienda', codeField: 'tipo_vivienda_codigo', codeMap: codeMaps().tipoVivienda2025, note: 'El catálogo 2025 conserva categorías originales del Excel.' },
      { id: 'material_pared', section: 'Vivienda', title: 'Material principal de paredes', kind: 'distribution', field: 'material_pared' },
      { id: 'material_piso', section: 'Vivienda', title: 'Material principal del piso', kind: 'distribution', field: 'material_piso' },
      { id: 'material_techo', section: 'Vivienda', title: 'Material principal del techo', kind: 'distribution', field: 'material_techo' },
      { id: 'cuenta_bano', section: 'Vivienda', title: 'Cuenta con baño', kind: 'boolean', field: 'cuenta_bano', positiveLabel: 'SI' },
      { id: 'tipo_desague', section: 'Vivienda', title: 'Tipo de desagüe sanitario', kind: 'distribution', field: 'tipo_desague' },
      { id: 'fuente_agua_hogar', section: 'Agua', title: 'Fuente principal de agua del hogar', kind: 'distribution', field: 'fuente_agua_hogar', codeField: 'fuente_agua_hogar_codigo', codeMap: codeMaps().fuenteAguaHogar },
      { id: 'fuente_agua_beber', section: 'Agua', title: 'Fuente principal de agua para beber', kind: 'distribution', field: 'fuente_agua_beber' },
      { id: 'tipo_acceso_agua', section: 'Agua', title: 'Cómo llega el agua para beber', kind: 'distribution', field: 'tipo_acceso_agua' },
      { id: 'agua_24_horas', section: 'Agua', title: 'Agua disponible 24 horas', kind: 'boolean', field: 'agua_24_horas', codeField: 'agua_24_horas_codigo', codeMap: codeMaps().siNo, positiveLabel: 'SI' },
      { id: 'usa_agua_natural', section: 'Agua', title: 'Uso de fuentes naturales de agua', kind: 'boolean', custom: 'usa_agua_natural', positiveLabel: 'SI' },
      { id: 'fuente_agua_natural', section: 'Agua', title: 'Tipo de fuente natural de agua', kind: 'distribution', field: 'fuente_agua_natural' },
      { id: 'uso_agua_natural', section: 'Agua', title: 'Uso del agua natural', kind: 'distribution', field: 'uso_agua_natural' },
      { id: 'cambios_agua', section: 'Agua', title: 'Cambios percibidos en disponibilidad de agua', kind: 'distribution', field: 'cambios_agua' },
      { id: 'usa_madera', section: 'Madera', title: 'Uso de madera de origen natural', kind: 'boolean', field: 'usa_madera', codeField: 'uso_madera_natural_codigo', codeMap: codeMaps().siNo, positiveLabel: 'SI' },
      { id: 'lugar_madera', section: 'Madera', title: 'Lugar de obtención de madera', kind: 'distribution', field: 'lugar_madera' },
      { id: 'uso_madera', section: 'Madera', title: 'Uso de madera', kind: 'distribution', field: 'uso_madera' },
      { id: 'metodo_madera', section: 'Madera', title: 'Métodos para obtener madera', kind: 'distribution', field: 'metodo_madera' },
      { id: 'recolecta_recursos_entorno', section: 'Recursos', title: 'Recolecta frutos, semillas o plantas', kind: 'boolean', field: 'recolecta_recursos_entorno', positiveLabel: 'SI' },
      { id: 'realiza_pesca', section: 'Pesca y caza', title: 'Realiza pesca', kind: 'boolean', field: 'realiza_pesca', codeField: 'pesca_codigo', codeMap: codeMaps().siNo, positiveLabel: 'SI' },
      { id: 'consume_pesca', section: 'Pesca y caza', title: 'Consume pesca', kind: 'boolean', field: 'consume_pesca', positiveLabel: 'SI' },
      { id: 'vende_pesca', section: 'Pesca y caza', title: 'Vende pesca', kind: 'boolean', field: 'vende_pesca', positiveLabel: 'SI' },
      { id: 'realiza_caza', section: 'Pesca y caza', title: 'Realiza caza', kind: 'boolean', field: 'realiza_caza', codeField: 'caza_codigo', codeMap: codeMaps().siNo, positiveLabel: 'SI' },
      { id: 'consume_caza', section: 'Pesca y caza', title: 'Consume caza', kind: 'boolean', field: 'consume_caza', positiveLabel: 'SI' },
      { id: 'vende_caza', section: 'Pesca y caza', title: 'Vende caza', kind: 'boolean', field: 'vende_caza', positiveLabel: 'SI' },
      { id: 'recolecta_miel', section: 'Miel y artesanía', title: 'Recolecta miel', kind: 'boolean', field: 'recolecta_miel', codeField: 'recoleccion_miel_codigo', codeMap: codeMaps().siNo, positiveLabel: 'SI' },
      { id: 'vende_miel', section: 'Miel y artesanía', title: 'Vende miel', kind: 'boolean', field: 'vende_miel', positiveLabel: 'SI' },
      { id: 'realiza_artesania', section: 'Miel y artesanía', title: 'Realiza artesanía', kind: 'boolean', field: 'realiza_artesania', codeField: 'artesania_codigo', codeMap: codeMaps().siNo, positiveLabel: 'SI' },
      { id: 'vende_artesania', section: 'Miel y artesanía', title: 'Vende artesanía', kind: 'boolean', field: 'vende_artesania', positiveLabel: 'SI' },
      { id: 'mujeres_aty_guasu', section: 'Género', title: 'Participan mujeres en Aty Guasu', kind: 'boolean', field: 'mujeres_aty_guasu', positiveLabel: 'SI' },
      { id: 'mujeres_decisiones_hogar', section: 'Género', title: 'Mujeres participan en decisiones del hogar', kind: 'boolean', field: 'mujeres_decisiones_hogar', positiveLabel: 'SI' },
      { id: 'tiene_cultivos_agricolas', section: 'Producción', title: 'Tiene cultivos agrícolas', kind: 'boolean', field: 'tiene_cultivos_agricolas', positiveLabel: 'SI' },
      { id: 'produccion_ganadera', section: 'Producción', title: 'Producción ganadera', kind: 'boolean', field: 'produccion_ganadera', positiveLabel: 'SI' },
      { id: 'accedio_credito_agropecuario', section: 'Crédito', title: 'Accedió a crédito agropecuario', kind: 'boolean', field: 'accedio_credito_agropecuario', positiveLabel: 'SI' }
    ];
  }

  function metricCounts(records, spec, source) {
    var counts = {};
    var answered = 0;
    var positive = 0;
    (records || []).forEach(function (record) {
      var values = metricValues(record, spec, source);
      if (!values.length) return;
      answered++;
      values.forEach(function (value) {
        var label = normalizeMetricLabel(value);
        if (!label) return;
        counts[label] = (counts[label] || 0) + 1;
      });
      if (spec.kind === 'boolean' && values.some(function (value) { return isPositiveMetric(value, spec.positiveLabel || 'SI'); })) {
        positive++;
      }
    });
    return {
      total: (records || []).length,
      answered: answered,
      missing: Math.max((records || []).length - answered, 0),
      counts: counts,
      top: topMetricEntries(counts, answered, 6),
      positiveCount: positive,
      positivePct: answered ? positive / answered : ''
    };
  }

  function metricValues(record, spec, source) {
    var form = (record && record.form) || record || {};
    if (spec.custom === 'recoleccion_alimentos') {
      if (source === 'reference') return valueList(form.realiza_recoleccion_alimentos || decodeMetricCode(form.recoleccion_alimentos_codigo, codeMaps().siNo));
      if (form.realiza_recoleccion_alimentos) return valueList(form.realiza_recoleccion_alimentos);
      var foods = valueList(form.fuente_alimentos);
      if (!foods.length) return [];
      return foods.some(function (value) { return /recoleccion|colecta/i.test(metricKey(value)); }) ? ['SI'] : ['NO'];
    }
    if (spec.custom === 'usa_agua_natural') {
      if (source === 'reference') return valueList(form.usa_agua_natural || decodeMetricCode(form.usa_agua_natural_codigo, codeMaps().siNo));
      if (form.usa_agua_natural) return valueList(form.usa_agua_natural);
      return valueList(form.fuente_agua_natural).length ? ['SI'] : [];
    }
    var value = form[spec.field];
    if ((value === undefined || value === null || value === '') && spec.codeField) {
      value = decodeMetricCode(form[spec.codeField], spec.codeMap);
    }
    return valueList(value);
  }

  function valueList(value) {
    if (value === null || value === undefined || value === '') return [];
    if (Array.isArray(value)) {
      return value.reduce(function (acc, item) {
        return acc.concat(valueList(item));
      }, []);
    }
    return String(value)
      .split(/\s*(?:;|\||,)\s*/)
      .map(normalizeMetricLabel)
      .filter(Boolean);
  }

  function topMetricEntries(counts, answered, limit) {
    return Object.keys(counts || {}).map(function (label) {
      return {
        label: label,
        count: Number(counts[label] || 0),
        pct: answered ? Number(counts[label] || 0) / answered : ''
      };
    }).sort(function (a, b) {
      return b.count - a.count || String(a.label).localeCompare(String(b.label));
    }).slice(0, limit || 6);
  }

  function metricDelta(base, current) {
    if (base === '' || current === '' || base === null || current === null || base === undefined || current === undefined) return '';
    return Number(current) - Number(base);
  }

  function decodeMetricCode(value, map) {
    var key = String(value || '').trim();
    if (!key) return '';
    return (map || {})[key] || key;
  }

  function codeMaps() {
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

  function normalizeMetricLabel(value) {
    value = String(value === undefined || value === null ? '' : value).trim().replace(/^\d+\s*:\s*/, '');
    return String(value === undefined || value === null ? '' : value).trim().replace(/[´`’]/g, "'").replace(/\s+/g, ' ');
  }

  function metricKey(value) {
    return normalizeMetricLabel(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function isPositiveMetric(value, positiveLabel) {
    var key = metricKey(value);
    var expected = metricKey(positiveLabel || 'SI');
    if (key === expected) return true;
    if (expected === 'si' && ['si', 'realiza', 'cultiva', 'tiene', 'cuenta'].indexOf(key) !== -1) return true;
    return false;
  }

  function normalizeCountObject(counts) {
    return Object.keys(counts || {}).reduce(function (acc, label) {
      var clean = normalizeCommunityLabel(label || 'Sin comunidad');
      acc[clean] = (acc[clean] || 0) + Number(counts[label] || 0);
      return acc;
    }, {});
  }

  function comparisonRows(referenceCounts, currentCounts) {
    var labels = {};
    [referenceCounts || {}, currentCounts || {}].forEach(function (counts) {
      Object.keys(counts).forEach(function (label) {
        labels[communityKey(label)] = normalizeCommunityLabel(label);
      });
    });
    return Object.keys(labels).map(function (key) {
      var label = labels[key];
      var base = countForCommunity(referenceCounts, key);
      var current = countForCommunity(currentCounts, key);
      return {
        comunidad: label,
        base2025: base,
        edicion2026: current,
        diferencia: current - base,
        avancePct: base ? current / base : ''
      };
    }).sort(function (a, b) {
      return (b.base2025 + b.edicion2026) - (a.base2025 + a.edicion2026) || String(a.comunidad).localeCompare(String(b.comunidad));
    });
  }

  function countForCommunity(counts, key) {
    return Object.keys(counts || {}).reduce(function (sum, label) {
      return communityKey(label) === key ? sum + Number(counts[label] || 0) : sum;
    }, 0);
  }

  function normalizeCommunityLabel(value) {
    return String(value || '').trim().replace(/[´`’]/g, "'");
  }

  function communityKey(value) {
    return normalizeCommunityLabel(value).toLowerCase().replace(/\s+/g, ' ');
  }

  function sumCounts(counts) {
    return Object.keys(counts || {}).reduce(function (sum, key) {
      return sum + Number(counts[key] || 0);
    }, 0);
  }

  function historicalCommunityCounts() {
    return historicalMapFeatures().reduce(function (acc, feature) {
      var props = feature.properties || {};
      if (props.comunidad) acc[normalizeCommunityLabel(props.comunidad)] = Number(props.registros || 0);
      return acc;
    }, {});
  }

  function historicalRecordsTotal() {
    return historicalMapFeatures().reduce(function (sum, feature) {
      return sum + Number((feature.properties || {}).registros || 0);
    }, 0) || HISTORICAL_MAP.totalRecords || 0;
  }

  function bars(counts) {
    var keys = Object.keys(counts);
    if (!keys.length) return '<p class="muted">Sin datos para graficar.</p>';
    var max = Math.max.apply(null, keys.map(function (k) { return counts[k]; }));
    return keys.map(function (key, idx) {
      var pct = max ? Math.round((counts[key] / max) * 100) : 0;
      return '<div class="bar-row"><strong>' + esc(key) + '</strong><div class="bar-track"><div class="bar-fill bar-fill-' + (idx % 6) + '" style="width:' + pct + '%"></div></div><span>' + counts[key] + '</span></div>';
    }).join('');
  }

  function comparisonBars(rows) {
    if (!rows.length) return '<p class="muted">Sin comunidades para comparar.</p>';
    var max = Math.max.apply(null, rows.map(function (row) { return Math.max(row.base2025, row.edicion2026); }));
    return '<div class="comparison-list">' + rows.map(function (row) {
      var pctBase = max ? Math.round((row.base2025 / max) * 100) : 0;
      var pctCurrent = max ? Math.round((row.edicion2026 / max) * 100) : 0;
      return '<div class="comparison-row">' +
        '<strong>' + esc(row.comunidad) + '</strong>' +
        '<div class="comparison-bars">' +
          '<div class="comparison-bar-line"><span>2025</span><div class="comparison-track"><div class="comparison-fill base" style="width:' + pctBase + '%"></div></div><em>' + esc(row.base2025) + '</em></div>' +
          '<div class="comparison-bar-line"><span>2026</span><div class="comparison-track"><div class="comparison-fill current" style="width:' + pctCurrent + '%"></div></div><em>' + esc(row.edicion2026) + '</em></div>' +
        '</div>' +
        '<span class="' + (row.diferencia < 0 ? 'delta negative' : 'delta positive') + '">' + esc(formatSigned(row.diferencia)) + '</span>' +
      '</div>';
    }).join('') + '</div>';
  }

  function comparisonTable(rows) {
    if (!rows.length) return '';
    return '<div class="table-wrap comparison-table"><table><thead><tr><th>Comunidad</th><th>2025</th><th>2026</th><th>Diferencia</th><th>2026/2025</th></tr></thead><tbody>' +
      rows.map(function (row) {
        return '<tr><td>' + esc(row.comunidad) + '</td><td>' + esc(row.base2025) + '</td><td>' + esc(row.edicion2026) + '</td><td>' + esc(formatSigned(row.diferencia)) + '</td><td>' + esc(formatPercent(row.avancePct)) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function formatSigned(value) {
    var n = Number(value || 0);
    return (n > 0 ? '+' : '') + String(n);
  }

  function formatPercent(value) {
    if (value === '' || value === null || value === undefined || !isFinite(Number(value))) return '';
    return Math.round(Number(value) * 100) + '%';
  }

  function formatPctPoints(value) {
    if (value === '' || value === null || value === undefined || !isFinite(Number(value))) return '';
    var n = Math.round(Number(value) * 100);
    return (n > 0 ? '+' : '') + n + ' pp';
  }

  function kpi(label, value) {
    var meta = kpiMeta(label);
    return '<div class="kpi ' + meta.tone + '"><span class="kpi-label"><span class="kpi-icon">' + icon(meta.icon) + '</span><span>' + esc(label) + '</span></span><strong>' + esc(value) + '</strong></div>';
  }

  function kpiMeta(label) {
    var text = String(label || '').toLowerCase();
    if (/pendiente/.test(text)) return { icon: 'cloud', tone: 'tone-amber' };
    if (/comunidad/.test(text)) return { icon: 'map', tone: 'tone-cyan' };
    if (/linea base|2025/.test(text)) return { icon: 'leaf', tone: 'tone-indigo' };
    if (/edicion|2026/.test(text)) return { icon: 'chart', tone: 'tone-green' };
    if (/diferencia|variacion/.test(text)) return { icon: 'sync', tone: 'tone-coral' };
    if (/referencia/.test(text)) return { icon: 'leaf', tone: 'tone-indigo' };
    if (/instrumento/.test(text)) return { icon: 'clipboard', tone: 'tone-indigo' };
    if (/sync/.test(text)) return { icon: 'sync', tone: 'tone-coral' };
    if (/estado/.test(text)) return { icon: 'spark', tone: 'tone-green' };
    return { icon: 'chart', tone: 'tone-green' };
  }

  function actionIcon(target) {
    if (target === 'instrumento') return 'clipboard';
    if (target === 'sync') return 'sync';
    if (target === 'registros') return 'table';
    if (target === 'mapa') return 'map';
    if (target === 'download') return 'download';
    return 'spark';
  }

  function sectionIcon(sectionId) {
    var id = String(sectionId || '').toLowerCase();
    if (/ubicacion|identificacion/.test(id)) return 'map';
    if (/vivienda/.test(id)) return 'home';
    if (/agua|pesca|miel/.test(id)) return 'spark';
    if (/alimento|madera|recurso|produccion/.test(id)) return 'leaf';
    if (/cierre|documentacion|organizacion/.test(id)) return 'clipboard';
    return 'leaf';
  }

  function ecoFigure() {
    return '<div class="eco-figure">' +
      '<span class="eco-plot plot-a"></span><span class="eco-plot plot-b"></span><span class="eco-plot plot-c"></span>' +
      '<svg viewBox="0 0 280 210" aria-hidden="true">' +
        '<path class="fig-river" d="M18 156c45-46 75-6 116-43 33-29 50-65 126-69"/>' +
        '<path class="fig-stem" d="M80 162c28-44 69-77 121-96"/>' +
        '<path class="fig-leaf fig-leaf-a" d="M86 130c-28-6-47-24-54-52 31 1 52 17 61 48"/>' +
        '<path class="fig-leaf fig-leaf-b" d="M130 98c-5-31 7-55 37-72 11 31 0 56-31 76"/>' +
        '<path class="fig-leaf fig-leaf-c" d="M171 78c25-20 54-22 85-5-22 24-50 30-82 11"/>' +
        '<circle class="fig-dot dot-a" cx="55" cy="65" r="8"/><circle class="fig-dot dot-b" cx="214" cy="65" r="6"/><circle class="fig-dot dot-c" cx="196" cy="136" r="10"/>' +
      '</svg>' +
    '</div>';
  }

  function setLastSync() {
    var value = new Date().toISOString();
    safeSetItem(STORE.lastSync, value);
    var label = document.getElementById('last-sync-label');
    if (label) label.textContent = 'Ultima sync: ' + new Date(value).toLocaleString();
  }

  function getLastSyncLabel() {
    var value = localStorage.getItem(STORE.lastSync);
    return value ? new Date(value).toLocaleString() : 'Sin sync';
  }

  function updateBadges() {
    var online = document.getElementById('online-badge');
    if (online) {
      online.textContent = navigator.onLine ? 'Online' : 'Offline';
      online.classList.toggle('offline', !navigator.onLine);
    }
    var user = document.getElementById('user-badge');
    if (user) {
      user.textContent = state.user ? state.user.nombre + ' · ' + state.user.rol + (state.user.localOnly ? ' · local' : '') : '';
    }
    var label = document.getElementById('last-sync-label');
    if (label) label.textContent = 'Ultima sync: ' + getLastSyncLabel();
  }

  function currentRole() {
    var role = String(state.user && state.user.rol || 'viewer').toLowerCase();
    if (role === 'admin') return 'admin';
    if (state.user && (isOfficialAdminUser(state.user.usuario) || isOfficialAdminUser(state.user.correo))) return 'admin';
    return role;
  }

  function canManageQuestions() {
    return !!(state.permissions && state.permissions.canManageQuestions) || currentRole() === 'admin';
  }

  function adminUserKey(value) {
    var normalized = String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return normalized.split('@')[0];
  }

  function isOfficialAdminUser(value) {
    var key = adminUserKey(value);
    if (!key) return false;
    return OFFICIAL_ADMINS.map(adminUserKey).indexOf(key) !== -1;
  }

  function mergeCatalogs(local, remote) {
    var merged = Object.assign({}, local || {});
    Object.keys(remote || {}).forEach(function (key) {
      if (!Array.isArray(remote[key]) || !remote[key].length) return;
      if (Array.isArray(local[key]) && local[key].length) {
        merged[key] = mergeCatalogOptions(local[key], remote[key]);
      } else {
        merged[key] = remote[key];
      }
    });
    return merged;
  }

  function mergeCatalogOptions(primary, secondary) {
    var seen = {};
    return (primary || []).concat(secondary || []).filter(function (opt) {
      var key = String(opt && opt.value || '');
      if (!key || seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function loadSession() {
    return loadJson(STORE.session, null) || loadSessionFallback();
  }

  function loadSessionFallback() {
    try {
      var raw = sessionStorage.getItem(STORE.session);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function saveSessionFallback(payload) {
    try {
      sessionStorage.setItem(STORE.session, JSON.stringify(payload));
      return true;
    } catch (err) {
      return false;
    }
  }

  function clearSessionFallback() {
    try {
      sessionStorage.removeItem(STORE.session);
    } catch (err) {}
  }

  function friendlyError(err) {
    return err && err.message ? err.message : String(err || 'Error desconocido');
  }

  function toast(type, text) {
    var el = document.getElementById('toast');
    el.className = 'toast ' + (type || '') + (text ? '' : ' hidden');
    el.textContent = text || '';
    if (text) {
      clearTimeout(toast._timer);
      toast._timer = setTimeout(function () { el.classList.add('hidden'); }, 5200);
    }
  }

  function esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function cssEscape(value) {
    if (window.CSS && CSS.escape) return CSS.escape(value);
    return String(value).replace(/"/g, '\\"');
  }
})();
