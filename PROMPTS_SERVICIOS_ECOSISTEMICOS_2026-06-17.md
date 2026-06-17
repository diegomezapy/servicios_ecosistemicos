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
