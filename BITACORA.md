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
