# Configuración

Página **Configuración**, en la pestaña **Ajustes** de la barra inferior (el nombre corto cabe mejor en móviles estrechos). Reúne todo lo que se puede ajustar, por apartados:

1. **Accesibilidad**: modo claro, oscuro o automático (sigue al móvil).
2. **Plantillas**: el reparto de ingresos en una tarjeta desplegable. Dentro están las plantillas rápidas y la **Personalizada** (que despliega los porcentajes en % o en euros y las secciones propias) y, más abajo, sobre qué se aplican los porcentajes (ver `src/features/reparto`).
3. **Configuración de cuentas**: la lista de cuentas con su saldo; al tocar una se abre (para verla, editarla o borrarla) y hay un botón para añadir otra (`src/features/cuentas/TarjetaConfigCuentas.tsx`).
4. **Unidad monetaria**: la moneda con la que se muestran los importes.
5. **Categorías**: categorías propias de gasto o de ingreso (ver `src/features/categorias`).
6. **Sistema**: copia de seguridad, cargar datos de ejemplo y borrar todos los datos.

Al final aparece la versión de la app.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `PantallaConfiguracion.tsx` | La pantalla completa con sus seis apartados. |
| `TarjetaApariencia.tsx` | Las tres opciones de apariencia, cada una con una muestra en miniatura. |

## Cómo funciona el modo oscuro

Los colores de la app están en `src/compartido/tema.ts`, en dos paletas con los mismos nombres (clara y oscura). Cada pantalla pide los colores con `useTema()` y crea sus estilos con `crearEstilos(...)`, así que al cambiar la apariencia toda la app se vuelve a pintar con la otra paleta. La elección se guarda en el dispositivo junto al resto de datos.
