# Análisis anual

Vista **Año** de la pestaña **Resumen**: cómo te ha ido el año entero. Arriba se elige el año con las flechas (desde el del primer movimiento hasta el actual).

## Qué muestra

| Tarjeta | Contenido |
| --- | --- |
| **AAAA en cifras** | Ingresos, gastos fijos, gastos del día a día, lo ahorrado (o lo que faltó), qué parte de lo que ganaste ahorraste, el gasto medio al mes y los meses de más gasto y de más ahorro. |
| **Mes a mes** | Gráfico de líneas de ingresos y gastos de cada mes (toca o arrastra para ver los datos y el ahorro de cada mes) y una tabla. Tocar un mes de la tabla abre su resumen. |
| **Ahorro e inversión** | Tu objetivo del reparto (ahorro + inversión) frente a lo que te ha sobrado, los **beneficios de inversión cobrados** (movimientos de la categoría *Intereses y dividendos*, incluidos los intereses automáticos de las cuentas remuneradas) y, en el año actual, el dinero en cuentas de ahorro e inversión y lo que se espera que ganen en los próximos 12 meses (con la previsión de cada cuenta, tras el IRPF si está activado). |
| **¿En qué se fue tu dinero?** | Gráfico de quesitos con todos los gastos del año por categoría. |

## Cómo se calcula

- Cada mes se calcula con **el mismo cálculo que el Resumen del mes** (`calcularResumenMes`), así las cifras cuadran: los ingresos y gastos fijos que no marcaste como cobrados o pagados cuentan con su importe previsto.
- Solo cuentan los **meses con algún movimiento** (apuntado o importado de un extracto). Un mes vacío es que aún no usabas la app y se deja fuera.
- Los extractos importados rellenan los meses pasados: importa los PDF del banco de todo el año para tener el análisis completo.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `calculos.ts` | Meses del año, años disponibles, resumen del año, previsión de beneficios a 12 meses y saldo en ahorro e inversión. |
| `calculos.test.ts` | Pruebas automáticas del resumen anual. |
| `VistaAnual.tsx` | La vista: selector de año, tarjetas y aviso si el año no tiene datos. |
| `TarjetasAnuales.tsx` | Selector de año y las tarjetas del año en cifras, mes a mes y ahorro e inversión. |
