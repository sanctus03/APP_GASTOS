// =============================================================================
// INICIO · CÁLCULOS
// -----------------------------------------------------------------------------
// Funciones "puras" que preparan los datos de la página de Inicio: qué parte
// del dinero hay en cada cuenta y cuánto dinero hay en cuentas en negativo.
// No dependen de la pantalla, así que se pueden probar con tests automáticos.
// =============================================================================

// Importamos la función que redondea a céntimos.
import { redondear } from '@/compartido/formato';
// Importamos el tipo Cuenta.
import type { Cuenta } from '@/features/cuentas/tipos';

// Una cuenta junto con la parte del dinero total que representa.
export interface PorcionCuenta {
  cuenta: Cuenta; // La cuenta.
  proporcion: number; // Parte del dinero (de 0 a 1). Las cuentas en negativo valen 0.
}

// Suma solo los saldos positivos (el dinero que realmente tienes en las cuentas).
export function dineroPositivo(cuentas: Cuenta[]): number {
  // Recorremos las cuentas sumando su saldo solo si es mayor que cero.
  const total = cuentas.reduce((acumulado, cuenta) => acumulado + Math.max(0, cuenta.saldo), 0);
  // Redondeamos a céntimos.
  return redondear(total);
}

// Suma solo los saldos negativos (por ejemplo, una tarjeta de crédito). Devuelve un número ≤ 0.
export function dineroNegativo(cuentas: Cuenta[]): number {
  // Recorremos las cuentas sumando su saldo solo si es menor que cero.
  const total = cuentas.reduce((acumulado, cuenta) => acumulado + Math.min(0, cuenta.saldo), 0);
  // Redondeamos a céntimos.
  return redondear(total);
}

// Ordena las cuentas de más a menos dinero y calcula qué parte del total tiene cada una.
// Las proporciones se calculan sobre el dinero positivo, así que siempre suman 1 (el 100 %).
export function repartoPorCuenta(cuentas: Cuenta[]): PorcionCuenta[] {
  // Dinero total en positivo (la base para calcular los porcentajes).
  const positivo = dineroPositivo(cuentas);
  // Devolvemos la lista ordenada con su proporción.
  return (
    // Copiamos la lista con [...cuentas] para no cambiar el orden de la original.
    [...cuentas]
      // Ordenamos de mayor a menor saldo.
      .sort((a, b) => b.saldo - a.saldo)
      // Añadimos a cada cuenta la parte del total que representa.
      .map((cuenta) => ({
        cuenta, // La cuenta.
        proporcion: positivo > 0 ? Math.max(0, cuenta.saldo) / positivo : 0, // Su parte (0 si no hay dinero).
      }))
  );
}
