# Movimientos (gastos e ingresos del día a día)

Un **movimiento** es cualquier gasto o ingreso concreto: la compra del supermercado, una cena, una paga extra, el cobro de la nómina...

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Define un `Movimiento`: tipo, importe, fecha, categoría, cuenta, nota y si viene de un ingreso/gasto fijo. |
| `categorias.ts` | Lista de categorías de gasto e ingreso con su icono y color. Para añadir una, copia una línea. |
| `calculos.ts` | Filtrar por mes, agrupar por día, sumar importes, totales por categoría y los quesitos del gráfico. |
| `calculos.test.ts` | Pruebas automáticas de los totales por categoría y de los quesitos. |
| `PantallaMovimientos.tsx` | Pestaña **Movimientos**: totales, gráfico de quesitos, filtros y lista del mes agrupada por días. |
| `TarjetaGastosCategoria.tsx` | Tarjeta **¿En qué se va tu dinero?**: gráfico de quesitos con los gastos del mes por categoría y su leyenda. |
| `FormularioMovimiento.tsx` | Apuntar, editar o eliminar un gasto o ingreso. |

## Gastos "del día a día" y gastos fijos

- Los movimientos **sueltos** (`recurrenteId = null`) son los gastos del día a día: los que consumen tu capacidad de gasto.
- Los movimientos creados al marcar un ingreso mensual o un gasto fijo llevan su `recurrenteId` y cuentan como ingreso mensual o gasto fijo, no como gasto del día a día.

## Gráfico de quesitos

Reparte **todos los gastos del mes** (fijos y del día a día) entre sus categorías. Cada quesito tiene el color de su categoría y la leyenda indica el dinero y el porcentaje.

- Para que se lea bien, como mucho hay **6 quesitos**: si hay más categorías, las más pequeñas se juntan en **«Otras categorías»** (`quesitosPorCategoria` en `calculos.ts`).
- Al **tocar un quesito** (o su fila de la leyenda), el centro muestra sus datos y la lista de abajo enseña **solo los gastos de esa categoría**. Tocarlo otra vez, o pulsar **Ver todos**, quita el filtro.
