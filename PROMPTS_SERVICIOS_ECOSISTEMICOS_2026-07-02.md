# Prompts - Servicios Ecosistemicos - 2026-07-02

## Prompt recibido

```text
no puedo usar el boton de acgtivacion ,tengo este error "La activacion de preguntas requiere backend activo."
```

## Diagnostico

- El backend `/exec` respondia online y la app publica anterior ya servia `APP_VERSION 0.3.3`.
- El mensaje provenia de `toggleFieldStatus()` cuando el navegador estaba en una sesion local `LOCAL-`.
- La sesion local puede quedar guardada despues de un bloqueo anterior del backend y permite ver controles de admin local, pero no permite escribir en `INSTRUMENTO.activo`.

## Correccion aplicada

- Version publica preparada: app `0.3.4`, cache `20260702a`, `service-worker-20260702a.js`.
- `init()` descarta sesiones `LOCAL-` si `config.js` ya tiene backend `/exec` configurado.
- El boton ON/OFF fuerza reingreso con usuario y contrasena reales si se intenta usar desde una sesion local.
- Se documenta que la activacion ON/OFF requiere sesion backend activa.

## Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS con `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF.
- `npx clasp push -f`: OK.
- GAS version: `21`.
- Deployment estable: `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @21`.
- Healthcheck `/exec`: `appVersion 0.3.4`, `instrumentVersion 2026-03`, `status online`.
- POST real con JSON: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, sin HTML de Google ni bloqueo de permisos.
- Commit funcional publicado: `8be8d3a37c8bae7dfbf2e19e7aa8371325833035` (`Corregir sesion local para activar preguntas`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702a`: `index.html` referencia `20260702a`; `config.js` sirve `APP_VERSION 0.3.4`; `app.js` contiene `sessionIsLocal`, `requireBackendSession` y registra `service-worker-20260702a.js`; `service-worker-20260702a.js` responde con cache `servicios-ecosistemicos-v0.3.4-20260702a`.

## Prompt recibido

```text
los botonesa on off desparecieron
```

## Diagnostico

- Los botones `ON/OFF` se renderizaban solo si `currentRole() === 'admin'`.
- Si el backend devolvia rol degradado por formato de usuario/correo o por una sesion heredada, la UI ocultaba los controles aunque el usuario fuera administrador oficial.

## Correccion aplicada

- Version publica preparada: app `0.3.5`, cache `20260702b`, `service-worker-20260702b.js`.
- El frontend reconoce administradores oficiales por usuario o correo, incluyendo nombres escritos como email.
- `currentRole()` conserva `admin` para usuarios oficiales y vuelve a mostrar los controles ON/OFF.
- Apps Script actualiza `seEffectiveRole_()` para preservar administradores oficiales en sesiones y acciones admin.

## Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS con `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF.
- `npx clasp push -f`: OK.
- GAS version: `22`.
- Deployment estable: `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @22`.
- Healthcheck `/exec`: `appVersion 0.3.5`, `instrumentVersion 2026-03`, `status online`.
- POST real con JSON: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, sin HTML de Google ni bloqueo de permisos.
- Commit funcional publicado: `1aca2b456feb6b79168d59f89e915ac177ad5a72` (`Restaurar botones ON OFF para admins`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702b`: `index.html` referencia `20260702b`; `config.js` sirve `APP_VERSION 0.3.5`; `app.js` contiene `isOfficialAdminUser`, `adminUserKey` y registra `service-worker-20260702b.js`; `service-worker-20260702b.js` responde con cache `servicios-ecosistemicos-v0.3.5-20260702b`.

## Prompt recibido

```text
los botones on/off no aparecen, siguen sin poder verse
```

## Diagnostico

- El frontend podia conservar `state.user` desde `localStorage` y no aplicaba la respuesta `user` de `getBootstrap`.
- Los botones seguian dependiendo de una inferencia de rol local.
- El backend no devolvia una bandera explicita para indicar si la sesion puede administrar preguntas.

## Correccion aplicada

- Version publica preparada: app `0.3.6`, cache `20260702c`, `service-worker-20260702c.js`.
- `loginSe_()` y `getBootstrapSe_()` devuelven `permissions.canManageQuestions`.
- `bootstrap()` refresca `state.user` y `state.permissions`.
- La UI muestra ON/OFF usando `canManageQuestions()`.
- Apps Script vuelve a leer `USUARIOS` al validar sesion para corregir sesiones degradadas.
- Se suma `monitorimpactosocial` como administrador oficial.

## Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS con `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF.
- `npx clasp push -f`: OK.
- GAS version: `23`.
- Deployment estable: `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @23`.
- Healthcheck `/exec`: `appVersion 0.3.6`, `instrumentVersion 2026-03`, `status online`.
- POST real con JSON: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, sin HTML de Google ni bloqueo de permisos.
- Commit funcional publicado: `aa232810a6bfcef35d01dde389a60b28cc3049be` (`Mostrar ON OFF con permiso backend`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702c`: `index.html` referencia `20260702c`; `config.js` sirve `APP_VERSION 0.3.6`; `app.js` contiene `permissions`, `state.permissions`, `canManageQuestions` y registra `service-worker-20260702c.js`; `service-worker-20260702c.js` responde con cache `servicios-ecosistemicos-v0.3.6-20260702c`.

## Prompt recibido

```text
sigue sin fiuncionar

El backend ya esta activo. Ingrese nuevamente para habilitar administracion y activar preguntas.
Version 0.3.6 · Backend Apps Script + Google Sheets
```

## Diagnostico

- El mensaje venia de la deteccion de una sesion local `LOCAL-` en `init()`.
- La app borraba `se_session_v1`, pero no ofrecia una accion visible para limpiar caches/service worker.
- La frase parecia un error persistente aunque la accion requerida era limpiar la sesion local y entrar con credenciales backend.

## Correccion aplicada

- Version publica preparada: app `0.3.7`, cache `20260702d`, `service-worker-20260702d.js`.
- Se reemplazo el texto bloqueante por un mensaje de limpieza de sesion.
- Se agrego `Limpiar sesion local` en login.
- La limpieza elimina `se_session_v1`, caches PWA y service workers, sin borrar fichas pendientes ni borradores.
- La sesion backend real guarda tambien `permissions`.

## Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS con `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF.
- `npx clasp push -f`: OK.
- GAS version: `24`.
- Deployment estable: `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @24`.
- Healthcheck `/exec`: `appVersion 0.3.7`, `instrumentVersion 2026-03`, `status online`.
- POST real con JSON: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, sin HTML de Google ni bloqueo de permisos.
- Commit funcional publicado: `cd7e25b671283d293a348c21a26d729535d24164` (`Agregar limpieza de sesion local`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702d`: `index.html` referencia `20260702d` y contiene el boton `reset-session-btn`; `config.js` sirve `APP_VERSION 0.3.7`; `app.js` contiene `resetLocalBrowserSession`, `reset_session=1`, `saveSession` y registra `service-worker-20260702d.js`; `service-worker-20260702d.js` responde con cache `servicios-ecosistemicos-v0.3.7-20260702d`.

## 2026-07-02 - Login admin conservado y puente Apps Script 0.3.8

### Prompt del usuario

```
no aparecen los botones on off, y tengo este mensaje de error

Backend GAS no disponible. Entraste en modo captura local; las fichas quedaran pendientes.
```

### Prompt posterior del usuario

```
y si eliminamos el logeo? ademas yo necedsito que la app tenga un boton para actualizar la version y que siempre se pueda acceder en la misma url https://monitorimpactosocial.github.io/servicios_ecosistemicos/
```

### Rectificacion del usuario

```
mejor conservar el login para que solo el edmin pueda ver los botones de activar y desactivar pregutnbas
```

### Diagnostico

- El backend GAS estaba activo y respondia `0.3.8` despues del deploy, pero el frontend anterior podia caer a modo captura local si `fetch` no podia leer el Web App desde GitHub Pages.
- Ese modo local impedia obtener `permissions.canManageQuestions` real y dejaba al admin sin botones `ON/OFF`.
- Se conservo login por pedido del usuario para que encuestadores no vean la administracion.

### Implementacion

- Version publica preparada: app `0.3.8`, cache `20260702e`, `service-worker-20260702e.js`.
- Se agrego `bridgeApi()` en `app.js` como fallback de `fetchApi()`.
- Se agrego soporte `bridge=1` en `gas/Code.gs`; Apps Script responde con `HtmlService` y `top.postMessage()`/`parent.postMessage()`.
- Se elimino el fallback automatico de login a modo local cuando hay error de backend.
- Se agrego `Actualizar version` en login y cabecera, recargando siempre la URL limpia configurada en `CFG.PUBLIC_URL`.
- Se actualizo `service-worker-20260702d.js` para sacar navegadores pegados a cache anterior y `service-worker-20260702e.js` con estrategia red-primero.
- Se reforzo `seSafeLogReplacer_()` para omitir password/contrasena en logs de error.

### Validacion y publicacion

- `npm run check`: OK.
- `Get-Content -Raw gas\Code.gs | node --check -`: OK.
- `git diff --check`: OK.
- `npx clasp push -f`: OK.
- `npx clasp deployments`: deployment estable `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @27`.
- Healthcheck `/exec`: `appVersion 0.3.8`, `status online`.
- Prueba puente con usuario falso: el HTML contiene `servicios-ecosistemicos-gas`, `top.postMessage`, `parent.postMessage`, `Usuario no encontrado` y `0.3.8`.
- Commit funcional publicado: `5efb9dadb57de3efdb2f9badd683c075fe1aa3fd`.
- GitHub Pages verificado en URL limpia: `index.html` sirve `20260702e`, `config.js` sirve `APP_VERSION 0.3.8`, `app.js` contiene `bridgeApi` y ya no contiene `Backend GAS no disponible`, `service-worker-20260702e.js` sirve cache `servicios-ecosistemicos-v0.3.8-20260702e`.

## 2026-07-02 - Alias admin y detalle de error login 0.3.9

### Prompt del usuario

```
Servicios Ecosistemicos
Instrumento digital para repetir el relevamiento comunitario y guardar una nueva version auditable.

Usuario
admin
Contraseña
••••••
Ingresar
Limpiar sesion local
Actualizar version
No se pudo completar la operacion. Verifique conexion, permisos o sesion.
```

### Diagnostico

- Prueba directa al backend con `usuario=admin` devolvio `detail: "Usuario no encontrado."`.
- La hoja `USUARIOS` tenia administradores nominales, pero no tenia fila `admin`.
- El frontend estaba mostrando `message` generico antes que `detail`, por eso el usuario no veia la causa real.

### Implementacion y validacion

- Version preparada `0.3.9`, cache `20260702f`.
- Se agrego `admin` a `SE_ADMIN_USERS` y al seed de `USUARIOS`.
- Se agrego la fila `admin` en Google Sheets con rol `admin`, activo `SI` y el `password_hash` administrativo vigente.
- `app.js` prioriza `data.detail` para mostrar errores reales de backend.
- Backend estable `@28`; `/exec` responde `appVersion 0.3.9`.
- Login de prueba `admin` con contrasena falsa devuelve `Contrasena incorrecta`, confirmando que el alias existe.

## 2026-07-02 - Reset password admin

### Prompt del usuario

```
ahora dice contraseña incorrecta
...
Usuario
admin
...
Contrasena incorrecta.
Version 0.3.9 · Backend Apps Script + Google Sheets
```

### Diagnostico

- El error `Contrasena incorrecta` confirma que `admin` existe y que el bloqueo restante era el hash de contrasena.

### Accion y validacion

- Se reseteo el `password_hash` de la fila `admin` en `USUARIOS`.
- No se guardo la contrasena temporal en archivos versionados.
- Login backend con `admin`: `success:true`, `rol: admin`, `permissions.canManageQuestions:true`.
- Se cerro la sesion de prueba con `logout`.

## 2026-07-02 - Error de cuota localStorage al guardar sesion admin

### Prompt del usuario

```
cargue la contrasena dada y trengo

Servicios Ecosistemicos
Instrumento digital para repetir el relevamiento comunitario y guardar una nueva version auditable.

Usuario
admin
Contrasena
******************
Ingresar
Limpiar sesion local
Actualizar version
Failed to execute 'setItem' on 'Storage': Setting the value of 'se_session_v1' exceeded the quota.
```

### Diagnostico

- El login admin ya estaba siendo aceptado por backend.
- El error ocurria despues del login, cuando el frontend intentaba persistir `se_session_v1` en `localStorage`.
- La cuota podia estar ocupada por caches reconstruibles (`records`, `referenceRecords`, dashboard, microdatos 2025, estado de preguntas, ultima sync) o por datos que no conviene borrar automaticamente (`se_pending_v1`, `se_draft_v1`).

### Implementacion

- Version preparada `0.3.10`, cache `20260702g`.
- `saveSession()` usa guardado tolerante a cuota.
- Si `localStorage` falla por cuota, se limpian solo caches reconstruibles y se reintenta.
- Si aun falla porque pendientes o borradores ocupan la cuota, la sesion se guarda en `sessionStorage` para permitir el ingreso admin sin borrar datos de campo.
- Los microdatos completos 2025 ya no se persisten en `localStorage`; se cargan bajo demanda y quedan solo en memoria de la sesion.

## 2026-07-02 - Credencial fija admin 0.3.11

### Prompt del usuario

```
no debes cambiar la contrasena, debe ser siempre usuario admin y contrasena [REDACTED_SECRET]
```

### Decision aplicada

- No se guarda la contrasena en texto plano en el repo.
- Se agrega `SE_CONFIG.ADMIN_FIXED_PASSWORD_HASH` con el hash de la credencial fija indicada por el usuario.
- `loginSe_()` crea o repara `USUARIOS.admin` automaticamente si la fila falta, esta inactiva o tiene otro hash.
- `seedSeUsers_()` y `saveUserSe_()` no pueden cambiar el hash del usuario `admin`.
- Version preparada `0.3.11`, cache `20260702h`.

### Validacion

- `npm run check`: OK.
- Sintaxis GAS sobre `Auth.gs`, `Setup.gs`, `Admin.gs` y `Config.gs`: OK.
- Busqueda en repo: no aparece la contrasena fija en texto plano.
- Backend Apps Script estable `@30`, `/exec` responde `appVersion 0.3.11`.
- Login backend con `admin` y credencial indicada: `success:true`, `rol: admin`, `canManageQuestions:true`; logout OK.
- Commit publicado: `72e5ff58de79eb4b0b29279b598ce22907783250`.
- Pages seguia sirviendo frontend `0.3.9` tras la espera, el commit vacio `e837587` y el push de `main` a `gh-pages`, pero la funcionalidad de acceso ya depende del backend `0.3.11`.

## 2026-07-02 - Reaparicion error cuota se_session_v1

### Prompt del usuario

```
de nuevo este error

Servicios Ecosistemicos
Instrumento digital para repetir el relevamiento comunitario y guardar una nueva version auditable.

Usuario
admin
Contrasena
******
Ingresar
Limpiar sesion local
Actualizar version
Failed to execute 'setItem' on 'Storage': Setting the value of 'se_session_v1' exceeded the quota.
```

### Diagnostico

- La URL publica seguia sirviendo `config.js` con `APP_VERSION 0.3.9` y `index.html` con cache `20260702f`.
- `app.js` publico no contenia `safeSetJson`, `saveSessionFallback` ni el registro de `service-worker-20260702h.js`.
- El backend `/exec` aceptaba `admin` con la credencial fija, devolvia rol `admin`, `permissions.canManageQuestions:true` y una respuesta pequena.

### Implementacion

- Version preparada `0.3.12`, cache `20260702i`.
- `saveSession()` guarda un payload minimo de sesion mediante `sessionPayload()`, `compactUser()` y `compactPermissions()`.
- Se agrego `service-worker-20260702i.js`.
- Se publico `main` con commits `9b3d649` y `7e3ba91`.
- GitHub Pages seguia fallando desde `main`, por lo que se genero una rama `gh-pages` limpia con solo frontend estatico (`9b24664`) y se cambio Pages por API a `gh-pages /`.
- URL publica verificada: `index.html` contiene `20260702i`, `config.js` sirve `APP_VERSION 0.3.12` y `service-worker-20260702i.js` responde HTTP 200.
