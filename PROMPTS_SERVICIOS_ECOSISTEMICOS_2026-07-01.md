# Prompts - Servicios Ecosistemicos - 2026-07-01

## Prompt recibido

```text
ahora genera esta correccion

COLOCAR EL MAPA ANTES QUE LOS CUADROS DE REGISTRO

AGREGAR BOTON ON/OFF A CADA PREGUNTA DEL CUESTIONARIO, DE MODO QUE SI UNO ESTA EN OFF LA PREGUNTA NO SE PODRA COMPLETAR Y SOLO EN ADMIN PODRA VER QUE ESTA AHI, EL ENCUESTADOR USUARIO NO LO VERA, LUEGFO EN CUALQUIER MOMENTO EL ADMIN PUEDE DECIDIR ACTIVARLO Y LA PREGUNTA DE INMEDIATO PASARA A FORMAR PARTE DE LA ENCUESTA
```

## Contexto aplicado

- Workspace: `G:\Mi unidad\MONITOREO_PROGRAMAS_OSVALDO\SERVICIOS_ECOSISTEMICOS\APPWEB`.
- URL publica objetivo: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/`.
- Se ejecuto `git status --branch --short` antes de editar.
- Se verifico que no habia `AGENTS.md` local y se siguio el protocolo institucional del proyecto.

## Correccion aplicada

- El mapa de ubicacion de la ficha se movio antes de los campos de registro en la seccion del cuestionario.
- Se agrego estado `fieldStatus` por pregunta, alimentado desde `INSTRUMENTO.activo`.
- El admin ve botones `ON/OFF` por pregunta dentro del cuestionario y una matriz completa en `Administracion`.
- Las preguntas `OFF` quedan deshabilitadas para admin, ocultas para encuestador/cargador y filtradas antes del guardado.
- GAS agrega `setInstrumentFieldStatus`, devuelve `fieldStatus` en `getBootstrap` y preserva `activo` en resembrados.
- Version publica preparada: app `0.3.3`, cache `20260701a`, `service-worker-20260701a.js`.

## Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS con `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF.
- Smoke local `curl` sobre `http://localhost:8765/?appv=local-20260701`: HTTP 200.
- `npx clasp push -f`: OK.
- GAS version: `20`.
- Deployment estable: `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @20`.
- Healthcheck `/exec`: `appVersion 0.3.3`, `instrumentVersion 2026-03`, `status online`.

## Pendiente de esta secuencia

- Commit local funcional: `ede857fb5af1fcb1d8ab21044ac09e130470b7da` (`Agregar control ON OFF de preguntas`).
- Push a GitHub bloqueado por credenciales HTTPS no interactivas: Git no pudo leer usuario para `https://github.com`.
- SSH no disponible para este repo y el conector GitHub devolvio `404` sobre `monitorimpactosocial/servicios_ecosistemicos`.
- Verificacion publica final en GitHub Pages queda pendiente hasta autorizar credenciales y empujar `main`.
