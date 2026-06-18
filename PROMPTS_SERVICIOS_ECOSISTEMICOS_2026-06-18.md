# Prompts - Servicios Ecosistemicos - 2026-06-18

## Prompt recibido

```text
en el proyecto https://monitorimpactosocial.github.io/servicios_ecosistemicos/en 1.2.3 
Foto de la ficha
la palabra debe ser FINCA y no ficha
```

## Reglas de contexto aplicadas

- Se uso el protocolo AGENTS provisto para apps web institucionales.
- Se revisaron memoria previa del proyecto, manual maestro, README, BITACORA, manuales, `.clasp.json`, `gas/appsscript.json`, `package.json` y service worker.
- Se ejecuto `git status --branch --short` antes de editar.
- El repo activo fue `G:\Mi unidad\MONITOREO_PROGRAMAS_OSVALDO\SERVICIOS_ECOSISTEMICOS\APPWEB`; la carpeta padre no era repo Git.
- Se retiro `desktop.ini` solo dentro de `.git/refs` porque rompia comandos Git como `fatal: bad object refs/.../desktop.ini`.

## Correccion aplicada

- `1.2.3 Foto de la ficha` cambio a `1.2.3 Foto de la FINCA`.
- Se actualizo la fuente generadora `scripts/generate_instrument_from_excel.py` y se regeneraron `instrument-schema.js` y `gas/InstrumentGenerated.gs`.
- Se actualizo el fallback de `gas/Setup.gs`.
- `seedSeInstrument_()` ahora detecta cambios de etiqueta dentro de la misma version del instrumento y reescribe la hoja `INSTRUMENTO` si el setup se ejecuta.
- Se hizo bump a app `0.3.2`, cache-busting `20260618a` y service worker `service-worker-20260618a.js`.
- Se ajustaron README y manuales donde correspondia.

## Validaciones

- `python scripts\generate_instrument_from_excel.py`: 392 campos, 137 catalogos, 430 columnas cubiertas, 0 faltantes.
- `npm run check`: OK.
- Chequeo sintactico GAS con `node --check`: OK.
- `git diff --check`: OK.
- Validacion Node: `foto_ficha.label = "Foto de la FINCA"`.
- Busqueda dirigida: sin `Foto de la ficha` en los archivos vivos revisados.

## Deployment y publicacion

- GAS push: OK, 9 archivos.
- GAS version: `19`.
- Deployment estable: `AKfycbyMxWi5WWLo1q6ThSChxidokH2ZZeFirmgZ9YUDBwh7V3UaPFCk7s39JeZXCea5f_SX @19`.
- Healthcheck `/exec`: `appVersion 0.3.2`, `instrumentVersion 2026-03`, `status online`.
- Commit funcional publicado: `f009ab4` (`Corregir etiqueta foto finca`).
- URL publica verificada: `https://monitorimpactosocial.github.io/servicios_ecosistemicos/?appv=20260618a`.
- Assets verificados: `index.html`, `config.js`, `instrument-schema.js`, `app.js`, `service-worker-20260618a.js`.

## Pendiente

- Ejecutar `setupServiciosEcosistemicos()` desde Apps Script standalone solo si se quiere resembrar la hoja backend `INSTRUMENTO` con la etiqueta corregida. La UI publica ya toma la etiqueta desde `instrument-schema.js`.
