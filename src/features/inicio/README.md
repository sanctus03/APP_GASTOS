# Inicio (página principal)

Es la primera pantalla de la app. Muestra **todo tu dinero de un vistazo**: el total entre todas las cuentas y lo que hay en cada una.

## Qué se ve

1. **Bloque verde con el dinero total**: la suma de todas las cuentas, en cuántas está repartido, los **intereses ganados este mes** por las cuentas remuneradas y unos recuadros con el dinero por tipo de cuenta (corriente, ahorro, inversión...). Si alguna cuenta está en negativo (por ejemplo, una tarjeta de crédito), se avisa.
2. **Gráfico de anillo "Cómo se reparte tu dinero"**: cada trozo es una cuenta, con su color, y la leyenda indica qué porcentaje del total tiene.
3. **Fichas de cuenta**: un recuadro por cuenta, de más a menos dinero, con su saldo, su TAE o rentabilidad esperada (si la tiene) y una barra con su parte del total. Al tocar una ficha se abre la **pantalla de la cuenta**, con su previsión a 3, 6 y 12 meses si es de inversión o remunerada (ver [`src/features/cuentas`](../cuentas/README.md)). La última ficha, **Añadir cuenta**, crea una nueva.

Si todavía no hay cuentas, la página invita a crear la primera o a probar la app con datos de ejemplo.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `calculos.ts` | Ordena las cuentas de más a menos dinero, calcula el porcentaje de cada una y suma lo positivo y lo negativo. |
| `calculos.test.ts` | Pruebas automáticas de esos cálculos. |
| `PantallaInicio.tsx` | La página completa: junta las tres partes de arriba. |
| `TarjetaTotal.tsx` | El bloque verde con el dinero total y las pastillas por tipo. |
| `GraficoCuentas.tsx` | La tarjeta con el gráfico de anillo y su leyenda. |
| `FichaCuenta.tsx` | Las fichas de cada cuenta y la ficha de "Añadir cuenta". |

El gráfico de anillo en sí es un componente reutilizable que vive en [`src/compartido/componentes/GraficoAnillo.tsx`](../../compartido/componentes/GraficoAnillo.tsx).

## Cómo se calculan los porcentajes

- El **dinero total** es la suma de todos los saldos, incluidos los negativos.
- Los **porcentajes** de cada cuenta se calculan solo sobre el dinero en positivo, para que siempre sumen 100 %. Una cuenta en negativo aparece con 0 % y su saldo en rojo.
