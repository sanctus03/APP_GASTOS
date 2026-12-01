// =============================================================================
// CUENTAS REMUNERADAS · CÁLCULO DE INTERESES
// -----------------------------------------------------------------------------
// Algunas cuentas (como la cuenta remunerada de Revolut) pagan intereses CADA
// DÍA según una TAE (Tasa Anual Equivalente). La TAE ya incluye el efecto de
// cobrar intereses sobre los intereses: con un 2 % TAE, 1.000 € se convierten
// en 1.020 € al cabo de un año aunque se paguen día a día.
//
// Cómo lo calcula la app:
//   1. Pasa la TAE anual a un tipo diario: (1 + TAE)^(1/365) − 1.
//   2. Cada día sin calcular (desde el último hasta ayer) suma al saldo los
//      intereses de ese día. Como el saldo crece, el día siguiente gana un poco
//      más (interés compuesto).
//   3. Solo se suman céntimos enteros; las fracciones de céntimo se guardan y se
//      suman cuando completan un céntimo, para que no se pierda nada.
//   4. Los intereses de cada mes se agrupan en UN movimiento de ingreso
//      ("Intereses y dividendos"), que se va actualizando día a día.
// =============================================================================

// Utilidades de fechas.
import { mesDeFecha, sumarDias } from '@/compartido/fechas';
// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Tipo Movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';
// Tipo Cuenta.
import type { Cuenta } from './tipos';

// Categoría en la que se apuntan los intereses.
export const CATEGORIA_INTERESES = 'rendimientos';
// Máximo de días que se calculan de una vez (unos 3 años), por seguridad.
const MAXIMO_DIAS = 1100;

// Intereses de un mes: cuánto se ganó y cuál es el último día calculado de ese mes.
export interface PagoIntereses {
  mes: string; // Mes 'AAAA-MM'.
  importe: number; // Intereses ganados en ese mes (en esta tanda de cálculo).
  ultimaFecha: string; // Último día del mes incluido en el cálculo ('AAAA-MM-DD').
}

// Resultado de calcular los intereses pendientes de una cuenta.
export interface ResultadoIntereses {
  pagos: PagoIntereses[]; // Intereses agrupados por mes (puede haber dos si se cruza un cambio de mes).
  interesesHasta: string; // Nuevo último día calculado.
  resto: number; // Fracción de céntimo que queda pendiente para el día siguiente.
}

// ¿La cuenta da intereses? (tiene una TAE mayor que cero).
export function esRemunerada(cuenta: Cuenta): boolean {
  // Debe tener una TAE numérica y positiva.
  return typeof cuenta.tae === 'number' && cuenta.tae > 0;
}

// Convierte una TAE anual (en %) en el tipo de interés de un día (en tanto por uno).
export function tasaDiaria(tae: number): number {
  // (1 + TAE)^(1/365) − 1: el tipo diario que, repetido 365 días, da la TAE.
  return Math.pow(1 + tae / 100, 1 / 365) - 1;
}

// Intereses aproximados que da un saldo en un mes con una TAE.
export function interesesMensualesEstimados(saldo: number, tae: number): number {
  // Sin saldo o sin TAE no hay intereses.
  if (saldo <= 0 || tae <= 0) return 0;
  // Un mes es 1/12 de año: saldo · ((1 + TAE)^(1/12) − 1).
  return redondear(saldo * (Math.pow(1 + tae / 100, 1 / 12) - 1));
}

// Calcula los intereses de los días que faltan (desde el último calculado hasta ayer).
// Devuelve null si la cuenta no es remunerada o si no hay días pendientes.
export function calcularIntereses(cuenta: Cuenta, hoy: string): ResultadoIntereses | null {
  // Si no da intereses o no sabemos desde cuándo calcular, no hay nada que hacer.
  if (!esRemunerada(cuenta) || !cuenta.interesesHasta) return null;
  // Los intereses de un día se cobran al día siguiente, así que calculamos hasta ayer.
  const ayer = sumarDias(hoy, -1);
  // Si ya está calculado hasta ayer (o más), no hay días pendientes. Las fechas
  // 'AAAA-MM-DD' se pueden comparar como texto porque el orden es el mismo.
  if (cuenta.interesesHasta >= ayer) return null;

  // Tipo de interés diario.
  const tasa = tasaDiaria(cuenta.tae as number);
  // Saldo de partida.
  let saldo = cuenta.saldo;
  // Fracción de céntimo que quedó pendiente la última vez.
  let resto = cuenta.restoIntereses ?? 0;
  // Intereses agrupados por mes.
  const pagos: PagoIntereses[] = [];
  // Último día calculado.
  let fecha = cuenta.interesesHasta;
  // Contador de días, para no pasar del máximo.
  let dias = 0;

  // Repetimos día a día hasta llegar a ayer.
  while (fecha < ayer && dias < MAXIMO_DIAS) {
    // Pasamos al día siguiente.
    fecha = sumarDias(fecha, 1);
    // Contamos el día.
    dias += 1;
    // Intereses del día (solo si hay saldo positivo) más lo que quedaba pendiente.
    const ganado = (saldo > 0 ? saldo * tasa : 0) + resto;
    // Solo se suman céntimos enteros (redondeando hacia abajo).
    const pagado = Math.floor(ganado * 100 + 1e-9) / 100;
    // Lo que no llega a un céntimo queda pendiente para mañana.
    resto = Math.max(0, ganado - pagado);
    // Si no se ha ganado ningún céntimo entero, pasamos al día siguiente.
    if (pagado <= 0) continue;
    // El saldo crece con los intereses del día (así mañana gana un poco más).
    saldo = redondear(saldo + pagado);
    // Mes al que pertenece este día.
    const mes = mesDeFecha(fecha);
    // Último grupo de pagos creado.
    const ultimo = pagos[pagos.length - 1];
    // Si es del mismo mes, sumamos a ese grupo; si no, creamos uno nuevo.
    if (ultimo && ultimo.mes === mes) {
      // Sumamos el importe del día.
      ultimo.importe = redondear(ultimo.importe + pagado);
      // Actualizamos el último día del grupo.
      ultimo.ultimaFecha = fecha;
    } else {
      // Grupo nuevo para este mes.
      pagos.push({ mes, importe: pagado, ultimaFecha: fecha });
    }
  }

  // Devolvemos los pagos, hasta dónde se ha calculado y el resto pendiente.
  return { pagos, interesesHasta: fecha, resto };
}

// Crea el movimiento de ingreso con los intereses de un mes.
export function crearMovimientoIntereses(cuenta: Cuenta, pago: PagoIntereses, id: string): Movimiento {
  // Devolvemos el movimiento.
  return {
    id, // Id nuevo.
    tipo: 'ingreso', // Los intereses son dinero que entra.
    importe: pago.importe, // Intereses del mes.
    fecha: pago.ultimaFecha, // Último día calculado.
    categoriaId: CATEGORIA_INTERESES, // Categoría "Intereses y dividendos".
    cuentaId: cuenta.id, // Cuenta que los genera.
    nota: `Intereses de ${cuenta.nombre}`, // Descripción.
    recurrenteId: null, // No es un ingreso mensual fijo.
    automatico: 'intereses', // Marca para poder actualizarlo día a día.
  };
}

// Busca el movimiento de intereses de una cuenta en un mes (si ya existe).
export function buscarMovimientoIntereses(movimientos: Movimiento[], cuentaId: string, mes: string): Movimiento | undefined {
  // Debe ser automático de intereses, de esa cuenta y de ese mes.
  return movimientos.find((m) => m.automatico === 'intereses' && m.cuentaId === cuentaId && mesDeFecha(m.fecha) === mes);
}

// Suma los intereses cobrados en un mes (de todas las cuentas o de una concreta).
export function interesesDelMes(movimientos: Movimiento[], mes: string, cuentaId?: string): number {
  // Recorremos los movimientos sumando los de intereses de ese mes (y de esa cuenta, si se indica).
  const total = movimientos
    .filter((m) => m.automatico === 'intereses' && mesDeFecha(m.fecha) === mes && (!cuentaId || m.cuentaId === cuentaId))
    .reduce((acumulado, m) => acumulado + m.importe, 0);
  // Redondeamos a céntimos.
  return redondear(total);
}
