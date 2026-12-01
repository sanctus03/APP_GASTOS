# Configuración

Página **Configuración**, en la pestaña **Ajustes** de la barra inferior (el nombre corto cabe mejor en móviles estrechos). Sustituye a la antigua pestaña «Reparto» y a la ventana de «Ajustes». Reúne todo lo que se puede ajustar:

1. **Apariencia**: modo claro, oscuro o automático (sigue al móvil).
2. **Reparto de ingresos**: plantillas rápidas, porcentajes en % o en euros, secciones propias, base del reparto y vista previa del mes (ver `src/features/reparto`).
3. **General**: moneda, copia de seguridad y datos (cargar ejemplo o borrar todo).

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `PantallaConfiguracion.tsx` | La pantalla completa con los tres bloques. |
| `TarjetaApariencia.tsx` | Las tres opciones de apariencia, cada una con una muestra en miniatura. |

## Cómo funciona el modo oscuro

Los colores de la app están en `src/compartido/tema.ts`, en dos paletas con los mismos nombres (clara y oscura). Cada pantalla pide los colores con `useTema()` y crea sus estilos con `crearEstilos(...)`, así que al cambiar la apariencia toda la app se vuelve a pintar con la otra paleta. La elección se guarda en el dispositivo junto al resto de datos.
