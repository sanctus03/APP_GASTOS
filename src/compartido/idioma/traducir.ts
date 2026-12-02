// =============================================================================
// TRADUCCIÓN DE LOS TEXTOS DE LA APP
// -----------------------------------------------------------------------------
// Los textos de la app están escritos en español directamente en el código,
// envueltos en t(...):
//
//     <Text>{t('Añadir cuenta')}</Text>
//     t('Saldo de {0}', cuenta.nombre)   // {0}, {1}... se sustituyen por los valores.
//
// t() busca el texto en el diccionario del idioma elegido (por ahora solo
// inglés, en en.ts) y devuelve la traducción. Si el idioma es español, o si un
// texto aún no está traducido, devuelve el original en español.
//
// El idioma actual lo fija el almacén de datos (fijarIdioma) al arrancar y cada
// vez que cambias el idioma en Ajustes → Accesibilidad. Las pantallas se
// vuelven a dibujar solas porque useTema está atento al idioma.
// =============================================================================

// Tipo con los idiomas disponibles.
import type { Idioma } from './idiomas';
// Diccionario español → inglés.
import { en } from './en';

// Idioma que se está usando ahora mismo (español hasta que el almacén diga otra cosa).
let idiomaActual: Idioma = 'es';

// Cambia el idioma de los textos (lo llama el almacén de datos).
export function fijarIdioma(idioma: Idioma): void {
  // Guardamos el idioma nuevo.
  idiomaActual = idioma;
}

// Devuelve el idioma actual ('es' o 'en').
export function idiomaDeLaApp(): Idioma {
  // Idioma guardado.
  return idiomaActual;
}

// Traduce un texto al idioma actual y sustituye {0}, {1}... por los valores dados.
export function t(texto: string, ...valores: (string | number)[]): string {
  // En inglés buscamos la traducción; si no existe (o en español), usamos el original.
  const traducido = idiomaActual === 'en' ? (en[texto] ?? texto) : texto;
  // Sin valores, el texto tal cual.
  if (valores.length === 0) return traducido;
  // Con valores: cada {n} se cambia por el valor n (o nada, si falta).
  return traducido.replace(/\{(\d+)\}/g, (_, posicion: string) => String(valores[Number(posicion)] ?? ''));
}
