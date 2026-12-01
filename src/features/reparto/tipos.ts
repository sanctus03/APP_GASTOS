// =============================================================================
// REPARTO DE INGRESOS · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// El "reparto" decide qué parte de lo que ganas va a cada destino:
//   - gasto:     dinero para vivir (incluye los gastos fijos y el día a día).
//   - ahorro:    dinero que guardas (colchón, fondo de emergencia...).
//   - inversion: dinero que inviertes (fondos, acciones, plan de pensiones...).
// Los tres porcentajes son números enteros y deben sumar 100.
// =============================================================================

// Porcentajes del reparto (de 0 a 100 cada uno).
export interface Reparto {
  gasto: number; // Porcentaje destinado a gastar.
  ahorro: number; // Porcentaje destinado a ahorrar.
  inversion: number; // Porcentaje destinado a invertir.
}

// Sobre qué cantidad se aplican los porcentajes:
//   - 'ingresos': sobre todo lo que ganas. Los gastos fijos salen de la parte de gasto.
//   - 'tras-fijos': sobre lo que te queda después de pagar los gastos fijos.
export type BaseReparto = 'ingresos' | 'tras-fijos';

// Reparto con el que empieza la app la primera vez.
export const REPARTO_INICIAL: Reparto = { gasto: 70, ahorro: 20, inversion: 10 };

// Plantillas rápidas que el usuario puede aplicar con un toque.
export const PLANTILLAS_REPARTO: { nombre: string; descripcion: string; reparto: Reparto }[] = [
  {
    nombre: 'Equilibrado', // Nombre de la plantilla.
    descripcion: '70 % gasto · 20 % ahorro · 10 % inversión', // Resumen para el usuario.
    reparto: { gasto: 70, ahorro: 20, inversion: 10 }, // Porcentajes.
  },
  {
    nombre: 'Ahorrador',
    descripcion: '60 % gasto · 30 % ahorro · 10 % inversión',
    reparto: { gasto: 60, ahorro: 30, inversion: 10 },
  },
  {
    nombre: 'Inversor',
    descripcion: '60 % gasto · 10 % ahorro · 30 % inversión',
    reparto: { gasto: 60, ahorro: 10, inversion: 30 },
  },
  {
    nombre: 'Regla 50/30/20',
    descripcion: '50 % necesidades + 30 % caprichos = 80 % gasto · 20 % ahorro',
    reparto: { gasto: 80, ahorro: 20, inversion: 0 },
  },
];
