# Secuencia de prompts - Servicios Ecosistemicos - 2026-06-17

## Contexto operativo

- Workspace: `G:\Mi unidad\MONITOREO_PROGRAMAS_OSVALDO\SERVICIOS_ECOSISTEMICOS\APPWEB`.
- URL publica indicada por el usuario: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.
- Protocolo aplicado: continuidad de appweb institucional con `README.md`, `BITACORA.md`, manuales, despliegue GAS + GitHub Pages, version visible y cache-busting.

## Prompt recibido

El usuario pidio concentrarse en la app publica de Servicios Ecosistemicos y resolver una lista de ajustes al formulario:

- Eliminar `Distrito`.
- Eliminar `Lider/lideresa de referencia`.
- Cambiar `Comunidades que frecuenta` por `Otra comunidad que frecuenta` y hacerla multiseleccion.
- Eliminar consentimiento de consulta previa.
- Permitir corregir latitud/longitud ubicando el pin en el mapa.
- Eliminar precision GPS visible y referencia/descripcion de ubicacion.
- Permitir foto.
- Convertir material principal de paredes a seleccion multiple.
- Usar codigos/notation tipo Todo Pulmon para tipo de vivienda y materiales.
- Corregir `Cuenta con bano`.
- Convertir tipo de desague sanitario a opciones.
- Agregar opciones para material principal del techo.
- Dejar solo `Mapa de ubicacion de la ficha` para la ubicacion.
- Integrar prioridad de fuentes/lugares de alimentos al mismo control de seleccion.
- Agregar `Carbon` a metodos de coccion.
- Eliminar observaciones sobre alimentos.
- Cambiar `Pozo` por `Pozo en el terreno propio` en fuentes naturales.
- Agregar ayuda tipo `i` a todos los items.
- Revisar opciones de fuente principal de agua para beber.
- Cambiar `Tipo de acceso al agua para beber` por `El agua que beben llega a traves de...`.
- Preguntar si usa fuentes naturales, tipo de fuente, propiedades/estancias para fuentes naturales, uso, frecuencia por botones, tiempo, litros diarios.
- Cambios de disponibilidad con opciones `Mayor disponibilidad`, `Menor disponibilidad`, `No detectado`.
- Preguntar a que atribuye el cambio.

## Decisiones aplicadas

- Version de app: `0.2.0`.
- Version de instrumento: `2026-02`.
- Cache-busting: `20260617a`.
- `fuente_alimentos` y `lugar_obtencion_alimentos` pasan a `ranked_multiselect`; el orden del arreglo guardado es la prioridad.
- `foto_ficha` se comprime en frontend y se guarda en Drive desde Apps Script; `payload_json` conserva metadatos sin `data_url`.
- `precision_gps` se mantiene como metadato automatico si se usa GPS, pero no como pregunta visible.
- El mapa de ubicacion de ficha se mantiene como superficie de correccion de latitud/longitud por toque o arrastre de pin.
- Las columnas heredadas `distrito`, `distrito_otro` y `lider_comunitario` quedan por compatibilidad de hoja, pero no son obligatorias ni visibles.

## Validaciones locales registradas

- `npm run check`.
- Chequeo sintactico local de GAS copiando `.gs` a `.js` y ejecutando `node --check`.
- Validacion estructural Node del instrumento: campos eliminados ausentes, nuevos tipos de control presentes, opcion `Carbon`, `Pozo en el terreno propio`, uso de agua natural y atribucion de cambio presentes.

## Resultado de despliegue

- `npx clasp push -f`: backend subido, 8 archivos GAS.
- `npx clasp version "Servicios Ecosistemicos formulario 2026-02 v0.2.0"`: version `13`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 13`: deployment estable actualizado.
- Healthcheck `/exec`: `appVersion 0.2.0`, `instrumentVersion 2026-02`, `status online`.
- Commit funcional publicado: `1e2df3a5f4a767eb70c5a64e7863ed8c8a49f281`.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260617a`.
- Assets publicos verificados: `index.html` con `20260617a`, `config.js` con `0.2.0` / `2026-02`, `service-worker.js` con cache `servicios-ecosistemicos-v0.2.0-20260617a`, `instrument-schema.js` con `2026-02`, ranking y foto.

## Prompt de correccion recibido

El usuario indico que se habian ignorado muchas preguntas del Excel y pidio:

- Incluir todas las preguntas que figuran en el Excel, salvo las solicitadas explicitamente para eliminar.
- Usar las opciones de categorias y codigos del Excel, ampliandolas y mejorandolas cuando corresponda.
- Evitar listas desplegables y usar siempre botones que agilicen la carga de datos.
- Enumerar bien cada seccion, subseccion y pregunta para que el encuestador pueda identificar facilmente la consulta.

## Decisiones aplicadas para 2026-03

- Version de app: `0.3.0`.
- Version de instrumento: `2026-03`.
- Cache-busting: `20260617b`.
- Fuente directa: `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL (1).xlsx`, hoja `Encuesta general`.
- Se creo `scripts/generate_instrument_from_excel.py` para generar el instrumento desde el Excel.
- Se genero `instrument-schema.js` con 14 secciones, 392 campos visibles o agrupados, 137 catalogos y 430 columnas operativas cubiertas.
- Se genero `docs/cobertura_instrumento_excel_2026-06-17.md` con mapeo campo-columna y 0 columnas operativas sin cobertura.
- Se genero `gas/InstrumentGenerated.gs` para sembrar la hoja `INSTRUMENTO` con el instrumento completo.
- Se mantuvieron fuera del formulario visible los campos solicitados para eliminar: distrito, lider/lideresa, consentimiento, precision GPS manual, referencia textual de ubicacion y observacion agregada de alimentos.
- Todos los controles categoricos se muestran como botones `radio`, `multiselect` o `ranked_multiselect`; no quedan tipos `select` en el esquema.
- Secciones, subsecciones y preguntas se muestran numeradas.

## Validaciones y despliegue 2026-03

- `python scripts\generate_instrument_from_excel.py`: 430 columnas cubiertas, 0 faltantes.
- Validacion estructural Node: 14 secciones, 392 campos, 137 catalogos, IDs de seccion completos, 0 campos `select` y campos clave presentes.
- `npm run check`: OK.
- Chequeo sintactico GAS copiando `.gs` a `.js` y ejecutando `node --check`: OK.
- `npx clasp push -f`: backend subido, 9 archivos GAS incluido `InstrumentGenerated.gs`.
- `npx clasp version "Servicios Ecosistemicos instrumento completo Excel 2026-03 v0.3.0"`: version `14`.
- `npx clasp deploy -i AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX -V 14`: deployment estable actualizado a `@14`.
- Healthcheck `/exec`: `appVersion 0.3.0`, `instrumentVersion 2026-03`, `status online`.
- GitHub Pages sirvio `service-worker.js` viejo durante la verificacion; se agrego `service-worker-20260617b.js` y `app.js` lo registra para romper cache.
- GitHub Pages verificado en `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260617b`: `index`, `config`, `instrument-schema`, `app.js` y `service-worker-20260617b.js` sirven la version nueva.
- Commits publicados: `3569fd8c19ec553eb28eda286ff7b7a1b1b922e6` y `c6de5393f7c4754169d801bb2800e8cc98e81854`.
- `clasp run setupServiciosEcosistemicos` no pudo ejecutarse por permisos de CLI; queda pendiente ejecutar el setup desde Apps Script si se necesita sembrar inmediatamente la hoja `INSTRUMENTO`.

## Prompt de error setup recibido

El usuario compartio el registro de ejecucion de Apps Script:

```text
TypeError: Cannot read properties of undefined (reading 'length')
seEnsureHeader_ @ Utils.gs:61
seCoreReady_ @ Utils.gs:157
setupServiciosEcosistemicos @ Setup.gs:2
```

### Correccion aplicada

- Causa: `SE_SHEETS` tenia `REFERENCIA_2025` y `RESUMEN_REFERENCIA_2025` sin entradas equivalentes en `SE_HEADERS`.
- Se agregaron encabezados para ambas hojas historicas en `gas/Config.gs`.
- Se agregaron validaciones defensivas en `gas/Utils.gs` para que cualquier header faltante futuro falle con mensaje explicito.
- Validaciones: sintaxis GAS OK, consistencia `SE_SHEETS`/`SE_HEADERS` OK con 12/12, `git diff --check` OK.
- Deployment: `npx clasp push -f`, version GAS `15`, deployment estable `@15`.
- Healthcheck `/exec`: `appVersion 0.3.0`, `instrumentVersion 2026-03`, `status online`.

## Prompt de timeout setup recibido

El usuario compartio un segundo registro de Apps Script:

```text
Exceeded maximum execution time
```

### Correccion aplicada

- Causa: `setupServiciosEcosistemicos()` sembraba catalogos y el instrumento de 392 campos con operaciones individuales de Sheets, lo que podia superar 6 minutos.
- Se agrego `seAppendObjects_()` para escritura por lote con `setValues`.
- `seedSeCatalogs_()` ahora inserta pendientes por lote.
- `seedSeInstrument_()` valida version completa; si hay filas parciales o duplicadas de `2026-03`, las elimina por bloques y reescribe el instrumento completo por lote.
- El setup ahora devuelve conteos: `catalogos_agregados`, `instrumento_campos_agregados`, `instrumento_campos_esperados`.
- Validaciones: sintaxis GAS OK, consistencia `SE_SHEETS`/`SE_HEADERS` OK, `git diff --check` OK.
- Deployment: `npx clasp push -f`, version GAS `16`, deployment estable `@16`.
- Healthcheck `/exec`: `appVersion 0.3.0`, `instrumentVersion 2026-03`, `status online`.

## Prompt de microdatos e incoherencias recibido

El usuario indico que el cuestionario estaba mucho mejor pero todavia tenia incoherencias; tambien pidio cargar los datos completos de la version 2025, agregar un visor de microdatos anteriores y ampliar el tablero para comparar mas de un campo o variable entre ambas versiones.

### Correccion aplicada

- App version `0.3.1`, cache-busting `20260617c`.
- Se corrigio el generador para limpiar etiquetas heredadas del Excel: comillas de actividades, `Lugar de recorrido de de de...`, `Artesania`, `Antiguedad`, `Esribir`, `Adoble`, `Parentezco`, ayudas de credito y variantes.
- Se regeneraron `instrument-schema.js`, `gas/InstrumentGenerated.gs` y la cobertura del instrumento.
- Se agrego la accion backend `listReferenceMicrodata`.
- La app lee `ENCUESTA_GENERAL_2025_RAW` desde GAS con sesion valida; no publica microdatos como asset estatico.
- `Registros` agrega visor de microdatos 2025 completos con buscador, columnas clave y detalle completo por ficha.
- El dashboard compara una matriz ampliada de variables entre 2025 y 2026.
- Validaciones: instrumento 392 campos / 430 columnas / 0 faltantes / 0 select / 0 labels auditados con incoherencias, `npm run check` OK, sintaxis GAS OK.
- Deployment: version GAS `18`, deployment estable `@18`, `/exec` responde `appVersion 0.3.1`, `instrumentVersion 2026-03`, `status online`.
- Publicacion: commit funcional `d1bce530f4709f5234ea61d99e4d089bcc30af9d` publicado en `main`; GitHub Pages verificado con `?appv=20260617c`, assets `config.js`, `app.js`, `instrument-schema.js` y `service-worker-20260617c.js` correctos.
