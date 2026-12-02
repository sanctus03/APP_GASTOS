// =============================================================================
// COPIA DE SEGURIDAD · CREAR Y LEER COPIAS
// -----------------------------------------------------------------------------
// Funciones "puras" que convierten todos los datos de la app en un texto (un
// archivo .json) y al revés. Al leer una copia se comprueba que el archivo es
// realmente una copia de esta app y que no está dañado, para no estropear los
// datos del usuario con un archivo equivocado.
//
// Desde la versión 1.6 las copias se guardan CIFRADAS con una contraseña
// (AES-256-GCM con PBKDF2, ver features/seguridad/cifrado.ts). Sin la
// contraseña, el archivo no deja ver ni un IBAN ni un saldo. Las copias
// antiguas sin cifrar se siguen pudiendo recuperar.
// =============================================================================

// Lista de monedas válidas.
import { MONEDAS } from '@/compartido/formato';
// Lectura del idioma guardado.
import { leerIdioma } from '@/compartido/idioma/idiomas';
// Tipo de todos los datos que guarda la app (solo el tipo, para no crear dependencias circulares).
import type { DatosGuardados } from '@/datos/almacen';
// Lectura de la apariencia guardada.
import { leerApariencia } from '@/datos/migraciones';
// Tipos de cuentas, movimientos y gastos fijos (para limpiar los datos de la copia).
import type { Cuenta, FrecuenciaIntereses, TipoCuenta } from '@/features/cuentas/tipos';
import type { Movimiento, TipoMovimiento } from '@/features/movimientos/tipos';
import type { Recurrente } from '@/features/plan-mensual/tipos';
// Lectura del reparto (en el formato antiguo o en el actual).
import { leerRepartoOInicial } from '@/features/reparto/calculos';
// Cifrado con contraseña.
import { cifrarConClave, descifrarConClave, type TextoCifradoConClave } from '@/features/seguridad/cifrado';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Marca que identifica los archivos de copia de esta app. Es interna (viene del primer nombre
// de la app, «Cuentas Claras») y NO se cambia: si no, las copias antiguas dejarían de reconocerse.
export const APP_COPIA = 'cuentas-claras';
// Principio del nombre de los archivos de copia (el nombre actual de la app).
const PREFIJO_ARCHIVO = 'auren-finance';
// Versión del formato de las copias. La 2 guarda el reparto por secciones y la apariencia;
// la 3 añade el idioma y el cifrado con contraseña.
// Las copias de las versiones 1 y 2 se siguen pudiendo recuperar (se adaptan solas).
export const VERSION_COPIA = 3;
// Contexto del cifrado de las copias (un archivo cifrado para otra cosa no sirve como copia).
const CONTEXTO_COPIA = 'auric-copia-v1';
// Tamaño máximo de un archivo de copia (20 millones de caracteres): evita que un archivo
// enorme o malicioso deje la app colgada.
const TAMANO_MAXIMO = 20_000_000;
// Mensaje cuando el archivo no es una copia de la app (en el idioma elegido).
const noEsCopia = () => t('El archivo elegido no es una copia de seguridad de Auren Finance.');

// Error que indica que la copia está cifrada y hace falta (otra vez) la contraseña.
export class ErrorContrasenaCopia extends Error {
  // motivo: 'falta' si no se dio contraseña, 'incorrecta' si no es la buena.
  constructor(public motivo: 'falta' | 'incorrecta') {
    // Mensaje para el usuario.
    super(motivo === 'falta' ? t('Esta copia está cifrada. Escribe su contraseña.') : t('La contraseña no es correcta.'));
    // Nombre del error.
    this.name = 'ErrorContrasenaCopia';
  }
}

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
      idioma: datos.idioma, // Idioma.
      categoriasPropias: datos.categoriasPropias, // Categorías propias.
    },
  };
  // Lo convertimos en texto JSON con sangría para que se pueda leer si se abre el archivo.
  return JSON.stringify(copia, null, 2);
}

// Crea el texto de una copia CIFRADA con contraseña. Por fuera solo se ven la marca de la app,
// la versión y la fecha; todo lo demás va dentro del bloque cifrado.
export async function crearTextoCopiaCifrada(datos: DatosGuardados, ahora: Date, contrasena: string): Promise<string> {
  // Texto completo de la copia (el mismo que una copia sin cifrar).
  const interior = crearTextoCopia(datos, ahora);
  // Lo ciframos con la contraseña.
  const cifrado = await cifrarConClave(interior, contrasena, CONTEXTO_COPIA);
  // Archivo final.
  return JSON.stringify({ app: APP_COPIA, version: VERSION_COPIA, fecha: ahora.toISOString(), cifrado }, null, 2);
}

// Nombre del archivo de la copia: auren-finance-copia-2026-12-01.json
export function nombreArchivoCopia(ahora: Date): string {
  // Fecha local con formato AAAA-MM-DD.
  const fecha = [ahora.getFullYear(), ahora.getMonth() + 1, ahora.getDate()]
    .map((numero) => String(numero).padStart(2, '0')) // Siempre con dos cifras (01, 02...).
    .join('-'); // Unidas con guiones.
  // Devolvemos el nombre completo.
  return `${PREFIJO_ARCHIVO}-copia-${fecha}.json`;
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

// Comprueba que un color tiene el formato '#RRGGBB' (cualquier otra cosa se descarta).
function esColor(valor: unknown): valor is string {
  // Almohadilla y seis cifras hexadecimales.
  return typeof valor === 'string' && /^#[0-9a-fA-F]{6}$/.test(valor);
}

// -----------------------------------------------------------------------------
// Limpieza de cada cuenta, movimiento y gasto fijo de la copia
// -----------------------------------------------------------------------------
// Un archivo de copia puede venir de cualquier sitio (alguien podría mandarte
// uno preparado a propósito). Por eso no se copia tal cual: de cada elemento se
// construye uno NUEVO solo con los datos que la app conoce y con el tipo
// correcto. Lo que sobra se descarta y lo que tiene un tipo raro se corrige o
// hace que la copia se rechace. Así un archivo malicioso no puede colgar la app
// (por ejemplo, con un nombre que no es texto) ni colar datos extraños.

// Texto (recortado a un máximo razonable) o el valor por defecto si no es texto.
function texto(valor: unknown, porDefecto: string, maximo = 300): string {
  // Solo los textos; el resto se sustituye.
  return typeof valor === 'string' ? valor.slice(0, maximo) : porDefecto;
}

// Texto o null (para los campos que pueden estar vacíos, como la cuenta de un movimiento).
function textoONulo(valor: unknown): string | null {
  // Solo los textos; el resto, null.
  return typeof valor === 'string' ? valor.slice(0, 300) : null;
}

// ¿Es una fecha con el formato 'AAAA-MM-DD'?
function esFecha(valor: unknown): valor is string {
  // Cuatro cifras, guion, dos, guion, dos.
  return typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor);
}

// ¿Es "gasto" o "ingreso"?
function esTipoMovimiento(valor: unknown): valor is TipoMovimiento {
  // Solo esos dos valores.
  return valor === 'gasto' || valor === 'ingreso';
}

// Tipos de cuenta válidos.
const TIPOS_CUENTA_VALIDOS: TipoCuenta[] = ['corriente', 'ahorro', 'inversion', 'efectivo', 'otra'];
// Frecuencias de intereses válidas.
const FRECUENCIAS_VALIDAS: FrecuenciaIntereses[] = ['diaria', 'mensual', 'trimestral', 'semestral', 'anual'];

// Cuenta limpia a partir de la de la copia (ya sabemos que tiene id de texto y saldo numérico).
function limpiarCuenta(c: Record<string, unknown>): Cuenta {
  // Datos obligatorios.
  const cuenta: Cuenta = {
    id: c.id as string, // Identificador.
    nombre: texto(c.nombre, t('Sin nombre'), 100), // Nombre.
    banco: texto(c.banco, '', 100), // Banco.
    tipo: TIPOS_CUENTA_VALIDOS.includes(c.tipo as TipoCuenta) ? (c.tipo as TipoCuenta) : 'otra', // Tipo (si no es válido, "Otra").
    saldo: c.saldo as number, // Saldo.
    color: esColor(c.color) ? c.color : '#0E7C66', // Color (si no tiene el formato, el de la marca).
  };
  // Datos opcionales: solo si vienen con el tipo correcto.
  if (typeof c.iban === 'string' && /^[A-Za-z0-9 ]{1,42}$/.test(c.iban)) cuenta.iban = c.iban.replace(/\s/g, '').toUpperCase(); // IBAN.
  if (esNumero(c.tae) || c.tae === null) cuenta.tae = c.tae; // TAE.
  if (esFecha(c.interesesHasta) || c.interesesHasta === null) cuenta.interesesHasta = c.interesesHasta; // Intereses sumados hasta.
  if (esNumero(c.restoIntereses)) cuenta.restoIntereses = c.restoIntereses; // Intereses pendientes.
  if (FRECUENCIAS_VALIDAS.includes(c.abonoIntereses as FrecuenciaIntereses)) cuenta.abonoIntereses = c.abonoIntereses as FrecuenciaIntereses; // Frecuencia.
  if (esNumero(c.rentabilidadEsperada) || c.rentabilidadEsperada === null) cuenta.rentabilidadEsperada = c.rentabilidadEsperada; // Rentabilidad.
  if (esNumero(c.aportacionMensual) || c.aportacionMensual === null) cuenta.aportacionMensual = c.aportacionMensual; // Aportación.
  if (typeof c.irpf === 'boolean') cuenta.irpf = c.irpf; // IRPF.
  if (typeof c.numeroExtracto === 'string' && /^\d{1,4}$/.test(c.numeroExtracto)) cuenta.numeroExtracto = c.numeroExtracto; // Número del extracto.
  if (esFecha(c.extractoHasta)) cuenta.extractoHasta = c.extractoHasta; // Último extracto.
  // Cuenta limpia.
  return cuenta;
}

// Movimiento limpio (null si le falta algo imprescindible: entonces la copia se rechaza).
function limpiarMovimiento(m: Record<string, unknown>): Movimiento | null {
  // Imprescindible: tipo, importe numérico y fecha válida.
  if (!esTipoMovimiento(m.tipo) || !esNumero(m.importe) || !esFecha(m.fecha)) return null;
  // Datos obligatorios.
  const movimiento: Movimiento = {
    id: m.id as string, // Identificador.
    tipo: m.tipo, // Gasto o ingreso.
    importe: m.importe, // Importe.
    fecha: m.fecha, // Fecha.
    categoriaId: texto(m.categoriaId, m.tipo === 'gasto' ? 'otros-gastos' : 'otros-ingresos', 100), // Categoría.
    cuentaId: textoONulo(m.cuentaId), // Cuenta.
    nota: texto(m.nota, '', 500), // Nota.
    recurrenteId: textoONulo(m.recurrenteId), // Ingreso o gasto fijo del que viene.
  };
  // Marcas opcionales: solo con su único valor válido.
  if (m.automatico === 'intereses') movimiento.automatico = 'intereses'; // Intereses automáticos.
  if (m.origen === 'extracto') movimiento.origen = 'extracto'; // Importado de un extracto.
  // Movimiento limpio.
  return movimiento;
}

// Ingreso mensual o gasto fijo limpio (null si le falta algo imprescindible).
function limpiarRecurrente(r: Record<string, unknown>): Recurrente | null {
  // Imprescindible: tipo e importe numérico.
  if (!esTipoMovimiento(r.tipo) || !esNumero(r.importe)) return null;
  // Día del mes entre 1 y 31 (si no es válido, el 1).
  const dia = esNumero(r.diaDelMes) && Number.isInteger(r.diaDelMes) && r.diaDelMes >= 1 && r.diaDelMes <= 31 ? r.diaDelMes : 1;
  // Datos limpios.
  return {
    id: r.id as string, // Identificador.
    tipo: r.tipo, // Ingreso o gasto.
    nombre: texto(r.nombre, t('Sin nombre'), 100), // Nombre.
    importe: r.importe, // Importe.
    categoriaId: texto(r.categoriaId, r.tipo === 'gasto' ? 'otros-gastos' : 'otros-ingresos', 100), // Categoría.
    cuentaId: textoONulo(r.cuentaId), // Cuenta.
    diaDelMes: dia, // Día del mes.
  };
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
        esColor(c.color) && // Color con formato '#RRGGBB'.
        (c.tipo === 'gasto' || c.tipo === 'ingreso'), // Tipo.
    )
    // Solo los datos conocidos (nada más del archivo), marcadas como propias.
    .map((c) => ({
      id: c.id as string, // Identificador.
      nombre: texto(c.nombre, '', 60), // Nombre.
      icono: texto(c.icono, 'pricetag', 60) as DatosGuardados['categoriasPropias'][number]['icono'], // Icono.
      color: c.color as string, // Color.
      tipo: c.tipo as TipoMovimiento, // Gasto o ingreso.
      propia: true as const, // Marcada como propia.
    }));
}

// Interpreta el texto de un archivo como JSON de una copia de esta app (o lanza un error).
function interpretar(texto: string): Record<string, unknown> {
  // Un archivo demasiado grande no puede ser una copia normal.
  if (texto.length > TAMANO_MAXIMO) throw new Error(noEsCopia());
  // Contenido del archivo una vez interpretado.
  let contenido: unknown;
  // Intentamos interpretar el texto como JSON.
  try {
    // JSON.parse convierte el texto en datos.
    contenido = JSON.parse(texto);
  } catch {
    // Si no es JSON, no es una copia.
    throw new Error(noEsCopia());
  }
  // Debe ser un objeto con la marca de la app.
  if (!esObjeto(contenido) || contenido.app !== APP_COPIA) throw new Error(noEsCopia());
  // Si la copia la hizo una versión más moderna de la app, no sabemos leerla con seguridad.
  if (esNumero(contenido.version) && contenido.version > VERSION_COPIA) {
    // Mensaje de error.
    throw new Error(t('Esta copia se hizo con una versión más nueva de la app. Actualiza la app y vuelve a intentarlo.'));
  }
  // Devolvemos el contenido.
  return contenido;
}

// Comprueba que un bloque cifrado tiene todos sus campos.
function esCifrado(valor: unknown): valor is TextoCifradoConClave {
  // Debe ser un objeto con los textos y el número de vueltas.
  return (
    esObjeto(valor) && // Objeto.
    valor.algoritmo === 'AES-256-GCM' && // Algoritmo conocido.
    valor.derivacion === 'PBKDF2-SHA256' && // Derivación conocida.
    esNumero(valor.iteraciones) && // Vueltas.
    valor.iteraciones >= 100_000 && // Un mínimo razonable (evita archivos trucados con muy pocas vueltas).
    valor.iteraciones <= 10_000_000 && // Y un máximo (evita archivos que tardarían horas en abrirse).
    typeof valor.sal === 'string' && // Sal.
    typeof valor.iv === 'string' && // Vector inicial.
    typeof valor.datos === 'string' // Datos cifrados.
  );
}

// ¿El archivo es una copia cifrada (hay que pedir la contraseña)?
export function copiaCifrada(texto: string): boolean {
  // Si no se puede interpretar, no es una copia cifrada (leerCopia dará el error adecuado).
  try {
    // Contenido.
    const contenido = interpretar(texto);
    // Tiene bloque "cifrado".
    return contenido.cifrado !== undefined;
  } catch {
    // No es una copia.
    return false;
  }
}

// Lee el texto de un archivo de copia (cifrada o no) y devuelve los datos. Si está cifrada,
// hace falta la contraseña. Si algo falla, lanza un error con un mensaje para el usuario.
export async function leerCopia(texto: string, contrasena?: string): Promise<CopiaLeida> {
  // Contenido del archivo.
  const contenido = interpretar(texto);
  // Copia sin cifrar (versiones antiguas): se lee directamente.
  if (contenido.cifrado === undefined) return leerCopiaSinCifrar(texto);
  // El bloque cifrado debe estar completo.
  if (!esCifrado(contenido.cifrado)) throw new Error(t('La copia está incompleta o dañada.'));
  // Sin contraseña no se puede abrir.
  if (!contrasena) throw new ErrorContrasenaCopia('falta');
  // Texto de dentro.
  let interior: string;
  // Intentamos descifrar.
  try {
    // Si la contraseña no es la buena (o el archivo se ha tocado), falla.
    interior = await descifrarConClave(contenido.cifrado, contrasena, CONTEXTO_COPIA);
  } catch {
    // Contraseña incorrecta.
    throw new ErrorContrasenaCopia('incorrecta');
  }
  // Lo de dentro es una copia normal: la leemos con todas sus comprobaciones.
  return leerCopiaSinCifrar(interior);
}

// Lee el texto de una copia SIN cifrar y devuelve los datos. Si el archivo no es
// válido, lanza un error con un mensaje en español que se puede mostrar al usuario.
export function leerCopiaSinCifrar(texto: string): CopiaLeida {
  // Contenido del archivo (comprueba la marca de la app y la versión).
  const contenido = interpretar(texto);
  // Debe tener un apartado "datos".
  if (!esObjeto(contenido.datos)) throw new Error(noEsCopia());
  // Atajo para los datos.
  const datos = contenido.datos;
  // Las tres listas principales deben existir y tener elementos con id.
  if (!listaConIds(datos.cuentas) || !listaConIds(datos.movimientos) || !listaConIds(datos.recurrentes)) {
    // Mensaje de error.
    throw new Error(t('La copia está incompleta o dañada.'));
  }
  // Cada cuenta necesita un saldo numérico.
  if (!datos.cuentas.every((cuenta) => esNumero(cuenta.saldo))) throw new Error(t('La copia está incompleta o dañada.'));
  // Movimientos y gastos fijos, limpios (null = les falta algo imprescindible).
  const movimientos = datos.movimientos.map(limpiarMovimiento);
  const recurrentes = datos.recurrentes.map(limpiarRecurrente);
  // Si alguno no se ha podido leer, la copia está dañada (mejor no recuperar nada que recuperar a medias).
  if (movimientos.some((m) => m === null) || recurrentes.some((r) => r === null)) throw new Error(t('La copia está incompleta o dañada.'));

  // Moneda: debe ser una de las disponibles; si no, euros.
  const moneda = MONEDAS.find((m) => m.codigo === datos.moneda)?.codigo ?? 'EUR';

  // Devolvemos los datos ya comprobados.
  return {
    datos: {
      cuentas: datos.cuentas.map(limpiarCuenta), // Cuentas limpias.
      movimientos: movimientos as Movimiento[], // Movimientos limpios.
      recurrentes: recurrentes as Recurrente[], // Ingresos y gastos fijos limpios.
      reparto: leerRepartoOInicial(datos.reparto), // Reparto (formato antiguo o actual; si no es válido, el de por defecto).
      baseReparto: datos.baseReparto === 'tras-fijos' ? 'tras-fijos' : 'ingresos', // Base del reparto.
      moneda, // Moneda.
      apariencia: leerApariencia(datos.apariencia), // Apariencia (si no venía, automático).
      idioma: leerIdioma(datos.idioma), // Idioma (si no venía, el del dispositivo).
      categoriasPropias: leerCategoriasPropias(datos.categoriasPropias), // Categorías propias (si no venían, ninguna).
    },
    fecha: typeof contenido.fecha === 'string' ? contenido.fecha : '', // Fecha de la copia.
  };
}
