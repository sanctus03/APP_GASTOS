// Pruebas automáticas de los cálculos del reparto.

// Importamos las funciones a probar.
import { completarConGasto, esRepartoValido, normalizarPorcentaje, repartirImporte } from './calculos';

// Pruebas de validez del reparto.
describe('esRepartoValido', () => {
  // Solo es válido si suma 100.
  it('exige que los porcentajes sumen 100', () => {
    expect(esRepartoValido({ gasto: 70, ahorro: 20, inversion: 10 })).toBe(true); // 100.
    expect(esRepartoValido({ gasto: 70, ahorro: 20, inversion: 20 })).toBe(false); // 110.
  });
});

// Pruebas de completarConGasto.
describe('completarConGasto', () => {
  // El gasto se queda con lo que falta.
  it('ajusta el gasto para llegar a 100', () => {
    expect(completarConGasto({ gasto: 10, ahorro: 25, inversion: 15 })).toEqual({ gasto: 60, ahorro: 25, inversion: 15 });
  });
  // Si ahorro + inversión pasan de 100, se recorta la inversión.
  it('recorta la inversión si ahorro e inversión superan 100', () => {
    expect(completarConGasto({ gasto: 0, ahorro: 80, inversion: 40 })).toEqual({ gasto: 0, ahorro: 80, inversion: 20 });
  });
});

// Pruebas de normalizarPorcentaje.
describe('normalizarPorcentaje', () => {
  // Siempre entre 0 y 100 y entero.
  it('mantiene el porcentaje entre 0 y 100', () => {
    expect(normalizarPorcentaje(-5)).toBe(0); // Negativo → 0.
    expect(normalizarPorcentaje(105)).toBe(100); // Más de 100 → 100.
    expect(normalizarPorcentaje(33.6)).toBe(34); // Redondea.
    expect(normalizarPorcentaje(Number.NaN)).toBe(0); // No numérico → 0.
  });
});

// Pruebas de repartirImporte.
describe('repartirImporte', () => {
  // Convierte porcentajes en dinero.
  it('reparte el dinero según los porcentajes', () => {
    expect(repartirImporte(2000, { gasto: 70, ahorro: 20, inversion: 10 })).toEqual({ gasto: 1400, ahorro: 400, inversion: 200 });
  });
  // Una base negativa no reparte nada.
  it('no reparte nada si la base es negativa', () => {
    expect(repartirImporte(-100, { gasto: 70, ahorro: 20, inversion: 10 })).toEqual({ gasto: 0, ahorro: 0, inversion: 0 });
  });
});
