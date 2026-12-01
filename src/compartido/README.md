# Compartido

Piezas reutilizables que usan todas las funcionalidades.

| Archivo | Qué hace |
| --- | --- |
| `tema.ts` | Colores (una paleta clara y otra oscura con los mismos nombres), espacios, bordes y tamaños de letra. `useTema()` da los colores del modo actual y `crearEstilos(...)` crea estilos que cambian solos con el modo. Cambia aquí el aspecto de la app. |
| `fechas.ts` | Trabajar con meses (`AAAA-MM`) y fechas (`AAAA-MM-DD`): sumar meses, días del mes, nombres en español... |
| `formato.ts` | Mostrar dinero (`1.234,56 €`), porcentajes, cifras abreviadas para los ejes (`10,5 mil €`) y entender importes escritos por el usuario. |
| `utilidades.ts` | Crear ids únicos, limitar números y pedir confirmación antes de borrar. |
| `componentes/` | Componentes visuales: `Pantalla`, `Tarjeta`, `Boton`, `CampoTexto`, `CampoNumero`, `Interruptor`, `SelectorOpciones`, `SelectorMes`, `SelectorFecha`, `Barras`, `Listas`, `Icono` y los gráficos `GraficoLineas` (puntos y líneas interactivo), `GraficoQuesitos` (tarta con quesitos que se pueden tocar) y `GraficoAnillo`. |

## Modo claro y oscuro

Ningún componente escribe colores a mano: todos los piden al tema.

```tsx
// Colores y estilos de texto del modo actual.
const { colores, texto } = useTema();
// Estilos que se recalculan al cambiar de modo (se declaran fuera del componente).
const useEstilos = crearEstilos((c) => ({ caja: { backgroundColor: c.tarjeta } }));
```
