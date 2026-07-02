# Manual de usuario

## Ingreso

1. Abrir la URL publica de la app.
2. Ingresar usuario y contrasena.
3. Verificar que el indicador muestre `Online` antes de salir a campo, si se requiere sincronizar inmediatamente.

## Cargar una ficha

1. Entrar en `Instrumento`.
2. Completar las secciones, subsecciones y preguntas numeradas. La numeracion visible ayuda a ubicar cada consulta durante la entrevista.
3. Usar `Tomar GPS` si el dispositivo lo permite.
4. En la seccion `1. Identificacion de la ficha`, revisar primero el mapa de ubicacion: tocar el mapa coloca el pin y arrastrar el pin corrige la posicion. La app actualiza `Latitud` y `Longitud`. La precision GPS se guarda automaticamente solo cuando se usa `Tomar GPS`.
5. Adjuntar `Foto de la FINCA` si corresponde. La app comprime la imagen antes de guardarla.
6. En `Fuentes de alimentos` y `Lugar de obtencion de alimentos`, marcar primero la opcion mas importante, luego la segunda y la tercera. Cada opcion marcada muestra el numero de prioridad.
7. En `Agua`, responder primero si utiliza fuentes naturales. Si responde `SI`, se abren las preguntas de tipo de fuente, uso, propiedades visitadas, frecuencia, tiempo y litros diarios.
8. Guardar borrador si la carga queda incompleta.
9. Presionar `Guardar ficha`.

Si falta un campo obligatorio, la app desplaza la pantalla al primer campo faltante y lo resalta.

Cada pregunta muestra un indicador `i` con ayuda breve para el encuestador.

Las opciones de categoria se cargan con botones. No se usan listas desplegables en el instrumento `2026-03`.

## Administracion de preguntas

Los usuarios con rol `admin` ven un boton `ON/OFF` en cada pregunta del cuestionario y un panel equivalente en `Administracion`.

- `ON`: la pregunta forma parte de la encuesta y puede completarse.
- `OFF`: la pregunta queda bloqueada para admin, desaparece para encuestadores y no se guarda en nuevas fichas.

El cambio se guarda en el backend y se refleja al reconstruir el formulario. Si un encuestador tenia una version anterior abierta, debe volver a cargar la app o iniciar una nueva sesion para recibir el estado actualizado.

Si aparece un mensaje indicando que la activacion requiere backend activo, cierre sesion o recargue la app e ingrese nuevamente con usuario y contrasena. Ese aviso indica que el navegador estaba usando una sesion local de captura, no una sesion real del backend.

Si un administrador oficial ingresa y no ve botones `ON/OFF`, debe recargar la version publica actual. Desde `0.3.5`, la app reconoce tambien el usuario o correo oficial para mantener visible la administracion de preguntas.

Desde `0.3.6`, al iniciar sesion la app actualiza automaticamente el permiso de administracion desde el backend.

Desde `0.3.7`, si la pantalla muestra avisos de sesion local, use `Limpiar sesion local` en el login y luego ingrese nuevamente. Esa limpieza no borra fichas pendientes.

Desde `0.3.8`, si el navegador queda con una version anterior o no aparecen los botones de administracion, use `Actualizar version`. La app limpia la cache propia y vuelve a abrir la URL publica normal, sin parametros. El login se conserva: los encuestadores no ven botones `ON/OFF`; solo los administradores los ven despues de ingresar.

Desde `0.3.9`, tambien se puede ingresar con el usuario operativo `admin`, siempre que use la contrasena administrativa vigente guardada en la hoja `USUARIOS`. Si la contrasena no coincide, la app mostrara `Contrasena incorrecta`.

Desde `0.3.11`, el usuario operativo `admin` mantiene la credencial fija indicada por el responsable del proyecto. Si esa fila fue alterada en `USUARIOS`, el backend la repara al iniciar sesion correctamente.

Desde `0.3.12`, si el navegador vuelve a mostrar el error de cuota al guardar `se_session_v1`, use `Actualizar version` y luego ingrese de nuevo. La app guarda una sesion minima y no borra fichas pendientes ni borradores para resolver ese ingreso.

## Trabajo sin conexion

Si no hay conexion, la ficha queda guardada en `Sincronizacion` como pendiente local. No se borra hasta que el backend confirma guardado.

Para enviar pendientes:

1. Recuperar conexion.
2. Entrar en `Sincronizacion`.
3. Presionar `Enviar pendientes`.

## Revision

En `Registros` se ven dos bloques: `Edicion 2026`, con fichas nuevas sincronizadas desde `REGISTROS`, y `Linea base 2025`, con los registros historicos cargados en `REFERENCIA_2025`.

El bloque `Microdatos 2025 completos` permite cargar la hoja historica completa desde el backend. Use el buscador para ubicar una ficha y el boton `Ver` para abrir todas las respuestas no vacias de esa ficha.

Si la planilla operativa aun no tiene fichas sincronizadas, `Dashboard` muestra la linea base 2025 y `0` para la edicion 2026. A medida que se carguen fichas nuevas, el tablero suma 2026 y permite comparar por comunidad contra 2025.

El tablero tambien muestra una matriz por dimensiones ampliada: alimentos, coccion, medicina, conectividad, vivienda, agua, madera, recursos, pesca, caza, miel, artesania, genero, cultivos, ganaderia y credito. Esa matriz sirve para comparar variables 2025/2026, no solo cantidad de fichas.

En `Mapa` se ve el mapa base real con las comunidades del relevamiento anterior. Si el telefono no puede cargar OpenStreetMap, la app muestra una referencia esquematica local.

## Descarga del instrumento

Desde `Inicio` o `Instrumento`, usar `Descargar instrumento CSV` para obtener la lista de campos visibles para el rol activo, secciones, subsecciones, numero de pregunta, tipo de pregunta, obligatoriedad, estado `activo` y columnas Excel de origen.
