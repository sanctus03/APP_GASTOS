# Cuentas bancarias

Permite registrar todas las cuentas del usuario (corriente, ahorro, inversión, efectivo u otras) con su saldo actual, y ver el **dinero total** repartido por tipo de cuenta.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `tipos.ts` | Define una `Cuenta` (nombre, banco, tipo, saldo y color) y los tipos de cuenta disponibles. |
| `calculos.ts` | Suma de saldos, saldo por tipo y cómo afecta un gasto/ingreso al saldo de una cuenta. |
| `PantallaCuentas.tsx` | Pestaña **Cuentas**: patrimonio total, gráfico por tipos y lista de cuentas. |
| `FormularioCuenta.tsx` | Crear, editar o eliminar una cuenta. |

## Cómo se actualizan los saldos

La app **no se conecta al banco**: el saldo inicial lo escribe el usuario. Después:

- Al apuntar un **gasto** en una cuenta, se **resta** de su saldo.
- Al apuntar un **ingreso** (o marcar el sueldo como cobrado), se **suma**.
- Al **editar** o **borrar** un movimiento, el saldo se corrige automáticamente.
- El usuario puede corregir el saldo a mano en cualquier momento.
