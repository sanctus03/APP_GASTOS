// =============================================================================
// FORMATO DE DINERO Y PORCENTAJES
// -----------------------------------------------------------------------------
// Funciones para mostrar cantidades de dinero de forma bonita ('1.234,56 €') y
// para entender lo que el usuario escribe en los campos de importe ('12,50').
// =============================================================================

// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Lista de códigos de moneda que la app permite elegir en Ajustes.
export type CodigoMoneda = 'EUR' | 'USD' | 'GBP' | 'MXN' | 'COP' | 'ARS' | 'CLP' | 'PEN';

// Monedas disponibles con su nombre en español, para mostrarlas en pantalla.
export const MONEDAS: { codigo: CodigoMoneda; nombre: string }[] = [
  { codigo: 'EUR', get nombre() { return t('Euro (€)'); } }, // Euro.
  { codigo: 'USD', get nombre() { return t('Dólar estadounidense ($)'); } }, // Dólar de EE. UU.
  { codigo: 'GBP', get nombre() { return t('Libra esterlina (£)'); } }, // Libra del Reino Unido.
  { codigo: 'MXN', get nombre() { return t('Peso mexicano'); } }, // Peso de México.
  { codigo: 'COP', get nombre() { return t('Peso colombiano'); } }, // Peso de Colombia.
  { codigo: 'ARS', get nombre() { return t('Peso argentino'); } }, // Peso de Argentina.
  { codigo: 'CLP', get nombre() { return t('Peso chileno'); } }, // Peso de Chile.
  { codigo: 'PEN', get nombre() { return t('Sol peruano'); } }, // Sol de Perú.
];

// Redondea a 2 decimales (céntimos) para evitar errores como 0,1 + 0,2 = 0,30000000004.
export function redondear(importe: number): number {
  // Multiplicamos por 100, redondeamos al entero más cercano y volvemos a dividir.
  return Math.round(importe * 100) / 100;
}

// Muestra un importe con el formato de la moneda: (1234.5, 'EUR') → '1234,50 €'.
export function formatearMoneda(importe: number, moneda: CodigoMoneda): string {
  // Intentamos usar el formateador oficial del sistema (Intl), que conoce cada moneda.
  try {
    // 'es-ES' indica formato español: coma para decimales y punto para miles.
    return new Intl.NumberFormat('es-ES', {
      style: 'currency', // Queremos formato de moneda (añade el símbolo).
      currency: moneda, // Código de la moneda elegida.
      minimumFractionDigits: 2, // Siempre al menos 2 decimales.
      maximumFractionDigits: 2, // Y como mucho 2 decimales.
    }).format(redondear(importe)); // Damos formato al importe ya redondeado.
  } catch {
    // Si el sistema no soporta Intl, mostramos el número con 2 decimales y el código.
    return `${redondear(importe).toFixed(2).replace('.', ',')} ${moneda}`;
  }
}

// Devuelve solo el símbolo de una moneda: 'EUR' → '€', 'USD' → 'US$'.
export function simboloMoneda(moneda: CodigoMoneda): string {
  // Intentamos obtenerlo del formateador oficial del sistema.
  try {
    // formatToParts separa el texto formateado en trozos (número, símbolo...).
    const partes = new Intl.NumberFormat('es-ES', { style: 'currency', currency: moneda }).formatToParts(0);
    // Buscamos el trozo que es el símbolo de la moneda; si no está, usamos el código.
    return partes.find((parte) => parte.type === 'currency')?.value ?? moneda;
  } catch {
    // Si el sistema no soporta Intl, usamos el código ('EUR').
    return moneda;
  }
}

// Muestra una proporción como porcentaje: 0.456 → '46 %'.
export function formatearPorcentaje(proporcion: number): string {
  // Multiplicamos por 100 y redondeamos sin decimales.
  return `${Math.round(proporcion * 100)} %`;
}

// Convierte un número en el texto que se mostrará dentro de un campo editable.
export function importeATexto(importe: number): string {
  // Usamos coma decimal, que es lo habitual en español: 12.5 → '12,5'.
  return String(redondear(importe)).replace('.', ',');
}

// Entiende lo que el usuario escribe en un campo de importe y lo convierte en número.
// Acepta '12,50', '12.50', '1.234,56', '1,234.56', '1.500' (mil quinientos) y '1500'.
// Devuelve null si el texto no es un importe válido.
export function parsearImporte(texto: string): number | null {
  // Quitamos espacios, el símbolo del euro y del dólar que el usuario pudiera escribir.
  let limpio = texto.replace(/[\s€$]/g, '');
  // Si no queda nada, no hay importe.
  if (limpio === '') return null;
  // Buscamos la posición de la última coma y del último punto.
  const ultimaComa = limpio.lastIndexOf(',');
  const ultimoPunto = limpio.lastIndexOf('.');
  // Caso 1: hay comas y puntos a la vez → el que esté más a la derecha es el decimal.
  if (ultimaComa !== -1 && ultimoPunto !== -1) {
    // Si la coma va después del punto, el formato es español: '1.234,56'.
    if (ultimaComa > ultimoPunto) {
      // Quitamos los puntos de miles y cambiamos la coma decimal por punto.
      limpio = limpio.replace(/\./g, '').replace(',', '.');
    } else {
      // Si no, el formato es inglés: '1,234.56' → quitamos las comas de miles.
      limpio = limpio.replace(/,/g, '');
    }
  } else if (ultimaComa !== -1) {
    // Caso 2: solo hay comas. Si hay más de una, son separadores de miles.
    const comas = limpio.split(',').length - 1;
    // Con una sola coma la tratamos como decimal ('12,5'); con varias, la quitamos.
    limpio = comas === 1 ? limpio.replace(',', '.') : limpio.replace(/,/g, '');
  } else if (ultimoPunto !== -1) {
    // Caso 3: solo hay puntos. Contamos cuántos hay.
    const puntos = limpio.split('.').length - 1;
    // Cifras que hay después del último punto.
    const decimales = limpio.length - ultimoPunto - 1;
    // Varios puntos ('1.000.000') o exactamente 3 cifras detrás ('1.500') = miles.
    if (puntos > 1 || decimales === 3) {
      // Quitamos todos los puntos.
      limpio = limpio.replace(/\./g, '');
    }
  }
  // Comprobamos que lo que queda es un número normal (con, como mucho, 2 decimales).
  if (!/^-?\d+(\.\d{1,2})?$/.test(limpio)) return null;
  // Convertimos el texto en número.
  const numero = Number(limpio);
  // Si por algún motivo no es un número finito, lo damos por no válido.
  return Number.isFinite(numero) ? redondear(numero) : null;
}

// Muestra un número con coma decimal y, como mucho, los decimales indicados: 12.8205 → '12,82'.
export function numeroATexto(valor: number, maxDecimales = 2): string {
  // Factor para redondear a esos decimales (100 para 2 decimales).
  const factor = Math.pow(10, maxDecimales);
  // Redondeamos y quitamos los ceros sobrantes al convertir a texto; cambiamos el punto por coma.
  return String(Math.round(valor * factor) / factor).replace('.', ',');
}

// Muestra un porcentaje (de 0 a 100) con hasta 2 decimales: 12.5 → '12,5 %'.
export function porcentajeATexto(porcentaje: number): string {
  // Número con coma decimal y el símbolo de porcentaje.
  return `${numeroATexto(porcentaje)} %`;
}

// Muestra un importe de forma abreviada para los ejes de los gráficos:
// 950 → '950 €', 10500 → '10,5 mil €', 2300000 → '2,3 M€'.
export function formatearCompacto(importe: number, moneda: CodigoMoneda): string {
  // Símbolo de la moneda ('€', 'US$'...).
  const simbolo = simboloMoneda(moneda);
  // Valor absoluto para decidir la escala.
  const absoluto = Math.abs(importe);
  // Millones: una cifra decimal.
  if (absoluto >= 1_000_000) return `${numeroATexto(importe / 1_000_000, 1)} M${simbolo}`;
  // Miles: una cifra decimal (sin decimales a partir de 100.000).
  if (absoluto >= 1000) return `${numeroATexto(importe / 1000, absoluto >= 100_000 ? 0 : 1)} ${t('mil')} ${simbolo}`;
  // Menos de mil: sin decimales.
  return `${Math.round(importe)} ${simbolo}`;
}
