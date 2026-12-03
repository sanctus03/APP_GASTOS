// =============================================================================
// TICKETS ADJUNTOS · BORRAR LAS FOTOS QUE YA NO SE USAN
// -----------------------------------------------------------------------------
// Las fotos se guardan aparte de los movimientos. Para no dejar fotos
// "huérfanas" (que ocupan sitio y siguen siendo datos tuyos), este módulo
// vigila los movimientos: cuando una foto deja de estar en alguno (se borra el
// movimiento, se quita la foto, se cargan los datos de ejemplo, se recupera
// una copia o se borra todo), su archivo cifrado se borra del dispositivo.
//
// Se activa al importarlo una vez al arrancar la app (en src/app/_layout.tsx).
// =============================================================================

// Almacén de datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Borrar fotos, ids de fotos de unos movimientos y si hay fotos en este dispositivo.
import { borrarTickets, idsDeMovimientos, TICKETS_DISPONIBLES } from './almacenTickets';

// Fotos que ya no usa ningún movimiento: las que estaban antes y no están ahora.
export function ticketsQuitados(antes: { tickets?: string[] }[], ahora: { tickets?: string[] }[]): string[] {
  // Ids que se usan ahora.
  const usados = new Set(idsDeMovimientos(ahora));
  // Ids de antes que ya no se usan (sin repetir).
  return [...new Set(idsDeMovimientos(antes))].filter((id) => !usados.has(id));
}

// Solo donde hay fotos (la web app con cifrado).
if (TICKETS_DISPONIBLES) {
  // Escuchamos cada cambio de los datos.
  useAlmacen.subscribe((estado, anterior) => {
    // Si la lista de movimientos no ha cambiado, no hay nada que mirar.
    if (estado.movimientos === anterior.movimientos) return;
    // Fotos que han dejado de usarse.
    const quitados = ticketsQuitados(anterior.movimientos, estado.movimientos);
    // Si hay alguna, la borramos (si falla, se quedará cifrada y sin usar: no es grave).
    if (quitados.length > 0) borrarTickets(quitados).catch(() => undefined);
  });
}
