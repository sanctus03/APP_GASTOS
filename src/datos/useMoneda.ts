// =============================================================================
// HOOK useMoneda
// -----------------------------------------------------------------------------
// Devuelve una función para mostrar importes con la moneda que el usuario ha
// elegido en Ajustes. Uso en una pantalla:
//     const dinero = useMoneda();
//     <Text>{dinero(1234.5)}</Text>   → "1234,50 €"
// =============================================================================

// useCallback guarda la función para no recrearla en cada dibujado.
import { useCallback } from 'react';

// Función que da formato a un importe según una moneda.
import { formatearMoneda } from '@/compartido/formato';
// Almacén de datos, donde está la moneda elegida.
import { useAlmacen } from './almacen';

// Hook que devuelve la función de formato.
export function useMoneda(): (importe: number) => string {
  // Leemos la moneda elegida.
  const moneda = useAlmacen((estado) => estado.moneda);
  // Devolvemos una función que formatea con esa moneda (se renueva solo si cambia la moneda).
  return useCallback((importe: number) => formatearMoneda(importe, moneda), [moneda]);
}
