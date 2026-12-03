// =============================================================================
// TARJETA DE CRISTAL EN 3D
// -----------------------------------------------------------------------------
// Caja con esquinas redondeadas que agrupa información relacionada. Es una
// lámina GRUESA de cristal (1.6.6): translúcida (se ve el aura de detrás), con
// brillo en el canto de arriba, luz que atraviesa por el borde de abajo, su
// grosor asomando por debajo y una sombra que la despega del fondo. Puede
// llevar:
//   - Un título (con un icono opcional en una burbuja de cristal de color) y un
//     elemento a la derecha del título (por ejemplo, un enlace "Ver todo").
//   - onPress: entonces toda la tarjeta se puede tocar y, al pulsarla, se
//     inclina en 3D hacia el dedo (con un brillo en ese punto) y se hunde un
//     poco, como una lámina de cristal que cede bajo el dedo.
// =============================================================================

// Tipos de React.
import type { ReactNode } from 'react';
// Componentes y tipos de React Native.
import { Platform, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';

// Valores del tema visual.
import { crearEstilos, espacio, radio, superficieCristal, useTema } from '../tema';
// Inclinación 3D hacia el dedo.
import { useInclinacion3D } from '../efectos/useInclinacion3D';
// Tipo de los iconos.
import type { NombreIcono } from './Icono';
// Burbuja de cristal de color con el icono del título.
import { GemaIcono } from './GemaIcono';
// Destello de cristal al aparecer y rebote de gelatina al soltar.
import { Destello } from '../efectos/Destello';
import { transicionGelatina } from '../efectos/gelatina';

// Propiedades de la tarjeta.
interface Props {
  children: ReactNode; // Contenido de la tarjeta.
  titulo?: string; // Título opcional.
  icono?: NombreIcono; // Icono opcional a la izquierda del título.
  derecha?: ReactNode; // Elemento opcional a la derecha del título.
  estilo?: StyleProp<ViewStyle>; // Estilos adicionales opcionales.
  onPress?: () => void; // Si se indica, toda la tarjeta se puede tocar.
  etiquetaAccesible?: string; // Texto que leen los lectores de pantalla al tocarla (si se puede tocar).
}

// Componente Tarjeta.
export function Tarjeta({ children, titulo, icono, derecha, estilo, onPress, etiquetaAccesible }: Props) {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Contenido: cabecera (si hay) y lo de dentro.
  const contenido = (
    <>
      {/* Si hay título o elemento derecho, dibujamos la cabecera. */}
      {titulo || derecha ? (
        // Fila con el título a la izquierda y el elemento a la derecha.
        <View style={estilos.cabecera}>
          {/* Icono y título juntos. */}
          <View style={estilos.titulo}>
            {/* Icono en una burbuja de cristal de color (si lo hay). */}
            {icono ? <GemaIcono icono={icono} /> : null}
            {/* Título de la tarjeta. */}
            {titulo ? (
              <Text style={[texto.subtitulo, estilos.textoTitulo]} numberOfLines={2}>
                {titulo}
              </Text>
            ) : null}
          </View>
          {/* Elemento derecho. */}
          {derecha}
        </View>
      ) : null}
      {/* Contenido de la tarjeta. */}
      {children}
    </>
  );
  // Tarjeta que se puede tocar: se inclina hacia el dedo.
  if (onPress) {
    // Versión pulsable (en su propio componente para usar el hook de inclinación solo aquí).
    return (
      <TarjetaPulsable onPress={onPress} etiqueta={etiquetaAccesible ?? titulo} estilo={estilo}>
        {contenido}
      </TarjetaPulsable>
    );
  }
  // Tarjeta normal.
  return (
    <View style={[estilos.tarjeta, estilo]}>
      {contenido}
      {/* Destello de cristal que la cruza una vez al aparecer. */}
      <Destello esquinas={radio.l} />
    </View>
  );
}

// Tarjeta pulsable: se inclina en 3D hacia el dedo, con un brillo en el punto tocado.
function TarjetaPulsable({ children, onPress, etiqueta, estilo }: { children: ReactNode; onPress: () => void; etiqueta?: string; estilo?: StyleProp<ViewStyle> }) {
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Inclinación hacia el dedo (referencia para medir, manejadores, giro y brillo). Más suave que la del dinero total.
  const { ref, alPulsar, alSoltar, transformacion, brillo } = useInclinacion3D(4);
  // Botón con forma de tarjeta.
  return (
    <Pressable
      ref={ref} // Para medir dónde está la tarjeta.
      onPress={onPress} // Acción.
      onPressIn={alPulsar} // Se inclina hacia el dedo.
      onPressOut={alSoltar} // Vuelve a su sitio.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel={etiqueta} // Texto leído.
      style={[estilos.tarjeta, estilos.pulsable, estilo, { transform: transformacion }]} // Estilo e inclinación.
    >
      {/* Brillo en el punto tocado (solo mientras se toca; no recibe toques). */}
      <View
        pointerEvents="none" // No recibe toques.
        style={[
          estilos.brillo, // Ocupa toda la tarjeta.
          // Degradado redondo blanco centrado en el dedo.
          { opacity: brillo ? 1 : 0, backgroundImage: `radial-gradient(55% 75% at ${brillo?.x ?? 50}% ${brillo?.y ?? 50}%, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0) 70%)` } as ViewStyle,
        ]}
      />
      {children}
      {/* Destello de cristal que la cruza una vez al aparecer. */}
      <Destello esquinas={radio.l} />
    </Pressable>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Lámina de cristal gruesa y redondeada, con relleno interior.
  tarjeta: {
    ...superficieCristal(c), // Relleno translúcido, canto, grosor, reflejos y sombras.
    borderRadius: radio.l, // Esquinas redondeadas.
    padding: espacio.l, // Relleno interior.
    gap: espacio.m, // Separación entre los elementos de dentro.
  },
  // Tarjeta pulsable: en la web, la inclinación es una transición hecha por el navegador, con rebote de gelatina al soltar.
  pulsable:
    Platform.OS === 'web'
      ? transicionGelatina(460)
      : {},
  // Brillo que sigue al dedo (ocupa toda la tarjeta, con sus mismas esquinas).
  brillo: {
    position: 'absolute', // Encima del fondo.
    top: 0, // Arriba.
    left: 0, // Izquierda.
    right: 0, // Derecha.
    bottom: 0, // Abajo.
    borderRadius: radio.l, // Mismas esquinas que la tarjeta.
    ...(Platform.OS === 'web' ? ({ transitionProperty: 'opacity', transitionDuration: '200ms' } as ViewStyle) : null), // Fundido.
  },
  // Cabecera en fila con los extremos separados.
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espacio.s },
  // Icono y título en fila; ocupa el espacio sobrante.
  titulo: { flexDirection: 'row', alignItems: 'center', gap: espacio.s + 2, flexShrink: 1 },
  // El título puede encogerse si no cabe.
  textoTitulo: { flexShrink: 1 },
}));
