# Cuentas bancarias

Permite registrar todas las cuentas del usuario (corriente, ahorro, inversión, efectivo u otras) con su saldo actual. Las cuentas se ven y se editan desde la página de **Inicio** ([`src/features/inicio`](../inicio/README.md)), que usa los cálculos de esta carpeta.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Define una `Cuenta` (nombre, banco, tipo, saldo y color) y los tipos de cuenta disponibles. |
| `calculos.ts` | Suma de saldos, saldo por tipo y cómo afecta un gasto/ingreso al saldo de una cuenta. |
| `intereses.ts` | Cálculo de los intereses diarios de las cuentas remuneradas (TAE). |
| `intereses.test.ts` | Pruebas automáticas de los intereses. |
| `PantallaDetalleCuenta.tsx` | Pantalla de una cuenta: saldo, TAE, previsión (en inversión y remuneradas), ingresos y gastos fijos y últimos movimientos. |
| `FormularioCuenta.tsx` | Crear, editar o eliminar una cuenta. |
| `CamposRendimiento.tsx` | Parte del formulario para la TAE (cuentas remuneradas) o la rentabilidad esperada (inversión), la aportación mensual y el interruptor **Descontar IRPF**. |

## Cómo se actualizan los saldos

La app **no se conecta al banco**: el saldo inicial lo escribe el usuario. Después:

- Al apuntar un **gasto** en una cuenta, se **resta** de su saldo.
- Al apuntar un **ingreso** (o marcar el sueldo como cobrado), se **suma**.
- Al **editar** o **borrar** un movimiento, el saldo se corrige automáticamente.
- El usuario puede corregir el saldo a mano en cualquier momento.

## Cuentas remuneradas (con TAE)

Al crear o editar una cuenta corriente, de ahorro u otra, se puede activar **«Esta cuenta da intereses»** e indicar su **TAE** (por ejemplo, 2,27 %). A partir de ese día la app funciona como Revolut:

1. Cada día la cuenta gana intereses sobre su saldo: tipo diario = (1 + TAE)^(1/365) − 1. Como el saldo crece, cada día gana un poco más (interés compuesto), y al cabo de un año se gana exactamente la TAE.
2. Al abrir la app (o al volver a ella), se suman al saldo los intereses de todos los días pendientes hasta **ayer**.
3. Los intereses de cada mes se apuntan en **un único movimiento** de ingreso («Intereses de …», categoría *Intereses y dividendos*) que se va actualizando día a día.
4. Solo se suman céntimos enteros; las fracciones de céntimo se guardan y se suman cuando completan un céntimo, para no perder nada.

La TAE que indica el banco es **bruta**: si tu banco te retiene impuestos (en España, normalmente un 19 %), el ingreso real será algo menor. Activando **Descontar IRPF** en la cuenta, la previsión resta ese impuesto y la pantalla de la cuenta muestra la tarjeta **Impuestos a pagar (IRPF)** con el detalle por tramos (ver [`src/features/impuestos`](../impuestos/README.md)).

## Cuentas de inversión

En las cuentas de inversión se puede indicar una **rentabilidad anual esperada** y una **aportación mensual**. No cambian el saldo (el valor real lo actualiza el usuario): solo se usan para la **previsión a 3, 6 y 12 meses** ([`src/features/prevision`](../prevision/README.md)).
