// =============================================================================
// BARRAS DE PROGRESO
// -----------------------------------------------------------------------------
//   - BarraProgreso: una barra que se llena según una proporción (0 a 1).
//   - BarraSegmentada: una barra dividida en trozos de colores (el reparto).
// =============================================================================

// Componentes básicos de React Native.
import { StyleSheet, View } from 'react-native';

// Utilidad para limitar números.
import { limitar } from '../utilidades';
// Valores del tema visual.
import { colores, radio } from '../tema';

// Propiedades de la barra simple.
interface PropsProgreso {
  proporcion: number; // Cuánto está llena: 0 = vacía, 1 = llena.
  color: string; // Color de la parte llena.
  alto?: number; // Altura en píxeles (10 por defecto).
}

// Barra que se llena según una proporción.
export function BarraProgreso({ proporcion, color, alto = 10 }: PropsProgreso) {
  // Convertimos la proporción en porcentaje entre 0 y 100 (nunca se sale de la barra).
  const porcentaje = limitar(proporcion, 0, 1) * 100;
  // Devolvemos la barra.
  return (
    // Fondo gris de la barra.
    <View style={[estilos.fondo, { height: alto }]}>
      {/* Parte llena con el ancho proporcional y el color indicado. */}
      <View style={{ width: `${porcentaje}%`, backgroundColor: color, height: '100%', borderRadius: radio.total }} />
    </View>
  );
}

// Propiedades de la barra segmentada.
interface PropsSegmentada {
  segmentos: { valor: number; color: string }[]; // Trozos: su tamaño relativo y su color.
  alto?: number; // Altura en píxeles (14 por defecto).
}

// Barra dividida en trozos de colores proporcionales a sus valores.
export function BarraSegmentada({ segmentos, alto = 14 }: PropsSegmentada) {
  // Devolvemos la barra.
  return (
    // Fondo gris con los trozos en fila.
    <View style={[estilos.fondo, estilos.fila, { height: alto }]}>
      {/* Cada trozo ocupa espacio según su valor (flex reparte el ancho proporcionalmente). */}
      {segmentos
        .filter((segmento) => segmento.valor > 0) // Ignoramos los trozos vacíos.
        .map((segmento, indice) => (
          // Trozo con su color; flex = su valor.
          <View key={indice} style={{ flex: segmento.valor, backgroundColor: segmento.color }} />
        ))}
    </View>
  );
}

// Estilos de las barras.
const estilos = StyleSheet.create({
  // Fondo gris con esquinas totalmente redondeadas; overflow oculta lo que se salga.
  fondo: { width: '100%', backgroundColor: colores.borde, borderRadius: radio.total, overflow: 'hidden' },
  // Trozos en fila.
  fila: { flexDirection: 'row' },
});
