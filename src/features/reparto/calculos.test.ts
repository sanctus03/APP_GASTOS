// Pruebas automáticas de los cálculos del reparto.

// Importamos las funciones a probar.
import {
  aplicarPlantilla,
  completarConGasto,
  crearSeccion,
  esRepartoValido,
  leerReparto,
  normalizarPorcentaje,
  porcentajeDesdeImporte,
  porcentajesPorGrupo,
  repartirImporte,
} from './calculos';
// Secciones básicas y plantillas.
import { PLANTILLAS_REPARTO, seccionesBasicas, type Reparto } from './tipos';

// Reparto con una sección personalizada "Viajes" (5 %, grupo ahorro).
function conViajes(gasto: number, ahorro: number, inversion: number, viajes: number): Reparto {
  // Secciones básicas más la personalizada.
  return [...seccionesBasicas(gasto, ahorro, inversion), { ...crearSeccion([], 'viajes', 'Viajes', 'ahorro'), porcentaje: viajes }];
}

// Pruebas de validez del reparto.
describe('esRepartoValido', () => {
  // Solo es válido si suma 100.
  it('exige que los porcentajes sumen 100', () => {
    expect(esRepartoValido(seccionesBasicas(70, 20, 10))).toBe(true); // 100.
    expect(esRepartoValido(seccionesBasicas(70, 20, 20))).toBe(false); // 110.
  });
  // Cuenta también las secciones personalizadas y admite decimales.
  it('suma las secciones personalizadas y admite decimales', () => {
    expect(esRepartoValido(conViajes(65, 20, 10, 5))).toBe(true); // 100 con Viajes.
    expect(esRepartoValido(conViajes(64.5, 20.25, 10.25, 5))).toBe(true); // 100 con decimales.
    expect(esRepartoValido(conViajes(70, 20, 10, 5))).toBe(false); // 105.
  });
});

// Pruebas de completarConGasto.
describe('completarConGasto', () => {
  // El gasto se queda con lo que falta.
  it('ajusta el gasto para llegar a 100', () => {
    // Porcentajes de cada sección tras ajustar.
    const ajustado = completarConGasto(conViajes(10, 25, 15, 5)).map((s) => s.porcentaje);
    expect(ajustado).toEqual([55, 25, 15, 5]);
  });
  // Si las demás secciones pasan de 100, se recortan empezando por la última.
  it('recorta las últimas secciones si las demás superan 100', () => {
    // Ahorro 80 + inversión 40 + viajes 10 = 130 → se quitan 30 (10 de viajes y 20 de inversión).
    const ajustado = completarConGasto(conViajes(0, 80, 40, 10)).map((s) => s.porcentaje);
    expect(ajustado).toEqual([0, 80, 20, 0]);
  });
});

// Pruebas de normalizarPorcentaje y porcentajeDesdeImporte.
describe('normalizarPorcentaje', () => {
  // Siempre entre 0 y 100, con 4 decimales como mucho.
  it('mantiene el porcentaje entre 0 y 100', () => {
    expect(normalizarPorcentaje(-5)).toBe(0); // Negativo → 0.
    expect(normalizarPorcentaje(105)).toBe(100); // Más de 100 → 100.
    expect(normalizarPorcentaje(33.333333)).toBe(33.3333); // 4 decimales.
    expect(normalizarPorcentaje(Number.NaN)).toBe(0); // No numérico → 0.
  });
  // Un importe en euros se convierte en porcentaje de la base.
  it('convierte euros en porcentaje', () => {
    expect(porcentajeDesdeImporte(300, 2000)).toBe(15); // 300 de 2.000 = 15 %.
    expect(porcentajeDesdeImporte(300, 0)).toBe(0); // Sin base no hay porcentaje.
    // 300 € de 2.340 € → 12,8205 %, que vuelve a dar 300 €.
    expect(repartirImporte(2340, seccionesBasicas(0, 0, porcentajeDesdeImporte(300, 2340))).inversion).toBe(300);
  });
});

// Pruebas de repartirImporte y de los totales por grupo.
describe('repartirImporte', () => {
  // Convierte porcentajes en dinero.
  it('reparte el dinero según los porcentajes', () => {
    // Reparto 70/20/10 de 2.000.
    const r = repartirImporte(2000, seccionesBasicas(70, 20, 10));
    expect([r.gasto, r.ahorro, r.inversion]).toEqual([1400, 400, 200]);
  });
  // Las secciones personalizadas suman a su grupo.
  it('suma las secciones personalizadas a su grupo', () => {
    // Viajes (5 %) va al grupo ahorro: 20 % + 5 % = 25 % de 2.000 = 500.
    const r = repartirImporte(2000, conViajes(65, 20, 10, 5));
    expect(r.ahorro).toBe(500);
    expect(r.secciones.find((s) => s.id === 'viajes')?.importe).toBe(100);
    expect(porcentajesPorGrupo(conViajes(65, 20, 10, 5))).toEqual({ gasto: 65, ahorro: 25, inversion: 10 });
  });
  // Una base negativa no reparte nada.
  it('no reparte nada si la base es negativa', () => {
    // Base −100.
    const r = repartirImporte(-100, seccionesBasicas(70, 20, 10));
    expect([r.gasto, r.ahorro, r.inversion]).toEqual([0, 0, 0]);
  });
});

// Pruebas de las plantillas.
describe('aplicarPlantilla', () => {
  // Pone los porcentajes de la plantilla y deja a 0 las secciones personalizadas.
  it('aplica la plantilla a las secciones básicas', () => {
    // Plantilla "Ahorrador" (60/30/10).
    const resultado = aplicarPlantilla(conViajes(65, 20, 10, 5), PLANTILLAS_REPARTO[1]).map((s) => s.porcentaje);
    expect(resultado).toEqual([60, 30, 10, 0]);
  });
});

// Pruebas de lectura de repartos guardados.
describe('leerReparto', () => {
  // Convierte el formato antiguo (un objeto con tres números) al nuevo.
  it('convierte el formato antiguo', () => {
    // Reparto antiguo.
    const leido = leerReparto({ gasto: 60, ahorro: 30, inversion: 10 });
    expect(leido?.map((s) => [s.id, s.porcentaje])).toEqual([
      ['gasto', 60],
      ['ahorro', 30],
      ['inversion', 10],
    ]);
  });
  // Acepta el formato nuevo con secciones personalizadas.
  it('lee el formato nuevo', () => {
    expect(leerReparto(conViajes(65, 20, 10, 5))).toHaveLength(4);
  });
  // Rechaza repartos que no suman 100 o a los que les falta una sección básica.
  it('rechaza repartos no válidos', () => {
    expect(leerReparto({ gasto: 60, ahorro: 30, inversion: 30 })).toBeNull(); // Suma 120.
    expect(leerReparto(seccionesBasicas(70, 20, 10).slice(0, 2))).toBeNull(); // Falta inversión.
    expect(leerReparto('hola')).toBeNull(); // No es un reparto.
  });
});
