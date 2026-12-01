# Previsión de cuentas de inversión y remuneradas

En la pantalla de una cuenta **de inversión** o **remunerada** (con TAE) aparece la tarjeta **Previsión**, que estima cuánto dinero tendrá la cuenta **dentro de 3, 6 y 12 meses**.

## Cómo se calcula

Cada mes, partiendo del saldo de hoy:

1. El saldo crece con su rentabilidad, con **interés compuesto**:
   - en las cuentas **remuneradas**, con su **TAE** (los intereses se cobran cada día);
   - en las cuentas de **inversión**, con la **rentabilidad anual esperada** que indique el usuario.
2. Se suma la **aportación mensual** (si se ha indicado).

Por ejemplo, 8.000 € al 2,27 % TAE con 200 € al mes:

| Plazo | Saldo estimado | De ellos, intereses |
| --- | --- | --- |
| 3 meses | 8.646 € | 46 € |
| 6 meses | 9.296 € | 96 € |
| 12 meses | 10.606 € | 206 € |

Es una **estimación**: supone que la rentabilidad y la aportación no cambian. La rentabilidad de una inversión no está garantizada.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `calculos.ts` | Decide qué cuentas tienen previsión, qué rentabilidad usar y calcula el saldo mes a mes. |
| `calculos.test.ts` | Pruebas automáticas (por ejemplo: en 12 meses el saldo crece exactamente la rentabilidad anual). |
| `TarjetaPrevision.tsx` | La tarjeta: filas de 3, 6 y 12 meses, gráfico de barras de 12 meses y explicación. |

Los datos que usa (TAE, rentabilidad esperada y aportación mensual) se escriben en el formulario de la cuenta.
