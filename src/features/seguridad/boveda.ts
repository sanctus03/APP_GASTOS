// =============================================================================
// BÓVEDA · LA LLAVE DE LOS DATOS Y LOS DATOS CIFRADOS
// -----------------------------------------------------------------------------
// Pieza central del cifrado. Guarda en memoria la llave de datos mientras la
// app está desbloqueada y ofrece funciones para leer y guardar los datos
// cifrados. Cuando la app se bloquea, la llave se olvida: sin ella, nadie
// puede leer lo que hay guardado.
//
// También tiene una "cola": todas las escrituras de datos y llaves pasan por
// ella una detrás de otra, para que dos guardados a la vez nunca se pisen
// (por ejemplo, un cambio de código mientras se guarda un movimiento).
// =============================================================================

// Base de datos local (IndexedDB en la web).
import { baseDatos } from './baseDatosLocal';
// Cifrado de textos y tipos.
import { cifrarTexto, descifrarTexto, type BloqueCifrado, type EnvolturaCodigo } from './cifrado';

// Contexto del cifrado de los datos (si alguien cambia los datos de sitio, el descifrado falla).
const CONTEXTO_DATOS = 'auric-datos-v1';

// Claves con las que se guardan las cosas en la base de datos local.
export const CLAVES = {
  config: 'config', // Configuración de la seguridad (llaves envueltas, código, Face ID...).
  llaveDispositivo: 'llaveDispositivo', // Llave no exportable del dispositivo (solo si no hay código).
  datos: 'datos', // Todos los datos del usuario, cifrados.
} as const;

// Datos de Face ID / huella: la llave de acceso creada y la llave de datos envuelta con su secreto.
export interface ConfigBiometria {
  idCredencial: Uint8Array; // Identificador de la llave de acceso (no es secreto).
  sal: Uint8Array; // Sal que se pasa a la extensión PRF y a HKDF.
  envuelta: BloqueCifrado; // Llave de datos envuelta con la llave que sale de Face ID.
}

// Configuración de la seguridad (se guarda sin cifrar: no contiene nada que sirva sin el código).
export interface ConfigSeguridad {
  version: 1; // Versión del formato.
  modo: 'dispositivo' | 'codigo'; // Sin código (llave del dispositivo) o con código.
  tipoCodigo: 'pin' | 'contrasena' | null; // PIN de 6 cifras o contraseña.
  envolturaDispositivo: BloqueCifrado | null; // Llave de datos envuelta con la llave del dispositivo.
  envolturaCodigo: EnvolturaCodigo | null; // Llave de datos envuelta con el código.
  biometria: ConfigBiometria | null; // Face ID / huella (si está activado).
  tiempoBloqueo: number; // Segundos fuera de la app antes de bloquearse (0 = al salir).
  intentosFallidos: number; // Códigos incorrectos seguidos.
  esperaHasta: number; // Hasta cuándo hay que esperar para volver a probar (milisegundos desde 1970).
}

// -----------------------------------------------------------------------------
// Llave de datos en memoria
// -----------------------------------------------------------------------------
// Llave de datos actual (null = app bloqueada o aún no abierta).
let llave: CryptoKey | null = null;
// Quienes esperan a que se desbloquee la app (por ejemplo, la carga de los datos).
let esperando: ((llave: CryptoKey) => void)[] = [];
// Funciones que se ejecutan cada vez que se desbloquea (por ejemplo, guardar lo pendiente).
const alAbrir = new Set<() => void>();
// Cola de escrituras: cada tarea espera a que termine la anterior.
let cola: Promise<unknown> = Promise.resolve();
// Función que guarda los cambios pendientes (la registra el almacenamiento cifrado).
let vaciado: (() => Promise<void>) | null = null;
// Función que tira los cambios pendientes sin guardarlos (al borrarlo todo).
let descarte: (() => void) | null = null;

// Devuelve la llave actual (o null si está bloqueada).
export function llaveActual(): CryptoKey | null {
  // Llave en memoria.
  return llave;
}

// Espera a que haya llave (a que la app se desbloquee) y la devuelve.
export function esperarLlave(): Promise<CryptoKey> {
  // Si ya la hay, la devolvemos al momento.
  if (llave) return Promise.resolve(llave);
  // Si no, nos apuntamos a la lista de espera.
  return new Promise((resolver) => esperando.push(resolver));
}

// Guarda la llave en memoria (la app queda desbloqueada) y avisa a quienes esperaban.
export function fijarLlave(nueva: CryptoKey): void {
  // Guardamos la llave.
  llave = nueva;
  // Tomamos la lista de espera y la vaciamos.
  const lista = esperando;
  // Lista vacía para la próxima vez.
  esperando = [];
  // Avisamos a cada uno con la llave.
  lista.forEach((avisar) => avisar(nueva));
  // Ejecutamos las tareas de "al desbloquear".
  alAbrir.forEach((tarea) => tarea());
}

// Olvida la llave (la app queda bloqueada).
export function olvidarLlave(): void {
  // Sin llave en memoria.
  llave = null;
}

// Registra una tarea que se ejecuta cada vez que se desbloquea. Devuelve cómo quitarla.
export function alDesbloquear(tarea: () => void): () => void {
  // La añadimos a la lista.
  alAbrir.add(tarea);
  // Devolvemos la función que la quita.
  return () => alAbrir.delete(tarea);
}

// Ejecuta una tarea cuando terminen las anteriores (nunca dos escrituras a la vez).
export function enCola<T>(tarea: () => Promise<T>): Promise<T> {
  // La tarea empieza cuando termina la anterior, haya ido bien o mal.
  const resultado = cola.then(tarea, tarea);
  // La siguiente tarea esperará a esta (sin arrastrar su posible error).
  cola = resultado.catch(() => undefined);
  // Devolvemos el resultado de esta tarea.
  return resultado;
}

// Registra la función que guarda los cambios pendientes.
export function registrarVaciado(funcion: () => Promise<void>): void {
  // La guardamos.
  vaciado = funcion;
}

// Registra la función que tira los cambios pendientes.
export function registrarDescarte(funcion: () => void): void {
  // La guardamos.
  descarte = funcion;
}

// Tira los cambios pendientes sin guardarlos (al borrar todos los datos).
export function descartarPendientes(): void {
  // Si hay función registrada, la ejecutamos.
  if (descarte) descarte();
}

// Guarda ya los cambios pendientes (por ejemplo, antes de bloquear).
export async function vaciarPendientes(): Promise<void> {
  // Si hay función registrada, la ejecutamos.
  if (vaciado) await vaciado();
}

// -----------------------------------------------------------------------------
// Datos cifrados
// -----------------------------------------------------------------------------
// Lee y descifra los datos guardados (null si no hay). Lanza un error si no se pueden descifrar.
export async function leerDatos(conLlave: CryptoKey): Promise<string | null> {
  // Bloque cifrado guardado.
  const bloque = await baseDatos.leer<BloqueCifrado>(CLAVES.datos);
  // Si no hay datos, null.
  if (!bloque) return null;
  // Desciframos.
  return descifrarTexto(conLlave, bloque, CONTEXTO_DATOS);
}

// Cifra los datos (sin guardarlos).
export function cifrarDatos(conLlave: CryptoKey, texto: string): Promise<BloqueCifrado> {
  // Ciframos con el contexto de los datos.
  return cifrarTexto(conLlave, texto, CONTEXTO_DATOS);
}

// Cifra y guarda los datos.
export async function guardarDatos(conLlave: CryptoKey, texto: string): Promise<void> {
  // Ciframos y guardamos en una sola operación.
  await baseDatos.guardar({ [CLAVES.datos]: await cifrarDatos(conLlave, texto) });
}

// Lee la configuración de la seguridad (undefined si aún no existe).
export function leerConfig(): Promise<ConfigSeguridad | undefined> {
  // La leemos de la base de datos local.
  return baseDatos.leer<ConfigSeguridad>(CLAVES.config);
}
