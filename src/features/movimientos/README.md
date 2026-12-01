# Movimientos (gastos e ingresos del día a día)

Un **movimiento** es cualquier gasto o ingreso concreto: la compra del supermercado, una cena, una paga extra, el cobro de la nómina...

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Define un `Movimiento`: tipo, importe, fecha, categoría, cuenta, nota y si viene de un ingreso/gasto fijo. |
| `categorias.ts` | Lista de categorías de gasto e ingreso con su icono y color. Para añadir una, copia una línea. |
| `calculos.ts` | Filtrar por mes, agrupar por día, sumar importes y totales por categoría. |
| `PantallaMovimientos.tsx` | Pestaña **Movimientos**: lista del mes agrupada por días, totales y filtros. |
| `FormularioMovimiento.tsx` | Apuntar, editar o eliminar un gasto o ingreso. |

## Gastos "del día a día" y gastos fijos

- Los movimientos **sueltos** (`recurrenteId = null`) son los gastos del día a día: los que consumen tu capacidad de gasto.
- Los movimientos creados al marcar un ingreso mensual o un gasto fijo llevan su `recurrenteId` y cuentan como ingreso mensual o gasto fijo, no como gasto del día a día.
