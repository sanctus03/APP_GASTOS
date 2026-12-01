// Pruebas automáticas del almacén de datos: comprueban que los saldos de las
// cuentas se actualizan bien al apuntar, editar, borrar y marcar movimientos.

// Importamos el almacén y sus datos iniciales.
import { DATOS_INICIALES, useAlmacen } from './almacen';

// Antes de cada prueba dejamos el almacén con una sola cuenta de 1.000 y un sueldo.
beforeEach(() => {
  // setState sustituye parte del estado directamente (solo para pruebas).
  useAlmacen.setState({
    ...DATOS_INICIALES, // Todo vacío...
    cuentas: [{ id: 'c1', nombre: 'Nómina', banco: '', tipo: 'corriente', saldo: 1000, color: '#000' }], // ...y una cuenta.
    recurrentes: [{ id: 's', tipo: 'ingreso', nombre: 'Sueldo', importe: 2000, categoriaId: 'nomina', cuentaId: 'c1', diaDelMes: 28 }], // Un sueldo.
  });
});

// Función de ayuda: saldo actual de la cuenta de pruebas.
const saldo = () => useAlmacen.getState().cuentas[0].saldo;

// Pruebas de movimientos y saldos.
describe('saldos de las cuentas', () => {
  // Apuntar un gasto resta del saldo.
  it('resta un gasto del saldo de su cuenta', () => {
    // Apuntamos un gasto de 50.
    useAlmacen.getState().guardarMovimiento({
      id: 'm1', tipo: 'gasto', importe: 50, fecha: '2026-12-01', categoriaId: 'ocio', cuentaId: 'c1', nota: '', recurrenteId: null,
    });
    expect(saldo()).toBe(950); // 1.000 − 50.
  });

  // Editar un gasto corrige el saldo con la diferencia.
  it('corrige el saldo al editar y al borrar un movimiento', () => {
    // Gasto inicial de 50.
    const movimiento = { id: 'm1', tipo: 'gasto' as const, importe: 50, fecha: '2026-12-01', categoriaId: 'ocio', cuentaId: 'c1', nota: '', recurrenteId: null };
    useAlmacen.getState().guardarMovimiento(movimiento);
    // Lo editamos a 80.
    useAlmacen.getState().guardarMovimiento({ ...movimiento, importe: 80 });
    expect(saldo()).toBe(920); // 1.000 − 80 (no 1.000 − 50 − 80).
    // Lo borramos.
    useAlmacen.getState().eliminarMovimiento('m1');
    expect(saldo()).toBe(1000); // Vuelve al saldo original.
  });

  // Marcar un ingreso mensual suma el cobro; desmarcarlo lo quita.
  it('suma el sueldo al marcarlo como cobrado y lo quita al desmarcarlo', () => {
    // Marcamos el sueldo de diciembre.
    useAlmacen.getState().marcarRecurrente('s', '2026-12', true);
    expect(saldo()).toBe(3000); // 1.000 + 2.000.
    expect(useAlmacen.getState().movimientos).toHaveLength(1); // Se creó un movimiento.
    // Marcarlo otra vez no duplica el cobro.
    useAlmacen.getState().marcarRecurrente('s', '2026-12', true);
    expect(saldo()).toBe(3000); // Sigue igual.
    // Lo desmarcamos.
    useAlmacen.getState().marcarRecurrente('s', '2026-12', false);
    expect(saldo()).toBe(1000); // Vuelve al original.
    expect(useAlmacen.getState().movimientos).toHaveLength(0); // Y el movimiento desaparece.
  });

  // Borrar una cuenta deja sus movimientos sin cuenta.
  it('desvincula los movimientos al borrar su cuenta', () => {
    // Apuntamos un gasto en la cuenta.
    useAlmacen.getState().guardarMovimiento({
      id: 'm1', tipo: 'gasto', importe: 10, fecha: '2026-12-01', categoriaId: 'ocio', cuentaId: 'c1', nota: '', recurrenteId: null,
    });
    // Borramos la cuenta.
    useAlmacen.getState().eliminarCuenta('c1');
    expect(useAlmacen.getState().movimientos[0].cuentaId).toBeNull(); // El movimiento queda sin cuenta.
    expect(useAlmacen.getState().recurrentes[0].cuentaId).toBeNull(); // Y el sueldo también.
  });
});
