// =============================================================================
// CUENTAS BANCARIAS · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// Describe qué información guardamos de cada cuenta del usuario.
// =============================================================================

// Importamos el tipo que dice qué nombres de icono son válidos.
import type { NombreIcono } from '@/compartido/componentes/Icono';

// Clases de cuenta que puede tener el usuario.
export type TipoCuenta = 'corriente' | 'ahorro' | 'inversion' | 'efectivo' | 'otra';

// Información de una cuenta bancaria (o de dinero en efectivo).
export interface Cuenta {
  id: string; // Identificador único e interno de la cuenta.
  nombre: string; // Nombre que le da el usuario, por ejemplo "Cuenta nómina".
  banco: string; // Entidad, por ejemplo "BBVA" (puede quedar vacío).
  tipo: TipoCuenta; // Clase de cuenta (corriente, ahorro...).
  saldo: number; // Dinero que hay ahora mismo en la cuenta.
  color: string; // Color con el que se dibuja la cuenta en las listas.

  // ----- Cuenta remunerada (opcional) -----
  // Las cuentas que dan intereses cada día (como la cuenta remunerada de Revolut).
  tae?: number | null; // TAE anual en % (por ejemplo 2.27). null o ausente = no da intereses.
  interesesHasta?: string | null; // Último día (AAAA-MM-DD) cuyos intereses ya se han sumado al saldo.
  restoIntereses?: number; // Fracción de céntimo ganada que aún no se ha sumado (para no perder decimales).

  // ----- Previsión (opcional) -----
  // Solo se usan para calcular la previsión a 3, 6 y 12 meses; no cambian el saldo.
  rentabilidadEsperada?: number | null; // Cuentas de inversión: lo que se espera que crezca al año, en %.
  aportacionMensual?: number | null; // Dinero que se añade a la cuenta cada mes.

  // ----- Impuestos (opcional) -----
  // Si es true, la previsión descuenta el IRPF que habría que pagar por lo ganado
  // (intereses o rentabilidad), según los tramos del ahorro de España.
  irpf?: boolean;
}

// Información para mostrar cada tipo de cuenta en pantalla: su nombre, su icono y
// el color con el que aparece en el gráfico de patrimonio.
export const TIPOS_CUENTA: { valor: TipoCuenta; etiqueta: string; icono: NombreIcono; color: string }[] = [
  { valor: 'corriente', etiqueta: 'Corriente', icono: 'card', color: '#0E7C66' }, // Cuenta del día a día.
  { valor: 'ahorro', etiqueta: 'Ahorro', icono: 'wallet', color: '#2563EB' }, // Cuenta de ahorro.
  { valor: 'inversion', etiqueta: 'Inversión', icono: 'trending-up', color: '#7C3AED' }, // Bróker, fondos...
  { valor: 'efectivo', etiqueta: 'Efectivo', icono: 'cash', color: '#CA8A04' }, // Dinero en mano.
  { valor: 'otra', etiqueta: 'Otra', icono: 'ellipsis-horizontal-circle', color: '#6B7280' }, // Cualquier otra.
];

// Colores que el usuario puede elegir para identificar sus cuentas.
export const COLORES_CUENTA = [
  '#0E7C66', // Verde.
  '#2563EB', // Azul.
  '#7C3AED', // Morado.
  '#DB2777', // Rosa.
  '#EA580C', // Naranja.
  '#CA8A04', // Mostaza.
  '#0891B2', // Turquesa.
  '#4B5563', // Gris.
];

// Busca la información visual de un tipo de cuenta (si no existe, devuelve "Otra").
export function infoTipoCuenta(tipo: TipoCuenta) {
  // find recorre la lista y devuelve el primer elemento cuyo valor coincide.
  return TIPOS_CUENTA.find((t) => t.valor === tipo) ?? TIPOS_CUENTA[TIPOS_CUENTA.length - 1];
}
