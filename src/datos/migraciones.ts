// =============================================================================
// MIGRACIÓN DE LOS DATOS GUARDADOS
// -----------------------------------------------------------------------------
// Cuando cambia la forma en que la app guarda los datos, los datos que ya
// estaban guardados en el móvil se tienen que adaptar al formato nuevo. Esta
// función se ejecuta sola al abrir la app si los datos son de una versión
// anterior. Así nadie pierde nada al actualizar.
//
//   Versión 1 → 2:
//     - El reparto pasa de { gasto, ahorro, inversion } a una lista de secciones
//       (para poder añadir secciones personalizadas).
//     - Se añade la apariencia (modo claro, oscuro o automático).
//
//   Versión 2 → 3:
//     - Se añaden las categorías propias del usuario (empiezan vacías).
//
//   Versión 3 → 4:
//     - Se añade el idioma de la app. Quien ya usaba la app la tenía en
//       español, así que sigue en español (aunque su móvil esté en inglés);
//       puede cambiarlo en Ajustes → Accesibilidad.
// =============================================================================

// Tipo de la apariencia.
import type { Apariencia } from '@/compartido/tema';
// Lectura de repartos en cualquier formato.
import { leerRepartoOInicial } from '@/features/reparto/calculos';

// Versión actual del formato de los datos guardados.
export const VERSION_DATOS = 4;

// Comprueba que la apariencia guardada es una de las válidas (si no, "automático").
export function leerApariencia(valor: unknown): Apariencia {
  // Solo aceptamos los tres valores conocidos.
  return valor === 'claro' || valor === 'oscuro' ? valor : 'sistema';
}

// Adapta los datos guardados con una versión anterior al formato actual.
// Recibe los datos tal cual estaban guardados y la versión con la que se guardaron.
export function migrarDatos(guardados: unknown, version: number): Record<string, unknown> {
  // Copiamos los datos guardados (o un objeto vacío si no había nada).
  const datos: Record<string, unknown> = typeof guardados === 'object' && guardados !== null ? { ...guardados } : {};
  // De la versión 1 a la 2: reparto en secciones y apariencia.
  if (version < 2) {
    // Convertimos el reparto antiguo en la lista de secciones (o usamos el inicial).
    datos.reparto = leerRepartoOInicial(datos.reparto);
    // Añadimos la apariencia por defecto (automático: sigue al móvil).
    datos.apariencia = leerApariencia(datos.apariencia);
  }
  // De la versión 2 a la 3: categorías propias (empiezan vacías).
  if (version < 3) {
    // Si no hay lista de categorías propias, la creamos vacía.
    if (!Array.isArray(datos.categoriasPropias)) datos.categoriasPropias = [];
  }
  // De la versión 3 a la 4: idioma (si no había uno válido, español, que es como ya veía la app).
  if (version < 4) {
    // Inglés solo si ya estaba elegido; si no, español.
    datos.idioma = datos.idioma === 'en' ? 'en' : 'es';
  }
  // Devolvemos los datos ya adaptados.
  return datos;
}
