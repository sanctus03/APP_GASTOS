# Datos (almacenamiento en el dispositivo)

Aquí se guarda **toda la información del usuario** y se definen las únicas acciones que pueden cambiarla.

| Archivo | Qué hace |
| --- | --- |
| `almacen.ts` | Estado global con [Zustand](https://zustand.docs.pmnd.rs). Se guarda solo en el móvil con AsyncStorage. Contiene las acciones: guardar/eliminar cuentas, movimientos e ingresos/gastos fijos, marcar cobrado/pagado, cambiar reparto, moneda... |
| `almacen.test.ts` | Pruebas de que los saldos se actualizan bien al apuntar, editar, borrar y marcar movimientos. |
| `datosEjemplo.ts` | Datos de prueba realistas para explorar la app. |
| `useMoneda.ts` | Hook para mostrar importes con la moneda elegida. |

## Cómo se usa desde una pantalla

```tsx
// Leer un dato:
const cuentas = useAlmacen((estado) => estado.cuentas);
// Usar una acción:
const guardarCuenta = useAlmacen((estado) => estado.guardarCuenta);
```

Los datos **no salen del dispositivo**: no hay servidor ni conexión con bancos.
