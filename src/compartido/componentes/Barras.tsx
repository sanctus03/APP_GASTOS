// =============================================================================
// BARRAS DE PROGRESO
// -----------------------------------------------------------------------------
//   - BarraProgreso: una barra que se llena según una proporción (0 a 1).
//   - BarraSegmentada: una barra dividida en trozos de colores (el reparto),
//     con una pequeña separación entre trozos.
// Desde la 1.6.5 parecen de cristal: el hueco está hundido (sombra interior) y
// la parte llena es de "gel" (un brillo arriba que da volumen).
// =============================================================================

// Componentes básicos de React Native.
import { View } from 'react-native';

// Utilidad para limitar números.
import { limitar } from '../utilidades';
// Valores del tema visual.
import { crearEstilos, degradadoGel, radio, useTema } from '../tema';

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
    // Hueco de cristal de la barra.
    <View style={[estilos.fondo, { height: alto }]}>
      {/* Parte llena de gel con el ancho proporcional y el color indicado. */}
      <View style={[estilos.lleno, { width: `${porcentaje}%`, backgroundColor: color, backgroundImage: degradadoGel(color, oscuro) }]} />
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
  // Devolvemos la barra.
  return (
    // Fila con los trozos (separados por un hueco de 2 píxeles).
    <View style={[estilos.fila, { height: alto }]}>
      {/* Cada trozo ocupa espacio según su valor (flex reparte el ancho proporcionalmente). */}
      {segmentos
        .filter((segmento) => segmento.valor > 0) // Ignoramos los trozos vacíos.
        .map((segmento, indice) => (
          // Trozo con su color; flex = su valor.
          <View key={indice} style={[estilos.trozo, { flex: segmento.valor, backgroundColor: segmento.color }]} />
        ))}
    </View>
  );
}

// Estilos de las barras (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Hueco hundido con esquinas totalmente redondeadas; overflow oculta lo que se salga.
  fondo: {
    width: '100%', // Todo el ancho.
    backgroundColor: c.borde, // Gris translúcido.
    borderRadius: radio.total, // Píldora.
    overflow: 'hidden', // Nada se sale.
    boxShadow: `inset 0 1px 2px 0 ${c.cristalSombra}`, // Sombra interior: parece un surco en el cristal.
  },
  // Parte llena: píldora de gel.
  lleno: { height: '100%', borderRadius: radio.total },
  // Trozos en fila con una separación entre ellos (se ve el fondo de la tarjeta) y extremos redondeados.
  fila: { width: '100%', flexDirection: 'row', gap: 2, borderRadius: radio.total, overflow: 'hidden' },
  // Cada trozo con esquinas ligeramente redondeadas.
  trozo: { borderRadius: 3 },
}));
