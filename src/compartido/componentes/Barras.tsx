// =============================================================================
// BARRAS DE PROGRESO EN 3D
// -----------------------------------------------------------------------------
//   - BarraProgreso: una barra que se llena según una proporción (0 a 1).
//   - BarraSegmentada: una barra dividida en trozos de colores (el reparto),
//     con una pequeña separación entre trozos.
// Desde la 1.6.6 son 3D: el carril es un surco HUNDIDO en el cristal (sombra
// por dentro arriba y un labio de luz abajo) y lo lleno es un TUBO de gel de
// color (franja de brillo arriba, más oscuro abajo y un resplandor suave).
// =============================================================================

// Componentes básicos de React Native.
import { View, type ViewStyle } from 'react-native';

// Utilidad para limitar números.
import { limitar } from '../utilidades';
// Valores del tema visual.
import { crearEstilos, hueco, radio, tuboGel, useTema } from '../tema';

// Propiedades de la barra simple.
interface PropsProgreso {
  proporcion: number; // Cuánto está llena: 0 = vacía, 1 = llena.
  color: string; // Color de la parte llena.
  alto?: number; // Altura en píxeles (10 por defecto).
}

// Barra que se llena según una proporción.
export function BarraProgreso({ proporcion, color, alto = 10 }: PropsProgreso) {
  // Estilos del modo actual.
  const estilos = useEstilos();
  // ¿Modo oscuro? (el brillo del gel es distinto).
  const { oscuro } = useTema();
  // Convertimos la proporción en porcentaje entre 0 y 100 (nunca se sale de la barra).
  const porcentaje = limitar(proporcion, 0, 1) * 100;
  // Devolvemos la barra.
  return (
    // Surco hundido de la barra.
    <View style={[estilos.fondo, { height: alto }]}>
      {/* Tubo de gel con el ancho proporcional y el color indicado (sin nada si está vacía). */}
      {porcentaje > 0 ? <View style={[estilos.lleno, { width: `${porcentaje}%` }, tuboGel(color, oscuro) as ViewStyle]} /> : null}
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
  // Estilos del modo actual.
  const estilos = useEstilos();
  // ¿Modo oscuro? (el brillo del gel es distinto).
  const { oscuro } = useTema();
  // Devolvemos la barra.
  return (
    // Surco hundido con los trozos dentro (separados por un hueco de 2 píxeles).
    <View style={[estilos.fila, { height: alto }]}>
      {/* Cada trozo ocupa espacio según su valor (flex reparte el ancho proporcionalmente). */}
      {segmentos
        .filter((segmento) => segmento.valor > 0) // Ignoramos los trozos vacíos.
        .map((segmento, indice) => (
          // Trozo de gel con su color; flex = su valor.
          <View key={indice} style={[estilos.trozo, { flex: segmento.valor }, tuboGel(segmento.color, oscuro) as ViewStyle]} />
        ))}
    </View>
  );
}

// Estilos de las barras (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Surco hundido con esquinas totalmente redondeadas; overflow oculta lo que se salga.
  fondo: {
    ...hueco(c), // Hundido en el cristal.
    width: '100%', // Todo el ancho.
    borderRadius: radio.total, // Píldora.
    overflow: 'hidden', // Nada se sale.
  },
  // Parte llena: tubo de gel en forma de píldora.
  lleno: { height: '100%', borderRadius: radio.total },
  // Surco con los trozos en fila, separados entre sí, y un relleno fino para que se vean dentro.
  fila: {
    ...hueco(c), // Hundido en el cristal.
    width: '100%', // Todo el ancho.
    flexDirection: 'row', // Trozos en fila.
    gap: 2, // Separación entre trozos.
    padding: 1.5, // Los trozos quedan dentro del surco.
    borderRadius: radio.total, // Píldora.
    overflow: 'hidden', // Nada se sale.
  },
  // Cada trozo con esquinas redondeadas.
  trozo: { borderRadius: radio.total },
}));
