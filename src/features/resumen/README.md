# Resumen y capacidad de gasto

Es la **pantalla principal** y el "cerebro" de la app: calcula cuánto puedes gastar cada mes.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `capacidad.ts` | **Cálculo principal**: ingresos, fijos, objetivos del reparto, capacidad, disponible, gasto diario, proyección y estado del mes. |
| `capacidad.test.ts` | Pruebas automáticas del cálculo con ejemplos concretos. |
| `PantallaResumen.tsx` | Pestaña **Resumen**: junta todas las tarjetas. |
| `TarjetaCapacidad.tsx` | Tarjeta principal: lo que te queda, barra de progreso y consejos. Exporta `aspectoEstado`, que también usa la página de Inicio. |
| `TarjetasResumen.tsx` | Tarjetas de balance del mes, reparto (con todas las secciones, también las propias), categorías y patrimonio. |
| `PrimerosPasos.tsx` | Guía de bienvenida mientras no hay ingresos configurados. |

## Estados del mes

| Estado | Cuándo |
| --- | --- |
| Vas bien | Has gastado menos del 85 % y, a tu ritmo, no te pasarás. |
| Vas justo | Has gastado el 85 % o más, o a este ritmo te pasarás (se estima a partir del día 7). |
| Te has pasado | Ya has gastado más de tu capacidad, o los gastos fijos no dejan nada para el día a día. |
| Sin datos | Aún no hay ingresos: se muestra la guía de primeros pasos. |
