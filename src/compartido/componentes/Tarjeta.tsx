// =============================================================================
// TARJETA
// -----------------------------------------------------------------------------
// Caja blanca con esquinas redondeadas que agrupa información relacionada.
// Puede llevar un título y un elemento a la derecha del título (por ejemplo, un
// enlace "Ver todo").
// =============================================================================

// Tipos de React.
import type { ReactNode } from 'react';
// Componentes y tipos de React Native.
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

// Valores del tema visual.
import { colores, espacio, estilosTexto, radio } from '../tema';

// Propiedades de la tarjeta.
interface Props {
  children: ReactNode; // Contenido de la tarjeta.
  titulo?: string; // Título opcional.
  derecha?: ReactNode; // Elemento opcional a la derecha del título.
  estilo?: StyleProp<ViewStyle>; // Estilos adicionales opcionales.
}

// Componente Tarjeta.
export function Tarjeta({ children, titulo, derecha, estilo }: Props) {
  // Devolvemos la caja.
  return (
    // Caja con los estilos base y los adicionales.
    <View style={[estilos.tarjeta, estilo]}>
      {/* Si hay título o elemento derecho, dibujamos la cabecera. */}
      {(titulo || derecha) && (
        // Fila con el título a la izquierda y el elemento a la derecha.
        <View style={estilos.cabecera}>
          {/* Título de la tarjeta. */}
          <Text style={estilosTexto.subtitulo}>{titulo}</Text>
          {/* Elemento derecho. */}
          {derecha}
        </View>
      )}
      {/* Contenido de la tarjeta. */}
      {children}
    </View>
  );
}

// Estilos del componente.
const estilos = StyleSheet.create({
  // Caja blanca, redondeada, con relleno interior y una sombra muy suave.
  tarjeta: {
    backgroundColor: colores.tarjeta, // Fondo blanco.
    borderRadius: radio.l, // Esquinas redondeadas.
    padding: espacio.l, // Relleno interior.
    gap: espacio.m, // Separación entre los elementos de dentro.
    borderWidth: 1, // Borde fino...
    borderColor: colores.borde, // ...de color gris claro.
  },
  // Cabecera en fila con los extremos separados.
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espacio.s },
});
