# Inicio (página principal)

Es la primera pantalla de la app. Muestra **todo tu dinero de un vistazo**: el total entre todas las cuentas y lo que hay en cada una.

## Qué se ve

1. **Bloque con el dinero total** (fondo degradado del color de la marca, en modo claro y oscuro): la suma de todas las cuentas, en cuántas está repartido, los **intereses ganados este mes** por las cuentas remuneradas y unos recuadros con el dinero por tipo de cuenta (corriente, ahorro, inversión...). Si alguna cuenta está en negativo (por ejemplo, una tarjeta de crédito), se avisa.
2. **Fila deslizable de cuentas**: todas las cuentas en una sola fila que se desliza de lado, **ordenadas solas de más a menos dinero**. Cada ficha tiene su saldo, su TAE o rentabilidad esperada (y si descuenta IRPF) y una barra con su parte del total. Al soltar el dedo, la fila encaja en la ficha más cercana. Al tocar una ficha se abre la **pantalla de la cuenta**, con su previsión a 3, 6 y 12 meses si es de inversión o remunerada (ver [`src/features/cuentas`](../cuentas/README.md)). La última ficha, **Añadir cuenta**, crea una nueva.
3. **Gráfico de anillo "Cómo se reparte tu dinero"**: cada trozo es una cuenta, con su color, y la leyenda indica su saldo y qué porcentaje del total tiene.
4. **Tu capacidad este mes**: con tu sueldo y el reparto elegido en Configuración, cuánto te queda para gastar en el día a día (con una barra de lo ya gastado y cuánto puedes gastar al día), cuánto deberías **ahorrar** y cuánto **invertir** este mes. Si has creado secciones propias (por ejemplo, «Viajes» dentro del ahorro), aparecen debajo de su grupo. Arriba a la derecha se indica si vas bien, justo o te has pasado.

Si todavía no hay cuentas, la página invita a crear la primera o a probar la app con datos de ejemplo.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `calculos.ts` | Ordena las cuentas de más a menos dinero, calcula el porcentaje de cada una y suma lo positivo y lo negativo. |
| `calculos.test.ts` | Pruebas automáticas de esos cálculos. |
| `PantallaInicio.tsx` | La página completa: junta las cuatro partes de arriba y calcula la capacidad del mes en curso. |
| `TarjetaTotal.tsx` | El bloque con el dinero total (degradado dibujado con SVG) y las pastillas por tipo. Todas sus medidas son un 15 % más pequeñas que las originales (función `r`). |
| `FichaCuenta.tsx` | Las fichas de cada cuenta (todas del mismo ancho, `ANCHO_FICHA`) y la ficha de "Añadir cuenta". |
| `GraficoCuentas.tsx` | La tarjeta con el gráfico de anillo y su leyenda. |
| `TarjetaCapacidades.tsx` | La tarjeta "Tu capacidad este mes" (gasto, ahorro e inversión). Usa el cálculo de [`src/features/resumen/capacidad.ts`](../resumen/capacidad.ts). |

El gráfico de anillo en sí es un componente reutilizable que vive en [`src/compartido/componentes/GraficoAnillo.tsx`](../../compartido/componentes/GraficoAnillo.tsx).

## Cómo se calculan los porcentajes

- El **dinero total** es la suma de todos los saldos, incluidos los negativos.
- Los **porcentajes** de cada cuenta se calculan solo sobre el dinero en positivo, para que siempre sumen 100 %. Una cuenta en negativo aparece con 0 % y su saldo en rojo.
