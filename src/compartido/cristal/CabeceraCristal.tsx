// =============================================================================
// CABECERA DE CRISTAL (ARRIBA DE CADA PESTAÑA)
// -----------------------------------------------------------------------------
// Barra fija arriba con el título grande de la pestaña (o el logo, en Inicio)
// y, opcionalmente, un botón a la derecha. Como en iOS:
//   - Arriba del todo es transparente (solo se ve el título sobre el aura).
//   - En cuanto el contenido pasa por debajo, aparece el cristal esmerilado:
//     lo de detrás se ve desenfocado y una línea fina la separa.
// El cambio de transparente a cristal es un fundido CSS (no usa JavaScript
// mientras dura).
// =============================================================================

// ReactNode es "algo que se dibuja".
import type { ReactNode } from 'react';
// Platform distingue la web; Text y View son texto y cajas.
import { Platform, Text, View, type ViewStyle } from 'react-native';
// Márgenes que el móvil reserva arriba (la muesca o la isla dinámica).
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Tema visual y utilidades del cristal.
import { anchoMaximo, crearEstilos, desenfoque, espacio, useTema } from '../tema';

// Alto de la cabecera sin contar la zona de la muesca.
export const ALTO_CABECERA = 58;

// Propiedades.
interface Props {
  titulo?: string; // Título grande a la izquierda.
  centro?: ReactNode; // Algo centrado en lugar del título (el logo de Inicio).
  derecha?: ReactNode; // Botón o elemento a la derecha.
  conFondo: boolean; // ¿Se ve el cristal? (true cuando el contenido ya pasa por debajo).
}

// Componente de la cabecera.
export function CabeceraCristal({ titulo, centro, derecha, conFondo }: Props) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Margen de arriba del móvil.
  const margenes = useSafeAreaInsets();
  // Alto total (zona de la muesca + cabecera).
  const alto = margenes.top + ALTO_CABECERA;
  // Dibujamos la barra.
  return (
    <View style={[estilos.barra, { height: alto, paddingTop: margenes.top }]} pointerEvents="box-none">
      {/* Fondo de cristal (aparece con un fundido al bajar). */}
      <View
        pointerEvents="none" // No recibe toques.
        style={[estilos.fondo, desenfoque(colores, 22) as ViewStyle, { opacity: conFondo ? 1 : 0 }]} // Visible o no.
      />
      {/* Contenido con el mismo ancho máximo que la pantalla. */}
      <View style={estilos.contenido} pointerEvents="box-none">
        {/* Logo centrado o título a la izquierda. */}
        {centro ? (
          <View style={estilos.centro} pointerEvents="none">
            {centro}
          </View>
        ) : (
          <Text style={estilos.titulo} numberOfLines={1} accessibilityRole="header">
            {titulo}
          </Text>
        )}
        {/* Elemento de la derecha (si hay). */}
        {derecha ? <View style={estilos.derecha}>{derecha}</View> : null}
      </View>
    </View>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Barra fija arriba, por encima del contenido.
  barra: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  // Fondo de cristal que ocupa toda la barra.
  fondo: {
    position: 'absolute', // Encima de todo...
    top: 0, // ...de arriba...
    left: 0, // ...a la izquierda...
    right: 0, // ...a la derecha...
    bottom: 0, // ...y abajo.
    backgroundColor: c.cristalBarra, // Cristal.
    borderBottomWidth: 1, // Línea fina abajo...
    borderBottomColor: c.cristalBorde, // ...del color del canto.
    // Cristal grueso (1.6.6): luz que atraviesa por el borde de abajo y una sombra suave que la despega del contenido.
    boxShadow: `inset 0 -1px 0 0 ${c.cristalCaustica}, 0 10px 24px -18px ${c.cristalSombra}`,
    // Velo de luz arriba, como el reflejo del cielo en el cristal de iOS.
    backgroundImage: `linear-gradient(180deg, ${c.cristalCaustica} 0%, rgba(255, 255, 255, 0) 70%)`,
    // En la web, el fundido lo hace el navegador (sin JavaScript).
    ...(Platform.OS === 'web' ? { transitionProperty: 'opacity', transitionDuration: '220ms' } : null),
  },
  // Fila con el título (o el logo) y el elemento derecho.
  contenido: {
    flex: 1, // Todo el alto de la cabecera.
    width: '100%', // Todo el ancho...
    maxWidth: anchoMaximo, // ...hasta el máximo.
    alignSelf: 'center', // Centrada.
    flexDirection: 'row', // En fila.
    alignItems: 'center', // Centrado vertical.
    paddingHorizontal: espacio.l + 4, // Margen lateral.
    gap: espacio.m, // Separación.
  },
  // Título grande y en negrita (como los títulos grandes de iOS).
  titulo: { flex: 1, fontSize: 28, fontWeight: '800', color: c.texto, letterSpacing: -0.6 },
  // Caja centrada para el logo (ocupa todo y centra).
  centro: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  // Elemento derecho, empujado a la derecha.
  derecha: { marginLeft: 'auto' },
}));
