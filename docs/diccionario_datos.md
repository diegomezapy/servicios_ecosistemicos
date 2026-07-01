# Diccionario de datos

## REGISTROS

| Campo | Descripcion |
| --- | --- |
| `id_registro` | Identificador unico generado por GAS. |
| `local_id` | Identificador local idempotente generado por el navegador. |
| `fecha_creacion` | Fecha/hora de guardado en backend. |
| `fecha_relevamiento` | Fecha declarada del trabajo de campo. |
| `usuario_carga` | Usuario que guarda la ficha. |
| `nombre_usuario` | Nombre visible del usuario. |
| `rol_usuario` | Rol efectivo al guardar. |
| `estado` | Estado operativo de la ficha. |
| `origen` | `online` u `offline`. |
| `sync_status` | Estado de sincronizacion. |
| `app_version` | Version de la app. |
| `instrument_version` | Version del instrumento. |
| `comunidad_indigena` | Comunidad seleccionada. |
| `comunidad_indigena_otro` | Texto libre si selecciono otros. |
| `pueblo` | Pueblo declarado. |
| `distrito` | Columna heredada; no es pregunta visible desde instrumento `2026-03`. |
| `distrito_otro` | Columna heredada; no es pregunta visible desde instrumento `2026-03`. |
| `lider_comunitario` | Columna heredada; no es pregunta visible desde instrumento `2026-03`. |
| `nombre_representante` | Representante de la familia. |
| `reside_desde` | Ano desde el cual reside en el asentamiento. |
| `comunidades_frecuenta` | Otra comunidad que frecuenta; multiseleccion separada por barra vertical en columnas resumen. |
| `latitud` | Latitud capturada o digitada. |
| `longitud` | Longitud capturada o digitada. |
| `precision_gps` | Precision estimada del GPS en metros, guardada automaticamente cuando se usa `Tomar GPS`; no es campo visible. |
| `foto_ficha_url` | URL del archivo de foto guardado en Drive, si se adjunto evidencia. |
| `foto_ficha_file_id` | ID Drive del archivo de foto guardado. |
| `payload_json` | Objeto completo de respuestas del instrumento. |
| `calidad_flags_json` | Alertas automaticas de calidad. |

## RESPUESTAS_LARGAS

| Campo | Descripcion |
| --- | --- |
| `id_registro` | Relacion con `REGISTROS`. |
| `local_id` | Relacion con captura local. |
| `fecha_creacion` | Fecha/hora de guardado. |
| `usuario_carga` | Usuario que guardo. |
| `instrument_version` | Version del instrumento. |
| `seccion` | Seccion funcional inferida. |
| `campo` | Nombre tecnico del campo. |
| `etiqueta` | Etiqueta legible. |
| `valor` | Valor guardado; multiseleccion separada por barra vertical. En campos `ranked_multiselect`, el orden refleja prioridad de marcacion. |

## INSTRUMENTO

| Campo | Descripcion |
| --- | --- |
| `version` | Version del instrumento. |
| `seccion` | Seccion o subseccion operativa. |
| `campo` | Nombre tecnico usado por frontend y backend. |
| `etiqueta` | Texto visible de la pregunta. |
| `tipo` | Tipo de control (`text`, `radio`, `multiselect`, `ranked_multiselect`, `photo`, etc.). |
| `obligatorio` | `SI` o `NO` segun definicion del instrumento. |
| `catalogo` | Catalogo usado por botones de opcion, si aplica. |
| `orden` | Orden operativo del campo. |
| `activo` | `SI` muestra y permite guardar la pregunta; `NO` la oculta para encuestadores y la bloquea para carga. |

## map-data.js

Resumen territorial estatico usado por la vista `Mapa`. No contiene fichas individuales.

| Campo | Descripcion |
| --- | --- |
| `comunidad` | Nombre normalizado mostrado en la app. |
| `registros` | Cantidad de fichas historicas del Excel fuente. |
| `distrito` | Distrito asociado en la capa GIS. |
| `departamento` | Departamento asociado en la capa GIS. |
| `pueblo` | Pueblo indigena segun capa GIS. |
| `familia` | Familia linguistica segun capa GIS. |
| `viviendasGis` | Cantidad de viviendas registrada en la capa GIS cuando esta disponible. |
| `gisNombre` | Nombre de referencia usado para encontrar el poligono o localidad en GIS. |
| `coordinates` | Punto WGS84 `[longitud, latitud]` del centroide GIS. |

## ENCUESTA_GENERAL_2025_RAW

Hoja historica completa usada desde `0.3.1` como fuente principal del visor de microdatos 2025 y de las dimensiones comparables del dashboard. La app la consulta mediante GAS con sesion valida; no se publica como archivo estatico.

| Elemento | Descripcion |
| --- | --- |
| `columns` | Encabezados originales normalizados para visualizacion. |
| `rows` | Filas historicas 2025 con valores completos. |
| `values` | Arreglo de respuestas por columna, usado por el visor de detalle. |
| Campos comparables | Mapeo interno desde columnas raw 2025 hacia nombres 2026 para dashboard. |

## Secciones del instrumento 2026-03

- 1. Identificacion de la ficha.
- 2. Alimentacion, coccion y medicamentos.
- 3. Conectividad y bienes del hogar.
- 4. Vivienda y saneamiento.
- 5. Agua del hogar y fuentes naturales.
- 6. Madera de origen natural.
- 7. Recursos naturales no maderables.
- 8. Pesca, caza, artesania y miel.
- 9. Genero, cuidados y visitas.
- 10. Uso de tierra e ingresos.
- 11. Produccion agricola y asistencia tecnica.
- 12. Produccion ganadera.
- 13. Credito e implementos productivos.
- 14. Organizacion comunitaria.

## Instrumento 2026-03

- Fuente: Excel `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL (1).xlsx`, hoja `Encuesta general`.
- Cobertura: 430 columnas operativas cubiertas, 392 campos visibles o agrupados y 0 columnas operativas sin cobertura. Ver `docs/cobertura_instrumento_excel_2026-06-17.md`.
- Control de carga: no usa listas desplegables; usa botones de opcion unica, opcion multiple y prioridad por orden de marcacion.
- `foto_ficha`: evidencia fotografica de la FINCA comprimida en frontend y guardada como archivo Drive en backend.
- `material_pared`: seleccion multiple con codigos visibles de material principal de paredes.
- `tipo_desague`: opcion por botones para tipo de desague sanitario.
- `fuente_alimentos` y `lugar_obtencion_alimentos`: seleccion multiple ordenada por prioridad de marcacion.
- `usa_agua_natural`, `fuente_agua_natural`, `uso_agua_natural`, `tiempo_agua_natural`, `cantidad_agua_natural_litros`, `cambios_agua` y `atribucion_cambio_agua`: bloque ampliado de fuentes naturales de agua.
