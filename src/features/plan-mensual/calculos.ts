// =============================================================================
// PLAN MENSUAL · CÁLCULOS
// -----------------------------------------------------------------------------
// Cada mes, un ingreso mensual o un gasto fijo puede estar en dos situaciones:
//   - PREVISTO: todavía no lo has marcado como cobrado/pagado. La app usa el
//     importe que configuraste como estimación.
//   - MARCADO: lo has marcado como cobrado/pagado. Entonces se crea un
//     movimiento real (que también ajusta el saldo de la cuenta) y la app usa
//     el importe real de ese movimiento, que puedes editar si fue distinto.
// =============================================================================

// Importamos las funciones de fechas necesarias.
import { fechaEnMes, mesDeFecha } from '@/compartido/fechas';
// Importamos el redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Importamos el tipo de los movimientos.
import type { Movimiento, TipoMovimiento } from '@/features/movimientos/tipos';
// Importamos el tipo de los recurrentes.
import type { Recurrente } from './tipos';

// Devuelve los movimientos de un mes que se crearon al marcar un recurrente concreto.
export function movimientosDeRecurrente(
  movimientos: Movimiento[], // Todos los movimientos guardados.
  recurrenteId: string, // Id del ingreso mensual o gasto fijo.
  mes: string, // Mes en formato 'AAAA-MM'.
): Movimiento[] {
  // Filtramos por recurrente y por mes.
  return movimientos.filter((m) => m.recurrenteId === recurrenteId && mesDeFecha(m.fecha) === mes);
}

// Indica si un recurrente ya está marcado como cobrado/pagado en un mes.
export function estaMarcado(movimientos: Movimiento[], recurrenteId: string, mes: string): boolean {
  // Si hay al menos un movimiento suyo ese mes, está marcado.
  return movimientosDeRecurrente(movimientos, recurrenteId, mes).length > 0;
}

// Calcula el total de ingresos mensuales (tipo 'ingreso') o de gastos fijos
// (tipo 'gasto') de un mes, mezclando lo real (marcado) y lo previsto.
export function totalRecurrentesDelMes(
  recurrentes: Recurrente[], // Lista de ingresos mensuales y gastos fijos configurados.
  movimientos: Movimiento[], // Todos los movimientos guardados.
  mes: string, // Mes a calcular.
  tipo: TipoMovimiento, // 'ingreso' o 'gasto'.
): number {
  // 1) Lo REAL: movimientos de ese mes que vienen de algún recurrente de este tipo.
  //    (Se cuentan aunque el recurrente se haya borrado después: el dinero se movió).
  const reales = movimientos.filter(
    (m) => m.tipo === tipo && m.recurrenteId !== null && mesDeFecha(m.fecha) === mes,
  );
  // Sumamos sus importes.
  const totalReal = reales.reduce((total, m) => total + m.importe, 0);
  // Guardamos qué recurrentes ya tienen movimiento real ese mes.
  const yaMarcados = new Set(reales.map((m) => m.recurrenteId));
  // 2) Lo PREVISTO: recurrentes de este tipo que aún no se han marcado ese mes.
  const totalPrevisto = recurrentes
    .filter((r) => r.tipo === tipo && !yaMarcados.has(r.id)) // Solo los no marcados.
    .reduce((total, r) => total + r.importe, 0); // Sumamos su importe previsto.
  // El total del mes es lo real más lo previsto, redondeado a céntimos.
  return redondear(totalReal + totalPrevisto);
}

// Crea el movimiento real que representa haber cobrado/pagado un recurrente en un mes.
export function crearMovimientoDeRecurrente(recurrente: Recurrente, mes: string, id: string): Movimiento {
  // Devolvemos un movimiento con los datos del recurrente.
  return {
    id, // Id nuevo que nos pasan.
    tipo: recurrente.tipo, // Mismo tipo (ingreso o gasto).
    importe: recurrente.importe, // Importe previsto (luego se puede editar).
    fecha: fechaEnMes(mes, recurrente.diaDelMes), // Su día habitual dentro del mes elegido.
    categoriaId: recurrente.categoriaId, // Misma categoría.
    cuentaId: recurrente.cuentaId, // Misma cuenta.
    nota: recurrente.nombre, // Usamos su nombre como nota para reconocerlo en la lista.
    recurrenteId: recurrente.id, // Lo enlazamos con su recurrente.
  };
}
