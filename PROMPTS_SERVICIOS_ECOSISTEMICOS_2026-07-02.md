# Prompts - Servicios Ecosistemicos - 2026-07-02

## Prompt recibido

```text
no puedo usar el boton de acgtivacion ,tengo este error "La activacion de preguntas requiere backend activo."
```

## Diagnostico

- El backend `/exec` respondia online y la app publica anterior ya servia `APP_VERSION 0.3.3`.
- El mensaje provenia de `toggleFieldStatus()` cuando el navegador estaba en una sesion local `LOCAL-`.
- La sesion local puede quedar guardada despues de un bloqueo anterior del backend y permite ver controles de admin local, pero no permite escribir en `INSTRUMENTO.activo`.

## Correccion aplicada

- Version publica preparada: app `0.3.4`, cache `20260702a`, `service-worker-20260702a.js`.
- `init()` descarta sesiones `LOCAL-` si `config.js` ya tiene backend `/exec` configurado.
- El boton ON/OFF fuerza reingreso con usuario y contrasena reales si se intenta usar desde una sesion local.
- Se documenta que la activacion ON/OFF requiere sesion backend activa.

## Validaciones y deployment

- `npm run check`: OK.
- Chequeo sintactico GAS con `node --check`: OK.
- `git diff --check`: OK, solo avisos CRLF.
- `npx clasp push -f`: OK.
- GAS version: `21`.
- Deployment estable: `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @21`.
- Healthcheck `/exec`: `appVersion 0.3.4`, `instrumentVersion 2026-03`, `status online`.
- POST real con JSON: backend proceso la solicitud y devolvio `Usuario no encontrado` para usuario ficticio, sin HTML de Google ni bloqueo de permisos.
- Pendiente: commit/push y verificacion publica con `?appv=20260702a`.
