// Pruebas automáticas del análisis anual.

// Tipos de datos usados en las pruebas.
import type { Cuenta } from '@/features/cuentas/tipos';
import type { Movimiento } from '@/features/movimientos/tipos';
import type { Recurrente } from '@/features/plan-mensual/tipos';
// Secciones básicas del reparto.
import { seccionesBasicas } from '@/features/reparto/tipos';
// Tipo de los datos del cálculo.
import type { DatosResumen } from '@/features/resumen/capacidad';
// Funciones a probar.
import { aniosDisponibles, beneficioPrevisto, calcularResumenAnual, mesesDelAnio, saldoAhorroEInversion } from './calculos';

// Crea un movimiento de prueba.
function movimiento(datos: Partial<Movimiento> & { id: string; fecha: string; importe: number }): Movimiento {
  // Gasto de supermercado sin cuenta por defecto.
  return { tipo: 'gasto', categoriaId: 'supermercado', cuentaId: null, nota: '', recurrenteId: null, ...datos };
}

// Sueldo de 2.000 € y alquiler de 600 €.
const recurrentes: Recurrente[] = [
  { id: 'sueldo', tipo: 'ingreso', nombre: 'Sueldo', importe: 2000, categoriaId: 'nomina', cuentaId: null, diaDelMes: 28 },
  { id: 'alquiler', tipo: 'gasto', nombre: 'Alquiler', importe: 600, categoriaId: 'vivienda', cuentaId: null, diaDelMes: 1 },
];

// Datos: marzo y abril de 2026 con movimientos; febrero vacío.
const datos: DatosResumen = {
  movimientos: [
    // Marzo: sueldo y alquiler marcados, 300 € de compras y 12 € de intereses.
    movimiento({ id: 's3', tipo: 'ingreso', categoriaId: 'nomina', fecha: '2026-03-28', importe: 2000, recurrenteId: 'sueldo' }),
    movimiento({ id: 'a3', categoriaId: 'vivienda', fecha: '2026-03-01', importe: 600, recurrenteId: 'alquiler' }),
    movimiento({ id: 'c3', fecha: '2026-03-10', importe: 300 }),
    movimiento({ id: 'i3', tipo: 'ingreso', categoriaId: 'rendimientos', fecha: '2026-03-31', importe: 12 }),
    // Abril: sueldo y alquiler marcados y 900 € de compras.
    movimiento({ id: 's4', tipo: 'ingreso', categoriaId: 'nomina', fecha: '2026-04-28', importe: 2000, recurrenteId: 'sueldo' }),
    movimiento({ id: 'a4', categoriaId: 'vivienda', fecha: '2026-04-01', importe: 600, recurrenteId: 'alquiler' }),
    movimiento({ id: 'c4', fecha: '2026-04-15', importe: 900 }),
  ],
  recurrentes, // Fijos.
  reparto: seccionesBasicas(70, 20, 10), // 30 % para ahorro e inversión.
  baseReparto: 'ingresos', // Sobre los ingresos.
};

// Meses del año.
describe('mesesDelAnio', () => {
  // Año actual: de enero a hoy.
  test('en el año actual llega hasta el mes de hoy', () => {
    // A 10 de abril de 2026.
    expect(mesesDelAnio(2026, '2026-04-10')).toEqual(['2026-01', '2026-02', '2026-03', '2026-04']);
  });
  // Año pasado: los doce meses.
  test('en un año pasado tiene los doce meses', () => {
    // 2025 visto en 2026.
    expect(mesesDelAnio(2025, '2026-04-10')).toHaveLength(12);
  });
  // Año futuro: ninguno.
  test('en un año futuro no hay meses', () => {
    // 2027 visto en 2026.
    expect(mesesDelAnio(2027, '2026-04-10')).toEqual([]);
  });
});

// Años disponibles.
test('aniosDisponibles va del primer movimiento al año actual', () => {
  // Un movimiento de 2024.
  expect(aniosDisponibles([movimiento({ id: 'x', fecha: '2024-06-01', importe: 1 })], '2026-04-10')).toEqual([2024, 2025, 2026]);
});

// Resumen del año.
describe('calcularResumenAnual', () => {
  // Calculamos 2026 a 30 de abril.
  const r = calcularResumenAnual(datos, 2026, '2026-04-30');

  // Solo cuentan los meses con movimientos.
  test('cuenta solo los meses con datos', () => {
    // Enero a abril, pero solo marzo y abril tienen movimientos.
    expect(r.meses).toHaveLength(4);
    expect(r.mesesConDatos.map((m) => m.mes)).toEqual(['2026-03', '2026-04']);
  });

  // Totales del año.
  test('suma ingresos, gastos y ahorro', () => {
    // Ingresos: 2.000 + 12 (marzo) + 2.000 (abril).
    expect(r.ingresos).toBe(4012);
    // Fijos: 600 + 600; día a día: 300 + 900.
    expect(r.gastosFijos).toBe(1200);
    expect(r.gastosDiaADia).toBe(1200);
    expect(r.gastos).toBe(2400);
    // Ahorro: 4.012 − 2.400.
    expect(r.ahorro).toBe(1612);
    // Tasa de ahorro: 1.612 / 4.012.
    expect(r.tasaAhorro).toBeCloseTo(1612 / 4012);
    // Gasto medio: 2.400 / 2 meses.
    expect(r.mediaGastoMensual).toBe(1200);
  });

  // Ahorro e inversión.
  test('calcula el objetivo de ahorro e inversión y los rendimientos', () => {
    // 30 % de 2.012 + 30 % de 2.000.
    expect(r.objetivoAhorro).toBeCloseTo(0.3 * 2012 + 0.3 * 2000, 1);
    // Intereses de marzo.
    expect(r.rendimientos).toBe(12);
  });

  // Meses destacados.
  test('encuentra el mes de más gasto y el de más ahorro', () => {
    // Abril (1.500) gasta más que marzo (900).
    expect(r.mesMasGasto?.mes).toBe('2026-04');
    // Marzo ahorra más.
    expect(r.mesMasAhorro?.mes).toBe('2026-03');
  });

  // Gastos para el gráfico.
  test('reúne los gastos del año', () => {
    // Alquileres y compras de marzo y abril.
    expect(r.gastosDelAnio.map((m) => m.id).sort()).toEqual(['a3', 'a4', 'c3', 'c4']);
    // Todos los fijos están marcados: no hay importes previstos.
    expect(r.hayPrevistos).toBe(false);
  });
});

// Cuentas de prueba: una de ahorro remunerada y una de inversión.
const cuentas: Cuenta[] = [
  { id: 'a', nombre: 'Ahorro', banco: '', tipo: 'ahorro', saldo: 10000, color: '#000000', tae: 2 },
  { id: 'i', nombre: 'Fondos', banco: '', tipo: 'inversion', saldo: 5000, color: '#000000', rentabilidadEsperada: 6, irpf: true },
  { id: 'c', nombre: 'Nómina', banco: '', tipo: 'corriente', saldo: 1500, color: '#000000' },
];

// Previsión y saldos.
describe('ahorro e inversión', () => {
  // Saldo de ahorro e inversión.
  test('suma solo las cuentas de ahorro e inversión', () => {
    // 10.000 + 5.000.
    expect(saldoAhorroEInversion(cuentas)).toBe(15000);
  });
  // Previsión a 12 meses.
  test('suma la previsión de las cuentas que la tienen', () => {
    // Previsión.
    const p = beneficioPrevisto(cuentas);
    // Dos cuentas con previsión.
    expect(p.numeroCuentas).toBe(2);
    // Unos 200 € de intereses y 300 € de rentabilidad.
    expect(p.bruto).toBeGreaterThan(490);
    expect(p.bruto).toBeLessThan(510);
    // IRPF del 19 % de la rentabilidad de los fondos (unos 57 €).
    expect(p.impuestos).toBeCloseTo(57, 0);
    // Neto = bruto − impuestos.
    expect(p.neto).toBeCloseTo(p.bruto - p.impuestos, 2);
  });
});
