// =============================================================================
// COPIA DE SEGURIDAD · CREAR Y LEER COPIAS
// -----------------------------------------------------------------------------
// Funciones "puras" que convierten todos los datos de la app en un texto (un
// archivo .json) y al revés. Al leer una copia se comprueba que el archivo es
// realmente una copia de esta app y que no está dañado, para no estropear los
// datos del usuario con un archivo equivocado.
// =============================================================================

// Lista de monedas válidas.
import { MONEDAS } from '@/compartido/formato';
// Tipo de todos los datos que guarda la app (solo el tipo, para no crear dependencias circulares).
import type { DatosGuardados } from '@/datos/almacen';
// Lectura de la apariencia guardada.
import { leerApariencia } from '@/datos/migraciones';
// Lectura del reparto (en el formato antiguo o en el actual).
import { leerRepartoOInicial } from '@/features/reparto/calculos';

// Marca que identifica los archivos de copia de esta app.
export const APP_COPIA = 'cuentas-claras';
// Versión del formato de las copias. La 2 guarda el reparto por secciones y la apariencia.
// Las copias de la versión 1 se siguen pudiendo recuperar (se adaptan solas).
export const VERSION_COPIA = 2;

// Forma del archivo de copia de seguridad.
export interface CopiaSeguridad {
  app: typeof APP_COPIA; // Marca de la app.
  version: number; // Versión del formato.
  fecha: string; // Momento en que se hizo la copia (formato ISO, por ejemplo 2026-12-01T18:00:00.000Z).
  datos: DatosGuardados; // Todos los datos del usuario.
}

// Resultado de leer una copia: los datos y la fecha en que se hizo.
export interface CopiaLeida {
  datos: DatosGuardados; // Datos listos para cargar en la app.
  fecha: string; // Fecha de la copia (puede estar vacía si el archivo no la tenía).
}

// Crea el texto de la copia de seguridad a partir de los datos actuales.
export function crearTextoCopia(datos: DatosGuardados, ahora: Date): string {
  // Construimos el objeto de la copia copiando solo los datos que interesan.
  const copia: CopiaSeguridad = {
    app: APP_COPIA, // Marca de la app.
    version: VERSION_COPIA, // Versión del formato.
    fecha: ahora.toISOString(), // Fecha y hora de la copia.
    datos: {
      cuentas: datos.cuentas, // Cuentas.
      movimientos: datos.movimientos, // Movimientos.
      recurrentes: datos.recurrentes, // Ingresos mensuales y gastos fijos.
      reparto: datos.reparto, // Secciones y porcentajes del reparto.
      baseReparto: datos.baseReparto, // Base del reparto.
      moneda: datos.moneda, // Moneda.
      apariencia: datos.apariencia, // Modo claro, oscuro o automático.
      categoriasPropias: datos.categoriasPropias, // Categorías propias.
    },
  };
  // Lo convertimos en texto JSON con sangría para que se pueda leer si se abre el archivo.
  return JSON.stringify(copia, null, 2);
}

// Nombre del archivo de la copia: cuentas-claras-copia-2026-12-01.json
export function nombreArchivoCopia(ahora: Date): string {
  // Fecha local con formato AAAA-MM-DD.
  const fecha = [ahora.getFullYear(), ahora.getMonth() + 1, ahora.getDate()]
    .map((numero) => String(numero).padStart(2, '0')) // Siempre con dos cifras (01, 02...).
    .join('-'); // Unidas con guiones.
  // Devolvemos el nombre completo.
  return `${APP_COPIA}-copia-${fecha}.json`;
}

// Comprueba si un valor es un objeto normal (no nulo ni una lista).
function esObjeto(valor: unknown): valor is Record<string, unknown> {
  // typeof 'object' incluye null y las listas, así que los descartamos aparte.
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

// Comprueba que todos los elementos de una lista son objetos con un id de texto.
function listaConIds(valor: unknown): valor is Record<string, unknown>[] {
  // Debe ser una lista y cada elemento un objeto con "id" de tipo texto.
  return Array.isArray(valor) && valor.every((elemento) => esObjeto(elemento) && typeof elemento.id === 'string');
}

// Comprueba que un valor es un número normal (no texto, ni infinito, ni NaN).
function esNumero(valor: unknown): valor is number {
  // Number.isFinite descarta NaN e infinito.
  return typeof valor === 'number' && Number.isFinite(valor);
}

// Lee las categorías propias de una copia: solo las que tienen todos sus datos (las copias antiguas no traen ninguna).
function leerCategoriasPropias(valor: unknown): DatosGuardados['categoriasPropias'] {
  // Si no es una lista, ninguna.
  if (!Array.isArray(valor)) return [];
  // Nos quedamos con las que tienen id, nombre, icono, color y tipo válidos.
  return valor
    .filter(
      (c) =>
        esObjeto(c) && // Es un objeto.
        typeof c.id === 'string' && // Id.
        typeof c.nombre === 'string' && // Nombre.
        typeof c.icono === 'string' && // Icono.
        typeof c.color === 'string' && // Color.
        (c.tipo === 'gasto' || c.tipo === 'ingreso'), // Tipo.
    )
    .map((c) => ({ ...(c as unknown as DatosGuardados['categoriasPropias'][number]), propia: true })); // Marcadas como propias.
}

// Lee el texto de un archivo de copia y devuelve los datos. Si el archivo no es
// válido, lanza un error con un mensaje en español que se puede mostrar al usuario.
export function leerCopia(texto: string): CopiaLeida {
  // Contenido del archivo una vez interpretado.
  let contenido: unknown;
  // Intentamos interpretar el texto como JSON.
  try {
    // JSON.parse convierte el texto en datos.
    contenido = JSON.parse(texto);
  } catch {
    // Si no es JSON, no es una copia.
    throw new Error('El archivo elegido no es una copia de seguridad de Cuentas Claras.');
  }
  // Debe ser un objeto con la marca de la app y un apartado "datos".
  if (!esObjeto(contenido) || contenido.app !== APP_COPIA || !esObjeto(contenido.datos)) {
    // Mensaje de error.
    throw new Error('El archivo elegido no es una copia de seguridad de Cuentas Claras.');
  }
  // Si la copia la hizo una versión más moderna de la app, no sabemos leerla con seguridad.
  if (esNumero(contenido.version) && contenido.version > VERSION_COPIA) {
    // Mensaje de error.
    throw new Error('Esta copia se hizo con una versión más nueva de la app. Actualiza la app y vuelve a intentarlo.');
  }
  // Atajo para los datos.
  const datos = contenido.datos;
  // Las tres listas principales deben existir y tener elementos con id.
  if (!listaConIds(datos.cuentas) || !listaConIds(datos.movimientos) || !listaConIds(datos.recurrentes)) {
    // Mensaje de error.
    throw new Error('La copia está incompleta o dañada.');
  }
  // Cada cuenta necesita un saldo numérico; cada movimiento y recurrente, un importe numérico.
  const importesCorrectos =
    datos.cuentas.every((cuenta) => esNumero(cuenta.saldo)) && // Saldos de las cuentas.
    datos.movimientos.every((m) => esNumero(m.importe) && typeof m.fecha === 'string') && // Movimientos.
    datos.recurrentes.every((r) => esNumero(r.importe)); // Ingresos y gastos fijos.
  // Si algo falla, la copia está dañada.
  if (!importesCorrectos) throw new Error('La copia está incompleta o dañada.');

  // Moneda: debe ser una de las disponibles; si no, euros.
  const moneda = MONEDAS.find((m) => m.codigo === datos.moneda)?.codigo ?? 'EUR';

  // Devolvemos los datos ya comprobados.
  return {
    datos: {
      cuentas: datos.cuentas as unknown as DatosGuardados['cuentas'], // Cuentas.
      movimientos: datos.movimientos as unknown as DatosGuardados['movimientos'], // Movimientos.
      recurrentes: datos.recurrentes as unknown as DatosGuardados['recurrentes'], // Ingresos y gastos fijos.
      reparto: leerRepartoOInicial(datos.reparto), // Reparto (formato antiguo o actual; si no es válido, el de por defecto).
      baseReparto: datos.baseReparto === 'tras-fijos' ? 'tras-fijos' : 'ingresos', // Base del reparto.
      moneda, // Moneda.
      apariencia: leerApariencia(datos.apariencia), // Apariencia (si no venía, automático).
      categoriasPropias: leerCategoriasPropias(datos.categoriasPropias), // Categorías propias (si no venían, ninguna).
    },
    fecha: typeof contenido.fecha === 'string' ? contenido.fecha : '', // Fecha de la copia.
  };
}
