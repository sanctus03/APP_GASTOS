// =============================================================================
// CUENTAS BANCARIAS · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// Describe qué información guardamos de cada cuenta del usuario.
// =============================================================================

// Importamos el tipo que dice qué nombres de icono son válidos.
import type { NombreIcono } from '@/compartido/componentes/Icono';

// Clases de cuenta que puede tener el usuario.
export type TipoCuenta = 'corriente' | 'ahorro' | 'inversion' | 'efectivo' | 'otra';

// Cada cuánto paga el banco los intereses de una cuenta remunerada.
export type FrecuenciaIntereses = 'diaria' | 'mensual' | 'trimestral' | 'semestral' | 'anual';

// Opciones de frecuencia: texto para el usuario y cuántos abonos hay en un año.
export const FRECUENCIAS_INTERESES: { valor: FrecuenciaIntereses; etiqueta: string; texto: string; abonosAlAnio: number }[] = [
  { valor: 'diaria', etiqueta: 'Cada día', texto: 'cada día', abonosAlAnio: 365 }, // Como Revolut o Trade Republic.
  { valor: 'mensual', etiqueta: 'Cada mes', texto: 'cada mes', abonosAlAnio: 12 }, // Al final de cada mes.
  { valor: 'trimestral', etiqueta: 'Cada 3 meses', texto: 'cada 3 meses', abonosAlAnio: 4 }, // Marzo, junio, septiembre y diciembre.
  { valor: 'semestral', etiqueta: 'Cada 6 meses', texto: 'cada 6 meses', abonosAlAnio: 2 }, // Junio y diciembre.
  { valor: 'anual', etiqueta: 'Cada año', texto: 'una vez al año', abonosAlAnio: 1 }, // Diciembre.
];

// Información de una frecuencia (si no se indica, cada día).
export function infoFrecuencia(frecuencia: FrecuenciaIntereses | undefined) {
  // Buscamos la frecuencia; la primera (cada día) es la de por defecto.
  return FRECUENCIAS_INTERESES.find((f) => f.valor === frecuencia) ?? FRECUENCIAS_INTERESES[0];
}

// Información de una cuenta bancaria (o de dinero en efectivo).
export interface Cuenta {
  id: string; // Identificador único e interno de la cuenta.
  nombre: string; // Nombre que le da el usuario, por ejemplo "Cuenta nómina".
  banco: string; // Entidad, por ejemplo "BBVA" (puede quedar vacío).
  iban?: string; // IBAN sin espacios (opcional): reconoce la cuenta y los traspasos entre tus cuentas al importar extractos.
  tipo: TipoCuenta; // Clase de cuenta (corriente, ahorro...).
  saldo: number; // Dinero que hay ahora mismo en la cuenta.
  color: string; // Color con el que se dibuja la cuenta en las listas.

  // ----- Cuenta remunerada (opcional) -----
  // Las cuentas que dan intereses cada día (como la cuenta remunerada de Revolut).
  tae?: number | null; // TAE anual en % (por ejemplo 2.27). null o ausente = no da intereses.
  interesesHasta?: string | null; // Último día (AAAA-MM-DD) cuyos intereses ya se han sumado al saldo.
  restoIntereses?: number; // Intereses ganados que aún no se han sumado al saldo (fracciones de céntimo o, si se abonan cada cierto tiempo, lo acumulado hasta el próximo abono).
  abonoIntereses?: FrecuenciaIntereses; // Cada cuánto paga el banco los intereses (si no se indica, cada día).

  // ----- Previsión (opcional) -----
  // Solo se usan para calcular la previsión a 3, 6 y 12 meses; no cambian el saldo.
  rentabilidadEsperada?: number | null; // Cuentas de inversión: lo que se espera que crezca al año, en %.
  aportacionMensual?: number | null; // Dinero que se añade a la cuenta cada mes.

  // ----- Impuestos (opcional) -----
  // Si es true, la previsión descuenta el IRPF que habría que pagar por lo ganado
  // (intereses o rentabilidad), según los tramos del ahorro de España.
  irpf?: boolean;

  // ----- Extractos importados (opcional) -----
  // Se rellenan solos al importar el PDF del extracto del banco.
  numeroExtracto?: string; // Últimas 4 cifras del número de cuenta (IBAN) del extracto: así se reconoce la cuenta la próxima vez.
  extractoHasta?: string; // Último día (AAAA-MM-DD) del extracto más reciente importado.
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

// Colores que el usuario puede elegir para identificar sus cuentas: doce colores,
// cada uno en tres tonos (claro, medio y oscuro). "marca" es el color de la marca
// de "elegido" que se dibuja encima (oscura sobre los claros para que se vea).
export const TONOS_CUENTA: { tono: string; marca: string; colores: { nombre: string; color: string }[] }[] = [
  {
    tono: 'Claros', // Tonos claros.
    marca: '#1F2937', // Marca oscura.
    colores: [
      { nombre: 'Rojo claro', color: '#F87171' },
      { nombre: 'Naranja claro', color: '#FB923C' },
      { nombre: 'Ámbar claro', color: '#FBBF24' },
      { nombre: 'Lima claro', color: '#A3E635' },
      { nombre: 'Verde claro', color: '#4ADE80' },
      { nombre: 'Verde azulado claro', color: '#2DD4BF' },
      { nombre: 'Turquesa claro', color: '#22D3EE' },
      { nombre: 'Azul claro', color: '#60A5FA' },
      { nombre: 'Índigo claro', color: '#818CF8' },
      { nombre: 'Morado claro', color: '#A78BFA' },
      { nombre: 'Rosa claro', color: '#F472B6' },
      { nombre: 'Gris claro', color: '#9CA3AF' },
    ],
  },
  {
    tono: 'Medios', // Tonos medios (incluyen los colores de siempre).
    marca: '#FFFFFF', // Marca blanca.
    colores: [
      { nombre: 'Rojo', color: '#DC2626' },
      { nombre: 'Naranja', color: '#EA580C' },
      { nombre: 'Mostaza', color: '#CA8A04' },
      { nombre: 'Lima', color: '#65A30D' },
      { nombre: 'Verde', color: '#16A34A' },
      { nombre: 'Verde azulado', color: '#0E7C66' },
      { nombre: 'Turquesa', color: '#0891B2' },
      { nombre: 'Azul', color: '#2563EB' },
      { nombre: 'Índigo', color: '#4F46E5' },
      { nombre: 'Morado', color: '#7C3AED' },
      { nombre: 'Rosa', color: '#DB2777' },
      { nombre: 'Gris', color: '#4B5563' },
    ],
  },
  {
    tono: 'Oscuros', // Tonos oscuros.
    marca: '#FFFFFF', // Marca blanca.
    colores: [
      { nombre: 'Rojo oscuro', color: '#991B1B' },
      { nombre: 'Naranja oscuro', color: '#9A3412' },
      { nombre: 'Mostaza oscuro', color: '#854D0E' },
      { nombre: 'Lima oscuro', color: '#3F6212' },
      { nombre: 'Verde oscuro', color: '#166534' },
      { nombre: 'Verde azulado oscuro', color: '#115E59' },
      { nombre: 'Turquesa oscuro', color: '#155E75' },
      { nombre: 'Azul oscuro', color: '#1E40AF' },
      { nombre: 'Índigo oscuro', color: '#3730A3' },
      { nombre: 'Morado oscuro', color: '#5B21B6' },
      { nombre: 'Rosa oscuro', color: '#9D174D' },
      { nombre: 'Gris oscuro', color: '#334155' },
    ],
  },
];

// Colores que se proponen a las cuentas nuevas (uno distinto para cada una): los de
// siempre primero y después el resto de tonos medios.
export const COLORES_CUENTA = [
  '#0E7C66', // Verde azulado.
  '#2563EB', // Azul.
  '#7C3AED', // Morado.
  '#DB2777', // Rosa.
  '#EA580C', // Naranja.
  '#CA8A04', // Mostaza.
  '#0891B2', // Turquesa.
  '#4B5563', // Gris.
  '#DC2626', // Rojo.
  '#65A30D', // Lima.
  '#16A34A', // Verde.
  '#4F46E5', // Índigo.
];

// Busca la información visual de un tipo de cuenta (si no existe, devuelve "Otra").
export function infoTipoCuenta(tipo: TipoCuenta) {
  // find recorre la lista y devuelve el primer elemento cuyo valor coincide.
  return TIPOS_CUENTA.find((t) => t.valor === tipo) ?? TIPOS_CUENTA[TIPOS_CUENTA.length - 1];
}
