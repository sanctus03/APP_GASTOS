# Configuración

Página **Configuración**, en la pestaña **Ajustes** de la barra inferior (el nombre corto cabe mejor en móviles estrechos). Reúne todo lo que se puede ajustar, por apartados:

1. **Accesibilidad**: modo claro, oscuro o automático (sigue al móvil) e **idioma** de la app, español o inglés (`TarjetaIdioma.tsx`).
2. **Seguridad**: código (PIN o contraseña), Face ID y bloqueo automático (ver `src/features/seguridad`).
3. **Plantillas**: el reparto de ingresos en una tarjeta desplegable. Dentro están las plantillas rápidas y la **Personalizada** (que despliega los porcentajes en % o en euros y las secciones propias) y, más abajo, sobre qué se aplican los porcentajes (ver `src/features/reparto`).
4. **Cuentas**: el desplegable **Configuración de cuentas** (`src/features/cuentas/TarjetaConfigCuentas.tsx`), que reúne:
   - **Gestión de cuentas**: la lista de cuentas con su saldo; al tocar una se abre (para verla, editarla o borrarla) y hay un botón para añadir otra.
   - **Unidad monetaria**: la moneda con la que se muestran los importes.
5. **Sistema**: copia de seguridad cifrada, cargar datos de ejemplo y borrar todos los datos.

Las **categorías propias** ya no están aquí: desde la versión 1.6 se gestionan al final de la pestaña **Movimientos**, junto a los gastos e ingresos que clasifican.

Al final aparece la versión de la app.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `PantallaConfiguracion.tsx` | La pantalla completa con sus cinco apartados. |
| `TarjetaApariencia.tsx` | Las tres opciones de apariencia, cada una con una muestra en miniatura. |
| `TarjetaIdioma.tsx` | Español o inglés. El cambio es inmediato en toda la app (también fechas y pantalla de bloqueo). |

## Cómo funciona el modo oscuro

Los colores de la app están en `src/compartido/tema.ts`, en dos paletas con los mismos nombres (clara y oscura). Cada pantalla pide los colores con `useTema()` y crea sus estilos con `crearEstilos(...)`, así que al cambiar la apariencia toda la app se vuelve a pintar con la otra paleta. La elección se guarda en el dispositivo junto al resto de datos.
