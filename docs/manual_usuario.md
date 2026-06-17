# Manual de usuario

## Ingreso

1. Abrir la URL publica de la app.
2. Ingresar usuario y contrasena.
3. Verificar que el indicador muestre `Online` antes de salir a campo, si se requiere sincronizar inmediatamente.

## Cargar una ficha

1. Entrar en `Instrumento`.
2. Completar las secciones del formulario.
3. Usar `Tomar GPS` si el dispositivo lo permite.
4. En la seccion `Ubicacion, vivienda y servicios`, revisar el mapa de ubicacion: tocar el mapa coloca el pin y arrastrar el pin corrige la posicion. La app actualiza `Latitud` y `Longitud`.
5. Guardar borrador si la carga queda incompleta.
6. Presionar `Guardar ficha`.

Si falta un campo obligatorio, la app desplaza la pantalla al primer campo faltante y lo resalta.

## Trabajo sin conexion

Si no hay conexion, la ficha queda guardada en `Sincronizacion` como pendiente local. No se borra hasta que el backend confirma guardado.

Para enviar pendientes:

1. Recuperar conexion.
2. Entrar en `Sincronizacion`.
3. Presionar `Enviar pendientes`.

## Revision

En `Registros` se ven dos bloques: `Edicion 2026`, con fichas nuevas sincronizadas desde `REGISTROS`, y `Linea base 2025`, con los registros historicos cargados en `REFERENCIA_2025`.

Si la planilla operativa aun no tiene fichas sincronizadas, `Dashboard` muestra la linea base 2025 y `0` para la edicion 2026. A medida que se carguen fichas nuevas, el tablero suma 2026 y permite comparar por comunidad contra 2025.

El tablero tambien muestra una matriz por dimensiones: alimentos, vivienda, agua, madera, pesca, caza, miel y artesania. Esa matriz sirve para ver cambios futuros en porcentajes y distribuciones, no solo cantidad de fichas.

En `Mapa` se ve el mapa base real con las comunidades del relevamiento anterior. Si el telefono no puede cargar OpenStreetMap, la app muestra una referencia esquematica local.

## Descarga del instrumento

Desde `Inicio` o `Instrumento`, usar `Descargar instrumento CSV` para obtener la lista de campos, secciones, tipo de pregunta y obligatoriedad.
