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

En `Registros` se ven las fichas recientes. Los usuarios cargadores ven sus propias fichas; administradores y supervisores pueden revisar el conjunto operativo.

Si el backend no responde, `Registros` y `Dashboard` muestran una linea base historica resumida para que la app no quede vacia mientras se corrige el acceso del Apps Script.

## Descarga del instrumento

Desde `Inicio` o `Instrumento`, usar `Descargar instrumento CSV` para obtener la lista de campos, secciones, tipo de pregunta y obligatoriedad.
