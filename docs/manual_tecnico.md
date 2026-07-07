# Manual tecnico

## IDs operativos

- Sheet ID: `1nJjcwAm03VSkK-BDqVHBPyHTfM5vBNbHc7R5jfBp4L4`
- Script ID backend standalone correcto: `1vfToB3SAv6oaJJbQchqXCckGTcFgxOOYkk1ZG8jTl6P4GM_gNAPSbWos`
- Script ID asociado a la planilla, legado/no usar para setup: `1rXOFCSAnbgIUAI9e2NPytAPB0xe-_PQHbIVoVuDw9mU4hOG3k_SLKPn9`
- Drive folder ID: `1faaB3oDY6Q3NTbN-5-0M_hlGOwRWS4Ow`
- GitHub repo: `https://github.com/monitorimpactosocial/servicios_ecosistemicos.git`

## Archivos principales

- `instrument-schema.js`: definicion visible del instrumento.
- `scripts/generate_instrument_from_excel.py`: generador reproducible desde el Excel operativo completo.
- `docs/cobertura_instrumento_excel_2026-06-17.md`: trazabilidad campo a columna Excel.
- `gas/InstrumentGenerated.gs`: lista generada para sembrar la hoja `INSTRUMENTO` en Apps Script.
- `map-data.js`: resumen territorial del relevamiento anterior con centroides WGS84, conteos y fuente GIS/Excel.
- `app.js`: SPA, login, formulario, offline y sincronizacion.
- `index.html`: incluye Leaflet `1.9.4` por CDN para mapa base real.
- `gas/Config.gs`: IDs, version y hojas.
- `gas/Setup.gs`: creacion de hojas, usuarios, catalogos e instrumento.
- `gas/Data.gs`: guardado de fichas, tabla larga y dashboard.
- `gas/Auth.gs`: login, sesiones y roles.
- `gas/Admin.gs`: usuarios y activacion ON/OFF de preguntas desde `INSTRUMENTO.activo`.

## Deploy GAS

```powershell
npx clasp push -f
```

Luego ejecutar:

```javascript
setupServiciosEcosistemicos()
```

El setup debe ejecutarse en el backend standalone. No usar el script asociado a la planilla original: puede conservar una copia antigua con `Session.getActiveUser()` y pedir el scope innecesario `userinfo.email`.

El setup crea estructura y devuelve una contrasena temporal solo si crea usuarios nuevos. Esa contrasena no queda versionada.

Deployment configurado en frontend:

```text
https://script.google.com/macros/s/AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX/exec
```

Si devuelve HTML `Necesitas acceso` o redirige a Google Sign In, abrir Apps Script standalone > Implementar > Administrar implementaciones > deployment `@HEAD`, revisar acceso `Anyone / ANYONE_ANONYMOUS` y ejecutar/autorizar manualmente `setupServiciosEcosistemicos()`.

## Deploy GitHub Pages

1. Confirmar que `config.js` tenga la URL `/exec` del deployment GAS.
2. Ejecutar validaciones.
3. Commit y push a `main`.
4. Activar Pages desde la raiz del repo.

## Validaciones

```powershell
npm run check
```

Si cambia el Excel fuente, regenerar antes de validar:

```powershell
python scripts\generate_instrument_from_excel.py
```

Chequeo GAS local:

```powershell
$tmp='C:\tmp\se_gas_check'
if(Test-Path $tmp){Remove-Item -LiteralPath $tmp -Recurse -Force}
New-Item -ItemType Directory -Path $tmp | Out-Null
Get-ChildItem -Path gas -Filter *.gs | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $tmp ($_.BaseName + '.js')) }
Get-ChildItem $tmp -Filter *.js | ForEach-Object { node --check $_.FullName }
```

## Modelo de datos

`REGISTROS` guarda una fila por ficha con campos clave y `payload_json` completo.

`RESPUESTAS_LARGAS` guarda una fila por respuesta no vacia para analisis, filtros o dashboards posteriores.

Desde la version local `0.4.0` / instrumento `2026-04`, el formulario se regenera desde el Excel completo `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL (1).xlsx`, pero queda focalizado por decision metodologica. La version `2026-04` separa datos generales y bloque de recursos, elimina comunicacion/celular y preguntas productivas generales, exige residencia de 12 meses o mas para continuar, y condiciona los seguimientos de alimentos, medicina natural, leña/carbon, agua natural, materiales naturales y recursos en otras comunidades o estancias.

La cobertura de `docs/cobertura_instrumento_excel_2026-06-17.md` ahora debe leerse como trazabilidad de columnas incluidas y columnas excluidas por alcance, no como meta de cubrir todo el Excel.

El formulario visible no pide distrito, lider/lideresa, consentimiento, precision GPS manual ni referencia textual de ubicacion. Esos encabezados pueden permanecer en `REGISTROS` por compatibilidad historica, pero no son obligatorios.

El instrumento `2026-03` no usa listas desplegables: las categorias se renderizan como botones `radio`, `multiselect` o `ranked_multiselect`. La hoja `INSTRUMENTO` del backend se alimenta desde `gas/InstrumentGenerated.gs` cuando la version coincide con `SE_CONFIG.INSTRUMENT_VERSION`.

Desde `0.3.3`, `INSTRUMENTO.activo` controla que preguntas estan habilitadas. `getBootstrap` devuelve `fieldStatus`, el frontend oculta los campos `NO` para roles no admin y `saveSurvey` filtra esos campos antes de validar y guardar. La accion admin `setInstrumentFieldStatus` actualiza el valor `SI/NO` y devuelve el mapa actualizado.

Desde `0.3.4`, las sesiones locales `LOCAL-` no se reanudan si `config.js` tiene un backend `/exec` configurado. Al detectar esa combinacion, el frontend elimina `se_session_v1`, muestra login y pide reingresar para obtener un token backend real antes de permitir `setInstrumentFieldStatus`.

Desde `0.3.5`, `currentRole()` devuelve `admin` tambien cuando el usuario o correo pertenece a `OFFICIAL_ADMINS`. En Apps Script, `seEffectiveRole_()` reconoce administradores oficiales por usuario o correo, acepta nombres tipo email comparando la parte anterior a `@` y evita que sesiones heredadas oculten `setInstrumentFieldStatus` a administradores autorizados.

Desde `0.3.6`, `loginSe_()` y `getBootstrapSe_()` devuelven `permissions.canManageQuestions`. `bootstrap()` actualiza `state.user` y `state.permissions` antes de renderizar, y los botones `ON/OFF` se muestran por `canManageQuestions()` en vez de depender solo de `currentRole()`. `seRequireSession_()` vuelve a leer la fila actual de `USUARIOS` para resolver rol/correo y corregir sesiones antiguas degradadas.

Desde `0.3.7`, `resetLocalBrowserSession()` elimina solo `se_session_v1`, borra caches PWA con prefijo `servicios-ecosistemicos-`, desregistra service workers y recarga con `?appv=20260702d&reset_session=1`. No elimina `se_pending_v1` ni `se_draft_v1`.

Desde `0.3.8`, el login se conserva como barrera de rol, pero `api()` usa `fetchApi()` y cae a `bridgeApi()` si el navegador no puede leer el Web App por CORS/redireccion. `bridgeApi()` envia un formulario POST oculto al mismo `/exec` con `bridge=1`; `doPost()` responde con `HtmlService` y `top.postMessage()`/`parent.postMessage()` para devolver el JSON al frontend. Esto permite que `loginSe_()` entregue `permissions.canManageQuestions` sin exponer los botones `ON/OFF` a encuestadores. `Actualizar version` ejecuta `clearAppShellAndReload()`, limpia caches/service workers y recarga `CFG.PUBLIC_URL`. `service-worker-20260702d.js` y `service-worker-20260702e.js` usan red primero para assets propios, reduciendo versiones pegadas en la URL limpia.

Desde `0.3.9`, `SE_ADMIN_USERS` incluye `admin` y `seedSeUsers_()` puede sembrar esa fila en `USUARIOS`. La UI usa `data.detail` antes que `data.message` para no ocultar errores de autenticacion detras del mensaje generico de Apps Script.

Desde `0.3.11`, `SE_CONFIG.ADMIN_FIXED_PASSWORD_HASH` fija la credencial operativa del usuario `admin` sin guardar texto plano. `loginSe_()` acepta el hash fijo, crea o repara la fila `USUARIOS.admin`, fuerza rol `admin` y activo `SI`; `seedSeUsers_()` y `saveUserSe_()` preservan ese hash aunque alguien intente cambiar la contrasena de `admin`.

Desde `0.3.12`, `saveSession()` persiste solo un payload minimo de sesion mediante `sessionPayload()`, `compactUser()` y `compactPermissions()`. Si `localStorage` no acepta `se_session_v1`, el fallback a `sessionStorage` permite continuar el login admin sin borrar `se_pending_v1` ni `se_draft_v1`.

`seedSeInstrument_()` preserva el valor existente de `activo` si debe resembrar la misma version del instrumento, para no borrar decisiones operativas del administrador.

Las fotos se capturan en el frontend como campo `foto_ficha`, se comprimen antes de enviar y en GAS se guardan como archivo en la carpeta Drive `DRIVE_FOLDER_ID`. El `payload_json` conserva metadatos sin `data_url`; `REGISTROS` agrega `foto_ficha_url` y `foto_ficha_file_id`.

Los campos `fuente_alimentos` y `lugar_obtencion_alimentos` son `ranked_multiselect`: el orden del arreglo guardado en `payload_json` es el orden de prioridad marcado por el encuestador.

`map-data.js` no reemplaza a los datos GIS originales. Publica solo tres puntos de referencia para la vista `Mapa`: `Takuarita`, `Vy'a Renda` y `Takuarendyju`, derivados de `Comunidades_Indigenas_Paracel.shp` y del Excel historico.

La referencia 2025 no se devuelve como filas vivas de `REGISTROS`. El dashboard toma `REGISTROS` como edicion 2026 y `ENCUESTA_GENERAL_2025_RAW` como fuente principal de microdatos comparables. `RESUMEN_REFERENCIA_2025`/`REFERENCIA_2025` quedan como respaldo y resumen historico.

La accion API `listReferenceMicrodata` lee `ENCUESTA_GENERAL_2025_RAW` desde GAS, exige sesion valida y devuelve columnas, filas, paginacion y valores completos para el visor 2025. No se versionan microdatos 2025 en archivos publicos del frontend.

Desde la version `0.3.1`, `gas/Data.gs` devuelve `dashboard.dimensions` usando microdatos raw 2025 cuando la hoja existe. Esta matriz normaliza codigos historicos y los compara con los campos nuevos de `payload_json` en `REGISTROS`, cubriendo alimentos, vivienda, agua, madera, recursos, actividades, genero y produccion.

Desde la version `0.3.0`, la normalizacion de metricas elimina prefijos de codigo como `1:` y acentos antes de comparar distribuciones. Asi el instrumento puede mostrar opciones codificadas como `1: Si`, `1: Si/Realiza` o `1: Casa` sin duplicar categorias frente a la linea base 2025.

La vista `Registros` tambien consume `REFERENCIA_2025` mediante `referenceRecords`, pero conserva la separacion visual y de fuente: `Edicion 2026` viene de `REGISTROS`; `Linea base 2025` viene de `REFERENCIA_2025`.

El service worker cachea assets propios, pero no intercepta recursos externos. Esto evita romper la carga de Leaflet/OpenStreetMap y permite que el mapa esquematico local funcione como fallback si el mapa base real no esta disponible.

## Roles

- `admin`: administracion y todos los registros.
- `supervisor`: revision y dashboard.
- `cargador`: carga de fichas y sus registros.
- `viewer`: lectura de registros/dashboard segun se habilite.

Solo estos usuarios pueden quedar con rol efectivo admin:

- `admin`
- `diego.meza`
- `osvaldo.gonzalez`
- `latiffi.chelala`
- `noelia.mendoza`
- `rafael.bobadilla`
