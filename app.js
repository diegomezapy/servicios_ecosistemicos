(function () {
  'use strict';

  var CFG = window.SE_CONFIG || {};
  var INSTRUMENT = window.SE_INSTRUMENT || { catalogs: {}, sections: [] };
  var STORE = {
    session: 'se_session_v1',
    draft: 'se_draft_v1',
    pending: 'se_pending_v1',
    records: 'se_records_v1',
    dashboard: 'se_dashboard_v1',
    lastSync: 'se_last_sync_v1'
  };

  var NAV = [
    { id: 'inicio', label: 'Inicio', roles: ['admin', 'supervisor', 'cargador', 'viewer'] },
    { id: 'instrumento', label: 'Instrumento', roles: ['admin', 'supervisor', 'cargador'] },
    { id: 'registros', label: 'Registros', roles: ['admin', 'supervisor', 'cargador', 'viewer'] },
    { id: 'dashboard', label: 'Dashboard', roles: ['admin', 'supervisor', 'viewer'] },
    { id: 'sync', label: 'Sincronizacion', roles: ['admin', 'supervisor', 'cargador'] },
    { id: 'admin', label: 'Administracion', roles: ['admin'] },
    { id: 'ayuda', label: 'Ayuda', roles: ['admin', 'supervisor', 'cargador', 'viewer'] }
  ];

  var OFFICIAL_ADMINS = [
    'diego.meza',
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
    dashboard: loadJson(STORE.dashboard, null),
    pending: loadJson(STORE.pending, []),
    formRendered: false,
    saving: false
  };

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    bindVersionLabels();
    bindLogin();
    bindConnectivity();
    registerServiceWorker();

    var session = loadJson(STORE.session, null);
    if (session && session.token && session.user) {
      state.token = session.token;
      state.user = session.user;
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
      navigator.serviceWorker.register('service-worker.js?v=20260616b').catch(function () {});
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
      localStorage.setItem(STORE.session, JSON.stringify({ token: state.token, user: state.user }));
      showApp();
      await bootstrap();
    } catch (err) {
      if (isBackendAccessError(err)) {
        startLocalSession(usuario);
        msg.textContent = '';
        toast('warn', 'Backend GAS no disponible. Entraste en modo captura local; las fichas quedaran pendientes.');
        showApp();
        render();
        return;
      }
      msg.textContent = friendlyError(err);
    }
  }

  function startLocalSession(usuario) {
    var normalized = String(usuario || '').trim().toLowerCase();
    var role = OFFICIAL_ADMINS.indexOf(normalized) !== -1 ? 'admin' : 'cargador';
    state.token = 'LOCAL-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    state.user = {
      usuario: normalized,
      nombre: normalized,
      correo: '',
      rol: role,
      localOnly: true
    };
    localStorage.setItem(STORE.session, JSON.stringify({ token: state.token, user: state.user }));
  }

  function logout() {
    var oldToken = state.token;
    state.token = '';
    state.user = null;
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
    document.getElementById('logout-btn').onclick = logout;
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
      if (data.catalogs) state.catalogs = mergeCatalogs(INSTRUMENT.catalogs || {}, data.catalogs);
      if (data.recent) {
        state.records = data.recent;
        localStorage.setItem(STORE.records, JSON.stringify(state.records));
      }
      if (data.dashboard) {
        state.dashboard = data.dashboard;
        localStorage.setItem(STORE.dashboard, JSON.stringify(state.dashboard));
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
    if (!data.success) throw new Error(data.message || data.detail || 'Operacion rechazada por backend.');
    return data;
  }

  function isApiConfigured() {
    return CFG.API_URL && CFG.API_URL.indexOf('PASTE_APPS_SCRIPT') === -1;
  }

  function isLocalSession() {
    return state.token && state.token.indexOf('LOCAL-') === 0;
  }

  function isBackendAccessError(err) {
    var msg = friendlyError(err);
    return /Failed to fetch|Respuesta no JSON|devolvio HTML|deployment|permiso|Sign in|NetworkError|Load failed/i.test(msg);
  }

  function renderNav() {
    var nav = document.getElementById('main-nav');
    var role = currentRole();
    nav.innerHTML = NAV.filter(function (item) {
      return item.roles.indexOf(role) !== -1;
    }).map(function (item) {
      return '<button type="button" data-view="' + item.id + '" class="' + (state.view === item.id ? 'active' : '') + '">' + esc(item.label) + '</button>';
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
    if (state.view === 'sync') renderSync();
    if (state.view === 'admin') renderAdmin();
    if (state.view === 'ayuda') renderHelp();
  }

  function renderHome() {
    var el = document.getElementById('view-inicio');
    var totals = computeLocalTotals();
    el.innerHTML =
      '<div class="section-head">' +
        '<div><p class="eyebrow">Resumen</p><h2>' + esc(CFG.APP_NAME || 'Servicios Ecosistemicos') + '</h2>' +
        '<p class="muted">Relevamiento comunitario repetible basado en el instrumento ATP-Paracel 2025.</p></div>' +
      '</div>' +
      '<div class="kpi-grid">' +
        kpi('Registros visibles', totals.records) +
        kpi('Pendientes offline', state.pending.length) +
        kpi('Comunidades', totals.communities) +
        kpi('Instrumento', esc(CFG.INSTRUMENT_VERSION || INSTRUMENT.version || '')) +
      '</div>' +
      '<div class="card">' +
        '<h3>Acciones rapidas</h3>' +
        '<div class="quick-actions">' +
          actionButton('Nueva ficha', 'instrumento', 'primary') +
          actionButton('Enviar pendientes', 'sync', 'secondary') +
          actionButton('Ver registros', 'registros', 'secondary') +
          actionButton('Descargar instrumento CSV', 'download', 'ghost') +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h3>Fuente operativa</h3>' +
        '<p>Planilla viva: <a href="' + esc(CFG.SHEET_URL) + '" target="_blank" rel="noopener">Google Sheets</a>. ' +
        'Carpeta compartida: <a href="' + esc(CFG.DRIVE_FOLDER_URL) + '" target="_blank" rel="noopener">Google Drive</a>.</p>' +
      '</div>';
    bindActionButtons(el);
  }

  function renderSurvey() {
    if (!state.formRendered) {
      buildSurveyForm();
      state.formRendered = true;
      restoreDraft();
    }
    updateConditionalFields();
  }

  function buildSurveyForm() {
    var form = document.getElementById('survey-form');
    var progress = document.getElementById('form-progress');
    progress.innerHTML = INSTRUMENT.sections.map(function (section, idx) {
      return '<button type="button" data-section="' + esc(section.id) + '" class="' + (idx === 0 ? 'active' : '') + '">' + esc(section.title) + '</button>';
    }).join('');
    progress.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-section]');
      if (!btn) return;
      var section = document.getElementById('section-' + btn.getAttribute('data-section'));
      if (section) {
        section.open = true;
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(btn.getAttribute('data-section'));
      }
    });

    form.innerHTML = INSTRUMENT.sections.map(function (section, idx) {
      return '<details class="form-section" id="section-' + esc(section.id) + '" ' + (idx === 0 ? 'open' : '') + '>' +
        '<summary><div><h3>' + esc(section.title) + '</h3><p class="muted">' + esc(section.description || '') + '</p></div><span>' + section.fields.length + ' campos</span></summary>' +
        '<div class="section-body"><div class="field-grid">' +
          section.fields.map(function (field) { return renderField(field); }).join('') +
        '</div></div>' +
      '</details>';
    }).join('') +
    '<div class="form-actions">' +
      '<button type="button" class="secondary" id="form-save-draft">Guardar borrador</button>' +
      '<button type="button" class="ghost" id="form-download">Descargar instrumento CSV</button>' +
      '<button type="submit" class="primary">Guardar ficha</button>' +
    '</div>';

    form.addEventListener('input', function () {
      updateConditionalFields();
      autosaveDraft();
    });
    form.addEventListener('change', function () {
      updateConditionalFields();
      autosaveDraft();
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      saveSurvey();
    });
    form.querySelector('#form-save-draft').onclick = saveDraft;
    form.querySelector('#form-download').onclick = downloadInstrumentCsv;
    document.getElementById('draft-btn').onclick = saveDraft;
    document.getElementById('clear-form-btn').onclick = clearForm;
    document.getElementById('gps-btn').onclick = captureGps;
  }

  function renderField(field) {
    var visibleAttrs = '';
    if (field.showWhen) {
      visibleAttrs = ' data-show-field="' + esc(field.showWhen.field) + '" data-show-value="' + esc(field.showWhen.contains) + '"';
    }
    var full = field.type === 'textarea' || field.type === 'multiselect' || field.type === 'radio';
    return '<div class="field ' + (full ? 'full' : '') + '" data-field-wrap="' + esc(field.name) + '"' + visibleAttrs + '>' +
      '<label class="' + (field.required ? 'required' : '') + '" for="field-' + esc(field.name) + '">' + esc(field.label) + '</label>' +
      fieldControl(field) +
      (field.help ? '<small>' + esc(field.help) + '</small>' : '') +
      '<span class="field-error">Campo obligatorio.</span>' +
    '</div>';
  }

  function fieldControl(field) {
    var id = 'field-' + field.name;
    if (field.type === 'textarea') {
      return '<textarea id="' + esc(id) + '" data-field="' + esc(field.name) + '" placeholder="' + esc(field.placeholder || '') + '"></textarea>';
    }
    if (field.type === 'select') {
      return '<select id="' + esc(id) + '" data-field="' + esc(field.name) + '"><option value="">Seleccionar</option>' + optionsHtml(field.catalog) + '</select>';
    }
    if (field.type === 'radio') {
      return '<div class="choice-grid" id="' + esc(id) + '">' + optionsFor(field.catalog).map(function (opt) {
        return '<label class="choice"><input type="radio" data-field="' + esc(field.name) + '" name="' + esc(field.name) + '" value="' + esc(opt.value) + '"><span>' + esc(opt.label) + '</span></label>';
      }).join('') + '</div>';
    }
    if (field.type === 'multiselect') {
      return '<div class="choice-grid" id="' + esc(id) + '">' + optionsFor(field.catalog).map(function (opt) {
        return '<label class="choice"><input type="checkbox" data-field="' + esc(field.name) + '" value="' + esc(opt.value) + '"><span>' + esc(opt.label) + '</span></label>';
      }).join('') + '</div>';
    }
    var attrs = '';
    if (field.min !== undefined) attrs += ' min="' + esc(field.min) + '"';
    if (field.max !== undefined) attrs += ' max="' + esc(field.max) + '"';
    if (field.step !== undefined) attrs += ' step="' + esc(field.step) + '"';
    return '<input id="' + esc(id) + '" data-field="' + esc(field.name) + '" type="' + esc(field.type || 'text') + '"' + attrs + ' placeholder="' + esc(field.placeholder || '') + '">';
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
    allFields().forEach(function (field) {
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
    if (field.type === 'radio') {
      var checked = document.querySelector('[data-field="' + cssEscape(field.name) + '"]:checked');
      return checked ? checked.value : '';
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
    if (field.type === 'radio') {
      Array.prototype.forEach.call(document.querySelectorAll('[data-field="' + cssEscape(field.name) + '"]'), function (input) {
        input.checked = input.value === value;
      });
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

  function validateForm() {
    var firstInvalid = null;
    allFields().forEach(function (field) {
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
    if (!validateForm()) return;
    state.saving = true;
    var record = buildRecord();
    try {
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
      state.records.unshift(record);
      state.records = state.records.slice(0, 100);
      localStorage.setItem(STORE.records, JSON.stringify(state.records));
      clearDraftOnly();
      clearFormControls();
      toast('success', 'Ficha guardada en la planilla.');
      await bootstrap();
      state.view = 'registros';
      renderNav();
      render();
    } catch (err) {
      enqueue(record, friendlyError(err));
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

  function savePending() {
    localStorage.setItem(STORE.pending, JSON.stringify(state.pending));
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
    localStorage.setItem(STORE.records, JSON.stringify(state.records));
    savePending();
    if (sent) setLastSync();
    toast(sent ? 'success' : 'warn', sent + ' ficha(s) sincronizada(s).');
    render();
  }

  function saveDraft() {
    localStorage.setItem(STORE.draft, JSON.stringify({ saved_at: new Date().toISOString(), form: collectForm() }));
    toast('success', 'Borrador guardado en este dispositivo.');
  }

  function autosaveDraft() {
    localStorage.setItem(STORE.draft, JSON.stringify({ saved_at: new Date().toISOString(), form: collectForm(), auto: true }));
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
    allFields().forEach(function (field) { setFieldValue(field, field.type === 'multiselect' ? [] : ''); });
    Array.prototype.forEach.call(document.querySelectorAll('.field.invalid'), function (el) { el.classList.remove('invalid'); });
    updateConditionalFields();
  }

  function updateConditionalFields() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-show-field]'), function (wrap) {
      var fieldName = wrap.getAttribute('data-show-field');
      var expected = wrap.getAttribute('data-show-value');
      var source = allFields().filter(function (f) { return f.name === fieldName; })[0];
      var value = source ? getFieldValue(source) : '';
      var show = Array.isArray(value) ? value.indexOf(expected) !== -1 : value === expected;
      wrap.classList.toggle('hidden', !show);
    });
  }

  function captureGps() {
    if (!navigator.geolocation) {
      toast('warn', 'Este dispositivo no expone GPS al navegador.');
      return;
    }
    navigator.geolocation.getCurrentPosition(function (pos) {
      setFieldByName('latitud', pos.coords.latitude);
      setFieldByName('longitud', pos.coords.longitude);
      setFieldByName('precision_gps', pos.coords.accuracy);
      saveDraft();
      toast('success', 'GPS capturado.');
    }, function (err) {
      toast('warn', 'No se pudo tomar GPS: ' + err.message);
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
  }

  function setFieldByName(name, value) {
    var field = allFields().filter(function (f) { return f.name === name; })[0];
    if (field) setFieldValue(field, String(value));
  }

  function renderRecords() {
    var el = document.getElementById('view-registros');
    var rows = state.records || [];
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Revision</p><h2>Registros cargados</h2></div>' +
      '<div class="action-row"><button id="refresh-records" class="secondary" type="button">Actualizar</button></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Comunidad</th><th>Representante</th><th>Encuestador</th><th>Estado</th><th>Version</th></tr></thead><tbody>' +
      (rows.length ? rows.map(recordRow).join('') : '<tr><td colspan="6">Sin registros visibles todavia.</td></tr>') +
      '</tbody></table></div>';
    document.getElementById('refresh-records').onclick = refreshRecords;
  }

  async function refreshRecords() {
    try {
      var data = await api({ action: 'listSurveys', token: state.token, limit: 200 });
      state.records = data.records || [];
      localStorage.setItem(STORE.records, JSON.stringify(state.records));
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
    var totals = computeLocalTotals();
    var counts = countByCommunity(state.records);
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Indicadores</p><h2>Dashboard operativo</h2></div>' +
      '<button id="refresh-dashboard" class="secondary" type="button">Actualizar</button></div>' +
      '<div class="kpi-grid">' +
        kpi('Registros', totals.records) +
        kpi('Pendientes', state.pending.length) +
        kpi('Comunidades', totals.communities) +
        kpi('Ultima sync', esc(getLastSyncLabel())) +
      '</div>' +
      '<div class="card"><h3>Registros por comunidad</h3><div class="bar-list">' + bars(counts) + '</div></div>';
    document.getElementById('refresh-dashboard').onclick = async function () {
      try {
        var data = await api({ action: 'getDashboard', token: state.token });
        state.dashboard = data.dashboard;
        if (data.recent) state.records = data.recent;
        localStorage.setItem(STORE.dashboard, JSON.stringify(state.dashboard));
        localStorage.setItem(STORE.records, JSON.stringify(state.records));
        setLastSync();
        renderDashboard();
      } catch (err) {
        toast('warn', friendlyError(err));
      }
    };
  }

  function renderSync() {
    var el = document.getElementById('view-sync');
    el.innerHTML =
      '<div class="section-head"><div><p class="eyebrow">Offline</p><h2>Sincronizacion</h2></div>' +
      '<div class="action-row"><button id="sync-now" class="primary" type="button">Enviar pendientes</button></div></div>' +
      '<div class="kpi-grid">' + kpi('Pendientes', state.pending.length) + kpi('Estado', navigator.onLine ? 'Online' : 'Offline') + '</div>' +
      '<div class="card"><h3>Cola local</h3><div class="sync-list">' +
      (state.pending.length ? state.pending.map(function (item) {
        var f = item.form || {};
        return '<div class="sync-item"><strong>' + esc(f.comunidad_indigena || 'Sin comunidad') + '</strong><br>' +
          '<span class="muted">' + esc(f.nombre_representante || '') + ' · ' + esc(item.created_at || '') + '</span>' +
          (item.last_error ? '<p class="small danger">' + esc(item.last_error) + '</p>' : '') + '</div>';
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
      '<p class="muted">Los usuarios se administran en la hoja USUARIOS o mediante el setup GAS.</p></div>';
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
    return '<button type="button" class="' + klass + '" data-action="' + target + '">' + esc(label) + '</button>';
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
    var rows = [['version', 'seccion', 'campo', 'etiqueta', 'tipo', 'obligatorio', 'catalogo']];
    INSTRUMENT.sections.forEach(function (section) {
      section.fields.forEach(function (field) {
        rows.push([
          CFG.INSTRUMENT_VERSION || INSTRUMENT.version || '',
          section.title,
          field.name,
          field.label,
          field.type || 'text',
          field.required ? 'SI' : 'NO',
          field.catalog || ''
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
    var records = state.records || [];
    return {
      records: records.length,
      communities: Object.keys(countByCommunity(records)).length || 0
    };
  }

  function countByCommunity(records) {
    return records.reduce(function (acc, record) {
      var f = record.form || record;
      var key = f.comunidad_indigena || record.comunidad_indigena || 'Sin comunidad';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }

  function bars(counts) {
    var keys = Object.keys(counts);
    if (!keys.length) return '<p class="muted">Sin datos para graficar.</p>';
    var max = Math.max.apply(null, keys.map(function (k) { return counts[k]; }));
    return keys.map(function (key) {
      var pct = max ? Math.round((counts[key] / max) * 100) : 0;
      return '<div class="bar-row"><strong>' + esc(key) + '</strong><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div><span>' + counts[key] + '</span></div>';
    }).join('');
  }

  function kpi(label, value) {
    return '<div class="kpi"><span>' + esc(label) + '</span><strong>' + value + '</strong></div>';
  }

  function setLastSync() {
    var value = new Date().toISOString();
    localStorage.setItem(STORE.lastSync, value);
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
    return state.user && state.user.rol || 'viewer';
  }

  function mergeCatalogs(local, remote) {
    var merged = Object.assign({}, local || {});
    Object.keys(remote || {}).forEach(function (key) {
      if (Array.isArray(remote[key]) && remote[key].length) merged[key] = remote[key];
    });
    return merged;
  }

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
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
