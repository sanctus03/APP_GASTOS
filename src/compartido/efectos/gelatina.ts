// =============================================================================
// REBOTE DE GELATINA AL PULSAR (1.6.8)
// -----------------------------------------------------------------------------
// Las piezas de cristal que se pueden tocar (botones, accesos rápidos, opciones,
// tarjetas pulsables...) se hunden al pulsarlas y, al soltarlas, vuelven con un
// pequeño rebote, como una burbuja de gelatina. Aquí está la transición común,
// para que todas reboten igual.
//   - En la web es una transición CSS: la hace el navegador en la tarjeta
//     gráfica, sin JavaScript (no gasta nada mientras no se toca).
//   - En el móvil la pieza cambia de golpe (como hasta ahora): sin coste extra.
// =============================================================================

// Platform distingue la web; ViewStyle es el tipo de un estilo de caja.
import { Platform, type ViewStyle } from 'react-native';

// Curva con rebote: se pasa un poco de su sitio y vuelve (el "efecto gelatina").
export const CURVA_GELATINA = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

// Transición de una pieza pulsable con rebote (solo en la web). "duracion" en milisegundos.
export function transicionGelatina(duracion = 420): ViewStyle {
  // Fuera de la web no hay transición CSS.
  if (Platform.OS !== 'web') return {};
  // Transforma (hundirse y volver) y cambia la sombra con rebote; el puntero indica que se puede tocar.
  return {
    transitionProperty: 'transform, box-shadow', // Lo que cambia al pulsar.
    transitionDuration: `${duracion}ms`, // Cuánto tarda.
    transitionTimingFunction: CURVA_GELATINA, // Con rebote.
    cursor: 'pointer', // Mano al pasar el ratón.
  } as ViewStyle;
}
