# Compartido

Piezas reutilizables que usan todas las funcionalidades.

| Archivo | Qué hace |
| --- | --- |
| `tema.ts` | Colores (una paleta clara y otra oscura con los mismos nombres), espacios, bordes y tamaños de letra. `useTema()` da los colores del modo actual y `crearEstilos(...)` crea estilos que cambian solos con el modo. Cambia aquí el aspecto de la app. |
| `fechas.ts` | Trabajar con meses (`AAAA-MM`) y fechas (`AAAA-MM-DD`): sumar meses, días del mes, nombres de meses y días en el idioma elegido... |
| `formato.ts` | Mostrar dinero (`1.234,56 €`), porcentajes, cifras abreviadas para los ejes (`10,5 mil €`) y entender importes escritos por el usuario. |
| `utilidades.ts` | Crear ids únicos (aleatorios e imposibles de adivinar, con `crypto.randomUUID`), limitar números y pedir confirmación antes de borrar. |
| `idioma/` | Traducción de la app al inglés: `t('texto')` y el diccionario. Ver su `README.md`. |
| `componentes/` | Componentes visuales: `Pantalla`, `Tarjeta`, `Boton`, `CampoTexto`, `CampoNumero`, `Interruptor`, `SelectorOpciones`, `SelectorFecha` (campo de fecha que abre las ruedas), `Barras`, `Listas`, `Icono` (iconos Ionicons y, con el prefijo `mi:`, Material) y los gráficos `GraficoLineas` (puntos y líneas interactivo), `GraficoQuesitos` (tarta en 3D: al tocar un quesito se levanta y se separa con una animación) y `GraficoAnillo` (el mismo efecto en forma de anillo). `TarjetaDesplegable` es una tarjeta que se abre y se cierra al tocar su cabecera. |
| `componentes/geometria3d.ts` | Los cálculos de la perspectiva 3D de los quesitos (sin dibujar nada), con sus pruebas en `geometria3d.test.ts`. |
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

## Gráficos de quesitos en 3D

`GraficoQuesitos` dibuja la tarta inclinada hacia atrás, con grosor: la cara de arriba, la pared de fuera (mitad de delante), la pared del hueco (mitad de atrás) y las caras de corte del quesito elegido. Al tocar un quesito, se levanta y se separa del resto con una animación de 0,38 s que frena al final. Si el móvil tiene activado *Reducir movimiento*, el cambio es inmediato.

Los cálculos están en `componentes/geometria3d.ts`: cada punto se describe por su ángulo, su radio y su altura, y la inclinación aplasta la parte vertical (los círculos se ven como elipses).
