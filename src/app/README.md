# Rutas (pantallas)

Expo Router convierte cada archivo de esta carpeta en una pantalla. Para que el código esté **ordenado por funcionalidades**, estos archivos solo enlazan con las pantallas que viven en `src/features/`.

| Archivo | Dirección | Pantalla |
| --- | --- | --- |
| `_layout.tsx` | — | Navegación principal: pestañas + formularios como ventanas, modo claro u oscuro, idioma, pantalla de bloqueo y cortina de privacidad (ver `src/features/seguridad`) y, en la web, las zonas seguras del iPhone (esquinas y barra de inicio). Mientras la app está bloqueada, la navegación queda oculta del todo. |
| `(pestanas)/_layout.tsx` | — | Barra de pestañas inferior. Las pestañas que no se ven se "congelan" (`freezeOnBlur`): no se vuelven a dibujar hasta que vuelves a ellas, y la app va más fluida. |
| `(pestanas)/index.tsx` | `/` | Inicio (página principal, con el logo arriba): dinero total y su evolución, cuentas y capacidad del mes. |
| `(pestanas)/resumen.tsx` | `/resumen` | Resumen del periodo elegido (un mes o varios). |
| `(pestanas)/movimientos.tsx` | `/movimientos` | Movimientos. |
| `(pestanas)/plan.tsx` | `/plan` | Ingresos mensuales y gastos fijos. |
| `(pestanas)/configuracion.tsx` | `/configuracion` | Ajustes: accesibilidad (modo claro u oscuro e idioma), seguridad, plantillas del reparto, configuración de cuentas (cuentas y moneda) y sistema (copia de seguridad y datos). |
| `cuenta/[id].tsx` | `/cuenta/<id>` | Pantalla de una cuenta (saldo, previsión y movimientos). |
| `editar-cuenta/[id].tsx` | `/editar-cuenta/nueva`, `/editar-cuenta/<id>` | Formulario de cuenta. |
| `movimiento/[id].tsx` | `/movimiento/nuevo`, `/movimiento/<id>` | Formulario de gasto o ingreso. |
| `categoria/[id].tsx` | `/categoria/nueva` (opcional `?tipo=gasto` o `?tipo=ingreso`), `/categoria/<id>` | Formulario de categoría propia (nombre, icono de la galería y color). |
| `importar-extracto.tsx` | `/importar-extracto` (opcional `?cuenta=<id>`) | Importar el extracto del banco en PDF. |
| `inversion.tsx` | `/inversion` | Inversión y mercados: tus cuentas de inversión y los mercados nacionales e internacionales. |
| `asistente.tsx` | `/asistente` | Asistente: chat de dudas sin internet (se abre solo desde Inicio). |
| `recurrente/[id].tsx` | `/recurrente/nuevo`, `/recurrente/<id>` | Formulario de ingreso mensual o gasto fijo. |

Los paréntesis de `(pestanas)` indican un **grupo**: agrupa pantallas sin añadir nada a la dirección.
