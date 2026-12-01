// =============================================================================
// PREVISIÓN DE UNA CUENTA · CÁLCULOS
// -----------------------------------------------------------------------------
// Estima cuánto dinero tendrá una cuenta de inversión o remunerada dentro de
// unos meses. Cada mes:
//   1. El saldo crece con su rentabilidad (la TAE en cuentas remuneradas o la
//      rentabilidad anual esperada en las de inversión), con interés compuesto.
//   2. Se suma la aportación mensual (si la hay).
// Es una estimación: supone que la rentabilidad y la aportación no cambian.
// =============================================================================

// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Saber si una cuenta es remunerada.
import { esRemunerada } from '@/features/cuentas/intereses';
// Tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';

// Plazos que se muestran destacados en la pantalla (en meses).
export const PLAZOS_DESTACADOS = [3, 6, 12];

// Situación estimada de la cuenta al cabo de unos meses.
export interface PuntoPrevision {
  meses: number; // Meses desde hoy (0 = hoy).
  saldo: number; // Saldo estimado.
  aportado: number; // Dinero aportado en total hasta ese mes.
  rendimiento: number; // Lo ganado por intereses o rentabilidad en total hasta ese mes.
}

// ¿Se muestra previsión para esta cuenta? Sí en las de inversión y en las remuneradas.
export function tienePrevision(cuenta: Cuenta): boolean {
  // Cuentas de inversión o con TAE.
  return cuenta.tipo === 'inversion' || esRemunerada(cuenta);
}

// Rentabilidad anual (en %) que se usa para la previsión de una cuenta.
export function rentabilidadAnual(cuenta: Cuenta): number {
  // En las remuneradas, la TAE.
  if (esRemunerada(cuenta)) return cuenta.tae as number;
  // En las de inversión, la rentabilidad esperada (0 si no se ha indicado).
  if (cuenta.tipo === 'inversion') return cuenta.rentabilidadEsperada ?? 0;
  // En el resto, ninguna.
  return 0;
}

// Calcula la previsión mes a mes, desde hoy (mes 0) hasta "meses" meses.
export function calcularPrevision(saldoInicial: number, rentabilidad: number, aportacionMensual: number, meses = 12): PuntoPrevision[] {
  // Factor de crecimiento de un mes: (1 + rentabilidad anual)^(1/12).
  const factorMes = Math.pow(1 + rentabilidad / 100, 1 / 12);
  // Lista de puntos; el primero es la situación de hoy.
  const puntos: PuntoPrevision[] = [{ meses: 0, saldo: redondear(saldoInicial), aportado: 0, rendimiento: 0 }];
  // Saldo que vamos calculando (sin redondear, para no acumular errores).
  let saldo = saldoInicial;
  // Rendimiento acumulado.
  let rendimiento = 0;
  // Repetimos para cada mes.
  for (let mes = 1; mes <= meses; mes += 1) {
    // Lo que gana el saldo este mes (solo si es positivo; una cuenta en negativo no gana nada).
    const ganado = saldo > 0 ? saldo * (factorMes - 1) : 0;
    // Sumamos lo ganado y la aportación del mes.
    saldo += ganado + aportacionMensual;
    // Acumulamos lo ganado.
    rendimiento += ganado;
    // Guardamos el punto de este mes, redondeado a céntimos.
    puntos.push({
      meses: mes, // Mes.
      saldo: redondear(saldo), // Saldo estimado.
      aportado: redondear(aportacionMensual * mes), // Aportaciones acumuladas.
      rendimiento: redondear(rendimiento), // Rendimiento acumulado.
    });
  }
  // Devolvemos todos los puntos.
  return puntos;
}

// Previsión completa de una cuenta con sus propios datos.
export function previsionDeCuenta(cuenta: Cuenta, meses = 12): PuntoPrevision[] {
  // Usamos el saldo, la rentabilidad y la aportación de la cuenta.
  return calcularPrevision(cuenta.saldo, rentabilidadAnual(cuenta), cuenta.aportacionMensual ?? 0, meses);
}
