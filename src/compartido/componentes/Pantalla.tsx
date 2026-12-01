// =============================================================================
// PANTALLA
// -----------------------------------------------------------------------------
// Contenedor base de todas las pantallas: fondo gris, márgenes, desplazamiento
// vertical (scroll) y un hueco opcional para botones flotantes.
// =============================================================================

// ReactNode es el tipo de "cualquier cosa que se puede dibujar".
import type { ReactNode } from 'react';
// Componentes básicos de React Native.
import { ScrollView, StyleSheet, View } from 'react-native';

// Valores del tema visual.
import { anchoMaximo, colores, espacio } from '../tema';

// Propiedades de la pantalla.
interface Props {
  children: ReactNode; // Contenido principal de la pantalla.
  flotante?: ReactNode; // Elemento que flota encima (por ejemplo, el botón "+").
}

// Componente Pantalla.
export function Pantalla({ children, flotante }: Props) {
  // Devolvemos la estructura de la pantalla.
  return (
    // Contenedor exterior que ocupa toda la pantalla.
    <View style={estilos.contenedor}>
      {/* Zona con scroll. keyboardShouldPersistTaps permite tocar botones con el teclado abierto. */}
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        {/* Columna centrada con ancho máximo (para tablets y web). */}
        <View style={estilos.columna}>{children}</View>
      </ScrollView>
      {/* Elemento flotante, si lo hay. */}
      {flotante}
    </View>
  );
}

// Estilos del componente.
const estilos = StyleSheet.create({
  // Ocupa todo el alto disponible con el color de fondo de la app.
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  // Margen alrededor del contenido y espacio extra abajo para que el botón flotante no tape nada.
  contenido: { padding: espacio.l, paddingBottom: 96 },
  // Columna con separación entre bloques, centrada y con ancho máximo.
  columna: { width: '100%', maxWidth: anchoMaximo, alignSelf: 'center', gap: espacio.l },
});
