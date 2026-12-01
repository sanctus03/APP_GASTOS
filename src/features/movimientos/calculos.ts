// =============================================================================
// MOVIMIENTOS · CÁLCULOS
// -----------------------------------------------------------------------------
// Funciones para filtrar, agrupar y sumar los gastos e ingresos de un mes.
// =============================================================================

// Importamos la función que saca el mes ('AAAA-MM') de una fecha.
import { mesDeFecha } from '@/compartido/fechas';
// Importamos el redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Importamos los tipos de datos de los movimientos.
import type { Movimiento, TipoMovimiento } from './tipos';

// Devuelve los movimientos de un mes, ordenados del más reciente al más antiguo.
export function movimientosDelMes(movimientos: Movimiento[], mes: string): Movimiento[] {
  // Nos quedamos con los movimientos cuya fecha pertenece al mes pedido.
  const delMes = movimientos.filter((movimiento) => mesDeFecha(movimiento.fecha) === mes);
  // Les damos la vuelta para que, dentro del mismo día, el último apuntado salga primero.
  delMes.reverse();
  // Ordenamos por fecha descendente; localeCompare compara textos ('2026-12-05' > '2026-12-01').
  return delMes.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

// Suma el importe de una lista de movimientos.
export function sumarImportes(movimientos: Movimiento[]): number {
  // Acumulamos los importes empezando en 0 y redondeamos a céntimos.
  return redondear(movimientos.reduce((total, movimiento) => total + movimiento.importe, 0));
}

// Devuelve solo los movimientos "sueltos" de un tipo: los que NO vienen de un
// ingreso mensual o gasto fijo. Por ejemplo, los gastos variables del día a día.
export function movimientosSueltos(movimientos: Movimiento[], tipo: TipoMovimiento): Movimiento[] {
  // Filtramos por tipo y que no tengan recurrente asociado.
  return movimientos.filter((movimiento) => movimiento.tipo === tipo && movimiento.recurrenteId === null);
}

// Agrupa movimientos por día para mostrarlos en la lista con un encabezado por fecha.
export function agruparPorDia(
  movimientos: Movimiento[], // Movimientos ya ordenados por fecha.
): { fecha: string; movimientos: Movimiento[]; balance: number }[] {
  // Aquí iremos construyendo los grupos.
  const grupos: { fecha: string; movimientos: Movimiento[]; balance: number }[] = [];
  // Recorremos los movimientos uno a uno.
  for (const movimiento of movimientos) {
    // Miramos el último grupo creado.
    const ultimo = grupos[grupos.length - 1];
    // Ingreso suma y gasto resta al balance del día.
    const efecto = movimiento.tipo === 'ingreso' ? movimiento.importe : -movimiento.importe;
    // Si el último grupo es del mismo día, añadimos el movimiento a ese grupo.
    if (ultimo && ultimo.fecha === movimiento.fecha) {
      // Lo añadimos a la lista del grupo.
      ultimo.movimientos.push(movimiento);
      // Y actualizamos el balance del día.
      ultimo.balance = redondear(ultimo.balance + efecto);
    } else {
      // Si es un día nuevo, creamos un grupo nuevo con este movimiento.
      grupos.push({ fecha: movimiento.fecha, movimientos: [movimiento], balance: redondear(efecto) });
    }
  }
  // Devolvemos todos los grupos.
  return grupos;
}

// Calcula cuánto se ha gastado en cada categoría y qué parte del total supone.
export function totalesPorCategoria(
  gastos: Movimiento[], // Lista de gastos a analizar.
): { categoriaId: string; total: number; proporcion: number }[] {
  // Objeto donde la clave es la categoría y el valor la suma de sus importes.
  const sumas: Record<string, number> = {};
  // Recorremos todos los gastos.
  for (const gasto of gastos) {
    // Sumamos el importe a su categoría (si no existía, empezamos en 0).
    sumas[gasto.categoriaId] = (sumas[gasto.categoriaId] ?? 0) + gasto.importe;
  }
  // Total de todos los gastos, para calcular proporciones.
  const total = sumarImportes(gastos);
  // Convertimos el objeto en una lista, calculamos la proporción y ordenamos de mayor a menor.
  return Object.entries(sumas)
    .map(([categoriaId, suma]) => ({
      categoriaId, // Id de la categoría.
      total: redondear(suma), // Total gastado en ella.
      proporcion: total > 0 ? suma / total : 0, // Parte del total (de 0 a 1).
    }))
    .sort((a, b) => b.total - a.total); // Las categorías con más gasto van primero.
}
