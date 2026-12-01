# Copia de seguridad

Tus datos **solo se guardan en este dispositivo** (en la web app, dentro del almacenamiento de Safari). Si cambias de móvil o se borran los datos del navegador, se perderían. Por eso, en **Ajustes → Copia de seguridad** puedes:

- **Guardar copia de seguridad**: crea un archivo `cuentas-claras-copia-AAAA-MM-DD.json` con todas tus cuentas, movimientos, ingresos y gastos fijos, reparto y moneda. En el iPhone se abre el menú **Compartir**, desde el que puedes elegir **Guardar en Archivos** (por ejemplo en iCloud Drive) o enviártelo por correo.
- **Recuperar una copia**: eliges un archivo de copia y la app **sustituye** tus datos actuales por los de la copia (antes te pide confirmación).

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `copia.ts` | Convierte los datos en el texto del archivo y al revés. Al leer, comprueba que el archivo es una copia de esta app y que no está dañado. |
| `copia.test.ts` | Pruebas automáticas: lo que se guarda es lo que se recupera, y los archivos incorrectos se rechazan. |
| `archivos.web.ts` | Versión para el navegador (web app): menú Compartir o descarga, y selector de archivos. |
| `archivos.ts` | Versión para la app nativa (iOS/Android): comparte la copia con el menú del sistema. Recuperar solo está disponible en la versión web. |
| `TarjetaCopiaSeguridad.tsx` | La tarjeta con los botones que aparece en Ajustes. |

Expo elige automáticamente `archivos.web.ts` en el navegador y `archivos.ts` en iOS y Android.

## Formato del archivo

Es un archivo de texto (JSON) que se puede abrir con cualquier editor:

```json
{
  "app": "cuentas-claras",
  "version": 1,
  "fecha": "2026-12-01T18:00:00.000Z",
  "datos": { "cuentas": [...], "movimientos": [...], "recurrentes": [...], "reparto": {...}, "baseReparto": "ingresos", "moneda": "EUR" }
}
```
