// =============================================================================
// DATOS DE EJEMPLO
// -----------------------------------------------------------------------------
// Crea un conjunto de datos realista (cuentas, sueldo, gastos fijos y gastos del
// mes) para que cualquiera pueda probar la app sin tener que escribir nada.
// Se cargan desde Ajustes → "Cargar datos de ejemplo".
// =============================================================================

// Utilidades de fechas.
import { diaDeFecha, fechaEnMes, hoyTexto, mesActual, sumarDias, sumarMeses } from '@/compartido/fechas';
// Tipo de los datos guardados (lo importamos solo como tipo para evitar dependencias circulares).
import type { DatosGuardados } from './almacen';
// Secciones básicas del reparto.
import { seccionesBasicas } from '@/features/reparto/tipos';
// Tipo Movimiento.
import type { Movimiento } from '@/features/movimientos/tipos';

// Construye los datos de ejemplo tomando "ahora" como fecha actual.
export function crearDatosEjemplo(ahora: Date): DatosGuardados {
  // Mes actual ('AAAA-MM').
  const mes = mesActual(ahora);
  // Mes anterior, para que haya historial con el que comparar.
  const mesPasado = sumarMeses(mes, -1);
  // Día de hoy (número), para no crear gastos en días que aún no han llegado.
  const hoy = diaDeFecha(hoyTexto(ahora));

  // Función auxiliar para crear un gasto suelto en un día concreto.
  const gasto = (id: string, enMes: string, dia: number, importe: number, categoriaId: string, nota: string): Movimiento => ({
    id, // Identificador fijo del ejemplo.
    tipo: 'gasto', // Es un gasto.
    importe, // Cantidad.
    // Si es el mes actual, no pasamos del día de hoy.
    fecha: fechaEnMes(enMes, enMes === mes ? Math.min(dia, hoy) : dia),
    categoriaId, // Categoría.
    cuentaId: categoriaId === 'restaurantes' ? 'ej-efectivo' : 'ej-corriente', // Cuenta usada.
    nota, // Descripción.
    recurrenteId: null, // Es un gasto suelto, no fijo.
  });

  // Devolvemos todos los datos del ejemplo.
  return {
    // Cuatro cuentas típicas. Cada línea es una cuenta con: id, nombre, banco, tipo, saldo y color.
    cuentas: [
      { id: 'ej-corriente', nombre: 'Cuenta nómina', banco: 'Banco Principal', tipo: 'corriente', saldo: 2450.3, color: '#0E7C66' },
      // Cuenta remunerada al 2,27 % TAE: empieza a ganar intereses hoy (se suman mañana).
      {
        id: 'ej-ahorro', nombre: 'Colchón', banco: 'Banco Online', tipo: 'ahorro', saldo: 8000, color: '#2563EB',
        tae: 2.27, interesesHasta: sumarDias(hoyTexto(ahora), -1), restoIntereses: 0, aportacionMensual: 200, irpf: true,
      },
      // Inversión con una rentabilidad esperada del 6 % y 150 € de aportación al mes (para la previsión).
      {
        id: 'ej-inversion', nombre: 'Fondos indexados', banco: 'Bróker', tipo: 'inversion', saldo: 5320.75, color: '#7C3AED',
        rentabilidadEsperada: 6, aportacionMensual: 150,
      },
      { id: 'ej-efectivo', nombre: 'Cartera', banco: '', tipo: 'efectivo', saldo: 120, color: '#CA8A04' },
    ],
    // Sueldo, un ingreso extra mensual y varios gastos fijos. Cada línea tiene: id, tipo
    // (ingreso o gasto), nombre, importe mensual, categoría, cuenta y día del mes.
    recurrentes: [
      { id: 'ej-sueldo', tipo: 'ingreso', nombre: 'Sueldo', importe: 2100, categoriaId: 'nomina', cuentaId: 'ej-corriente', diaDelMes: 28 },
      { id: 'ej-clases', tipo: 'ingreso', nombre: 'Clases particulares', importe: 240, categoriaId: 'autonomo', cuentaId: 'ej-corriente', diaDelMes: 5 },
      { id: 'ej-alquiler', tipo: 'gasto', nombre: 'Alquiler', importe: 750, categoriaId: 'vivienda', cuentaId: 'ej-corriente', diaDelMes: 1 },
      { id: 'ej-luz', tipo: 'gasto', nombre: 'Luz y gas', importe: 85, categoriaId: 'suministros', cuentaId: 'ej-corriente', diaDelMes: 10 },
      { id: 'ej-internet', tipo: 'gasto', nombre: 'Internet y móvil', importe: 45, categoriaId: 'suministros', cuentaId: 'ej-corriente', diaDelMes: 15 },
      { id: 'ej-gimnasio', tipo: 'gasto', nombre: 'Gimnasio', importe: 35, categoriaId: 'deporte', cuentaId: 'ej-corriente', diaDelMes: 3 },
      { id: 'ej-streaming', tipo: 'gasto', nombre: 'Plataformas de streaming', importe: 18, categoriaId: 'suscripciones', cuentaId: 'ej-corriente', diaDelMes: 20 },
    ],
    // Gastos sueltos del mes pasado y del mes actual. Cada línea llama a la función
    // gasto(id, mes, día, importe, categoría, nota) definida más arriba.
    movimientos: [
      // Mes pasado (sirven para calcular la media de gasto).
      gasto('ej-p1', mesPasado, 3, 92.4, 'supermercado', 'Compra semanal'),
      gasto('ej-p2', mesPasado, 9, 38, 'restaurantes', 'Cena'),
      gasto('ej-p3', mesPasado, 14, 60, 'transporte', 'Gasolina'),
      gasto('ej-p4', mesPasado, 18, 104.15, 'supermercado', 'Compra semanal'),
      gasto('ej-p5', mesPasado, 22, 45.9, 'ropa', 'Zapatillas'),
      gasto('ej-p6', mesPasado, 27, 120, 'ocio', 'Concierto'),
      // Mes actual.
      gasto('ej-a1', mes, 2, 87.35, 'supermercado', 'Compra semanal'),
      gasto('ej-a2', mes, 4, 24.5, 'restaurantes', 'Menú del día'),
      gasto('ej-a3', mes, 6, 55, 'transporte', 'Gasolina'),
      gasto('ej-a4', mes, 8, 32.99, 'ocio', 'Entradas de cine'),
      gasto('ej-a5', mes, 9, 18.6, 'salud', 'Farmacia'),
    ],
    // Reparto 65 % gasto, 20 % ahorro, 10 % inversión y una sección propia "Viajes" (5 %, cuenta como ahorro).
    reparto: [
      ...seccionesBasicas(65, 20, 10), // Las tres secciones básicas.
      { id: 'ej-viajes', nombre: 'Viajes', grupo: 'ahorro', porcentaje: 5, color: '#0891B2', personalizada: true }, // Sección propia.
    ],
    baseReparto: 'ingresos', // Porcentajes sobre todos los ingresos.
    moneda: 'EUR', // Euros.
    apariencia: 'sistema', // Apariencia automática (al cargar el ejemplo se mantiene la que ya tenía el usuario).
    idioma: 'es', // Español (al cargar el ejemplo se mantiene el idioma que ya tenía el usuario).
    categoriasPropias: [], // Sin categorías propias.
  };
}
