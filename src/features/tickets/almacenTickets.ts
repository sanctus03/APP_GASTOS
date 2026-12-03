// =============================================================================
// TICKETS ADJUNTOS · GUARDAR LAS FOTOS CIFRADAS
// -----------------------------------------------------------------------------
// Cada foto de un ticket o una factura se guarda en la base de datos local del
// dispositivo (IndexedDB, la misma "bóveda" que el resto de los datos) y SIEMPRE
// cifrada con la llave de datos (AES-256-GCM). Sin desbloquear la app, la foto
// es solo ruido. Cada foto tiene su propia entrada ('ticket:<id>'), así no se
// reescriben todas las fotos cada vez que cambia un dato.
//
// Las fotos NO van dentro de los datos de la app (serían demasiado grandes):
// cada movimiento solo guarda los identificadores de sus fotos (campo tickets).
//
// Cuando cambia la llave de datos (al poner o quitar el código), las fotos se
// vuelven a cifrar con la llave nueva a la vez que los datos (recifrarTickets).
// =============================================================================

// Platform distingue la web (donde está la bóveda cifrada) de la app nativa.
import { Platform } from 'react-native';

// Base de datos local.
import { baseDatos } from '@/features/seguridad/baseDatosLocal';
// Llave de datos en memoria y cola de escrituras.
import { enCola, llaveActual } from '@/features/seguridad/boveda';
// Cifrado de bytes y conversión a Base64.
import { aBase64, cifrarBytes, deBase64, descifrarBytes, type BloqueCifrado } from '@/features/seguridad/cifrado';
// ¿Hay cifrado y base de datos en este dispositivo?
import { SEGURIDAD_DISPONIBLE } from '@/features/seguridad/plataforma';
// Traducción de los mensajes.
import { t } from '@/compartido/idioma/traducir';

// Contexto del cifrado de las fotos (un bloque de otra cosa no sirve como foto, ni al revés).
const CONTEXTO_TICKET = 'auric-ticket-v1';
// Prefijo de las claves de las fotos en la base de datos.
export const PREFIJO_TICKET = 'ticket:';
// Como mucho 3 fotos por movimiento.
export const MAXIMO_TICKETS = 3;
// Tamaño máximo de una foto ya reducida (1,5 MB): lo que pase de ahí no es una foto nuestra.
export const TAMANO_MAXIMO_TICKET = 1_500_000;

// Las fotos solo se pueden adjuntar en la web app (ahí están el cifrado y la base de datos).
// En la app nativa los datos aún no están cifrados, así que no se guardan fotos.
export const TICKETS_DISPONIBLES = Platform.OS === 'web' && SEGURIDAD_DISPONIBLE;

// Una foto lista para la copia de seguridad: su id y la imagen JPEG en Base64.
export interface AdjuntoCopia {
  id: string; // Identificador de la foto.
  jpeg: string; // Imagen JPEG en Base64 (sin cifrar: la copia entera va cifrada con su contraseña).
}

// ¿Es un identificador de foto válido? (letras, números y guiones; como los que crea crearId)
export function esIdTicket(valor: unknown): valor is string {
  // Texto de 1 a 64 caracteres seguros (también evita claves raras en la base de datos).
  return typeof valor === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(valor);
}

// ¿Los bytes son una imagen JPEG? (empiezan por FF D8 FF)
export function esJpeg(bytes: Uint8Array): boolean {
  // Las tres primeras "cifras mágicas" de todos los JPEG.
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

// Clave de una foto en la base de datos.
function clave(id: string): string {
  // 'ticket:<id>'.
  return PREFIJO_TICKET + id;
}

// Llave de datos actual o error (la app está bloqueada).
function llaveONada(): CryptoKey {
  // Llave en memoria.
  const llave = llaveActual();
  // Sin llave no se puede cifrar ni descifrar.
  if (!llave) throw new Error(t('Desbloquea la app para ver o guardar los tickets.'));
  // Devolvemos la llave.
  return llave;
}

// Fotos guardadas desde que se abrió la app: la limpieza de fotos sin movimiento no las toca
// (entre guardar la foto y guardar su movimiento pasa un instante en el que aún no tiene dueño).
const guardadasAhora = new Set<string>();

// ¿Se guardó esta foto desde que se abrió la app?
export function guardadaEnEstaSesion(id: string): boolean {
  // Está en la lista.
  return guardadasAhora.has(id);
}

// Guarda varias fotos (cifradas) de una vez: o se guardan todas o ninguna.
export function guardarTickets(fotos: { id: string; bytes: Uint8Array }[]): Promise<void> {
  // Por la cola: así nunca se cruza con un cambio de llave.
  return enCola(async () => {
    // Llave vigente (la de después de cualquier cambio de código anterior en la cola).
    const llave = llaveONada();
    // Entradas a guardar.
    const entradas: Record<string, BloqueCifrado> = {};
    // Ciframos cada foto.
    for (const foto of fotos) {
      // Comprobamos que es un id válido y una foto JPEG de tamaño razonable.
      if (!esIdTicket(foto.id) || !esJpeg(foto.bytes) || foto.bytes.length > TAMANO_MAXIMO_TICKET) throw new Error(t('La foto no es válida.'));
      // La ciframos.
      entradas[clave(foto.id)] = await cifrarBytes(llave, foto.bytes, CONTEXTO_TICKET);
    }
    // Las guardamos todas a la vez.
    await baseDatos.guardar(entradas);
    // Las apuntamos como recién guardadas.
    for (const foto of fotos) guardadasAhora.add(foto.id);
  });
}

// Lee y descifra una foto (null si no existe).
export async function leerTicket(id: string): Promise<Uint8Array | null> {
  // Id no válido: no existe.
  if (!esIdTicket(id)) return null;
  // Bloque cifrado guardado.
  const bloque = await baseDatos.leer<BloqueCifrado>(clave(id));
  // Si no hay, null.
  if (!bloque) return null;
  // Desciframos con la llave actual.
  return descifrarBytes(llaveONada(), bloque, CONTEXTO_TICKET);
}

// Borra varias fotos (por ejemplo, al eliminar su movimiento).
export function borrarTickets(ids: string[]): Promise<void> {
  // Nada que borrar.
  if (ids.length === 0) return Promise.resolve();
  // Por la cola, para no pisar otras escrituras.
  return enCola(() => baseDatos.guardar({}, ids.filter(esIdTicket).map(clave)));
}

// Ids de todas las fotos guardadas en el dispositivo.
export async function idsTicketsGuardados(): Promise<string[]> {
  // Claves con el prefijo, sin el prefijo.
  return (await baseDatos.claves(PREFIJO_TICKET)).map((c) => c.slice(PREFIJO_TICKET.length));
}

// Vuelve a cifrar todas las fotos con una llave nueva (al poner o quitar el código).
// Devuelve las entradas para guardarlas JUNTO con los datos y la configuración (todo o nada).
// Se llama desde dentro de la cola (rotarLlave): por eso no usa enCola.
export async function recifrarTickets(anterior: CryptoKey, nueva: CryptoKey): Promise<Record<string, BloqueCifrado>> {
  // Entradas con las fotos cifradas con la llave nueva.
  const entradas: Record<string, BloqueCifrado> = {};
  // Recorremos todas las fotos guardadas.
  for (const claveFoto of await baseDatos.claves(PREFIJO_TICKET)) {
    // Bloque cifrado con la llave anterior.
    const bloque = await baseDatos.leer<BloqueCifrado>(claveFoto);
    // Si ha desaparecido, siguiente.
    if (!bloque) continue;
    // Desciframos con la anterior y ciframos con la nueva (los bytes en claro solo viven aquí un instante).
    const bytes = await descifrarBytes(anterior, bloque, CONTEXTO_TICKET);
    // Cifrado nuevo.
    entradas[claveFoto] = await cifrarBytes(nueva, bytes, CONTEXTO_TICKET);
    // Borramos la copia en claro de la memoria.
    bytes.fill(0);
  }
  // Devolvemos las entradas.
  return entradas;
}

// Lee (descifradas) las fotos de una lista de ids para meterlas en la copia de seguridad.
// Las que no existan o no se puedan leer se saltan (la copia no debe fallar por una foto).
export async function leerTicketsParaCopia(ids: string[]): Promise<AdjuntoCopia[]> {
  // Sin fotos disponibles en este dispositivo, ninguna.
  if (!TICKETS_DISPONIBLES) return [];
  // Resultado.
  const adjuntos: AdjuntoCopia[] = [];
  // Recorremos los ids sin repetir.
  for (const id of new Set(ids)) {
    // Intentamos leerla.
    try {
      // Bytes de la foto.
      const bytes = await leerTicket(id);
      // Si existe, la añadimos en Base64.
      if (bytes) adjuntos.push({ id, jpeg: aBase64(bytes) });
    } catch {
      // No se puede leer: la saltamos.
    }
  }
  // Devolvemos las fotos.
  return adjuntos;
}

// Guarda (cifradas) las fotos que vienen en una copia de seguridad.
export async function guardarTicketsDeCopia(adjuntos: AdjuntoCopia[]): Promise<void> {
  // Sin fotos o sin bóveda, nada que hacer.
  if (adjuntos.length === 0 || !TICKETS_DISPONIBLES) return;
  // Las convertimos en bytes y las guardamos de una vez.
  await guardarTickets(adjuntos.map((a) => ({ id: a.id, bytes: deBase64(a.jpeg) })));
}

// Todos los ids de fotos que usan unos movimientos.
export function idsDeMovimientos(movimientos: { tickets?: string[] }[]): string[] {
  // Juntamos las listas de cada movimiento.
  return movimientos.flatMap((m) => m.tickets ?? []);
}
