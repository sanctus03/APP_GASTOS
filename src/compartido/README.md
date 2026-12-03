# Compartido

Piezas reutilizables que usan todas las funcionalidades.

| Archivo | Qué hace |
| --- | --- |
| `tema.ts` | Colores (paletas clara y oscura de **cristal** y sus versiones **sólidas**, todas con los mismos nombres), espacios, bordes y tamaños de letra, y las ayudas del cristal (`superficieCristal`, `sombraCristal`, `reflejoCristal`, `desenfoque`, `degradadoGel`, `fondoAura`). `useTema()` da los colores del modo actual y `crearEstilos(...)` crea estilos que cambian solos con el modo. Cambia aquí el aspecto de la app. |
| `efectos/` | Preferencias de **animaciones** y **transparencia** (`efectos.ts`, con `useMovimientoReducido()`), la animación de entrada en cascada (`Aparecer.tsx`) y la inclinación 3D que sigue al dedo (`useInclinacion3D.ts`). |
| `cristal/` | Las piezas flotantes de cristal: la **barra de pestañas** con su burbuja que se desliza (`BarraPestanas.tsx`), la **cabecera** que se vuelve de cristal al desplazar (`CabeceraCristal.tsx`) y el **fondo de luz** del móvil (`FondoAura.tsx`). |
| `rendimiento/` | Fluidez de las pestañas: `PestanaCongelable` (con `<Activity>` de React, la pestaña que no se ve no se redibuja y sale de la página) y `usePrecargarPestanas` (prepara las demás pestañas en los ratos libres para que el primer toque sea instantáneo). `Pantalla` recuerda dónde te quedaste al desplazar y lo recupera al volver. |
| `fechas.ts` | Trabajar con meses (`AAAA-MM`) y fechas (`AAAA-MM-DD`): sumar meses, días del mes, nombres de meses y días en el idioma elegido... |
| `formato.ts` | Mostrar dinero (`1.234,56 €`), porcentajes, cifras abreviadas para los ejes (`10,5 mil €`) y entender importes escritos por el usuario. |
| `utilidades.ts` | Crear ids únicos (aleatorios e imposibles de adivinar, con `crypto.randomUUID`), limitar números y pedir confirmación antes de borrar. |
| `idioma/` | Traducción de la app al inglés: `t('texto')` y el diccionario. Ver su `README.md`. |
| `componentes/` | Componentes visuales: `Pantalla`, `Tarjeta`, `Boton`, `CampoTexto`, `CampoNumero`, `Interruptor`, `SelectorOpciones`, `SelectorFecha` (campo de fecha que abre las ruedas), `Barras`, `Listas`, `Icono` (iconos Ionicons y, con el prefijo `mi:`, Material) y los gráficos `GraficoLineas` (puntos y líneas interactivo), `GraficoQuesitos` (tarta en 3D: al tocar un quesito se levanta y se separa con una animación) y `GraficoAnillo` (el mismo efecto en forma de anillo). `TarjetaDesplegable` es una tarjeta que se abre y se cierra al tocar su cabecera. |
| `componentes/geometria3d.ts` | Los cálculos de la perspectiva 3D de los quesitos (sin dibujar nada), con sus pruebas en `geometria3d.test.ts`. |
| `componentes/Rueda.tsx` | Una rueda estilo iPhone: una columna que se desliza y se para en una opción. |
| `componentes/RuedaFecha.tsx` | `RuedasFecha` (ruedas Día · Mes · Año o Mes · Año juntas) y `HojaFecha` (ventana con esas ruedas, la fecha en palabras y "Hoy"/"Ayer"). |
| `componentes/HojaInferior.tsx` | Ventana de cristal que sube desde abajo con "Cancelar", un título y "Hecho" (o solo una X si es un menú) y deja libre la barra de inicio del iPhone. |
| `componentes/BaldosaAcceso.tsx` | Baldosa de cristal pequeña (gema, nombre, explicación y cifra) que abre otra pantalla. Se usan de dos en dos. |
| `componentes/CampoBusqueda.tsx` | Buscador en forma de píldora con lupa y una X para borrar (como el del iPhone). |

## Aspecto de cristal (versión 1.6.5)

La app imita el cristal de iOS sin gastar de más:

- **Fondo con luz**: cuatro manchas de color muy difusas (verde, azul, morado y ámbar). En la web se pintan **una sola vez** en el fondo de la página; en el móvil, con SVG (`cristal/FondoAura.tsx`). Son estáticas: no cuestan nada al desplazar.
- **Tarjetas**: un relleno blanco (o azul noche) translúcido, un canto luminoso, un reflejo diagonal y una sombra suave (`superficieCristal`). **No** llevan desenfoque de fondo: es lo más caro para el móvil y, como el fondo ya es difuso, no se nota.
- **Desenfoque real** (`backdrop-filter`) solo en lo que flota encima del contenido: la barra de pestañas, la cabecera al desplazar y las hojas que suben desde abajo.
- **Botones de gel**: el botón principal lleva un degradado de brillo arriba y sombra abajo (`degradadoGel`); al pulsarlo se hunde.
- **3D**: el bloque del dinero total se inclina siguiendo el dedo y un brillo lo recorre (`efectos/useInclinacion3D.ts`); las tarjetas pulsables se hunden un poco al tocarlas.
- **Animaciones**: las tarjetas de cada pantalla entran en cascada (`efectos/Aparecer.tsx`), las pestañas cambian con un deslizamiento corto y la burbuja de la barra se desliza a la pestaña elegida. En la web son animaciones CSS (las hace la tarjeta gráfica, sin JavaScript); en el móvil, `Animated` con el controlador nativo.

En **Ajustes → Apariencia → Efectos** se pueden dejar las animaciones al **mínimo** (también si el móvil tiene *Reducir movimiento*) y poner las superficies **sólidas** (paletas opacas sin aura: más contraste y menos trabajo para móviles antiguos). Estas dos preferencias se guardan aparte (`auren-efectos`) y no contienen datos personales.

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
