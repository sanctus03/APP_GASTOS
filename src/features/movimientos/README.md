# Movimientos (gastos e ingresos del día a día)

Un **movimiento** es cualquier gasto o ingreso concreto: la compra del supermercado, una cena, una paga extra, el cobro de la nómina...

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Define un `Movimiento`: tipo, importe, fecha, categoría, cuenta, nota y si viene de un ingreso/gasto fijo. |
| `categorias.ts` | Lista de categorías de gasto e ingreso con su icono y color. Para añadir una, copia una línea. |
| `calculos.ts` | Filtrar por mes, agrupar por día, sumar importes, totales por categoría, los quesitos del gráfico y los totales de cada día del calendario. |
| `calculos.test.ts` | Pruebas automáticas de los totales por categoría, de los quesitos y del calendario. |
| `PantallaMovimientos.tsx` | Pestaña **Movimientos**: totales, vista **Por categorías** o **Calendario**, filtros, botones de ingreso extra e **Importar extracto**, y la lista del mes agrupada por días. |
| `TarjetaGastosCategoria.tsx` | Tarjeta **¿En qué se va tu dinero?**: gráfico de quesitos con los gastos por categoría y su leyenda. También la usa el análisis anual (con otro título y otras pistas). |
| `CalendarioMes.tsx` | Tarjeta **Calendario del mes**: cada día con lo que entró (verde) y salió (rojo); cuanto más gasto, más rojo. |
| `FormularioMovimiento.tsx` | Apuntar, editar o eliminar un gasto o ingreso. |

## Gastos "del día a día" y gastos fijos

- Los movimientos **sueltos** (`recurrenteId = null`) son los gastos del día a día: los que consumen tu capacidad de gasto.
- Los movimientos creados al marcar un ingreso mensual o un gasto fijo llevan su `recurrenteId` y cuentan como ingreso mensual o gasto fijo, no como gasto del día a día.

## Gráfico de quesitos

Reparte **todos los gastos del mes** (fijos y del día a día) entre sus categorías. Cada quesito tiene el color de su categoría y la leyenda indica el dinero y el porcentaje.

- Para que se lea bien, como mucho hay **6 quesitos**: si hay más categorías, las más pequeñas se juntan en **«Otras categorías»** (`quesitosPorCategoria` en `calculos.ts`).
- Al **tocar un quesito** (o su fila de la leyenda), el centro muestra sus datos y la lista de abajo enseña **solo los gastos de esa categoría**. Tocarlo otra vez, o pulsar **Ver todos**, quita el filtro.

## Calendario

En la pestaña Movimientos, **Calendario** muestra el mes con la semana empezando en lunes. Cada día indica lo que entró (`+`, en verde) y lo que salió (`−`, en rojo), en cifras cortas (1,2k = 1.200). El fondo es más rojo cuanto más se gastó ese día, y verde suave si solo hubo ingresos. Debajo aparecen el día de más gasto y cuántos días hubo algún gasto.

**Tocar un día** hace que la lista de abajo muestre solo ese día; tocarlo otra vez quita el filtro.

## Movimientos importados de un extracto

Los movimientos que vienen del PDF del banco llevan `origen: 'extracto'` (ver [`src/features/extractos`](../extractos/README.md)). Cuentan como cualquier otro en los resúmenes y gráficos, pero **no cambian el saldo** al editarlos o borrarlos: el saldo de la cuenta ya se puso al día al importar el extracto.
