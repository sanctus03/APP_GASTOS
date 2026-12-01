// =============================================================================
// ANÁLISIS ANUAL · CÁLCULOS
// -----------------------------------------------------------------------------
// Junta los meses de un año para ver el año entero de un vistazo:
//
//   1. CADA MES se calcula igual que en el Resumen del mes (ingresos, gastos
//      fijos, gastos del día a día y lo que sobra), así las cifras cuadran.
//      Solo se cuentan los meses con algún movimiento apuntado o importado: si
//      un mes no tiene nada, es que aún no usabas la app y se deja fuera.
//   2. EL AÑO es la suma de esos meses: cuánto entró, cuánto salió, cuánto
//      ahorraste y qué parte de lo que ganaste ahorraste (tasa de ahorro).
//   3. AHORRO E INVERSIÓN: tu objetivo del reparto (ahorro + inversión) frente
//      a lo que de verdad te sobró, y los beneficios de tus inversiones
//      (intereses y dividendos cobrados, apuntados con la categoría
//      "Intereses y dividendos").
//   4. PREVISIÓN: lo que se espera que ganen tus cuentas de ahorro e inversión
//      en los próximos 12 meses (con la previsión de cada cuenta).
// =============================================================================

// Fechas: mes de una fecha y suma de meses.
import { mesDeFecha, sumarMeses } from '@/compartido/fechas';
// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Categoría de los intereses y dividendos.
import { CATEGORIA_INTERESES } from '@/features/cuentas/intereses';
// Tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';
// Movimientos de un mes y suma de importes.
import { movimientosDelMes, sumarImportes } from '@/features/movimientos/calculos';
// Tipo Movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';
// Saber si un ingreso o gasto fijo está marcado en un mes.
import { estaMarcado } from '@/features/plan-mensual/calculos';
// Previsión de cada cuenta.
import { previsionDeCuenta, tienePrevision } from '@/features/prevision/calculos';
// Cálculo de un mes (el mismo que usa el Resumen).
import { calcularResumenMes, type DatosResumen } from '@/features/resumen/capacidad';

// Lo que pasó en un mes del año.
export interface MesAnual {
  mes: string; // Mes ('AAAA-MM').
  conDatos: boolean; // Si tiene algún movimiento (si no, no se cuenta).
  ingresos: number; // Todo lo que entró (ingresos mensuales + extra).
  gastosFijos: number; // Gastos fijos (alquiler, recibos...).
  gastosDiaADia: number; // Gastos del día a día.
  gastos: number; // Gastos fijos + del día a día.
  ahorro: number; // Lo que sobró (ingresos − gastos); negativo si faltó.
  objetivoAhorro: number; // Lo que tu reparto pedía apartar (ahorro + inversión).
  rendimientos: number; // Intereses y dividendos cobrados.
  conPrevistos: boolean; // Si usa importes previstos de fijos sin marcar.
}

// Resultado completo del año.
export interface ResumenAnual {
  anio: number; // Año calculado.
  meses: MesAnual[]; // Meses del año hasta hoy (con y sin datos).
  mesesConDatos: MesAnual[]; // Solo los meses que se cuentan.
  ingresos: number; // Total que entró en el año.
  gastosFijos: number; // Total de gastos fijos.
  gastosDiaADia: number; // Total de gastos del día a día.
  gastos: number; // Total de gastos.
  ahorro: number; // Lo que sobró en el año.
  tasaAhorro: number | null; // Parte de los ingresos que se ahorró (0 a 1), o null sin ingresos.
  objetivoAhorro: number; // Lo que el reparto pedía apartar en esos meses.
  rendimientos: number; // Intereses y dividendos cobrados en el año.
  mediaGastoMensual: number; // Gasto medio de un mes.
  mesMasGasto: MesAnual | null; // Mes en el que más se gastó.
  mesMasAhorro: MesAnual | null; // Mes en el que más sobró.
  hayPrevistos: boolean; // Si algún mes usa importes previstos.
  gastosDelAnio: Movimiento[]; // Gastos apuntados en el año (para el gráfico por categorías).
}

// Meses del año que ya han empezado: todos si es un año pasado, de enero a hoy
// si es el año actual y ninguno si es un año futuro.
export function mesesDelAnio(anio: number, hoy: string): string[] {
  // Mes de hoy ('AAAA-MM').
  const mesHoy = mesDeFecha(hoy);
  // Lista de meses.
  const meses: string[] = [];
  // Empezamos en enero de ese año.
  let mes = `${anio}-01`;
  // Avanzamos hasta diciembre o hasta el mes de hoy (lo que llegue antes).
  while (mes.startsWith(String(anio)) && mes <= mesHoy) {
    // Guardamos el mes.
    meses.push(mes);
    // Siguiente mes.
    mes = sumarMeses(mes, 1);
  }
  // Devolvemos los meses.
  return meses;
}

// Años que se pueden consultar: desde el del primer movimiento hasta el actual.
export function aniosDisponibles(movimientos: Movimiento[], hoy: string): number[] {
  // Año actual.
  const actual = Number(hoy.slice(0, 4));
  // Año del movimiento más antiguo (o el actual si no hay ninguno).
  const primero = movimientos.reduce((minimo, m) => Math.min(minimo, Number(m.fecha.slice(0, 4))), actual);
  // Lista de años, del primero al actual.
  const anios: number[] = [];
  // Recorremos los años.
  for (let anio = primero; anio <= actual; anio++) anios.push(anio);
  // Devolvemos la lista.
  return anios;
}

// Calcula el resumen de un año. "hoy" es la fecha actual ('AAAA-MM-DD').
export function calcularResumenAnual(datos: DatosResumen, anio: number, hoy: string): ResumenAnual {
  // Calculamos cada mes del año que ya ha empezado.
  const meses: MesAnual[] = mesesDelAnio(anio, hoy).map((mes) => {
    // Movimientos del mes.
    const delMes = movimientosDelMes(datos.movimientos, mes);
    // Mismo cálculo que el Resumen del mes.
    const resumen = calcularResumenMes(datos, mes, hoy);
    // Intereses y dividendos cobrados ese mes.
    const rendimientos = sumarImportes(delMes.filter((m) => m.tipo === 'ingreso' && m.categoriaId === CATEGORIA_INTERESES));
    // Datos del mes.
    return {
      mes, // Mes.
      conDatos: delMes.length > 0, // ¿Tiene movimientos?
      ingresos: resumen.ingresosTotales, // Ingresos.
      gastosFijos: resumen.gastosFijos, // Fijos.
      gastosDiaADia: resumen.gastosVariables, // Día a día.
      gastos: resumen.gastosTotales, // Gastos.
      ahorro: resumen.balance, // Lo que sobró.
      objetivoAhorro: redondear(resumen.objetivoAhorro + resumen.objetivoInversion), // Objetivo del reparto.
      rendimientos, // Intereses y dividendos.
      conPrevistos: datos.recurrentes.some((r) => !estaMarcado(datos.movimientos, r.id, mes)), // ¿Hay previstos?
    };
  });
  // Solo cuentan los meses con datos.
  const mesesConDatos = meses.filter((m) => m.conDatos);
  // Suma de un dato en los meses con datos.
  const sumar = (dato: (m: MesAnual) => number) => redondear(mesesConDatos.reduce((suma, m) => suma + dato(m), 0));
  // Totales del año.
  const ingresos = sumar((m) => m.ingresos);
  const gastos = sumar((m) => m.gastos);
  const ahorro = redondear(ingresos - gastos);
  // Mes con más gasto y mes con más ahorro (el primero si hay empate).
  const mesMasGasto = mesesConDatos.reduce<MesAnual | null>((mejor, m) => (!mejor || m.gastos > mejor.gastos ? m : mejor), null);
  const mesMasAhorro = mesesConDatos.reduce<MesAnual | null>((mejor, m) => (!mejor || m.ahorro > mejor.ahorro ? m : mejor), null);
  // Meses que se cuentan (para filtrar los gastos del año).
  const contados = new Set(mesesConDatos.map((m) => m.mes));
  // Devolvemos el resumen.
  return {
    anio, // Año.
    meses, // Todos los meses hasta hoy.
    mesesConDatos, // Meses con datos.
    ingresos, // Ingresos del año.
    gastosFijos: sumar((m) => m.gastosFijos), // Fijos del año.
    gastosDiaADia: sumar((m) => m.gastosDiaADia), // Día a día del año.
    gastos, // Gastos del año.
    ahorro, // Ahorro del año.
    tasaAhorro: ingresos > 0 ? ahorro / ingresos : null, // Tasa de ahorro.
    objetivoAhorro: sumar((m) => m.objetivoAhorro), // Objetivo de ahorro e inversión.
    rendimientos: sumar((m) => m.rendimientos), // Intereses y dividendos.
    mediaGastoMensual: mesesConDatos.length > 0 ? redondear(gastos / mesesConDatos.length) : 0, // Gasto medio.
    mesMasGasto, // Mes de más gasto.
    mesMasAhorro, // Mes de más ahorro.
    hayPrevistos: mesesConDatos.some((m) => m.conPrevistos), // ¿Hay previstos?
    gastosDelAnio: datos.movimientos.filter((m) => m.tipo === 'gasto' && contados.has(mesDeFecha(m.fecha))), // Gastos del año.
  };
}

// Lo que se espera ganar con las cuentas de ahorro e inversión en 12 meses.
export interface BeneficioPrevisto {
  bruto: number; // Intereses o rentabilidad esperados.
  impuestos: number; // IRPF estimado (solo de las cuentas que lo descuentan).
  neto: number; // Lo que queda después del IRPF.
  numeroCuentas: number; // Cuentas que tienen previsión.
}

// Suma la previsión a 12 meses de todas las cuentas que la tienen.
export function beneficioPrevisto(cuentas: Cuenta[]): BeneficioPrevisto {
  // Cuentas con previsión (inversión o remuneradas).
  const conPrevision = cuentas.filter(tienePrevision);
  // Punto a 12 meses de cada una.
  const puntos = conPrevision.map((cuenta) => previsionDeCuenta(cuenta, 12)[12]);
  // Sumas.
  const bruto = redondear(puntos.reduce((suma, p) => suma + p.rendimiento, 0));
  const impuestos = redondear(puntos.reduce((suma, p) => suma + p.impuestos, 0));
  // Resultado.
  return { bruto, impuestos, neto: redondear(bruto - impuestos), numeroCuentas: conPrevision.length };
}

// Dinero que hay hoy en las cuentas de ahorro y de inversión.
export function saldoAhorroEInversion(cuentas: Cuenta[]): number {
  // Suma de los saldos de esas cuentas.
  return redondear(cuentas.filter((c) => c.tipo === 'ahorro' || c.tipo === 'inversion').reduce((suma, c) => suma + c.saldo, 0));
}
