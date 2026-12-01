// =============================================================================
// TARJETA
// -----------------------------------------------------------------------------
// Caja con esquinas redondeadas que agrupa información relacionada. Puede
// llevar un título (con un icono opcional) y un elemento a la derecha del
// título (por ejemplo, un enlace "Ver todo").
// =============================================================================

// Tipos de React.
import type { ReactNode } from 'react';
// Componentes y tipos de React Native.
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';

// Valores del tema visual.
import { crearEstilos, espacio, radio, sombraSuave, useTema } from '../tema';
// Icono y su tipo.
import { Icono, type NombreIcono } from './Icono';

// Propiedades de la tarjeta.
interface Props {
  children: ReactNode; // Contenido de la tarjeta.
  titulo?: string; // Título opcional.
  icono?: NombreIcono; // Icono opcional a la izquierda del título.
  derecha?: ReactNode; // Elemento opcional a la derecha del título.
  estilo?: StyleProp<ViewStyle>; // Estilos adicionales opcionales.
}

// Componente Tarjeta.
export function Tarjeta({ children, titulo, icono, derecha, estilo }: Props) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Devolvemos la caja.
  return (
    // Caja con los estilos base y los adicionales.
    <View style={[estilos.tarjeta, estilo]}>
      {/* Si hay título o elemento derecho, dibujamos la cabecera. */}
      {titulo || derecha ? (
        // Fila con el título a la izquierda y el elemento a la derecha.
        <View style={estilos.cabecera}>
          {/* Icono y título juntos. */}
          <View style={estilos.titulo}>
            {/* Icono en un circulito de color suave (si lo hay). */}
            {icono ? (
              <View style={estilos.circuloIcono}>
                {/* Icono en el color principal. */}
                <Icono nombre={icono} tamano={16} color={colores.primario} />
              </View>
            ) : null}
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
    </View>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Caja redondeada, con relleno interior, borde fino y una sombra muy suave.
  tarjeta: {
    backgroundColor: c.tarjeta, // Fondo de tarjeta.
    borderRadius: radio.l, // Esquinas redondeadas.
    padding: espacio.l, // Relleno interior.
    gap: espacio.m, // Separación entre los elementos de dentro.
    borderWidth: 1, // Borde fino...
    borderColor: c.borde, // ...del color de borde.
    ...sombraSuave(c), // Sombra suave (solo en modo claro).
  },
  // Cabecera en fila con los extremos separados.
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espacio.s },
  // Icono y título en fila; ocupa el espacio sobrante.
  titulo: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, flexShrink: 1 },
  // El título puede encogerse si no cabe.
  textoTitulo: { flexShrink: 1 },
  // Círculo detrás del icono del título.
  circuloIcono: {
    width: 28, // Ancho.
    height: 28, // Alto.
    borderRadius: radio.total, // Redondo.
    backgroundColor: c.primarioSuave, // Color principal muy suave.
    alignItems: 'center', // Centrado horizontal.
    justifyContent: 'center', // Centrado vertical.
  },
}));
