# Secuencia de prompts - Servicios Ecosistemicos

Ultima edicion: 2026-06-16

## Prompt 1

Estudiar los archivos fuente:

- `Actualizacion de Servicios Ecosistemicos en comunidades de Concepcion_Paracel_ATP.pdf`
- `Base de datos - Actualizacion de servicios ecosistemicos_ATP_PARACEL.xlsx`

Primero explicar de que tratan.

## Prompt 2

Publicar en `monitorimpactosocial/servicios_ecosistemicos.git` todo lo necesario para alojar la app web que permita generar el instrumento para repetir el relevamiento y disponer de una nueva version. Usar:

- Sheet: `1nJjcwAm03VSkK-BDqVHBPyHTfM5vBNbHc7R5jfBp4L4`
- GAS: `1rXOFCSAnbgIUAI9e2NPytAPB0xe-_PQHbIVoVuDw9mU4hOG3k_SLKPn9`
- Drive: `1faaB3oDY6Q3NTbN-5-0M_hlGOwRWS4Ow`

Respetar las buenas practicas del manual maestro en `G:\Mi unidad\MANUAL_MAESTRO_FORMATOS_FUNCIONES_APPWEB`.

## Prompt 3

Corregir el acceso y el backend: resolver `Failed to fetch`, crear backend GAS standalone si el script ligado a la planilla bloquea el acceso, quitar `Session.getActiveUser()` de `setupServiciosEcosistemicos()` por falta de scope `userinfo.email`, y lograr que la app lea datos de la base historica cuando aun no haya registros nuevos.

## Prompt 4

La app ya funciona, pero la interfaz es aburrida y descolorida. Modernizar estilos y colores, permitiendo salir moderadamente de la norma institucional, agregar iconos, figuras y bloques con colores distintos sin romper la app web ni la experiencia movil.

## Prompt 5

Identificar cuales fueron las comunidades donde se ejecuto el relevamiento anterior y usar los datos GIS locales de `Archivos de Jose Nicolas Duarte - GIS PARACEL (NICO)` para crear una vista mapa que muestre con claridad donde se tomaron los datos anteriormente.

## Prompt 6

La app no carga datos y al ejecutar `setupServiciosEcosistemicos()` aparece nuevamente `Session.getActiveUser` con scope `userinfo.email`. Corregir la referencia al Apps Script correcto, reforzar la lectura/fallback de datos y agregar en el registro de ubicacion un mapa donde se pueda ver, colocar y mover el pin. El mapa del tablero tampoco debe quedar vacio.

## Prompt 7

Reintentar porque el tablero mostraba la cantidad de registros de la edicion 2025 aunque el Excel/Sheet online operativo no tenia datos. Corregir para que la linea base 2025 no se mezcle con registros sincronizados, y reemplazar el mapa esquematico por un mapa real visible con pin funcional para ubicacion.

## Prompt 8

Actualizar la app con el nuevo deployment GAS publicado en `https://script.google.com/macros/s/AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX/exec`, verificar que responda JSON y publicar el cache-busting correspondiente.

## Prompt 9

El libro online seguia sin cargar los registros historicos. Verificar la planilla real, confirmar que `REGISTROS` esta vacia para datos nuevos, cargar la referencia historica 2025 desde el Excel local en hojas separadas y no mezclarla con registros sincronizados.

## Prompt 10

Mostrar tambien los datos anteriores 2025 en el dashboard y sumar luego los datos nuevos 2026 para poder comparar resultados por comunidad sin mezclar las hojas fuente.

## Prompt 11

La vista `Registros cargados` sigue mostrando que no hay registros sincronizados y que la referencia 2025 no cuenta como datos vivos. Corregir para que tambien muestre la linea base 2025 en registros, separada de la edicion 2026.

## Prompt 12

Incluir mas estadisticas en el tablero para comparaciones futuras, abarcando las dimensiones mas importantes del relevamiento y manteniendo comparacion separada entre linea base 2025 y edicion 2026.
