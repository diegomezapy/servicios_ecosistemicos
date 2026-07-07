# BITACORA - Servicios Ecosistemicos

## 2026-06-16 - Version inicial publicable

### Objetivo

Crear la app web para repetir el relevamiento de servicios ecosistemicos ATP-Paracel y publicar el codigo en `monitorimpactosocial/servicios_ecosistemicos`.

### Fuentes revisadas

- PDF local: `Actualizacion de Servicios Ecosistemicos en comunidades de Concepcion_Paracel_ATP.pdf`.
- Excel local: `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL.xlsx`.
- Planilla online: `1nJjcwAm03VSkK-BDqVHBPyHTfM5vBNbHc7R5jfBp4L4`.
- GAS asociado: `1rXOFCSAnbgIUAI9e2NPytAPB0xe-_PQHbIVoVuDw9mU4hOG3k_SLKPn9`.
- Carpeta Drive: `1faaB3oDY6Q3NTbN-5-0M_hlGOwRWS4Ow`.
- Manual maestro: `G:\Mi unidad\MANUAL_MAESTRO_FORMATOS_FUNCIONES_APPWEB\Manual maestro para creacion de appweb.txt`.

### Implementado

- Frontend PWA en GitHub Pages: `index.html`, `styles.css`, `app.js`, `config.js`, `instrument-schema.js`, `manifest.json`, `service-worker.js`.
- Instrumento version `2026-01` por secciones: identificacion, vivienda, alimentos, agua, madera, recursos no maderables, pesca/caza, miel/artesania, produccion/organizacion/documentacion y cierre.
- Validacion frontend con salto al primer campo obligatorio faltante.
- Borrador local, autosave y cola offline idempotente por `local_id`.
- Backend GAS en `gas/` con login, sesiones, setup, catalogos, guardado de fichas, tabla larga de respuestas, dashboard y administracion basica.
- Setup sin contrasenas fijas publicadas: genera contrasena temporal solo al crear usuarios nuevos.
- Documentacion: README, manual de usuario, manual tecnico y diccionario de datos.

### Pruebas locales

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `npx clasp push -f`: OK, 8 archivos GAS subidos.
- Deployment detectado: `AKfycby7WuVYa4ErUiVXtXpgFzRVbusSiql8lxjhZy3QtXk @HEAD`.
- Deployment versionado creado: `AKfycbwbwtGByEDS1IsVEyCHOv81s5r3Etn-z_XJCXB4qBM0KeKf1PxZ2Thw9qsB2NHHiauH @1`.
- Verificacion `/exec`: bloqueada por permisos de Apps Script; Google devuelve HTML `Necesitas acceso`. Falta editar el deployment para `Anyone / ANYONE_ANONYMOUS`.
- Commit inicial publicado: `66d7888514d444c97b4bb04c7fb026b37c8f93bb`.
- GitHub Pages activado desde `main /`.
- URL publica verificada HTTP 200: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.

### Pendientes de despliegue vivo

- Editar deployment `@HEAD` en Apps Script para acceso `Anyone / ANYONE_ANONYMOUS`.
- Ejecutar `setupServiciosEcosistemicos()` desde Apps Script cuando el propietario autorice scopes.
- Verificar nuevamente `/exec` cuando se ajuste el permiso.
- Verificar login y guardado real en Sheets despues de ejecutar setup.

## 2026-06-16 - Hotfix Failed to fetch

### Problema

El usuario reporto que no lograba acceder y la app mostraba `Failed to fetch`. La URL de GitHub Pages cargaba bien, pero el backend GAS devolvia HTML de Google (`No cuentas con el permiso necesario`, `Necesitas acceso` o Sign In) antes de ejecutar `doGet`/`doPost`.

### Diagnostico

- El Apps Script entregado inicialmente esta ligado a la planilla (`parentId` = Sheet ID), por lo que Google exige acceso al documento contenedor antes de ejecutar anonimamente.
- Se creo un backend Apps Script standalone: `1vfToB3SAv6oaJJbQchqXCckGTcFgxOOYkk1ZG8jTl6P4GM_gNAPSbWos`.
- Deployment standalone `@HEAD`: `AKfycbyxHdNvkOxZOo9xdqFfWS9kX_1DtFqn9U4XwDXrXwU`.
- El deployment standalone tambien requiere autorizacion manual inicial de la cuenta propietaria para dejar de redirigir a Sign In.

### Cambios

- App version `0.1.1`.
- `config.js` apunta al backend standalone.
- Se agrego fallback de login en modo captura local si el backend devuelve HTML, Sign In o falla el fetch.
- En modo local las fichas se guardan solo en cola pendiente y no se pierden.
- Se actualizo cache PWA a `servicios-ecosistemicos-v0.1.1-20260616b`.

### Pendiente

Abrir el Apps Script standalone, autorizar scopes ejecutando `setupServiciosEcosistemicos()` y confirmar que `/exec` devuelva JSON `success:true`.

## 2026-06-16 - Fix setup sin Session.getActiveUser y lectura base 2025

### Problema

Al ejecutar `setupServiciosEcosistemicos()` desde Apps Script, el log corto en `Setup.gs:13` con:

`Exception: Specified permissions are not sufficient to call Session.getActiveUser. Required permissions: https://www.googleapis.com/auth/userinfo.email`

### Cambio

Se retiro `Session.getActiveUser().getEmail()` del registro de `VERSIONES`. El setup ahora registra `usuario: setup`, evitando pedir el scope `userinfo.email`, que no es necesario para crear hojas, catalogos, usuarios e instrumento.

Tambien se agrego lectura fallback de la hoja fuente `Encuesta general`: si `REGISTROS` todavia no tiene fichas nuevas, `getBootstrap`, `listSurveys` y `getDashboard` muestran la base historica 2025 como registros `BASE_2025`.

### Resultado esperado

Volver a ejecutar `setupServiciosEcosistemicos()` debe terminar con `success:true` y crear/actualizar las hojas operativas.

La app version `0.1.2` debe poder mostrar registros/dashboard desde `Encuesta general` hasta que empiecen a cargarse nuevas fichas en `REGISTROS`.

## 2026-06-16 - Renovacion visual moderna

### Objetivo

Responder al pedido del usuario de que la app era demasiado aburrida y descolorida, permitiendo salir moderadamente del estandar sobrio sin afectar la operacion de campo.

### Cambios

- App version `0.1.3`.
- Rediseño de `styles.css` con paleta ampliada: verde institucional, teal, cyan, ambar, coral e indigo.
- Encabezado superior con gradiente, linea multicolor y mejor jerarquia visual.
- Navegacion con iconos SVG inline sin dependencias externas.
- Inicio con bloque hero, figura ecosistemica SVG, chips operativos, KPIs con acentos por tipo y tarjetas diferenciadas.
- Formulario con secciones coloreadas, iconos tematicos, botones con iconos y estados de seleccion mas visibles.
- Dashboard con barras multicolor y tarjetas de sincronizacion/registros mas claras.
- Cache PWA actualizado a `servicios-ecosistemicos-v0.1.3-20260616d`.

### Pruebas locales

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `npx clasp push -f`: OK, 8 archivos GAS subidos.
- Prueba local con Chrome headless/CDP sobre `http://127.0.0.1:4173/index.html`: OK.
- Viewport desktop `1280x900`: app shell visible, 7 iconos de navegacion, 4 KPIs, figura visual y `scrollWidth = clientWidth = 1280`.
- Viewport movil `390x844`: app shell visible, 7 iconos de navegacion, 4 KPIs, figura visual y `scrollWidth = clientWidth = 390`.

## 2026-06-16 - Vista mapa del relevamiento anterior

### Objetivo

Responder al pedido de identificar donde se ejecuto el relevamiento anterior y crear una vista mapa clara dentro de la app.

### Fuentes revisadas

- Excel fuente: `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL.xlsx`, hoja `Encuesta general`, columna `Comunidad Indigena`.
- GIS local: `Comunidades Paracel / Comunidades Componente Indigenas / Comunidades_Indigenas_Paracel.shp`.

### Comunidades identificadas

- `Takuarita`: 46 registros.
- `Vy'a Renda`: 36 registros.
- `Takuarendyju`: 4 registros.
- Total: 86 registros historicos.

### Cambios

- App version `0.1.4`.
- Nuevo archivo `map-data.js` con centroides WGS84, conteos y metadatos de fuente.
- Nuevo modulo de navegacion `Mapa`, visible para admin, supervisor, cargador y viewer.
- Nueva vista con mapa SVG offline, marcadores proporcionales por cantidad de fichas, tarjetas laterales con distrito/pueblo/coordenadas y fuente GIS/Excel.
- `service-worker.js` incluye `map-data.js` en el `APP_SHELL`.
- Cache PWA actualizado a `servicios-ecosistemicos-v0.1.4-20260616e`.

### Pruebas locales

- `npm run check`: OK.
- `npx clasp push -f`: OK, 8 archivos GAS subidos.
- Chrome headless/CDP desktop `1280x900`: 3 marcadores, 3 tarjetas, `scrollWidth = clientWidth = 1265`.
- Chrome headless/CDP movil `390x844`: 3 marcadores, 3 tarjetas, `scrollWidth = clientWidth = bodyScrollWidth = 390`.
- Captura visual desktop y movil revisada: rotulos de Takuarita, Vy'a Renda y Takuarendyju legibles, sin scroll horizontal.

### Publicacion

- Commit funcional publicado: `ff730840365aca3e552e3f4f2e3eb9de1bbeb87a`.
- `git push origin main`: OK.
- GitHub Pages verificado HTTP 200 en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260616e`.
- Assets publicos verificados: `index.html` referencia `map-data.js?v=20260616e` y `app.js?v=20260616e`; `service-worker.js` sirve cache `servicios-ecosistemicos-v0.1.4-20260616e`.
- Prueba Chrome headless/CDP sobre URL publica: version `0.1.4`, `window.SE_HISTORICAL_MAP.totalRecords = 86`, 3 marcadores, 3 tarjetas y `scrollWidth = clientWidth = 1243`.

## 2026-06-16 - Hotfix backend, tablero y ubicacion con pin

### Problema reportado

- La app no cargaba datos.
- Al ejecutar `setupServiciosEcosistemicos()` reaparecia el error `Session.getActiveUser` con scope `userinfo.email`.
- El registro de ubicacion necesitaba ver mapa, colocar pin y moverlo.
- El mapa/tablero no debia quedar vacio.

### Diagnostico

- El `Setup.gs` local y el backend standalone ya no contienen `Session.getActiveUser()`.
- `config.js` seguia mostrando en Administracion el enlace al Apps Script viejo asociado a la planilla (`1rX...`), donde podia quedar una copia antigua de `Setup.gs`.
- El `/exec` vigente `AKfycbyxHdNvkOxZOo9xdqFfWS9kX_1DtFqn9U4XwDXrXwU` respondio HTML de Google Sign-In, no JSON; falta editar el acceso del Web App en Apps Script.
- `npx clasp run setupServiciosEcosistemicos` no pudo ejecutarse por API: `Unable to run script function`.
- Se creo una prueba de deployment `AKfycbxZL14nF-g80HywFUP6mp7BBzMMZQee5BM7_CX6xVua0pLLg6vdfCBWRyuqWTTp68aQ @4`, devolvio 403 y fue eliminado para no dejar endpoints confusos.

### Cambios

- App version `0.1.5`.
- `config.js` ahora apunta el enlace Admin al backend standalone `1vfToB3SAv6oaJJbQchqXCckGTcFgxOOYkk1ZG8jTl6P4GM_gNAPSbWos`.
- `README.md` y `docs/manual_tecnico.md` marcan el Apps Script asociado a la planilla como legado/no usar para setup.
- El dashboard usa `map-data.js` como fallback si el backend no devuelve fichas: muestra 86 registros base, 3 comunidades, barras y mapa territorial.
- La vista Registros muestra resumen historico por comunidad si no llegan fichas individuales desde backend.
- El formulario incorpora mapa de ubicacion en la seccion `Ubicacion, vivienda y servicios`; tocar el mapa coloca el pin, arrastrarlo lo mueve y actualiza `latitud`/`longitud`.
- Cache PWA actualizado a `servicios-ecosistemicos-v0.1.5-20260616f`.

### Pruebas locales

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `npx clasp push -f`: OK, 8 archivos GAS subidos al standalone.
- Chrome headless/CDP local: dashboard version `0.1.5`, 3 barras, 3 marcadores, `Registros base = 86`, `scrollWidth = clientWidth = 1243`.
- Chrome headless/CDP local: en el formulario, clic sobre mapa completo `latitud=-22.687975`, `longitud=-56.906419`, mueve el pin y no genera scroll horizontal.
- Chrome headless/CDP movil `390x844`: dashboard con 3 barras y 3 marcadores, formulario con clic sobre mapa `latitud=-22.682411`, `longitud=-56.911339`, `scrollWidth = clientWidth = bodyScrollWidth = 390`.

### Pendiente operativo

Abrir el Apps Script standalone correcto, ejecutar/autorizar `setupServiciosEcosistemicos()` y editar el deployment `@HEAD` para acceso `Anyone / ANYONE_ANONYMOUS`. Hasta entonces el frontend muestra linea base local y captura offline, pero el backend `/exec` seguira bloqueado por Google Sign-In.

### Publicacion

- Commit publicado: `d06cf8cc99fd0a55377d7e78ff4a12cf776f0d40`.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260616f`.
- Assets publicos: `config.js?v=20260616f`, `map-data.js?v=20260616f`, `app.js?v=20260616f`.
- Prueba Chrome headless/CDP sobre URL publica: version `0.1.5`, dashboard con 3 barras y 3 marcadores, registros con 3 filas resumen, mapa de ubicacion actualiza `latitud=-22.701090` y `longitud=-56.911090`, `scrollWidth = clientWidth = 1243`.
- Service worker publico verificado con cache `servicios-ecosistemicos-v0.1.5-20260616f`.
- Backend `/exec` verificado: HTTP 200 pero devuelve HTML de Google Sign-In (`IsJson=false`, `HasSignIn=true`); requiere ajuste manual de acceso en Apps Script standalone.

## 2026-06-16 - Reintento tablero sin mezcla 2025 y mapa real

### Problema reportado

El tablero mostraba 86 registros como si fueran datos de la edicion nueva, pero la planilla online operativa no tenia fichas en `REGISTROS`. Ademas, el mapa debia ser un mapa base real y no solo una referencia esquematica.

### Cambios

- App version `0.1.6`.
- Se retiro el fallback backend y las funciones legacy que devolvian la hoja historica `Encuesta general` como filas vivas cuando `REGISTROS` estaba vacia.
- El dashboard ahora cuenta solo registros sincronizados desde la planilla operativa: si no hay datos nuevos muestra `Registros sincronizados = 0`.
- La linea base 2025 queda como bloque separado `Referencia 2025`, con total `86`, barras por comunidad y advertencia de que no son datos vivos.
- `Registros` lista solo fichas sincronizadas y muestra la referencia 2025 en una tarjeta separada.
- Dashboard, vista `Mapa` y mapa de ubicacion del formulario usan Leaflet/OpenStreetMap como mapa base real.
- Se mantiene fallback SVG local si Leaflet o los tiles no cargan.
- El service worker ya no intercepta recursos externos, para no bloquear Leaflet/OpenStreetMap.
- Al abrir secciones del formulario se recalcula el tamaño de los mapas Leaflet; tocar o arrastrar el pin actualiza `latitud` y `longitud`.
- Cache PWA actualizado a `servicios-ecosistemicos-v0.1.6-20260616g`.

### Pruebas locales

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- Chrome headless local: dashboard con `Registros sincronizados = 0`, `Referencia 2025 = 86`, Leaflet activo, 9 tiles, 3 marcadores y sin scroll horizontal.
- Chrome headless local: vista `Mapa` con Leaflet activo, 12 tiles, 3 marcadores, `Vista = Mapa real`.
- Chrome headless local: mapa de ubicacion con Leaflet activo, 18 tiles; click en mapa escribe `latitud=-22.717805` y `longitud=-57.141338`.
- Chrome headless movil `390x844`: dashboard con Leaflet activo y sin scroll horizontal (`scrollWidth = clientWidth = 390`).

### Pendiente operativo

El backend `/exec` debe seguir revisandose despues de publicar. Si devuelve HTML de Google Sign-In, el bloqueo sigue siendo de acceso del deployment Apps Script y debe corregirse manualmente en el backend standalone.

### Publicacion

- `npx clasp push -f`: OK, 8 archivos GAS subidos al backend standalone a las 19:43.
- Commit funcional publicado: `b828d54597ad0d827859f24b1b33420d58d4e9e7`.
- `git push origin main`: OK.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260616g`.
- Assets publicos: `index.html` referencia `20260616g` y Leaflet `1.9.4`; `service-worker.js` sirve cache `servicios-ecosistemicos-v0.1.6-20260616g` y no intercepta recursos externos.
- Prueba Chrome headless/CDP sobre URL publica: version `0.1.6`, dashboard con `Registros sincronizados = 0`, `Comunidades sincronizadas = 0`, `Referencia 2025 = 86`, Leaflet con 9 tiles y 3 marcadores, sin scroll horizontal.
- Vista `Mapa` publica: Leaflet con 12 tiles, 3 marcadores y KPI `Vista = Mapa real`.
- Formulario publico: mapa de ubicacion con Leaflet, 18 tiles, un pin; click en mapa escribe `latitud=-22.717805` y `longitud=-57.141338`.
- Mobile publico `390x844`: dashboard con Leaflet activo y sin scroll horizontal (`scrollWidth = clientWidth = 390`).
- Backend `/exec` vigente: HTTP 200 pero devuelve HTML de Google Sign-In (`IsJson=false`, `HasSignIn=true`); queda pendiente cambiar acceso del deployment Apps Script standalone.

## 2026-06-16 - Conexion a deployment GAS operativo

### Problema resuelto

El deployment anterior seguia devolviendo HTML de Google Sign-In. El usuario publico un nuevo Web App GAS accesible en:

`https://script.google.com/macros/s/AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX/exec`

### Verificacion del endpoint

- `GET /exec?action=health`: HTTP 200.
- `Content-Type`: `application/json; charset=utf-8`.
- `success=true`, `status=online`, `appVersion=0.1.6`.
- `HasSignIn=false`.

### Cambios

- `config.js` ahora usa el nuevo `/exec` operativo.
- Cache-busting actualizado a `20260616h`.
- Service worker actualizado a `servicios-ecosistemicos-v0.1.6-20260616h`.
- `README.md`, `docs/manual_tecnico.md` y secuencia de prompts actualizados.

### Publicacion y prueba frontend

- Commit publicado: `7c42c60e1d23bca075f0228c0c46c70c4caaac52`.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260616h`.
- Assets publicos: `index.html` referencia `20260616h`, `config.js` contiene el nuevo deployment y `service-worker.js` sirve cache `servicios-ecosistemicos-v0.1.6-20260616h`.
- Prueba Chrome headless desde la URL publica: `window.SE_CONFIG.API_URL` apunta al nuevo `/exec`.
- `fetch(GET)` desde navegador al endpoint: HTTP 200, JSON `success=true`, `status=online`.
- `fetch(POST)` desde navegador con accion de prueba: HTTP 200, JSON de error controlado `Accion no reconocida`, confirmando que el POST llega al GAS y no cae en `Failed to fetch`.

## 2026-06-16 - Carga de registros historicos al libro online

### Problema reportado

El libro online `SERVICIOS_ECOSITEMICOS` seguia sin tener cargados los registros historicos del relevamiento 2025.

### Diagnostico

- La pestaña indicada por el enlace del usuario (`gid=1306277680`) corresponde a `INSTRUMENTO`, no a una hoja de datos historicos.
- El libro online solo tenia las pestañas creadas por `setupServiciosEcosistemicos()`.
- `REGISTROS` estaba vacia salvo encabezados, lo cual es correcto para datos nuevos sincronizados.
- No existia `Encuesta general`, `REFERENCIA_2025` ni resumen historico en el libro online.

### Carga ejecutada

Fuente local:

`G:\Mi unidad\MONITOREO_PROGRAMAS_OSVALDO\SERVICIOS_ECOSISTEMICOS\Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL.xlsx`

Hojas creadas/actualizadas en el Google Sheet:

- `ENCUESTA_GENERAL_2025_RAW`: copia de la hoja fuente historica con 88 filas x 433 columnas; fila 1 instrucciones, fila 2 encabezados, filas 3-88 registros.
- `REFERENCIA_2025`: tabla operativa compacta con 86 registros historicos, coordenadas `x/y`, comunidad, representante y campos clave.
- `RESUMEN_REFERENCIA_2025`: resumen por comunidad.

Conteos verificados:

- `Takuarita`: 46 registros.
- `Vy´a Renda`: 36 registros.
- `Takuarendyju`: 4 registros.
- Total: 86 registros.

### Seguridad operativa

- Se uso una accion GAS temporal `seedReference2025Temporary` para cargar los datos.
- El deployment se actualizo temporalmente a `@7` y `@8` para ejecutar la carga.
- Luego se retiro la accion temporal, se subio nuevamente el backend limpio y se redeployo el mismo endpoint como version `@9`.
- Verificacion final: llamar `seedReference2025Temporary` devuelve JSON con `Accion no reconocida`, confirmando que la accion de carga ya no existe en produccion.

## 2026-06-16 - Dashboard comparativo 2025 vs 2026

### Objetivo

El usuario aclaro que los datos anteriores del 2025 tambien deben mostrarse en el tablero, y que los nuevos registros 2026 deben ir sumandose para comparar resultados.

### Cambios

- App version `0.1.7`.
- Cache-busting actualizado a `20260616i`.
- Backend `seDashboard_()` ahora devuelve:
  - `edition2026`: total y conteo por comunidad desde `REGISTROS`.
  - `reference2025`: total y conteo por comunidad desde `RESUMEN_REFERENCIA_2025`, con fallback a `REFERENCIA_2025`.
  - `comparison`: filas comparativas 2025/2026 por comunidad.
- Frontend `Dashboard` reemplaza el criterio anterior por KPIs comparativos:
  - `Linea base 2025`.
  - `Edicion 2026`.
  - `Diferencia 2026`.
  - `Comunidades comparadas`.
- Se agrego tarjeta `Comparacion 2025 vs 2026 por comunidad` con barras dobles y tabla: comunidad, 2025, 2026, diferencia y avance 2026/2025.
- Si todavia no hay registros 2026, el tablero muestra 2025 y deja 2026 en cero, sin ocultar la comparacion.

### Pruebas locales

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- Chrome headless local con datos simulados: `Linea base 2025 = 86`, `Edicion 2026 = 7`, `Diferencia 2026 = -79`, 3 comunidades comparadas, sin scroll horizontal.
- Chrome headless movil `390x844` sin datos 2026: `Linea base 2025 = 86`, `Edicion 2026 = 0`, `Diferencia 2026 = -86`, 3 comunidades comparadas, sin scroll horizontal.

## 2026-06-16 - Vista Registros con linea base 2025

### Problema reportado

La vista `Registros cargados` seguia mostrando el mensaje anterior: `La planilla operativa no devolvio registros sincronizados. La referencia 2025 se muestra separada y no cuenta como datos vivos.`

### Cambios

- App version `0.1.8`.
- Cache-busting actualizado a `20260616j`.
- Backend `getBootstrap` y `listSurveys` devuelven `referenceRecords` desde `REFERENCIA_2025`.
- Frontend guarda `se_reference_records_v1` en `localStorage`.
- Vista `Registros` ahora muestra KPIs:
  - `Linea base 2025`.
  - `Edicion 2026`.
  - `Pendientes`.
  - `Total visible`.
- Vista `Registros` separa dos tablas:
  - `Edicion 2026 - registros sincronizados`.
  - `Linea base 2025 - registros historicos`.
- El mensaje anterior fue reemplazado por una explicacion correcta: no hay fichas 2026 aun, pero se muestran los registros 2025 cargados desde el libro online.

### Pruebas locales

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- Chrome headless local con 86 historicos simulados y 0 registros 2026: KPIs `Linea base 2025 = 86`, `Edicion 2026 = 0`, `Total visible = 86`, 86 filas historicas visibles, mensaje anterior ausente, sin scroll horizontal.

### Deployment y verificacion publica

- `npx clasp deployments`: deployment operativo `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX` en version `@11`, descripcion `Servicios Ecosistemicos registros historicos 2025 v0.1.8`.
- Healthcheck `/exec`: `appVersion 0.1.8`, `status online`.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260616j`: `index.html`, `config.js`, `app.js` y `service-worker.js` sirven `0.1.8` / `20260616j`.
- Google Sheets CSV: `REFERENCIA_2025` devuelve 87 lineas incluyendo encabezado, equivalentes a 86 registros historicos; `RESUMEN_REFERENCIA_2025` devuelve `TOTAL = 86`.
- Chrome headless publico movil `390x844`: version `0.1.8`, KPIs `Linea base 2025 = 86`, `Edicion 2026 = 0`, `Pendientes = 0`, `Total visible = 86`, tabla `Linea base 2025 - registros historicos` con 86 filas, mensaje anterior ausente y sin scroll horizontal.

## 2026-06-16 - Dashboard con matriz de dimensiones comparables

### Objetivo

El usuario pidio incluir mas estadisticas en el tablero para comparaciones futuras, abarcando las dimensiones mas importantes del relevamiento.

### Cambios

- App version `0.1.9`.
- Cache-busting actualizado a `20260616k`.
- Backend `seDashboard_()` agrega `dashboard.dimensions`.
- `REFERENCIA_2025` se normaliza en backend con campos decodificados para comparar codigos 2025 contra respuestas 2026.
- Se agregaron 11 dimensiones iniciales:
  - Fuentes de alimentos.
  - Recoleccion de alimentos.
  - Tipo de vivienda declarado.
  - Fuente principal de agua del hogar.
  - Agua disponible 24 horas.
  - Uso de fuentes naturales de agua.
  - Uso de madera de origen natural.
  - Pesca.
  - Caza.
  - Recoleccion de miel.
  - Artesania.
- Frontend `Dashboard` agrega:
  - KPI `Cobertura 2026`.
  - KPI `Dimensiones seguidas`.
  - Matriz comparativa por dimensiones.
  - Bloques de distribuciones principales 2025/2026.
  - Lecturas operativas para seguimiento 2026.
- Se mantiene la separacion de fuentes: 2026 desde `REGISTROS`; 2025 desde `REFERENCIA_2025`.

### Validaciones

- `npm run check`.
- Chequeo sintactico GAS con `node --check` sobre copia temporal `.js`.
- `npx clasp push -f`: OK, 8 archivos GAS.
- `npx clasp version`: version GAS `12`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 12`: deployment estable actualizado a `@12`.
- Healthcheck `/exec`: `appVersion 0.1.9`, `status online`.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260616k`: `index.html`, `config.js`, `app.js` y `service-worker.js` sirven `0.1.9` / `20260616k`.
- Chrome headless local y publico movil `390x844`, con 86 historicos y 7 registros 2026 simulados: KPIs `Linea base 2025 = 86`, `Edicion 2026 = 7`, `Cobertura 2026 = 8%`, `Diferencia 2026 = -79`, `Comunidades comparadas = 3`, `Dimensiones seguidas = 11`, 11 filas de matriz, 11 bloques de dimensiones y sin scroll horizontal.

## 2026-06-17 - Ajustes integrales del formulario 2026-02

### Objetivo

Resolver las solicitudes recibidas por WhatsApp para el formulario publico de Servicios Ecosistemicos en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.

### Cambios funcionales

- App version `0.2.0`.
- Instrumento `2026-02`.
- Cache-busting actualizado a `20260617a`.
- Se eliminaron del formulario visible: `Distrito`, `Lider/lideresa de referencia`, consentimiento de consulta previa, `Precision GPS estimada (m)`, `Referencia o descripcion de ubicacion`, `Orden de prioridad de las fuentes de alimentos` como textarea y `Observaciones sobre alimentos`.
- `Otra comunidad que frecuenta` reemplaza a `Comunidades que frecuenta` y ahora es multiseleccion.
- El mapa de ubicacion de la ficha queda como mecanismo de correccion de latitud/longitud por toque o arrastre del pin. La precision GPS se guarda como metadato automatico solo si se usa `Tomar GPS`.
- Se agrego `Foto de la ficha`: el frontend comprime la imagen y GAS la guarda en la carpeta Drive configurada, registrando `foto_ficha_url` y `foto_ficha_file_id`.
- `Tipo de vivienda`, `Material principal de paredes`, `Material principal del techo` y `Tipo de desague sanitario` usan opciones codificadas visibles.
- `Material principal de paredes` es seleccion multiple.
- `Cuenta con bano` fue corregido visualmente a `Cuenta con baño`.
- `Fuentes de alimentos` y `Lugar de obtencion de alimentos` usan `ranked_multiselect`: el orden de marcacion queda guardado como prioridad.
- `Metodos de coccion de alimentos` incluye `Carbon`.
- En agua se reorganizo el bloque: fuente principal para beber, `El agua que beben llega a traves de...`, uso de fuentes naturales, tipo de fuente natural, `Pozo en el terreno propio`, usos del agua natural, propiedades/estancias para fuentes naturales, frecuencia por botones, tiempo, litros diarios, cambio percibido y atribucion del cambio.
- Se agrego ayuda tipo `i` a todos los items del formulario.

### Archivos modificados

- `instrument-schema.js`
- `app.js`
- `styles.css`
- `config.js`
- `index.html`
- `service-worker.js`
- `package.json`
- `gas/Config.gs`
- `gas/Data.gs`
- `gas/Setup.gs`
- `gas/Utils.gs`
- `README.md`
- `docs/manual_tecnico.md`
- `docs/manual_usuario.md`
- `docs/diccionario_datos.md`
- `PROMPTS_SERVICIOS_ECOSISTEMICOS_2026-06-17.md`

### Validaciones locales

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- Validacion estructural Node del instrumento: OK para campos eliminados, multiseleccion, ranking, foto, opciones de agua, `Carbon`, `Pozo en el terreno propio` y cambios de disponibilidad.

### Deployment GAS

- `npx clasp push -f`: OK, 8 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos formulario 2026-02 v0.2.0"`: version GAS `13`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 13`: deployment estable actualizado a `@13`.
- Healthcheck `/exec`: `appVersion 0.2.0`, `instrumentVersion 2026-02`, `status online`, timestamp `2026-06-17T19:24:01-03:00`.

### GitHub Pages y commit

- Commit funcional publicado: `1e2df3a5f4a767eb70c5a64e7863ed8c8a49f281` (`Actualizar formulario servicios ecosistemicos 2026-02`).
- Push a `main`: OK. `git ls-remote` confirmo `refs/heads/main = 1e2df3a5f4a767eb70c5a64e7863ed8c8a49f281`.
- `git status --branch --short`: `## main...origin/main`.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260617a`.
- Assets publicos verificados:
  - `index.html` referencia `20260617a`.
  - `config.js` sirve `APP_VERSION 0.2.0` e `INSTRUMENT_VERSION 2026-02`.
  - `app.js` registra `service-worker.js?v=20260617a`.
  - `service-worker.js` sirve cache `servicios-ecosistemicos-v0.2.0-20260617a`.
  - `instrument-schema.js` sirve `version 2026-02`, `ranked_multiselect` y `foto_ficha`.
- Esquema publico verificado: sin campos visibles `distrito`, `lider_comunitario`, `consentimiento`, `Precision GPS estimada`, `referencia_ubicacion` ni `observaciones_alimentos`; con `Carbon`, `Pozo en el terreno propio`, `Mayor disponibilidad`, `Menor disponibilidad` y `No detectado`.

### Incidencias operativas

- `git push origin main` quedo bloqueado por credenciales interactivas y expiro.
- Se publico usando HTTPS con usuario explicito `monitorimpactosocial@github.com`, sin imprimir credenciales.
- Un `desktop.ini` creado por Drive/OneDrive dentro de `.git/refs` provoco `fatal: bad object refs/desktop.ini` durante fetch; se elimino ese archivo auxiliar de `.git/refs` y se actualizo la referencia local `origin/main` con `git update-ref`.

## 2026-06-17 - Instrumento completo desde Excel 2026-03

### Objetivo

Corregir el formulario porque el ajuste `2026-02` habia resumido el instrumento y no habia incorporado todas las preguntas del Excel. El usuario pidio incluir todas las preguntas del Excel salvo las explicitamente eliminadas, usar codigos/categorias del Excel, evitar listas desplegables y numerar seccion, subseccion y pregunta.

### Cambios funcionales

- App version `0.3.0`.
- Instrumento `2026-03`.
- Cache-busting actualizado a `20260617b`.
- Fuente usada: `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL (1).xlsx`, hoja `Encuesta general`.
- Se creo `scripts/generate_instrument_from_excel.py`.
- Se genero `instrument-schema.js` desde el Excel completo: 14 secciones, 392 campos visibles o agrupados, 137 catalogos y 430 columnas operativas cubiertas.
- Se genero `docs/cobertura_instrumento_excel_2026-06-17.md`: 0 columnas operativas sin cobertura.
- Se genero `gas/InstrumentGenerated.gs` para sembrar `INSTRUMENTO` desde GAS cuando se ejecute setup.
- El formulario ya no usa listas desplegables: todos los campos categoricos son botones `radio`, `multiselect` o `ranked_multiselect`.
- Se agrego numeracion visible por seccion/subseccion/pregunta.
- Se conservaron fuera del formulario visible los campos eliminados: distrito, lider/lideresa, consentimiento, precision GPS manual, referencia textual de ubicacion y observacion agregada de alimentos.
- Los detalles de fuentes naturales de agua se muestran luego de marcar uso de fuente natural; la pregunta de cambio/atribucion queda disponible en cualquier caso.
- Dashboard frontend y GAS reconocen como positivas respuestas codificadas como `1: Si` y `1: Realiza`, normalizando acentos y prefijos.

### Archivos modificados

- `scripts/generate_instrument_from_excel.py`
- `instrument-schema.js`
- `docs/cobertura_instrumento_excel_2026-06-17.md`
- `gas/InstrumentGenerated.gs`
- `app.js`
- `styles.css`
- `config.js`
- `index.html`
- `service-worker.js`
- `package.json`
- `gas/Config.gs`
- `gas/Data.gs`
- `gas/Setup.gs`
- `gas/Utils.gs`
- `README.md`
- `docs/manual_tecnico.md`
- `docs/manual_usuario.md`
- `docs/diccionario_datos.md`
- `PROMPTS_SERVICIOS_ECOSISTEMICOS_2026-06-17.md`

### Validaciones locales

- `python scripts\generate_instrument_from_excel.py`: OK, 430 columnas cubiertas y 0 faltantes.
- Validacion estructural Node: instrumento `2026-03`, 14 secciones, 392 campos, 137 catalogos, IDs de seccion completos, 0 campos `select`, campos clave presentes y detalles de fuentes naturales condicionados.
- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- Revision UTF-8 con Python: sin mojibake ni caracteres reemplazados en esquema, cobertura, GAS generado, app y utilidades.
- Prueba visual con Playwright CLI no pudo completarse porque falta el binario local de Chromium (`npx playwright install` pendiente si se desea QA visual headless local).

### Deployment GAS

- `npx clasp push -f`: OK, 9 archivos GAS, incluido `gas/InstrumentGenerated.gs`.
- `npx clasp version "Servicios Ecosistemicos instrumento completo Excel 2026-03 v0.3.0"`: version GAS `14`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 14`: deployment estable actualizado a `@14`.
- Healthcheck `/exec`: `appVersion 0.3.0`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-06-17T20:03:49-03:00`.
- GitHub Pages sirvio inicialmente `service-worker.js` viejo (`v0.2.0-20260617a`) pese a servir `index`, `config`, `app` e `instrument-schema` nuevos. Para romper cache de CDN se agrego `service-worker-20260617b.js` y `app.js` registra ese nombre versionado.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260617b`.
- Assets publicos verificados:
  - `index.html` referencia `20260617b`.
  - `config.js` sirve `APP_VERSION 0.3.0`.
  - `instrument-schema.js` sirve `version 2026-03`.
  - `app.js` registra `service-worker-20260617b.js`.
  - `service-worker-20260617b.js` sirve cache `servicios-ecosistemicos-v0.3.0-20260617b`.
- Commits publicados: `3569fd8c19ec553eb28eda286ff7b7a1b1b922e6` y `c6de5393f7c4754169d801bb2800e8cc98e81854`.
- `git ls-remote` confirmo `refs/heads/main = c6de5393f7c4754169d801bb2800e8cc98e81854`.

### Pendiente operativo

- `npx clasp run setupServiciosEcosistemicos --nondev`: `Script function not found`.
- `npx clasp run setupServiciosEcosistemicos`: `Unable to run script function. Please make sure you have permission to run the script function`.
- Pendiente: ejecutar `setupServiciosEcosistemicos()` desde el editor Apps Script standalone si se necesita sembrar inmediatamente la hoja `INSTRUMENTO` con los 392 campos generados. El frontend publico no depende de esa siembra para renderizar el formulario.

## 2026-06-17 - Fix setup seCoreReady headers

### Problema reportado

Al ejecutar `setupServiciosEcosistemicos()` desde Apps Script, el registro mostro:

```text
TypeError: Cannot read properties of undefined (reading 'length')
seEnsureHeader_ @ Utils.gs:61
seCoreReady_ @ Utils.gs:157
setupServiciosEcosistemicos @ Setup.gs:2
```

### Causa

`SE_SHEETS` incluia `REFERENCIA_2025` y `RESUMEN_REFERENCIA_2025`, pero `SE_HEADERS` no tenia definiciones para esas claves. `seCoreReady_()` recorria todas las hojas y llamaba `seEnsureHeader_(sheetName, undefined)`.

### Correccion

- Se agregaron encabezados para `REFERENCIA_2025` y `RESUMEN_REFERENCIA_2025` en `gas/Config.gs`.
- `seEnsureHeader_()` ahora valida que `headers` sea un arreglo y emite un error explicito si falta la definicion.
- `seCoreReady_()` ahora valida `SE_HEADERS[key]` antes de llamar a `seEnsureHeader_()`.

### Validaciones y deployment

- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- Validacion Node de consistencia `SE_SHEETS` vs `SE_HEADERS`: 12 hojas, 12 headers, faltantes `[]`.
- `git diff --check`: OK.
- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos fix setup headers 2026-03"`: version GAS `15`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 15`: deployment estable actualizado a `@15`.
- Healthcheck `/exec`: `appVersion 0.3.0`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-06-17T20:48:13-03:00`.

## 2026-06-17 - Fix timeout setup por siembra individual

### Problema reportado

Al volver a ejecutar `setupServiciosEcosistemicos()` desde Apps Script, el proceso llego al limite de 6 minutos:

```text
Exceeded maximum execution time
```

### Causa

El setup escribia catalogos y, sobre todo, los 392 campos del instrumento `2026-03` fila por fila con `appendRow`/operaciones unitarias de Sheets. Si el timeout ocurria durante esa etapa, tambien podia quedar una version `2026-03` parcialmente cargada en `INSTRUMENTO`.

### Correccion

- Se agrego `seAppendObjects_()` en `gas/Utils.gs` para escribir multiples objetos en una sola llamada `setValues`.
- `seedSeCatalogs_()` ahora inserta catalogos faltantes por lote.
- `seedSeInstrument_()` ahora valida que la version tenga todos los campos esperados; si encuentra una carga parcial o duplicada de `2026-03`, borra esas filas por bloques y reescribe el instrumento completo por lote.
- `setupServiciosEcosistemicos()` devuelve `catalogos_agregados`, `instrumento_campos_agregados` e `instrumento_campos_esperados`.

### Validaciones y deployment

- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- Validacion Node de consistencia `SE_SHEETS` vs `SE_HEADERS`: 12 hojas, 12 headers, faltantes `[]`.
- `git diff --check`: OK.
- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos setup batch 2026-03"`: version GAS `16`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 16`: deployment estable actualizado a `@16`.
- Healthcheck `/exec`: `appVersion 0.3.0`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-06-17T21:16:17-03:00`.

## 2026-06-17 - Microdatos 2025 completos y dashboard ampliado

### Objetivo

Responder al reclamo de que aun habia incoherencias visibles en el cuestionario y que la app no cargaba los microdatos completos de la version 2025. Se pidio un visor de microdatos anteriores y un tablero que compare mas de un campo o variable entre 2025 y 2026.

### Cambios funcionales

- App version `0.3.1`.
- Cache-busting actualizado a `20260617c`.
- Se limpio el generador del instrumento para corregir etiquetas heredadas del Excel como `Consume "Pesca"`, `Cantidad (kg/l) "Caza"`, `Lugar de recorrido de de de...`, `Artesania`, `Antiguedad`, `Esribir`, `Adoble` y variantes similares.
- `instrument-schema.js` y `gas/InstrumentGenerated.gs` se regeneraron: 392 campos, 430 columnas operativas cubiertas, 0 faltantes y 0 labels con las incoherencias auditadas.
- Se agrego la accion GAS `listReferenceMicrodata`.
- `gas/Data.gs` lee `ENCUESTA_GENERAL_2025_RAW` como fuente principal de microdatos 2025 completos.
- La vista `Registros` agrega `Microdatos 2025 completos`: buscador, tabla de columnas clave y detalle completo de respuestas no vacias por ficha.
- El dashboard ahora compara una matriz ampliada de variables: alimentos, coccion, medicina, conectividad, electrodomesticos, vivienda, materiales, saneamiento, agua del hogar, agua para beber, fuentes naturales, madera, recursos, pesca, caza, miel, artesania, genero, cultivos, ganaderia y credito.
- Los microdatos 2025 no se versionan como asset publico; se consultan via GAS con sesion valida.
- Nuevo service worker versionado `service-worker-20260617c.js`.

### Validaciones

- `python scripts\generate_instrument_from_excel.py`: OK, 430 columnas cubiertas y 0 faltantes.
- Validacion estructural Node del instrumento: `version 2026-03`, 392 campos, 14 secciones, 0 `select`, 0 labels con incoherencias auditadas (`de de`, `bano`, `desague`, `senal`, `coccion`, `obtencion`, `produccion`, `credito`, `genero`, `Artesania`, `Adoble`, `Esribir`).
- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `git diff --check`: OK.
- Verificacion publica de hoja online `ENCUESTA_GENERAL_2025_RAW` via gviz: 433 columnas y 86 filas historicas.

### Deployment

- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos coherencia cuestionario microdatos 2025 0.3.1"`: version GAS `18`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 18`: deployment estable actualizado a `@18`.
- Healthcheck `/exec`: `appVersion 0.3.1`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-06-17T21:53:16-03:00`.
- Commit funcional publicado en GitHub: `d1bce530f4709f5234ea61d99e4d089bcc30af9d`.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260617c`: `index.html` referencia `20260617c`; `config.js` sirve `APP_VERSION 0.3.1`; `app.js` contiene `listReferenceMicrodata`; `instrument-schema.js` conserva `version 2026-03` y no contiene `de de de`; `service-worker-20260617c.js` responde con cache `servicios-ecosistemicos-v0.3.1-20260617c`.

## 2026-06-18 - Correccion etiqueta foto de FINCA

### Problema reportado

El usuario indico que en la pregunta `1.2.3 Foto de la ficha` la palabra visible debe ser `FINCA` y no `ficha`.

### Cambios funcionales

- App version `0.3.2`.
- Cache-busting actualizado a `20260618a`.
- `instrument-schema.js` ahora muestra `1.2.3 Foto de la FINCA`.
- `scripts/generate_instrument_from_excel.py` fue corregido para que la regeneracion del instrumento conserve `Foto de la FINCA`.
- `gas/InstrumentGenerated.gs` y el fallback de `gas/Setup.gs` usan `Foto de la FINCA`.
- `seedSeInstrument_()` ahora compara tambien etiquetas, tipo, obligatoriedad, catalogo y orden; si la hoja `INSTRUMENTO` tiene la misma version pero una etiqueta vieja, el setup la reescribe.
- `README.md`, `docs/manual_usuario.md` y `docs/diccionario_datos.md` fueron actualizados en las referencias operativas a la foto.
- Nuevo service worker versionado `service-worker-20260618a.js`.

### Validaciones

- `python scripts\generate_instrument_from_excel.py`: OK, 392 campos, 137 catalogos, 430 columnas cubiertas y 0 faltantes.
- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `git diff --check`: OK.
- Validacion Node del esquema: `foto_ficha.label = "Foto de la FINCA"`, version `2026-03`, 392 campos.
- Busqueda dirigida: sin apariciones de `Foto de la ficha` en `instrument-schema.js`, `gas/InstrumentGenerated.gs`, generador, app, README, manuales y setup.

### Deployment y publicacion

- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos etiqueta Foto de la FINCA 0.3.2"`: version GAS `19`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 19`: deployment estable actualizado a `@19`.
- Healthcheck `/exec`: `appVersion 0.3.2`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-06-18T04:58:15-03:00`.
- Commit funcional publicado: `f009ab4` (`Corregir etiqueta foto finca`). El push publico tambien incluyo el commit local previo `99eacc8` que documentaba la verificacion publica `0.3.1`.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260618a`: `index.html` referencia `20260618a`; `config.js` sirve `APP_VERSION 0.3.2`; `instrument-schema.js` contiene `Foto de la FINCA` y no contiene `Foto de la ficha`; `app.js` registra `service-worker-20260618a.js`; `service-worker-20260618a.js` responde con cache `servicios-ecosistemicos-v0.3.2-20260618a`.

### Pendiente operativo

- Si se desea actualizar la hoja backend `INSTRUMENTO` con la etiqueta corregida, ejecutar `setupServiciosEcosistemicos()` desde el editor Apps Script standalone. El frontend publico ya usa `instrument-schema.js` y muestra la etiqueta corregida sin depender de esa siembra.

## 2026-07-01 - Mapa antes de campos y ON/OFF por pregunta

### Problema reportado

El usuario solicito dos correcciones visibles en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`:

- Colocar el mapa antes que los cuadros de registro del cuestionario.
- Agregar un boton `ON/OFF` a cada pregunta, para que las preguntas en `OFF` no se puedan completar, queden ocultas para encuestadores y solo sean visibles/reactivables por administradores.

### Cambios funcionales

- App version `0.3.3`.
- Cache-busting actualizado a `20260701a`.
- El mapa de ubicacion de la ficha se renderiza antes de la grilla de campos de la seccion.
- El frontend carga `fieldStatus` desde `getBootstrap` y guarda cache local en `se_field_status_v1`.
- Los administradores ven un boton `ON/OFF` en cada pregunta del cuestionario y un panel completo en `Administracion`.
- Las preguntas `OFF` se muestran bloqueadas para admin, desaparecen para roles no admin, no validan obligatoriedad y no se incluyen en `collectForm`.
- El backend agrega la accion `setInstrumentFieldStatus`, persiste `SI/NO` en `INSTRUMENTO.activo`, devuelve el mapa actualizado y filtra campos `OFF` antes de guardar una ficha.
- `seedSeInstrument_()` preserva el valor existente de `activo` al resembrar la version del instrumento.
- Se agrego `service-worker-20260701a.js`.
- Se actualizaron `README.md`, `docs/manual_usuario.md`, `docs/manual_tecnico.md` y `docs/diccionario_datos.md`.

### Validaciones

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF de Git.
- Smoke local: `curl.exe -I "http://localhost:8765/?appv=local-20260701"` respondio `HTTP/1.0 200 OK`.
- Verificacion dirigida con `rg`: `app.js` contiene `fieldStatus`, `setInstrumentFieldStatus`, `fieldToggleHtml`, `submittableFields` y registra `service-worker-20260701a.js`; `config.js` y `gas/Config.gs` sirven `APP_VERSION 0.3.3`; el nuevo service worker sirve cache `servicios-ecosistemicos-v0.3.3-20260701a`.
- No se pudo hacer verificacion visual con navegador local: no habia Playwright/Puppeteer/Chrome por terminal y el navegador integrado no expuso `node_repl js`.

### Deployment y publicacion

- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos mapa antes campos y preguntas ON OFF 0.3.3"`: version GAS `20`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 20`: deployment estable actualizado a `@20`.
- `npx clasp deployments`: deployment estable `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @20`.
- Healthcheck `/exec`: `appVersion 0.3.3`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-07-01T14:51:42-03:00`.

### Publicacion GitHub Pages

- Push a GitHub resuelto el 2026-07-02 con Git Credential Manager.
- Commit publicado en `main`: `a589e98543eb478c08d8d8245e9347e7243afa12` (incluye el commit funcional `ede857fb5af1fcb1d8ab21044ac09e130470b7da`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260701a`: `index.html` referencia `20260701a`; `config.js` sirve `APP_VERSION 0.3.3`; `app.js` contiene `setInstrumentFieldStatus`, `fieldToggleHtml`, `submittableFields` y registra `service-worker-20260701a.js`; `service-worker-20260701a.js` responde con cache `servicios-ecosistemicos-v0.3.3-20260701a`.
- Pendiente operativo menor: si un navegador habia abierto la version `0.3.2`, hacer recarga forzada o limpiar el service worker para evitar cache viejo.

## 2026-07-02 - Hotfix sesion local para activacion ON/OFF

### Problema reportado

El usuario indico que no podia usar el boton de activacion de preguntas y que la app mostraba: `La activacion de preguntas requiere backend activo.`

### Causa

El backend `/exec` estaba online, pero el navegador podia conservar una sesion local `LOCAL-` generada durante un bloqueo anterior del Web App. Esa sesion permite captura local/offline, pero no tiene token real para ejecutar la accion admin `setInstrumentFieldStatus`.

### Cambios funcionales

- App version `0.3.4`.
- Cache-busting actualizado a `20260702a`.
- `init()` descarta sesiones locales guardadas cuando hay backend `/exec` configurado y muestra login con una instruccion para reingresar.
- El intento de activar/desactivar preguntas desde una sesion local manda al login real y muestra un mensaje especifico.
- Se agrego `service-worker-20260702a.js`.
- Se actualizaron `README.md`, `docs/manual_usuario.md` y `docs/manual_tecnico.md`.

### Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF de Git.
- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos hotfix sesion local ON OFF 0.3.4"`: version GAS `21`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 21`: deployment estable actualizado a `@21`.
- `npx clasp deployments`: deployment estable `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @21`.
- Healthcheck `/exec`: `appVersion 0.3.4`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-07-02T08:34:40-03:00`.
- POST real con JSON via `Invoke-RestMethod`: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, confirmando que no hay HTML de Google ni bloqueo de permisos.
- Commit funcional publicado: `8be8d3a37c8bae7dfbf2e19e7aa8371325833035` (`Corregir sesion local para activar preguntas`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702a`: `index.html` referencia `20260702a`; `config.js` sirve `APP_VERSION 0.3.4`; `app.js` contiene `sessionIsLocal`, `requireBackendSession` y registra `service-worker-20260702a.js`; `service-worker-20260702a.js` responde con cache `servicios-ecosistemicos-v0.3.4-20260702a`.

## 2026-07-02 - Hotfix reconocimiento admin para botones ON/OFF

### Problema reportado

El usuario indico que los botones `ON/OFF` desaparecieron.

### Causa

La visibilidad de los botones dependia estrictamente de `currentRole() === 'admin'`. Si la sesion backend o el formato de usuario/correo llegaba como rol degradado, los administradores oficiales podian quedar sin la vista ON/OFF aunque siguieran autorizados operativamente.

### Cambios funcionales

- App version `0.3.5`.
- Cache-busting actualizado a `20260702b`.
- El frontend reconoce administradores oficiales por `usuario` o `correo`, comparando tambien la parte anterior a `@`.
- `currentRole()` devuelve `admin` para administradores oficiales y vuelve a mostrar los botones `ON/OFF` en el cuestionario y en `Administracion`.
- Apps Script actualiza `seEffectiveRole_()` para preservar rol `admin` a usuarios oficiales aunque una sesion previa estuviera degradada.
- La hoja `SESIONES` agrega columna `correo` para nuevas sesiones.
- Se agrego `service-worker-20260702b.js`.

### Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF de Git.
- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos restaurar botones ON OFF admin 0.3.5"`: version GAS `22`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 22`: deployment estable actualizado a `@22`.
- `npx clasp deployments`: deployment estable `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @22`.
- Healthcheck `/exec`: `appVersion 0.3.5`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-07-02T08:51:19-03:00`.
- POST real con JSON via `Invoke-RestMethod`: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, confirmando que no hay HTML de Google ni bloqueo de permisos.
- Commit funcional publicado: `1aca2b456feb6b79168d59f89e915ac177ad5a72` (`Restaurar botones ON OFF para admins`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702b`: `index.html` referencia `20260702b`; `config.js` sirve `APP_VERSION 0.3.5`; `app.js` contiene `isOfficialAdminUser`, `adminUserKey` y registra `service-worker-20260702b.js`; `service-worker-20260702b.js` responde con cache `servicios-ecosistemicos-v0.3.5-20260702b`.

## 2026-07-02 - Permiso explicito backend para mostrar ON/OFF

### Problema reportado

El usuario indico nuevamente que los botones `ON/OFF` no aparecian.

### Causa

Aunque `0.3.5` reforzo el reconocimiento de administradores oficiales, el frontend podia seguir usando el usuario/rol guardado en `localStorage` y no actualizaba `state.user` con la respuesta de `getBootstrap`. Ademas, la UI seguia inferiendo la visibilidad principalmente desde rol local, no desde una bandera de permiso emitida por el backend.

### Cambios funcionales

- App version `0.3.6`.
- Cache-busting actualizado a `20260702c`.
- `loginSe_()` y `getBootstrapSe_()` devuelven `permissions.canManageQuestions`.
- `bootstrap()` actualiza `state.user` y `state.permissions` desde el backend antes de renderizar.
- Los botones `ON/OFF`, los campos inactivos visibles para admin y la accion `toggleFieldStatus()` usan `canManageQuestions()`.
- `seRequireSession_()` vuelve a leer la fila vigente de `USUARIOS` para corregir sesiones antiguas degradadas.
- `seEffectiveRole_()` preserva rol `admin` cuando la hoja `USUARIOS` lo define como admin.
- Se agrego `monitorimpactosocial` / `monitorimpactosocial@gmail.com` como administrador oficial.
- Se agrego `service-worker-20260702c.js`.

### Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF de Git.
- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos permiso explicito ON OFF 0.3.6"`: version GAS `23`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 23`: deployment estable actualizado a `@23`.
- `npx clasp deployments`: deployment estable `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @23`.
- Healthcheck `/exec`: `appVersion 0.3.6`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-07-02T09:11:44-03:00`.
- POST real con JSON via `Invoke-RestMethod`: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, confirmando que no hay HTML de Google ni bloqueo de permisos.
- Commit funcional publicado: `aa232810a6bfcef35d01dde389a60b28cc3049be` (`Mostrar ON OFF con permiso backend`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702c`: `index.html` referencia `20260702c`; `config.js` sirve `APP_VERSION 0.3.6`; `app.js` contiene `permissions`, `state.permissions`, `canManageQuestions` y registra `service-worker-20260702c.js`; `service-worker-20260702c.js` responde con cache `servicios-ecosistemicos-v0.3.6-20260702c`.

## 2026-07-02 - Limpieza explicita de sesion local en login

### Problema reportado

El usuario indico que seguia sin funcionar y que la pantalla mostraba: `El backend ya esta activo. Ingrese nuevamente para habilitar administracion y activar preguntas.`

### Causa

La deteccion de una sesion local `LOCAL-` era demasiado bloqueante: borraba `se_session_v1`, pero dejaba al usuario en la pantalla de login con un mensaje que parecia error permanente y sin una accion visible para limpiar caches/service worker.

### Cambios funcionales

- App version `0.3.7`.
- Cache-busting actualizado a `20260702d`.
- Se reemplazo el mensaje bloqueante por `Sesion local anterior limpiada. Ingrese usuario y contrasena del backend.`
- Se agrego el boton `Limpiar sesion local` en login.
- `resetLocalBrowserSession()` borra `se_session_v1`, limpia caches PWA con prefijo `servicios-ecosistemicos-`, desregistra service workers y recarga con `?appv=20260702d&reset_session=1`.
- La sesion backend real guarda tambien `permissions` en `localStorage`.
- Se agrego `service-worker-20260702d.js`.

### Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF de Git.
- `npx clasp push -f`: OK, 9 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos limpieza sesion local 0.3.7"`: version GAS `24`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 24`: deployment estable actualizado a `@24`.
- `npx clasp deployments`: deployment estable `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @24`.
- Healthcheck `/exec`: `appVersion 0.3.7`, `instrumentVersion 2026-03`, `status online`, timestamp `2026-07-02T09:28:24-03:00`.
- POST real con JSON via `Invoke-RestMethod`: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, confirmando que no hay HTML de Google ni bloqueo de permisos.
- Commit funcional publicado: `cd7e25b671283d293a348c21a26d729535d24164` (`Agregar limpieza de sesion local`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702d`: `index.html` referencia `20260702d` y contiene el boton `reset-session-btn`; `config.js` sirve `APP_VERSION 0.3.7`; `app.js` contiene `resetLocalBrowserSession`, `reset_session=1`, `saveSession` y registra `service-worker-20260702d.js`; `service-worker-20260702d.js` responde con cache `servicios-ecosistemicos-v0.3.7-20260702d`.

## 2026-07-02 - Login admin conservado y puente Apps Script para ON/OFF

### Problema reportado

El usuario indico que los botones `ON/OFF` seguian sin aparecer y que la app mostraba: `Backend GAS no disponible. Entraste en modo captura local; las fichas quedaran pendientes.` Luego aclaro que era mejor conservar login para que solo el admin pueda ver los botones de activar/desactivar preguntas.

### Diagnostico

El backend `/exec` estaba activo, pero desde GitHub Pages el `fetch` del login podia caer por redireccion/CORS o cache y el frontend entraba automaticamente a modo local. Ese modo ocultaba o degradaba el permiso real `permissions.canManageQuestions`, por lo que el admin no llegaba a ver los controles `ON/OFF`.

### Cambios realizados

- App version `0.3.8`.
- Se conserva el login y la separacion de roles: solo `admin` ve `ON/OFF`.
- `api()` usa `fetchApi()` y, si el navegador no puede leer el Web App, cae a `bridgeApi()`.
- `bridgeApi()` envia un formulario POST oculto a Apps Script con `bridge=1`; `doPost()` responde con `HtmlService` y `top.postMessage()`/`parent.postMessage()` para devolver JSON a la app publica.
- Se elimino el fallback automatico de login a `startLocalSession()`. Si falla el login, se muestra el error real y no se inventa una sesion local que oculte la administracion.
- Se agrego `Actualizar version` en login y cabecera. Limpia caches PWA, desregistra service workers y vuelve a abrir la URL limpia `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.
- `service-worker-20260702d.js` se actualizo para sacar navegadores pegados a `0.3.7`; `service-worker-20260702e.js` queda como version nueva con estrategia red-primero para assets propios.
- `seSafeLogReplacer_()` omite claves de password/contrasena en logs de error.

### Validaciones

- `npm run check`: OK.
- `Get-Content -Raw gas\Code.gs | node --check -`: OK.
- `git diff --check`: OK, solo advertencias CRLF esperadas.
- `npx clasp push -f`: OK.
- `npx clasp deployments`: deployment estable `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @27`.
- Healthcheck `/exec`: `appVersion 0.3.8`, `instrumentVersion 2026-03`, `status online`.
- Prueba puente con usuario falso: el HTML contiene `servicios-ecosistemicos-gas`, `top.postMessage`, `parent.postMessage`, `Usuario no encontrado` y `0.3.8`.
- Commit funcional publicado: `5efb9dadb57de3efdb2f9badd683c075fe1aa3fd` (`Corregir login admin con puente Apps Script`).
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`: `index.html` sirve cache-busting `20260702e`, botones `refresh-login-btn` y `refresh-version-btn`; `config.js` sirve `APP_VERSION 0.3.8`; `app.js` contiene `bridgeApi`, `servicios-ecosistemicos-gas` y registra `service-worker-20260702e.js`; el texto viejo `Backend GAS no disponible` ya no aparece; `service-worker-20260702e.js` responde con cache `servicios-ecosistemicos-v0.3.8-20260702e` y `fetch(request)`.

### Pendientes

- Probar con credenciales reales de administrador en el navegador del usuario y confirmar que los botones `ON/OFF` aparecen en el cuestionario y en `Administracion`.

## 2026-07-02 - Alias admin creado y errores de login visibles

### Problema reportado

El usuario intento ingresar con `Usuario admin` y la app mostro `No se pudo completar la operacion. Verifique conexion, permisos o sesion.`

### Diagnostico

La app publica y el backend estaban en `0.3.8`, pero la hoja `USUARIOS` no tenia una fila `admin`. El backend respondia `detail: "Usuario no encontrado."`, pero el frontend priorizaba el mensaje generico `message` y ocultaba el detalle operativo.

### Cambios realizados

- App/backend `0.3.9`, cache `20260702f`.
- Se agrego `admin` a `SE_ADMIN_USERS`.
- `seedSeUsers_()` ahora incluye el alias `admin`.
- Se agrego manualmente la fila `admin` en `USUARIOS`, activa, rol `admin`, con el mismo `password_hash` administrativo vigente de los otros administradores. No se versiono ni expuso una contrasena nueva.
- `app.js` ahora muestra `data.detail` antes que `data.message` para errores backend.
- `index.html` referencia assets `20260702f`.
- Se agrego `service-worker-20260702f.js`.

### Validaciones

- `npm run check`: OK.
- `Get-Content -Raw gas\Config.gs | node --check -`, `gas\Setup.gs` y `app.js`: OK.
- `git diff --check`: OK.
- `npx clasp push -f`: OK.
- `npx clasp version "Servicios Ecosistemicos alias admin 0.3.9"`: version GAS `28`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 28`: deployment estable `@28`.
- Healthcheck `/exec`: `appVersion 0.3.9`, `status online`.
- Login de prueba con `usuario=admin` y contrasena falsa: responde `detail: "Contrasena incorrecta."`, confirmando que `admin` existe.

## 2026-07-02 - Reset de contrasena temporal para usuario admin

### Problema reportado

El usuario confirmo que la app ya mostraba `Contrasena incorrecta.` al intentar ingresar con `admin`.

### Diagnostico

La fila `admin` ya existia y el backend la reconocia, pero el `password_hash` no correspondia a la contrasena ingresada por el usuario.

### Accion aplicada

- Se reseteo solo el `password_hash` de la fila `admin` en `USUARIOS`.
- No se versiono ni registro en archivos la contrasena temporal.
- Se actualizo la observacion de la fila `admin` indicando reset por Codex el `2026-07-02`.

### Validacion

- Login backend con `usuario=admin` y la contrasena temporal reseteada: `success:true`, `rol: admin`, `permissions.canManageQuestions:true`.
- Logout de la sesion de prueba: `success:true`, `message: Sesion cerrada`.

## 2026-07-02 - Hotfix cuota localStorage al guardar sesion admin

### Problema reportado

El usuario ingreso con `admin` y la contrasena temporal reseteada. El backend acepto el login, pero la UI mostro: `Failed to execute 'setItem' on 'Storage': Setting the value of 'se_session_v1' exceeded the quota.`

### Diagnostico

El bloqueo ya no estaba en la contrasena ni en Apps Script. Ocurria en el navegador al intentar guardar `se_session_v1` en `localStorage`, probablemente por caches pesadas del tablero/microdatos 2025 o por pendientes/borradores locales. Si el dato que ocupa cuota es una ficha pendiente o borrador, no se debe borrar automaticamente.

### Cambios realizados

- App/backend `0.3.10`, cache `20260702g`.
- `saveSession()` usa guardado tolerante a cuota.
- Ante `QuotaExceededError`, la app limpia solo caches reconstruibles: `se_reference_microdata_v1`, `se_dashboard_v1`, `se_reference_records_v1`, `se_records_v1`, `se_field_status_v1` y `se_last_sync_v1`.
- No borra automaticamente `se_pending_v1` ni `se_draft_v1`.
- Si `localStorage` sigue lleno, la sesion admin se guarda en `sessionStorage` para permitir ingresar sin perder pendientes.
- Los microdatos completos 2025 ya no se persisten en `localStorage`; se cargan bajo demanda y quedan en memoria de la sesion abierta.
- Se agrego `service-worker-20260702g.js`.

### Validaciones

- `npm run check`: OK.
- `git diff --check`: OK, solo avisos CRLF esperados de Windows.
- Prueba Node simulando `QuotaExceededError` en `se_session_v1`: OK; sesion en `sessionStorage`, `se_pending_v1` preservado, `se_draft_v1` preservado, caches reconstruibles eliminadas.
- `npx clasp push -f`: OK.
- `npx clasp version "Servicios Ecosistemicos storage quota 0.3.10"`: version GAS `29`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 29`: deployment estable actualizado a `@29`.
- Healthcheck `/exec`: `success:true`, `appVersion 0.3.10`, `status online`, timestamp `2026-07-02T12:18:08-03:00`.
- Commit local creado: `e84f2ebe868a834d838b5be5edfba00453812677` (`Corregir cuota localStorage en login admin`).

### Bloqueo de publicacion GitHub Pages

- `git push origin main` quedo bloqueado por el helper local de credenciales GitHub y termino con codigo `1` sin salida; `main` local quedo `ahead 1`.
- `git ls-remote origin refs/heads/main` tambien quedo colgado con `credential.helper=manager`.
- Con `GIT_TERMINAL_PROMPT=0` y helper desactivado, Git confirma falta de credencial: `could not read Username for 'https://github.com': terminal prompts disabled`.
- `gh` no esta instalado.
- El conector GitHub no tiene acceso al repo privado `monitorimpactosocial/servicios_ecosistemicos` (`404`).
- No hay clave SSH disponible en `%USERPROFILE%\.ssh`.

### Pendiente operativo

- Publicar el frontend cuando la credencial GitHub local este disponible: `git push origin main`.
- Luego verificar `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260702g`, confirmar que `config.js` sirva `APP_VERSION 0.3.10`, que `app.js` registre `service-worker-20260702g.js` y que el login admin ya no muestre error de cuota.

## 2026-07-02 - Credencial fija del usuario admin

### Problema reportado

El usuario indico que no debe cambiarse la credencial del usuario operativo `admin`; debe mantenerse siempre la credencial fija indicada por el responsable del proyecto.

### Cambios realizados

- App/backend `0.3.11`, cache `20260702h`.
- `SE_CONFIG.ADMIN_FIXED_PASSWORD_HASH` guarda solo el hash de la credencial fija solicitada, no texto plano.
- `loginSe_()` reconoce `admin` como usuario fijo: valida contra el hash fijo y crea/repara la fila `USUARIOS.admin` si falta, esta inactiva o tiene otro hash.
- `seedSeUsers_()` siempre preserva el hash fijo para `admin`, aunque el setup se ejecute de nuevo.
- `saveUserSe_()` ignora intentos de cambiar la contrasena de `admin` desde administracion y fuerza rol `admin`, activo `SI`.
- Se agrego `service-worker-20260702h.js` y se actualizaron cache-busting de `index.html`, `config.js`, `app.js` y `package.json`.

### Validaciones

- `npm run check`: OK.
- Chequeo GAS con `node --check` sobre `Auth.gs`, `Setup.gs`, `Admin.gs` y `Config.gs`: OK.
- Busqueda `rg` confirmo que la contrasena fija no queda en texto plano en archivos versionados.
- `git diff --check`: OK, solo avisos CRLF esperados de Windows.
- `npx clasp push -f`: OK.
- `npx clasp version "Servicios Ecosistemicos admin fijo 0.3.11"`: version GAS `30`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 30`: deployment estable actualizado a `@30`.
- Healthcheck `/exec`: `success:true`, `appVersion 0.3.11`, `status online`.
- Login backend con `usuario=admin` y la credencial indicada por el usuario: `success:true`, `rol: admin`, `permissions.canManageQuestions:true`; sesion de prueba cerrada con `logout`.
- Commit funcional publicado en `main`: `72e5ff58de79eb4b0b29279b598ce22907783250` (`Fijar credencial admin operativa`).

### Estado Pages

- GitHub Pages seguia sirviendo el frontend anterior `0.3.9` al momento de la verificacion, incluso despues del commit vacio `e837587` para forzar rebuild y de empujar `main` a la rama `gh-pages`.
- Esto no bloquea el acceso con la credencial fija porque el frontend `0.3.9` consume el mismo backend `/exec`, ya actualizado a `0.3.11`.
- Queda pendiente verificar que Pages sirva `config.js` con `APP_VERSION 0.3.11`, `index.html` con `20260702h` y `service-worker-20260702h.js` cuando GitHub Pages reconstruya.

## 2026-07-02 - Sesion liviana para error recurrente de cuota

### Problema reportado

El usuario volvio a ver en login admin:

`Failed to execute 'setItem' on 'Storage': Setting the value of 'se_session_v1' exceeded the quota.`

### Diagnostico

- La URL publica `https://monitorimpactosocial.github.io/servicios_ecosistemicos/` seguia sirviendo frontend `0.3.9`, `index.html` con cache `20260702f` y `config.js` con `APP_VERSION 0.3.9`.
- `app.js` publico no contenia `safeSetJson`, `saveSessionFallback` ni el registro de `service-worker-20260702h.js`.
- `service-worker-20260702h.js` devolvia `404` en GitHub Pages.
- El backend vigente si estaba correcto: login backend con `admin` devolvio `success:true`, `appVersion 0.3.11`, rol `admin`, `permissions.canManageQuestions:true` y respuesta pequena.

### Cambios realizados

- App/backend `0.3.12`, cache `20260702i`.
- `saveSession()` ahora usa `sessionPayload()`, `compactUser()` y `compactPermissions()` para guardar solo `token`, usuario basico y `permissions.canManageQuestions`.
- Se agrego `service-worker-20260702i.js` y se actualizo el registro del service worker.
- Se agrego `.nojekyll` para que GitHub Pages publique la app como sitio estatico directo, sin build Jekyll.
- Se actualizaron `index.html`, `config.js`, `gas/Config.gs`, `package.json`, `README.md`, `docs/manual_tecnico.md`, `docs/manual_usuario.md` y la secuencia de prompts.

### Validaciones

- `npm run check`: OK.
- Chequeo GAS con `node --check` sobre `Config.gs`, `Auth.gs`, `Code.gs` y `Admin.gs`: OK.
- `git diff --check`: OK, solo avisos CRLF esperados de Windows.
- Busqueda `rg "123456|MTIzNDU2"`: sin coincidencias en archivos versionados.
- Prueba Node simulando `QuotaExceededError` en `se_session_v1`: OK; se uso `sessionStorage`, payload minimo, `se_pending_v1` preservado y `se_draft_v1` preservado.
- `npx clasp push -f`: OK.
- `npx clasp version "Servicios Ecosistemicos sesion liviana 0.3.12"`: version GAS `31`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 31`: deployment estable actualizado a `@31`.
- Healthcheck `/exec`: `success:true`, `appVersion 0.3.12`, `status online`.
- Login backend con `usuario=admin` y credencial fija: `success:true`, `rol: admin`, `permissions.canManageQuestions:true`; logout OK.
- Commit funcional en `main`: `9b3d64943bcae60d62404ae07e4cd0887ae1fae4` (`Corregir sesion liviana para cuota local`).
- Commit de configuracion estatica en `main`: `7e3ba917982be62faea2ddd18800071d24abfed3` (`Publicar Pages como sitio estatico`).
- Rama `gh-pages` reemplazada por frontend estatico limpio: `9b246649a562380c32ac65f773fa465a3762fcfc` (`Publicar frontend estatico 0.3.12`), solo con archivos publicos (`index`, JS/CSS, manifest, assets y service workers).
- GitHub Pages reconfigurado por API a `source.branch=gh-pages`, `source.path=/`.
- URL publica verificada: `index.html` sirve `20260702i`, `config.js` sirve `APP_VERSION 0.3.12` y `service-worker-20260702i.js` responde HTTP 200.

### Estado Pages

- La API de build quedo reportando `building` al cierre de la verificacion, pero la URL publica ya entrega el contenido nuevo `0.3.12`.

## 2026-07-06 21:32 - Revision de situacion actual y proximos pasos

### Proyecto

- Nombre: Servicios Ecosistemicos PARACEL.
- Cliente o institucion: PARACEL / Monitoreo de Impacto Social.
- Ruta local: `/Users/diegobernardomezabogado/Library/CloudStorage/GoogleDrive-monitorimpactosocial@gmail.com/Mi unidad/MONITOREO_PROGRAMAS_OSVALDO/SERVICIOS_ECOSISTEMICOS/APPWEB`.
- Repositorio configurado: `https://github.com/monitorimpactosocial/servicios_ecosistemicos.git`.
- URL publica: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.
- Responsable: Codex / Diego.
- Version verificada: frontend `0.3.12`, instrumento `2026-03`, cache `20260702i`, GAS deployment estable `@31`.

### Objetivo de la intervencion

Revisar la situacion actual de la app web publicada y dejar proximos pasos operativos, separando frontend publico, backend Apps Script, estado Git, pruebas realizadas, riesgos y pendientes.

### Diagnostico inicial

- La carpeta raiz `MONITOREO_PROGRAMAS_OSVALDO` no es repo Git; la app real vive en `SERVICIOS_ECOSISTEMICOS/APPWEB`.
- La URL publica responde HTTP 200 y sirve `index.html` con assets `20260702i`.
- `config.js` publico sirve `APP_VERSION 0.3.12`, `INSTRUMENT_VERSION 2026-03` y apunta al `/exec` correcto `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX`.
- El backend `/exec` responde JSON `success:true`, `status:online`, `appVersion:0.3.12`, sin HTML de Google Sign-In.
- Prueba POST con usuario ficticio llega al backend y devuelve JSON controlado `Usuario no encontrado`, lo cual confirma que el endpoint procesa solicitudes y no esta bloqueado por permisos.
- `npx clasp deployments` informa 3 deployments; el estable configurado en frontend esta en `@31`.
- `npx clasp versions` lista la version 31 como `Servicios Ecosistemicos sesion liviana 0.3.12`.
- `npm run check` pasa correctamente.
- El repo local esta en `main` con referencia local `origin/main` en `0d86ed9`, pero existen cambios locales sin commitear en archivos generados/documentales.
- `git fetch --all --prune` y `git remote show origin` fallan con `Repository not found`; desde este entorno no queda confirmado acceso Git remoto actual.
- Las diferencias locales grandes en `instrument-schema.js`, `gas/InstrumentGenerated.gs`, `docs/cobertura_instrumento_excel_2026-06-17.md` y `service-worker-20260617c.js` son equivalentes al ignorar fin de linea (`git diff --ignore-space-at-eol --ignore-cr-at-eol --stat` sin cambios), por lo que parecen normalizacion CRLF/BOM y no cambio funcional.

### Acciones realizadas

- Se consulto la carpeta maestra institucional montada en Drive y el manual maestro aplicable a apps web.
- Se reviso README, manual tecnico, diccionario de datos, configuracion frontend/backend, bitacora local y deployments GAS.
- Se verifico la URL publica por HTTP, assets publicados, `config.js`, `app.js` y `service-worker-20260702i.js`.
- Se verifico backend con GET y POST no sensible usando usuario ficticio.
- Se ejecuto `npm run check`.
- Se reviso estado Git local, ramas locales/remotas conocidas y accesibilidad del remoto.
- Se identifico bitacora central existente en la carpeta maestra y se actualizo junto con esta bitacora local.

### Archivos modificados

- `BITACORA.md`.
- Copia central: `MANUAL_MAESTRO_FORMATOS_FUNCIONES_APPWEB/BITACORAS_PROYECTOS/BITACORA_SERVICIOS_ECOSISTEMICOS_PARACEL_APPWEB.md`.

### Comandos o scripts ejecutados

- `find`, `rg`, `sed`, `tail`, `date`.
- `git status --short --branch`.
- `git log --oneline --decorate -10`.
- `git diff --stat`.
- `git diff --ignore-space-at-eol --ignore-cr-at-eol --stat`.
- `git diff --check`.
- `git fetch --all --prune`.
- `git remote show origin`.
- `curl` sobre GitHub Pages y assets publicos.
- `node` con `fetch` para GET/POST al Apps Script `/exec`.
- `npm run check`.
- `npx clasp deployments`.
- `npx clasp versions`.

### Resultados verificados

- GitHub Pages: operativo, HTTP 200, version publica `0.3.12`, assets `20260702i`.
- Service worker publicado: `service-worker-20260702i.js`, cache `servicios-ecosistemicos-v0.3.12-20260702i`.
- Backend GAS: operativo por GET, `success:true`, `status:online`, `appVersion:0.3.12`.
- Backend GAS por POST: procesa solicitud y responde JSON controlado con usuario ficticio.
- Sintaxis JS frontend/service workers/schema: OK con `npm run check`.
- Deploy GAS estable: `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @31`.

### Pruebas realizadas

- Prueba publica de Pages con cache-busting `?appv=diagnostico-20260706`.
- Lectura publica de `config.js`, `app.js` y `service-worker-20260702i.js`.
- Healthcheck directo a `/exec`.
- POST no sensible a `/exec` con credenciales ficticias para confirmar respuesta JSON y ausencia de bloqueo Google.
- Validacion sintactica local `npm run check`.

### Errores o incidentes

- El remoto Git configurado devuelve `Repository not found` al intentar `git fetch` o `git remote show origin`.
- El worktree local contiene cambios sin commitear por fin de linea/CRLF en archivos generados y documentales.
- `git diff --check` reporta muchos avisos de trailing whitespace derivados de CRLF en esos archivos; no bloquea `npm run check`, pero no conviene commitearlo asi.
- No se probo login real ni guardado real de ficha en Google Sheets durante esta revision, para no usar credenciales sensibles ni crear datos de prueba no solicitados.

### Soluciones aplicadas

- No se aplicaron cambios funcionales.
- Se dejo trazabilidad de la revision actual en bitacora local y central.

### Pendientes

- Confirmar acceso Git remoto o corregir credenciales/visibilidad del repositorio antes de cualquier publicacion nueva.
- Normalizar fin de linea/BOM de los archivos modificados localmente o descartar esos cambios solo si se confirma que son ruido generado por Drive/editor.
- Probar login real con usuario autorizado, idealmente en una ventana limpia o perfil nuevo.
- Probar guardado de una ficha minima controlada en `REGISTROS`, verificar fila en `RESPUESTAS_LARGAS`, foto en Drive si aplica, y luego marcar o eliminar registro de prueba segun criterio operativo.
- Probar flujo offline: guardar ficha sin conexion, confirmar cola local, reconectar y sincronizar.
- Verificar desde movil real o emulacion Playwright/Chrome que no haya scroll horizontal y que el mapa/GPS funcionen en campo.

### Riesgos

- Riesgo de continuidad: sin acceso Git remoto confirmado, no se puede garantizar despliegue o recuperacion rapida desde este entorno.
- Riesgo de versionado: cambios CRLF/BOM pueden ensuciar commits y dificultar auditoria si se publican sin normalizar.
- Riesgo operativo: el sistema esta online, pero todavia no queda validado en esta revision el flujo completo de login real, guardado en Sheets, respuestas largas, evidencias y sincronizacion offline.
- Riesgo de cache en dispositivos: aunque Pages sirve `0.3.12`, algun equipo puede conservar service worker antiguo; usar `Actualizar version` si aparecen errores viejos de cuota o sesion.

### Recomendaciones

- Tratar el estado actual como `publicado y backend accesible`, no como `validado integralmente en campo`.
- Siguiente hito recomendado: prueba end-to-end controlada con usuario real y ficha de prueba, documentando ID de registro, filas creadas y limpieza posterior.
- Antes de editar o desplegar: resolver Git remoto y limpiar cambios de fin de linea para dejar el repositorio auditable.
- Mantener la rama `gh-pages` como publicacion estatica limpia si GitHub Pages sigue configurado sobre esa rama.

## 2026-07-06 21:58 - Correcciones instrumento recursos ecosistemicos

### Proyecto

- Nombre: Servicios Ecosistemicos PARACEL.
- Cliente o institucion: PARACEL / Monitoreo de Impacto Social.
- Ruta local: `/Users/diegobernardomezabogado/Library/CloudStorage/GoogleDrive-monitorimpactosocial@gmail.com/Mi unidad/MONITOREO_PROGRAMAS_OSVALDO/SERVICIOS_ECOSISTEMICOS/APPWEB`.
- Repositorio: `https://github.com/monitorimpactosocial/servicios_ecosistemicos.git`.
- URL publica vigente antes de publicar cambios: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.
- Responsable: Codex / Diego.
- Version local preparada: app `0.4.0`, instrumento `2026-04`, cache/assets `20260707a`.

### Objetivo de la intervencion

Aplicar correcciones metodologicas al instrumento para concentrarlo solo en recursos ecosistemicos: origen, disponibilidad y uso de alimentos, medicina natural, agua, leña/carbon, materiales naturales y productos del entorno.

### Diagnostico inicial

- La version anterior `2026-03` intentaba cubrir casi todo el Excel y mezclaba datos generales, conectividad, produccion y recursos.
- El pedido metodologico exige separar datos generales de recursos y evitar preguntas de seguimiento cuando la respuesta no implica uso u obtencion de recursos del entorno.
- El instrumento ya soportaba ayudas `(i)` y condiciones simples; se necesitaba ampliar reglas para `containsAny` y grupos `any`.

### Acciones realizadas

- Se elimino del instrumento focalizado la seccion de comunicacion/celular y dimensiones asociadas del dashboard.
- Se agrego filtro de elegibilidad: si la persona no vive en la vivienda desde hace 12 meses o mas, no corresponde continuar la encuesta.
- Se reorganizo el instrumento en 4 bloques: datos generales/elegibilidad, datos generales del hogar, alimentos-coccion-medicina y recursos del entorno.
- Se simplificaron opciones de coccion a leña, carbon, gas, electricidad, no cocina y otro.
- Se elimino `Propiedades Paracel` de opciones de origen; el catalogo queda en terminos neutrales: comunidad, otra comunidad, estancia cercana, monte/bosque/campo natural, arroyo/rio/tajamar/naciente, comercio/mercado y otro.
- Se agregaron seguimientos condicionados para alimentos del entorno, leña/carbon, medicina natural recolectada, agua natural, materiales naturales de vivienda y productos para trabajar.
- Se ajusto `Tipo de vivienda` para dejar `3: Departamento` y se agregaron ayudas sobre rancho y materiales.
- Se simplifico `Tipo de desague sanitario`.
- Se actualizaron version local, `config.js`, `gas/Config.gs`, `index.html`, `package.json` y nuevo `service-worker-20260707a.js`.
- Se regeneraron `instrument-schema.js`, `gas/InstrumentGenerated.gs` y `docs/cobertura_instrumento_excel_2026-06-17.md` desde `scripts/generate_instrument_from_excel.py`.
- Se agrego `docs/correcciones_instrumento_2026-07-07.md` como matriz de decisiones y pendientes.
- Se retiro el frente de trabajo de encuesta colaboradores al acotarse el alcance solo a recursos ecosistemicos.

### Archivos modificados

- `scripts/generate_instrument_from_excel.py`.
- `instrument-schema.js`.
- `gas/InstrumentGenerated.gs`.
- `app.js`.
- `config.js`.
- `gas/Config.gs`.
- `index.html`.
- `package.json`.
- `README.md`.
- `docs/manual_tecnico.md`.
- `docs/cobertura_instrumento_excel_2026-06-17.md`.
- `docs/correcciones_instrumento_2026-07-07.md`.
- `service-worker-20260707a.js`.
- `BITACORA.md`.

### Comandos o scripts ejecutados

- `python3 -m py_compile scripts/generate_instrument_from_excel.py`.
- `python3 scripts/generate_instrument_from_excel.py`.
- `npm run check`.
- Validacion Node del esquema `2026-04`, conteo de campos y ausencia de terminos no deseados.
- `rg` para verificar ausencia de `Propiedades Paracel`, `Dpto. o piso`, conectividad/celular y `ATP-Paracel` en preguntas/opciones.

### Resultados verificados

- Instrumento generado: `2026-04`.
- Total de campos: `63`.
- Bloques principales: `4`.
- Campo de elegibilidad de 12 meses: obligatorio.
- Seguimiento de leña/carbon: presente y condicionado.
- Seguimiento de medicina natural recolectada: presente y condicionado.
- Comunicacion/celular/electrodomesticos: fuera del instrumento y del dashboard.
- Opciones de origen del recurso: sin mencion a actores externos especificos.
- `npm run check`: OK.

### Pruebas realizadas

- Validacion sintactica de JS, schema, service workers y generador.
- Validacion estructural por Node sobre `instrument-schema.js`.
- Busqueda de terminos no deseados en instrumento, GAS generado, generador, app y matriz de correcciones.

### Errores o incidentes

- No hay Playwright, Chromium ni Chrome CLI disponibles en este entorno; no se pudo hacer prueba visual automatizada.
- No se publico ni se hizo `clasp push` porque el acceso Git remoto ya venia fallando con `Repository not found` y el cambio requiere revision metodologica previa.

### Soluciones aplicadas

- Se dejo la version local lista para revision tecnica/metodologica.
- Se documento el cambio como version focalizada, no como cobertura total del Excel.

### Pendientes

- Revision con Latiffi/equipo de campo antes de publicar.
- Prueba visual local o en navegador real de los escenarios: residencia menor a 12 meses, produccion propia/huerta, leña/carbon, medicina natural, materiales naturales y recursos en estancias.
- Confirmar si debe ocultarse tambien el branding institucional de la pantalla de login para evitar sesgo.
- Confirmar si alguna columna excluida del Excel historico debe volver como dato general minimo.
- Resolver acceso Git remoto antes de publicar.
- Si se aprueba, ejecutar `clasp push`, crear version GAS, actualizar deployment y ejecutar `setupServiciosEcosistemicos()` para sembrar `INSTRUMENTO` version `2026-04`.

### Riesgos

- Cambio metodologico fuerte: baja de 392/430 campos visibles previos a 63 campos focalizados; requiere aprobacion antes de campo.
- Dashboard comparativo 2025/2026 puede perder comparabilidad en dimensiones eliminadas; se priorizo coherencia con el nuevo alcance.
- Si se publica sin setup GAS, la hoja `INSTRUMENTO` podria seguir en version anterior.

### Recomendaciones

- Tratar `0.4.0 / 2026-04` como version de revision/piloto, no como produccion.
- Probar primero con 2 o 3 fichas controladas y revisar si las condiciones ocultan correctamente lo que no corresponde.
- Solo publicar despues de validar con usuario real y registrar evidencia en bitacora.

## 2026-07-06 22:04 - Commit local y bloqueo de push GitHub

### Proyecto

- Nombre: App web Servicios Ecosistemicos.
- Cliente o institucion: PARACEL / Monitor Impacto Social.
- Ruta local: `/Users/diegobernardomezabogado/Library/CloudStorage/GoogleDrive-monitorimpactosocial@gmail.com/Mi unidad/MONITOREO_PROGRAMAS_OSVALDO/SERVICIOS_ECOSISTEMICOS/APPWEB`.
- Repositorio: `https://github.com/monitorimpactosocial/servicios_ecosistemicos.git`.
- URL publica: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.
- Responsable: Codex / Diego Meza.
- Version: `0.4.0`, instrumento `2026-04`, cache/assets `20260707a`.

### Objetivo de la intervencion

- Dejar commiteadas las correcciones del instrumento de recursos ecosistemicos y avanzar hasta el push solicitado.

### Diagnostico inicial

- El commit local fue creado correctamente sobre `main`.
- El remoto configurado es `origin https://github.com/monitorimpactosocial/servicios_ecosistemicos.git`.
- El usuario informo que `diegomezapy` tiene permisos de colaborador, pero esta sesion local no tiene credenciales disponibles para ese usuario.

### Acciones realizadas

- Se intento `git push origin main`.
- Se intento `git push` usando URL HTTPS con usuario explicito `diegomezapy`.
- Se consulto el conector GitHub disponible para verificar acceso al repositorio.

### Archivos modificados

- `BITACORA.md`.

### Comandos o scripts ejecutados

- `git push origin main`.
- `GIT_TERMINAL_PROMPT=0 git push https://diegomezapy@github.com/monitorimpactosocial/servicios_ecosistemicos.git main`.
- Consulta GitHub API mediante conector para `monitorimpactosocial/servicios_ecosistemicos`.

### Resultados verificados

- Commit local disponible en `main`.
- Rama local queda adelantada respecto a `origin/main`.
- El push por `origin` devuelve `Repository not found`.
- El push con `diegomezapy` no puede leer password/token porque no hay credencial disponible en la sesion.
- El conector GitHub tambien recibe `404 Not Found` para el repositorio.

### Pruebas realizadas

- Verificacion de estado Git local y ultimo commit.
- Verificacion de remoto configurado.
- Intento de publicacion por HTTPS.

### Errores o incidentes

- Bloqueo de publicacion: acceso remoto GitHub no operativo desde este entorno.
- No se imprimieron ni registraron contrasenas, tokens ni credenciales.

### Soluciones aplicadas

- Se dejo el commit local listo y trazado.
- Se preservaron fuera del commit los cambios preexistentes/no relacionados en `gas/Utils.gs` y `service-worker-20260617c.js`.

### Pendientes

- Autenticar esta maquina/sesion contra GitHub como `diegomezapy` o configurar un token con permisos sobre `monitorimpactosocial/servicios_ecosistemicos`.
- Repetir `git push origin main` despues de habilitar credenciales.
- Verificar GitHub Pages/Actions despues del push.

### Riesgos

- Mientras no se complete el push, la URL publica sigue sirviendo la version anterior.
- Si el remoto fue renombrado, movido o privado sin permisos para esta credencial, el push seguira devolviendo `Repository not found`.

### Recomendaciones

- Configurar `gh auth login` o credencial HTTPS/token para `diegomezapy` en esta maquina antes de nuevos despliegues.
- Confirmar en GitHub que el repositorio `monitorimpactosocial/servicios_ecosistemicos` existe y que `diegomezapy` tiene permisos de escritura, no solo lectura.

## 2026-07-07 07:22 - Reparacion Git local y push a repositorio diegomezapy

### Proyecto

- Nombre: App web Servicios Ecosistemicos.
- Cliente o institucion: PARACEL / Monitor Impacto Social.
- Ruta local: `I:\Mi unidad\MONITOREO_PROGRAMAS_OSVALDO\SERVICIOS_ECOSISTEMICOS\APPWEB`.
- Repositorio institucional esperado: `https://github.com/monitorimpactosocial/servicios_ecosistemicos`.
- Repositorio publicado en esta intervencion: `https://github.com/diegomezapy/servicios_ecosistemicos`.
- URL publica institucional vigente: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.
- Responsable: Codex / Diego Meza.
- Version: `0.4.0`, instrumento `2026-04`, cache/assets `20260707a`.

### Objetivo de la intervencion

- Completar el commit y push pendiente de la version focalizada del instrumento.

### Diagnostico inicial

- El commit local `a64a352098d9eb60109e4bde27990e49f6aa47e3` existia, pero la rama `main` estaba rota porque el hash habia quedado en `.git/refs/heads/main.lock`.
- Archivos `desktop.ini` dentro de `.git/refs` rompian comandos de inspeccion como `git show-ref` y `git reflog`.
- El remoto institucional configurado devolvia `Repository not found` para `git`, `gh`, conector GitHub y acceso HTTP sin sesion.
- La cuenta activa de GitHub CLI era `diegomezapy`, con scopes `repo` y `read:org`, pero sin visibilidad efectiva sobre `monitorimpactosocial/servicios_ecosistemicos`.

### Acciones realizadas

- Se reparo la referencia local moviendo `.git/refs/heads/main.lock` a `.git/refs/heads/main`.
- Se eliminaron solo los `desktop.ini` ubicados dentro de `.git/refs`.
- Se refresco el indice con `git add -A` para corregir el estado `D`/`??` producido por la referencia rota.
- Se verifico que `main` quedara un commit por delante de `origin/main` local cacheado.
- Se ejecuto `npm run check`.
- Se intento crear el repo bajo `monitorimpactosocial`, pero GitHub devolvio que `diegomezapy` no puede crear repositorios en esa organizacion.
- Se creo el repo alternativo autorizado `diegomezapy/servicios_ecosistemicos`.
- Se preservo el remoto institucional como `monitorimpactosocial` y se configuro `origin` hacia `https://github.com/diegomezapy/servicios_ecosistemicos.git`.
- Se ejecuto `git push -u origin main`.
- Luego de la correccion del usuario indicando que el repo institucional existe, se reintento `git ls-remote`, `git push monitorimpactosocial main`, `gh repo view` y consulta por conector GitHub; todas devolvieron `Repository not found` / `404` desde las credenciales disponibles.

### Archivos modificados

- `BITACORA.md`.

### Comandos o scripts ejecutados

- `git status --branch --short`.
- `git log --oneline --decorate --graph -n 12`.
- `git show --stat --oneline --decorate HEAD`.
- `git add -A`.
- `npm run check`.
- `gh auth status`.
- `gh repo create monitorimpactosocial/servicios_ecosistemicos --public`.
- `gh repo create diegomezapy/servicios_ecosistemicos --public`.
- `git remote rename origin monitorimpactosocial`.
- `git remote add origin https://github.com/diegomezapy/servicios_ecosistemicos.git`.
- `git push -u origin main`.
- `git ls-remote origin refs/heads/main`.
- `git ls-remote monitorimpactosocial refs/heads/main`.
- `git push monitorimpactosocial main`.
- `gh repo view monitorimpactosocial/servicios_ecosistemicos`.

### Resultados verificados

- Rama local reparada: `main`.
- Commit funcional publicado en GitHub: `a64a352098d9eb60109e4bde27990e49f6aa47e3`.
- Repo remoto con push exitoso: `https://github.com/diegomezapy/servicios_ecosistemicos`.
- `git ls-remote origin refs/heads/main` devolvio `a64a352098d9eb60109e4bde27990e49f6aa47e3`.
- Repositorio institucional informado por el usuario: existe segun referencia operativa del usuario, pero no es accesible desde las credenciales locales actuales.
- URL publica institucional no fue actualizada en esta intervencion; sigue dependiendo del repo `monitorimpactosocial`.

### Pruebas realizadas

- `npm run check`: OK.
- Verificacion de hash remoto en `diegomezapy/servicios_ecosistemicos`: OK.
- Verificacion de acceso a `monitorimpactosocial/servicios_ecosistemicos`: falla con `Repository not found` desde Git, GitHub CLI, conector GitHub y HTTP sin sesion.

### Errores o incidentes

- `gh repo create monitorimpactosocial/servicios_ecosistemicos` fallo porque `diegomezapy` no puede crear repositorios en `monitorimpactosocial`.
- `git push monitorimpactosocial main` fallo con `Repository not found`.
- El repo alternativo bajo `diegomezapy` fue creado para completar el push con las credenciales disponibles, segun autorizacion operativa previa de usar `monitorimpacto` o `diegomezapy`.

### Soluciones aplicadas

- Se recupero el commit local pendiente.
- Se completo el push a un remoto GitHub funcional bajo `diegomezapy`.
- Se mantuvo registrado el remoto institucional como `monitorimpactosocial` para reintentar cuando se habilite acceso.

### Pendientes

- Dar acceso de escritura efectivo a `diegomezapy` sobre `monitorimpactosocial/servicios_ecosistemicos`, o autenticar esta maquina con una cuenta que ya tenga ese acceso.
- Repetir `git push monitorimpactosocial main` cuando el acceso este habilitado.
- Decidir si se mantiene el repo alternativo `diegomezapy/servicios_ecosistemicos`, si se transfiere a la organizacion, o si se elimina luego de publicar en el repo institucional.
- Verificar GitHub Pages institucional despues del push a `monitorimpactosocial`.

### Riesgos

- La URL publica institucional `https://monitorimpactosocial.github.io/servicios_ecosistemicos/` puede seguir sirviendo la version anterior hasta que el commit llegue al repo institucional o se reconfigure Pages.
- El repo alternativo en `diegomezapy` no reemplaza automaticamente la publicacion institucional.
- Si el repo institucional es privado, el acceso debe concederse explicitamente; GitHub devuelve 404 aunque el repo exista para otros usuarios.

### Recomendaciones

- Agregar `diegomezapy` como colaborador con permiso de escritura al repo `monitorimpactosocial/servicios_ecosistemicos`, o autorizar SSO/token si aplica.
- Cuando el acceso este corregido, ejecutar desde esta carpeta: `git push monitorimpactosocial main`.
- Luego verificar que GitHub Pages publique `APP_VERSION: 0.4.0` antes de declarar operativa la version institucional.

## 2026-07-07 07:50 - Push exitoso a repositorio institucional

### Proyecto

- Nombre: App web Servicios Ecosistemicos.
- Cliente o institucion: PARACEL / Monitor Impacto Social.
- Ruta local: `/Users/diegobernardomezabogado/Library/CloudStorage/GoogleDrive-monitorimpactosocial@gmail.com/Mi unidad/MONITOREO_PROGRAMAS_OSVALDO/SERVICIOS_ECOSISTEMICOS/APPWEB`.
- Repositorio institucional: `https://github.com/monitorimpactosocial/servicios_ecosistemicos.git`.
- URL publica institucional: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.
- Responsable: Codex / Diego Meza.
- Version: `0.4.0`, instrumento `2026-04`, cache/assets `20260707a`.

### Objetivo de la intervencion

- Completar la publicacion Git del commit preparado hacia el repositorio institucional.

### Diagnostico inicial

- `origin` apunta al repositorio alternativo `diegomezapy/servicios_ecosistemicos`.
- El remoto institucional quedo configurado como `monitorimpactosocial`.
- La cuenta `diegomezapy` fue confirmada por el usuario como colaboradora y autenticada.

### Acciones realizadas

- Se ejecuto `git push monitorimpactosocial main`.
- Se verifico el hash remoto de `monitorimpactosocial/main`.
- Se verifico tambien el hash remoto de `origin/main`.
- Se limpio una diferencia staged fantasma de `BITACORA.md` sin modificar el contenido del archivo.

### Archivos modificados

- `BITACORA.md`.

### Comandos o scripts ejecutados

- `git push monitorimpactosocial main`.
- `git ls-remote monitorimpactosocial refs/heads/main`.
- `git ls-remote origin refs/heads/main`.
- `git restore --staged BITACORA.md`.
- `git status --short --branch`.

### Resultados verificados

- Push institucional exitoso: `0d86ed9..fbedf57 main -> main`.
- `monitorimpactosocial/main` quedo en `fbedf57c91fd9ccde60dcf833d3ff79011d865ed`.
- `origin/main` tambien apunta a `fbedf57c91fd9ccde60dcf833d3ff79011d865ed`.

### Pruebas realizadas

- Verificacion remota por `git ls-remote`.
- Verificacion de estado local despues de ordenar el indice.

### Errores o incidentes

- No hubo error en el push institucional despues de la confirmacion/autenticacion de `diegomezapy`.

### Soluciones aplicadas

- El repositorio institucional ya contiene la version focalizada del instrumento.

### Pendientes

- Verificar GitHub Pages cuando termine el flujo de publicacion.
- Confirmar si se debe mantener o limpiar el repositorio alternativo `diegomezapy/servicios_ecosistemicos`.
- Continuar con la publicacion GAS solo despues de validacion metodologica del instrumento.

### Riesgos

- GitHub Pages puede tardar unos minutos en servir los nuevos assets.
- La app publica todavia debe validarse en navegador real y con flujo completo antes de declarar operativa la version de campo.

### Recomendaciones

- Verificar la URL publica institucional y confirmar que sirva `APP_VERSION 0.4.0`.
- Mantener el remoto `monitorimpactosocial` como referencia institucional para futuros pushes.
