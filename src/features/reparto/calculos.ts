// =============================================================================
// REPARTO DE INGRESOS · CÁLCULOS
// -----------------------------------------------------------------------------
// Funciones para comprobar que los porcentajes son válidos y para convertir los
// porcentajes en cantidades de dinero.
// =============================================================================

// Importamos el redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Importamos la función que limita un número entre un mínimo y un máximo.
import { limitar } from '@/compartido/utilidades';
// Importamos el tipo Reparto.
import type { Reparto } from './tipos';

// Suma los tres porcentajes del reparto.
export function sumaReparto(reparto: Reparto): number {
  // Sumamos gasto, ahorro e inversión.
  return reparto.gasto + reparto.ahorro + reparto.inversion;
}

// Un reparto es válido si sus porcentajes suman exactamente 100.
export function esRepartoValido(reparto: Reparto): boolean {
  // Comparamos la suma con 100.
  return sumaReparto(reparto) === 100;
}

// Convierte cualquier número en un porcentaje entero válido entre 0 y 100.
export function normalizarPorcentaje(valor: number): number {
  // Si no es un número (por ejemplo, el campo está vacío) devolvemos 0.
  if (!Number.isFinite(valor)) return 0;
  // Redondeamos al entero más cercano y lo limitamos entre 0 y 100.
  return limitar(Math.round(valor), 0, 100);
}

// Ajusta el porcentaje de gasto para que el total sea 100, respetando ahorro e inversión.
// Si ahorro + inversión ya pasan de 100, reduce la inversión lo necesario.
export function completarConGasto(reparto: Reparto): Reparto {
  // Normalizamos ahorro para asegurarnos de que está entre 0 y 100.
  const ahorro = normalizarPorcentaje(reparto.ahorro);
  // La inversión no puede superar lo que queda tras el ahorro.
  const inversion = Math.min(normalizarPorcentaje(reparto.inversion), 100 - ahorro);
  // El gasto se queda con todo lo restante.
  const gasto = 100 - ahorro - inversion;
  // Devolvemos el reparto corregido.
  return { gasto, ahorro, inversion };
}

// Reparte una cantidad de dinero según los porcentajes: (2000, 70/20/10) → 1400/400/200.
export function repartirImporte(base: number, reparto: Reparto): Reparto {
  // Si la base es negativa (gastos fijos mayores que ingresos), no hay nada que repartir.
  const baseValida = Math.max(0, base);
  // Calculamos cada parte multiplicando la base por su porcentaje / 100.
  return {
    gasto: redondear((baseValida * reparto.gasto) / 100), // Parte para gastar.
    ahorro: redondear((baseValida * reparto.ahorro) / 100), // Parte para ahorrar.
    inversion: redondear((baseValida * reparto.inversion) / 100), // Parte para invertir.
  };
}
