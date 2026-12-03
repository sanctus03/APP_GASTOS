// =============================================================================
// TARJETA DE CRISTAL
// -----------------------------------------------------------------------------
// Caja con esquinas redondeadas que agrupa información relacionada. Desde la
// 1.6.5 es una lámina de cristal: translúcida (se ve el aura de detrás), con un
// canto luminoso, un reflejo diagonal y una sombra suave que la despega del
// fondo. Puede llevar:
//   - Un título (con un icono opcional en una "gema" de cristal) y un
//     elemento a la derecha del título (por ejemplo, un enlace "Ver todo").
//   - onPress: entonces toda la tarjeta se puede tocar y, al pulsarla, se
//     hunde un poco (efecto 3D) como un botón de cristal.
// =============================================================================

// Tipos de React.
import type { ReactNode } from 'react';
// Componentes y tipos de React Native.
import { Platform, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';

// Valores del tema visual.
import { crearEstilos, espacio, radio, superficieCristal, useTema } from '../tema';
// Icono y su tipo.
import { Icono, type NombreIcono } from './Icono';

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
            {/* Icono en una gema de cristal (si lo hay). */}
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
  // Tarjeta que se puede tocar: se hunde al pulsarla.
  if (onPress) {
    // Botón con forma de tarjeta.
    return (
      <Pressable
        onPress={onPress} // Acción.
        accessibilityRole="button" // Es un botón.
        accessibilityLabel={etiquetaAccesible ?? titulo} // Texto leído.
        style={({ pressed }) => [estilos.tarjeta, estilos.pulsable, estilo, pressed && estilos.hundida]} // Estilo.
      >
        {contenido}
      </Pressable>
    );
  }
  // Tarjeta normal.
  return <View style={[estilos.tarjeta, estilo]}>{contenido}</View>;
}

// Gema de cristal con un icono (círculo tintado del color de la marca con brillo arriba).
export function GemaIcono({ icono, color, tamano = 30 }: { icono: NombreIcono; color?: string; tamano?: number }) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Color del icono (el de la marca si no se indica otro).
  const tinte = color ?? colores.primario;
  // Círculo con el tinte suave y el icono.
  return (
    <View
      style={[
        estilos.gema, // Forma y brillo.
        { width: tamano, height: tamano, backgroundColor: tinte + '24', borderColor: tinte + '30' }, // Tamaño y tinte.
      ]}
    >
      {/* Icono del color elegido. */}
      <Icono nombre={icono} tamano={Math.round(tamano * 0.55)} color={tinte} />
    </View>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Lámina de cristal redondeada, con relleno interior.
  tarjeta: {
    ...superficieCristal(c), // Relleno translúcido, canto, reflejo y sombra.
    borderRadius: radio.l, // Esquinas redondeadas.
    padding: espacio.l, // Relleno interior.
    gap: espacio.m, // Separación entre los elementos de dentro.
  },
  // Tarjeta pulsable: en la web, el hundimiento es una transición suave.
  pulsable: Platform.OS === 'web' ? ({ transitionProperty: 'transform', transitionDuration: '160ms', cursor: 'pointer' } as ViewStyle) : {},
  // Al pulsar: se hunde un poco (más pequeña y algo más abajo).
  hundida: { transform: [{ scale: 0.985 }, { translateY: 1 }] },
  // Cabecera en fila con los extremos separados.
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espacio.s },
  // Icono y título en fila; ocupa el espacio sobrante.
  titulo: { flexDirection: 'row', alignItems: 'center', gap: espacio.s + 2, flexShrink: 1 },
  // El título puede encogerse si no cabe.
  textoTitulo: { flexShrink: 1 },
  // Gema: círculo con canto y brillo de arriba (sensación de volumen).
  gema: {
    borderRadius: radio.total, // Redonda.
    borderWidth: 1, // Canto fino.
    alignItems: 'center', // Icono centrado en horizontal.
    justifyContent: 'center', // Y en vertical.
    boxShadow: `inset 0 1px 0 0 ${c.cristalBrillo}`, // Reflejo de luz arriba.
  },
}));
