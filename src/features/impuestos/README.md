# Impuestos (IRPF del ahorro)

En España, lo que ganas con tu dinero (intereses de una cuenta remunerada, dividendos o la ganancia al vender una inversión) paga IRPF en la **base del ahorro**, por tramos:

| Ganancia | Tipo |
| --- | --- |
| Hasta 6.000 € | 19 % |
| De 6.000 a 50.000 € | 21 % |
| De 50.000 a 200.000 € | 23 % |
| De 200.000 a 300.000 € | 27 % |
| Más de 300.000 € | 30 % (desde 2025) |

Cada tramo solo se aplica a la parte de la ganancia que cae dentro de él. Por ejemplo, con 10.000 € de ganancia: 6.000 € × 19 % + 4.000 € × 21 % = 1.980 €.

## Cómo se usa en la app

- En el formulario de una cuenta remunerada o de inversión (y en su tarjeta de **Previsión**) hay un interruptor **«Descontar IRPF»**.
- Si está activado, la previsión a 3, 6 y 12 meses y el gráfico muestran el saldo **después de impuestos**, y la pantalla de la cuenta enseña la tarjeta **«Impuestos a pagar (IRPF)»** con el desglose por tramos.
- No cambia el saldo real de la cuenta: es solo una estimación.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `irpf.ts` | Tramos del IRPF del ahorro y cálculo del impuesto tramo a tramo. |
| `irpf.test.ts` | Pruebas automáticas del cálculo. |
| `TarjetaImpuestos.tsx` | Tarjeta con el IRPF estimado a 12 meses y la tabla de tramos. |
