# Datos (almacenamiento en el dispositivo)

Aquí se guarda **toda la información del usuario** y se definen las únicas acciones que pueden cambiarla.

| Archivo | Qué hace |
| --- | --- |
| `almacen.ts` | Estado global con [Zustand](https://zustand.docs.pmnd.rs). Se guarda solo en el móvil con AsyncStorage. Contiene las acciones: guardar/eliminar cuentas, movimientos e ingresos/gastos fijos, marcar cobrado/pagado, importar los movimientos de un extracto (`importarMovimientos`, que también pone al día el saldo de su cuenta) y deshacerlo (`deshacerImportacion`), cambiar reparto, moneda, apariencia (modo claro u oscuro)... |
| `almacen.test.ts` | Pruebas de que los saldos se actualizan bien al apuntar, editar, borrar y marcar movimientos. |
| `migraciones.ts` | Adapta los datos guardados por versiones anteriores de la app al formato actual (por ejemplo, el reparto antiguo de tres porcentajes pasa a la lista de secciones). Así nadie pierde datos al actualizar. |
| `migraciones.test.ts` | Pruebas de esa adaptación. |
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
