# Correcciones del instrumento - 2026-07-07

## Objetivo

Replantear el instrumento de Servicios Ecosistemicos para concentrarlo en origen, disponibilidad y uso de alimentos, medicina natural, agua, madera y productos del entorno, evitando preguntas generales o productivas que no aportan a ese objetivo.

## Decision metodologica

- El instrumento deja de intentar cubrir todo el Excel historico.
- La version `2026-04` queda focalizada y condicionada.
- Los datos generales quedan separados del bloque de recursos.
- Las preguntas no mencionan actores externos especificos en opciones ni ayudas del cuestionario.
- La produccion propia del hogar o huerta se usa como criterio de no seguimiento: si la respuesta no implica obtencion externa o uso de recursos del entorno, no se abren preguntas adicionales.

## Correcciones implementadas

| Pedido | Implementacion |
| --- | --- |
| Concentrar el instrumento en alimentos, medicina y productos para trabajar | Se reorganizo en 4 bloques: elegibilidad, datos generales, alimentos/coccion/medicina y recursos del entorno. |
| No continuar si quien responde no vive en la casa hace mas de 12 meses | Se agrego pregunta obligatoria de residencia de 12 meses. Las demas secciones quedan condicionadas a esa respuesta. |
| Preguntas condicionadas | Se incorporaron reglas `showWhenAll`, `containsAny` y `any` para mostrar solo seguimientos pertinentes. |
| Si cocina con leña, indagar de donde saca madera | Si marca `Leña` o `Carbón`, se abren lugar, frecuencia y cambio de disponibilidad. |
| Si tiene huerta o produccion propia, no seguir indagando ese aspecto | La opcion `Producción propia del hogar o huerta` no dispara seguimiento de origen externo. |
| Replantear uso en otras comunidades o estancias | Se agrego pregunta sobre obtencion de recursos en otra comunidad o estancias cercanas, con lugar y detalle condicionado. |
| 2.2.1 opciones repetidas y confusas | Se simplifico a un catalogo unico `lugar_recursos`: comunidad, otra comunidad, estancia cercana, monte/bosque/campo natural, arroyo/rio/tajamar/naciente, comercio/mercado y otro. |
| Metodos de coccion demasiado desagregados | Se simplifico a leña, carbón, gas, electricidad, no cocina y otro. |
| Medicina natural debe abrir preguntas de donde, cada cuanto y que recolecta | Si marca medicina natural recolectada, se abren detalle, lugar, frecuencia y cambio de disponibilidad. |
| Sacar comunicacion/celular | Se elimino del instrumento focalizado y del dashboard. |
| Separar datos generales de recursos | Se creo bloque `Datos generales del hogar` separado del bloque `Recursos del entorno`. |
| Tipo de vivienda con ayudas `(i)` | Se agrego ayuda contextual para casa, rancho, departamento e improvisada. |
| Opcion 3 de vivienda | Quedo como `3: Departamento`; se elimino `piso`. |
| Definir materiales de pared | Se agrego ayuda para estaqueo, adobe, madera, ladrillo, bloque, tronco de palma y materiales reutilizados. |
| Materiales de pared/techo relacionados a recursos | Si pared o techo usa paja, madera, tronco, carton/hule/madera de embalaje u otro material natural/reutilizado, se pregunta origen y cambio de disponibilidad. |
| Luz electrica en seccion general | Quedo en `Datos generales del hogar`. |
| Desague sanitario simplificado | Se redujo a red, camara/pozo, letrina, superficie/cauce, no tiene y otro. |
| Opciones `Otro` sueltas | Los campos `Otro` quedan condicionados a la opcion correspondiente. |

## Cambios tecnicos

- Version local app: `0.4.0`.
- Version instrumento: `2026-04`.
- Cache/assets: `20260707a`.
- Archivos principales:
  - `scripts/generate_instrument_from_excel.py`
  - `instrument-schema.js`
  - `gas/InstrumentGenerated.gs`
  - `app.js`
  - `config.js`
  - `gas/Config.gs`
  - `index.html`
  - `service-worker-20260707a.js`
  - `docs/cobertura_instrumento_excel_2026-06-17.md`

## Pendientes de validacion

- Revision metodologica con Latiffi y equipo antes de publicar.
- Probar flujo completo en navegador: residencia menor a 12 meses, huerta propia, leña/carbon, medicina natural, materiales naturales y uso en estancias.
- Confirmar si se desea mantener el branding institucional visible en la pantalla de login o si tambien debe ocultarse para reducir sesgo.
- Confirmar si algunas columnas excluidas del Excel historico deben conservarse como datos generales minimos.
- Ejecutar `setupServiciosEcosistemicos()` despues del despliegue GAS para sembrar `INSTRUMENTO` version `2026-04`.

## Estado

Implementado localmente y validado por sintaxis con `npm run check`. Pendiente prueba visual/end-to-end y despliegue porque el remoto Git configurado sigue sin acceso confirmado desde este entorno.
