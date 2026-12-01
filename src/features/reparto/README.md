# Reparto de ingresos (porcentajes de gasto, ahorro e inversión)

El usuario decide qué porcentaje de sus ingresos va a cada destino:

- **Gasto**: para vivir (gastos fijos + día a día).
- **Ahorro**: colchón, fondo de emergencia...
- **Inversión**: fondos, acciones, plan de pensiones...

Los tres porcentajes deben sumar **100 %**.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Define el `Reparto`, la base del reparto y las plantillas rápidas (Equilibrado, Ahorrador, Inversor, 50/30/20). |
| `calculos.ts` | Comprobar que suma 100, completar con el gasto y convertir porcentajes en dinero. |
| `ControlPorcentaje.tsx` | Fila con botones −5, −1, +1, +5 para ajustar un porcentaje. |
| `PantallaReparto.tsx` | Pestaña **Reparto**: plantillas, ajuste manual, base del reparto y vista previa con el mes actual. |

## Base del reparto

- **Todos mis ingresos**: los porcentajes se aplican sobre todo lo que ganas; los gastos fijos se pagan con la parte de *Gasto*.
- **Lo que queda tras los gastos fijos**: primero se apartan los fijos y los porcentajes se aplican al resto.
