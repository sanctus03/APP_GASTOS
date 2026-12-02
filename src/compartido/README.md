# Compartido

Piezas reutilizables que usan todas las funcionalidades.

| Archivo | Qué hace |
| --- | --- |
| `tema.ts` | Colores (una paleta clara y otra oscura con los mismos nombres), espacios, bordes y tamaños de letra. `useTema()` da los colores del modo actual y `crearEstilos(...)` crea estilos que cambian solos con el modo. Cambia aquí el aspecto de la app. |
| `fechas.ts` | Trabajar con meses (`AAAA-MM`) y fechas (`AAAA-MM-DD`): sumar meses, días del mes, nombres en español... |
| `formato.ts` | Mostrar dinero (`1.234,56 €`), porcentajes, cifras abreviadas para los ejes (`10,5 mil €`) y entender importes escritos por el usuario. |
| `utilidades.ts` | Crear ids únicos, limitar números y pedir confirmación antes de borrar. |
| `componentes/` | Componentes visuales: `Pantalla`, `Tarjeta`, `Boton`, `CampoTexto`, `CampoNumero`, `Interruptor`, `SelectorOpciones`, `SelectorFecha` (campo de fecha que abre las ruedas), `Barras`, `Listas`, `Icono` (iconos Ionicons y, con el prefijo `mi:`, Material) y los gráficos `GraficoLineas` (puntos y líneas interactivo), `GraficoQuesitos` (tarta con quesitos que se pueden tocar) y `GraficoAnillo`. |
| `componentes/Rueda.tsx` | Una rueda estilo iPhone: una columna que se desliza y se para en una opción. |
| `componentes/RuedaFecha.tsx` | `RuedasFecha` (ruedas Día · Mes · Año o Mes · Año juntas) y `HojaFecha` (ventana con esas ruedas, la fecha en palabras y "Hoy"/"Ayer"). |
| `componentes/HojaInferior.tsx` | Ventana que sube desde abajo con "Cancelar", un título y "Hecho" (deja libre la barra de inicio del iPhone). |

## Modo claro y oscuro

Ningún componente escribe colores a mano: todos los piden al tema.

```tsx
// Colores y estilos de texto del modo actual.
const { colores, texto } = useTema();
// Estilos que se recalculan al cambiar de modo (se declaran fuera del componente).
const useEstilos = crearEstilos((c) => ({ caja: { backgroundColor: c.tarjeta } }));
```
