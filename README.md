# Servicios Ecosistemicos PARACEL

App web institucional para repetir el relevamiento de servicios ecosistemicos en comunidades indigenas de Concepcion y guardar una nueva version auditable del instrumento.

La app esta basada en:

- Informe: `Actualizacion de Servicios Ecosistemicos en comunidades de Concepcion_Paracel_ATP.pdf`.
- Base fuente local: `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL (1).xlsx`.
- Planilla operativa online: https://docs.google.com/spreadsheets/d/1nJjcwAm03VSkK-BDqVHBPyHTfM5vBNbHc7R5jfBp4L4/edit
- Apps Script backend standalone correcto: https://script.google.com/d/1vfToB3SAv6oaJJbQchqXCckGTcFgxOOYkk1ZG8jTl6P4GM_gNAPSbWos/edit
- Apps Script asociado a la planilla, legado/no usar para setup: https://script.google.com/u/0/home/projects/1rXOFCSAnbgIUAI9e2NPytAPB0xe-_PQHbIVoVuDw9mU4hOG3k_SLKPn9/edit
- Carpeta compartida: https://drive.google.com/drive/folders/1faaB3oDY6Q3NTbN-5-0M_hlGOwRWS4Ow

## Arquitectura

- Frontend publico: GitHub Pages.
- Backend: Google Apps Script standalone en `gas/`.
- Base operativa: Google Sheets.
- Modo campo: PWA, service worker y cola offline en `localStorage`.
- Instrumento: `instrument-schema.js`, version `2026-04`, focalizado desde el Excel completo. App version local actual: `0.4.0`.

## Modulos

- Inicio: estado general, pendientes offline y accesos rapidos.
- Instrumento: formulario por secciones numeradas para nueva ficha. Desde `2026-03` cubre todas las columnas operativas del Excel (`4-433`) salvo campos eliminados explicitamente; usa botones, multiseleccion y ranking por orden de marcacion, foto de finca, mapa con pin editable antes de los campos de registro y opciones codificadas visibles.
- Registros: revision separada de `Edicion 2026`, `Linea base 2025` y visor autenticado de microdatos completos desde `ENCUESTA_GENERAL_2025_RAW`.
- Dashboard: comparacion entre linea base 2025 y registros nuevos 2026; incluye cobertura por comunidad y matriz ampliada de variables comparables. `REGISTROS` sigue siendo la fuente viva de la nueva edicion.
- Mapa: vista real con Leaflet/OpenStreetMap del relevamiento anterior, centroides GIS, conteos por comunidad y fuente de datos.
- Sincronizacion: envio de fichas pendientes.
- Administracion: enlaces a Sheet, GAS y Drive para rol admin, mas control ON/OFF de preguntas activas del cuestionario.
- Ayuda: flujo operativo de uso.

## Relevamiento anterior mapeado

El Excel fuente `Encuesta general` registra 86 fichas historicas en:

- `Takuarita`: 46 registros.
- `Vy'a Renda`: 36 registros.
- `Takuarendyju`: 4 registros.

La vista `Mapa` usa `map-data.js` con centroides convertidos desde la capa GIS `Comunidades_Indigenas_Paracel.shp` (`EPSG:32721` a WGS84). Solo se publica el resumen territorial necesario para orientar el trabajo de campo, no la base completa ni archivos GIS pesados. El mapa base se carga con Leaflet/OpenStreetMap; si no hay internet o fallan los tiles, la app mantiene una referencia esquematica local.

La referencia 2025 es contexto historico y tambien aparece en el dashboard para comparar con la edicion 2026. No se mezcla dentro de `REGISTROS`: se conserva en `REFERENCIA_2025`, `RESUMEN_REFERENCIA_2025` y `ENCUESTA_GENERAL_2025_RAW`.

El dashboard normaliza codigos 2025 desde `ENCUESTA_GENERAL_2025_RAW` para comparar dimensiones principales con 2026: alimentos, coccion, medicina, conectividad, electrodomesticos, vivienda, materiales, saneamiento, agua del hogar, agua para beber, fuentes naturales, madera, recursos del entorno, pesca, caza, miel, artesania, genero, cultivos, ganaderia y credito.

Desde `0.3.1`, el visor de `Registros` permite cargar los microdatos 2025 completos bajo sesion: muestra columnas clave y abre el detalle de todas las respuestas no vacias por ficha, sin publicar la base como asset estatico en GitHub Pages.

## Instrumento 2026-04 focalizado

- Objetivo: concentrar la encuesta en origen, disponibilidad y uso de alimentos, medicina natural, agua, madera y productos del entorno.
- Estructura: bloque inicial de elegibilidad y datos generales, bloque separado de datos generales del hogar, y bloques condicionados para recursos del entorno.
- Criterio de elegibilidad: si la persona que responde no vive en la vivienda desde hace 12 meses o mas, no corresponde continuar la encuesta.
- Condicionamiento: las preguntas de seguimiento se muestran solo si la respuesta anterior lo justifica, por ejemplo leña/carbon, medicina natural recolectada, alimentos del entorno, materiales naturales de vivienda o recursos en otra comunidad/estancia.
- Se elimina del instrumento focalizado la seccion de comunicacion/celular y las preguntas productivas generales que no aportan al objetivo de disponibilidad de recursos.
- Las opciones visibles no mencionan actores externos especificos para no sesgar la respuesta.

## Instrumento 2026-03 anterior

- Fuente directa: `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL (1).xlsx`, hoja `Encuesta general`.
- Cobertura auditada: 430 columnas operativas cubiertas, 392 campos visibles o agrupados, 14 secciones numeradas y 0 columnas operativas sin cobertura. Ver `docs/cobertura_instrumento_excel_2026-06-17.md`.
- Generacion reproducible: `scripts/generate_instrument_from_excel.py` emite `instrument-schema.js`, `docs/cobertura_instrumento_excel_2026-06-17.md` y `gas/InstrumentGenerated.gs`.
- No se usan listas desplegables. Todas las categorias se presentan como botones de opcion unica, opcion multiple o prioridad por orden de marcacion.
- Cada seccion, subseccion y pregunta tiene numeracion visible para facilitar la identificacion en campo.
- Cada pregunta puede quedar `ON` u `OFF` desde rol admin. `OFF` oculta la pregunta para encuestadores, la bloquea para carga y evita que el backend guarde ese campo aunque llegue desde una cola local antigua. El estado vive en la hoja `INSTRUMENTO.activo`.

- `Distrito`, `Lider/lideresa de referencia`, consentimiento, precision GPS visible, referencia de ubicacion y observaciones de alimentos ya no se muestran en el formulario.
- `Otra comunidad que frecuenta` es multiseleccion.
- `Tipo de vivienda`, `Material principal de paredes`, `Material principal del techo` y `Tipo de desague sanitario` usan opciones codificadas visibles.
- `Fuentes de alimentos` y `Lugar de obtencion de alimentos` guardan prioridad por orden de marcacion.
- `Metodos de coccion de alimentos` incluye `Carbon`.
- La seccion `Agua` separa fuente para beber, forma en que llega el agua, uso de fuentes naturales, tipo de fuente natural, usos, propiedades visitadas, frecuencia por botones, tiempo, litros diarios, cambio percibido y atribucion del cambio.
- El mapa de ubicacion de la ficha permite tocar o arrastrar el pin para corregir latitud y longitud. La precision GPS se guarda como metadato cuando se usa `Tomar GPS`.
- `Foto de la FINCA` permite tomar o adjuntar una imagen; el frontend la comprime y el backend la guarda en la carpeta Drive configurada, conservando URL e ID de archivo en la ficha.

## Instalacion tecnica

1. Ejecutar `npm run check`.
2. Subir backend:
   ```powershell
   npx clasp push -f
   ```
3. Abrir el Apps Script backend standalone y ejecutar alli la funcion:
   ```javascript
   setupServiciosEcosistemicos()
   ```
4. No ejecutar el setup en el Apps Script asociado a la planilla vieja: esa copia puede conservar llamadas antiguas a `Session.getActiveUser()` y pedir el scope innecesario `userinfo.email`.
5. Copiar la contrasena temporal devuelta si se crearon usuarios nuevos y cambiarla en la hoja `USUARIOS`, excepto el usuario operativo `admin`, que usa la credencial fija indicada por el responsable del proyecto.
6. Publicar el Apps Script como Web App:
   - Execute as: Me / USER_DEPLOYING.
   - Access: Anyone / ANYONE_ANONYMOUS, segun politica institucional.
7. Confirmar que el deployment `@HEAD` quede accesible publicamente. La URL configurada es `https://script.google.com/macros/s/AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX/exec`.
8. Publicar GitHub Pages desde la rama `main`, carpeta raiz.

## Hojas creadas por setup

- `CONFIG`
- `USUARIOS`
- `SESIONES`
- `CATALOGOS`
- `INSTRUMENTO`
- `REGISTROS`
- `RESPUESTAS_LARGAS`
- `LOG`
- `ERRORES`
- `VERSIONES`

La hoja fuente `Encuesta general`, si ya existe en la planilla online, no se elimina ni se modifica por el setup.

## Modo captura local

Si Google bloquea temporalmente el Web App y el navegador muestra `Failed to fetch`, la app permite ingresar en modo captura local con cualquier usuario no vacio. Los usuarios de la lista oficial entran como `admin`; los demas como `cargador`. En este modo no se leen datos sensibles del backend y toda ficha queda en `Sincronizacion` como pendiente local hasta que el deployment GAS quede autorizado.

Desde `0.3.4`, una sesion local `LOCAL-` guardada no se reutiliza cuando el backend ya esta configurado: la app pide ingresar nuevamente con usuario y contrasena reales. La administracion ON/OFF de preguntas solo funciona con sesion backend activa porque debe escribir en `INSTRUMENTO.activo`.

Desde `0.3.5`, los administradores oficiales definidos en `SE_ADMIN_USERS` conservan la vista ON/OFF aunque el rol de una sesion o el formato de usuario/correo llegue degradado. El backend vuelve a resolver el rol efectivo antes de permitir acciones administrativas.

Desde `0.3.6`, `getBootstrap` devuelve `permissions.canManageQuestions` y el frontend refresca `state.user` desde esa respuesta. La visibilidad de ON/OFF ya no depende solo del rol almacenado en `localStorage`; depende del permiso real que resuelve el backend.

Desde `0.3.7`, la pantalla de login incluye `Limpiar sesion local`. Esa accion borra la sesion `LOCAL-`, limpia caches propios de la PWA, desregistra el service worker y recarga con `reset_session=1`, sin borrar fichas pendientes ni borradores.

Desde `0.3.8`, se conserva el login para que solo rol `admin` vea los botones `ON/OFF`, pero el frontend agrega un puente Apps Script por iframe/formulario como fallback cuando GitHub Pages no puede leer el `fetch` normal por CORS/redireccion. La pantalla de login y la barra superior incluyen `Actualizar version`, que limpia caches/service workers y vuelve a abrir la URL publica limpia `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.

Desde `0.3.9`, el alias operativo `admin` queda en `SE_ADMIN_USERS` y en el seed del setup. La hoja `USUARIOS` debe tener una fila `admin` activa con rol `admin`; si no existe, el login devuelve `Usuario no encontrado`. El frontend prioriza el `detail` del backend para mostrar errores reales como `Contrasena incorrecta`.

Desde `0.3.10`, si el navegador tiene llena la cuota de `localStorage`, la app limpia automaticamente solo caches reconstruibles (`records`, `referenceRecords`, dashboard, microdatos 2025, estado de preguntas y ultima sync) antes de guardar sesion, borrador o pendientes. No borra `se_pending_v1` ni `se_draft_v1`. Si aun asi no puede persistir la sesion porque los pendientes/borradores ocupan la cuota, usa `sessionStorage` como respaldo temporal para permitir el ingreso admin. Los microdatos 2025 completos ya no se guardan en `localStorage`; se cargan bajo demanda y quedan solo en memoria de la sesion abierta.

Desde `0.3.11`, el usuario operativo `admin` usa un hash fijo acordado por el responsable del proyecto. `loginSe_()` repara automaticamente la fila `USUARIOS.admin` si falta, esta inactiva o tiene otro hash; `seedSeUsers_()` y `saveUserSe_()` no permiten cambiar esa credencial desde setup ni administracion. No se guarda la contrasena en texto plano en el repositorio.

Desde `0.3.12`, el frontend publica cache `20260702i`, guarda una sesion minima (`token`, usuario basico y `permissions.canManageQuestions`) y mantiene el fallback a `sessionStorage` si `localStorage` esta lleno. La correccion apunta a navegadores que seguian cargando el frontend `0.3.9` y mostraban nuevamente el error de cuota al guardar `se_session_v1`.

## Seguridad

El repositorio no versiona el PDF ni el Excel fuente porque contienen datos personales. Las contrasenas no se guardan en texto plano; para `admin` se usa el hash fijo solicitado por el responsable del proyecto y para otros usuarios el setup genera una contrasena temporal solo si crea usuarios nuevos.

Admins iniciales permitidos:

- `diego.meza`
- `osvaldo.gonzalez`
- `latiffi.chelala`
- `noelia.mendoza`
- `rafael.bobadilla`

## Verificacion minima antes de uso en campo

- `/exec` responde JSON con `status: online`.
- Login valido responde `success:true`.
- `getBootstrap` devuelve catalogos.
- Una ficha se guarda en `REGISTROS`.
- Las respuestas aparecen en `RESPUESTAS_LARGAS`.
- Una ficha offline queda en cola y sincroniza luego.
- La app se ve sin scroll horizontal en movil.
