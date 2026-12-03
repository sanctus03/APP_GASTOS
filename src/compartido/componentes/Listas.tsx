// =============================================================================
// ELEMENTOS DE LISTA
// -----------------------------------------------------------------------------
//   - FilaLista: una fila con icono de color, título, subtítulo y un valor a la
//     derecha. Se usa para cuentas, movimientos, ingresos y gastos fijos.
//   - FilaDato: una fila sencilla "etiqueta ........ valor" para resúmenes.
//   - EstadoVacio: mensaje amable cuando todavía no hay datos.
//   - BotonFlotante: el botón redondo "+" de gel (con relieve 3D) que flota
//     en la esquina inferior, justo encima de la barra de pestañas.
//   - Separador: una línea fina para separar bloques dentro de una tarjeta.
// =============================================================================

// useContext lee un contexto; ReactNode es "algo que se dibuja".
import { useContext, type ReactNode } from 'react';
// Componentes básicos de React Native.
import { Platform, Pressable, Text, View, type ViewStyle } from 'react-native';
// Márgenes que el móvil reserva abajo (barra de inicio del iPhone).
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// Contexto que solo existe dentro de las pestañas (para saber si hay barra de pestañas abajo).
import { BottomTabBarHeightContext } from 'expo-router/js-tabs';

// Valores del tema visual.
import { crearEstilos, degradadoGel, espacio, esPaletaOscura, radio, REFLEJO_LENTE, sombraGel, sombraLente, tipografia, useTema } from '../tema';
// Hueco que ocupa la barra de pestañas flotante.
import { huecoBarraPestanas } from '../cristal/BarraPestanas';
// Componente de icono y su tipo.
import { Icono, type NombreIcono } from './Icono';

// -----------------------------------------------------------------------------
// FilaLista
// -----------------------------------------------------------------------------
// Propiedades de la fila.
interface PropsFila {
  icono: NombreIcono; // Icono de la izquierda.
  colorIcono: string; // Color del icono (el fondo será ese color muy suave).
  titulo: string; // Texto principal.
  subtitulo?: string; // Texto secundario debajo del título.
  valor?: string; // Texto a la derecha (normalmente un importe).
  colorValor?: string; // Color del valor (verde, rojo...).
  extra?: ReactNode; // Elemento adicional a la derecha (por ejemplo, un botón).
  onPress?: () => void; // Acción al tocar la fila (opcional).
}

// Fila de lista con icono, textos y valor.
export function FilaLista({ icono, colorIcono, titulo, subtitulo, valor, colorValor, extra, onPress }: PropsFila) {
  // Textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Devolvemos la fila.
  return (
    // Pressable para que la fila se pueda tocar; si no hay onPress, no hace nada.
    <Pressable
      onPress={onPress} // Acción al tocar.
      disabled={!onPress} // Desactivada si no hay acción.
      accessibilityRole={onPress ? 'button' : undefined} // Botón solo si es pulsable.
      style={({ pressed }) => [estilos.fila, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Gema redondeada con el icono: el color + '22' es su tinte translúcido y el borde, su canto. */}
      <View style={[estilos.circulo, { backgroundColor: colorIcono + '22', borderColor: colorIcono + '2E', boxShadow: sombraLente(colores, colorIcono) } as ViewStyle]}>
        {/* Icono con su color. */}
        <Icono nombre={icono} color={colorIcono} tamano={20} />
      </View>
      {/* Textos en columna que ocupan el espacio central. */}
      <View style={estilos.textos}>
        {/* Título; numberOfLines={1} corta con "..." si es muy largo. */}
        <Text style={[texto.normal, estilos.titulo]} numberOfLines={1}>
          {titulo}
        </Text>
        {/* Subtítulo opcional. */}
        {subtitulo ? (
          <Text style={texto.secundario} numberOfLines={1}>
            {subtitulo}
          </Text>
        ) : null}
      </View>
      {/* Valor de la derecha, si lo hay. */}
      {valor ? <Text style={[estilos.valor, colorValor ? { color: colorValor } : null]}>{valor}</Text> : null}
      {/* Elemento extra, si lo hay. */}
      {extra}
    </Pressable>
  );
}

// -----------------------------------------------------------------------------
// FilaDato
// -----------------------------------------------------------------------------
// Propiedades de la fila de dato.
interface PropsDato {
  etiqueta: string; // Texto de la izquierda.
  valor: string; // Texto de la derecha.
  color?: string; // Color opcional del valor.
  destacado?: boolean; // Si es true, se muestra en negrita y más grande.
  punto?: string; // Color opcional de un puntito a la izquierda de la etiqueta.
}

// Fila "etiqueta ........ valor".
export function FilaDato({ etiqueta, valor, color, destacado, punto }: PropsDato) {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Devolvemos la fila.
  return (
    // Fila con los extremos separados.
    <View style={estilos.dato}>
      {/* Etiqueta (con su puntito de color si lo hay). */}
      <View style={estilos.etiquetaDato}>
        {/* Puntito de color. */}
        {punto ? <View style={[estilos.punto, { backgroundColor: punto }]} /> : null}
        {/* Texto de la etiqueta. */}
        <Text style={[texto.normal, estilos.flexible, destacado && estilos.negrita]}>{etiqueta}</Text>
      </View>
      {/* Valor con color opcional. */}
      <Text style={[texto.normal, estilos.negrita, destacado && estilos.grande, color ? { color } : null]}>{valor}</Text>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Separador
// -----------------------------------------------------------------------------
// Línea fina horizontal.
export function Separador() {
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Devolvemos la línea.
  return <View style={estilos.separador} />;
}

// -----------------------------------------------------------------------------
// EstadoVacio
// -----------------------------------------------------------------------------
// Propiedades del estado vacío.
interface PropsVacio {
  icono: NombreIcono; // Icono grande.
  titulo: string; // Mensaje principal.
  mensaje: string; // Explicación.
  children?: ReactNode; // Botones opcionales debajo.
}

// Mensaje para cuando no hay datos todavía.
export function EstadoVacio({ icono, titulo, mensaje, children }: PropsVacio) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Devolvemos el bloque centrado.
  return (
    // Columna centrada.
    <View style={estilos.vacio}>
      {/* Icono grande dentro de un círculo suave. */}
      <View style={estilos.circuloVacio}>
        {/* Icono en el color principal. */}
        <Icono nombre={icono} tamano={34} color={colores.primario} />
      </View>
      {/* Título. */}
      <Text style={[texto.subtitulo, estilos.centrado]}>{titulo}</Text>
      {/* Explicación. */}
      <Text style={[texto.secundario, estilos.centrado]}>{mensaje}</Text>
      {/* Botones opcionales. */}
      {children ? <View style={estilos.botonesVacio}>{children}</View> : null}
    </View>
  );
}

// -----------------------------------------------------------------------------
// BotonFlotante
// -----------------------------------------------------------------------------
// Propiedades del botón flotante.
interface PropsFlotante {
  onPress: () => void; // Acción al pulsar.
  etiqueta: string; // Descripción para lectores de pantalla.
  icono?: NombreIcono; // Icono (un "+" por defecto).
}

// Botón redondo que flota en la esquina inferior derecha.
export function BotonFlotante({ onPress, etiqueta, icono = 'add' }: PropsFlotante) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Márgenes del móvil.
  const margenes = useSafeAreaInsets();
  // ¿Está en una pestaña? (entonces flota encima de la barra de pestañas).
  const enPestanas = useContext(BottomTabBarHeightContext) !== undefined;
  // Distancia al borde de abajo.
  const abajo = (enPestanas ? huecoBarraPestanas(margenes.bottom) : margenes.bottom) + espacio.m;
  // Devolvemos el botón.
  return (
    // Botón pulsable de gel.
    <Pressable
      onPress={onPress} // Acción.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel={etiqueta} // Descripción.
      style={({ pressed }) => [estilos.flotante, { bottom: abajo }, pressed && estilos.flotantePulsado]} // Estilo.
    >
      {/* Icono grande. */}
      <Icono nombre={icono} tamano={30} color={colores.sobrePrimario} />
    </Pressable>
  );
}

// Estilos de los componentes de este archivo (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila con icono, textos y valor (con esquinas para el resaltado al pulsar).
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, paddingVertical: espacio.s, paddingHorizontal: espacio.xs, marginHorizontal: -espacio.xs, borderRadius: radio.m },
  // Al pulsar: un resaltado de cristal detrás de la fila.
  pulsada: { backgroundColor: c.cristal },
  // Gema redondeada del icono en 3D: reflejo de cristal arriba a la izquierda, borde de abajo teñido y sombra corta.
  circulo: {
    width: 42, // Ancho.
    height: 42, // Alto.
    borderRadius: radio.m + 2, // Esquinas redondeadas.
    borderWidth: 1, // Canto (su color va con el de la categoría).
    alignItems: 'center', // Icono centrado.
    justifyContent: 'center', // Icono centrado.
    backgroundImage: REFLEJO_LENTE, // Reflejo de cristal.
  },
  // Columna de textos que ocupa el espacio central.
  textos: { flex: 1, gap: 2 },
  // Título de la fila en seminegrita.
  titulo: { fontWeight: '600' },
  // Valor de la derecha en negrita.
  valor: { fontSize: tipografia.normal, fontWeight: '700', color: c.texto },
  // Fila de dato con extremos separados.
  dato: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espacio.s },
  // Etiqueta del dato (con puntito opcional).
  etiquetaDato: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, flex: 1 },
  // Puntito de color.
  punto: { width: 10, height: 10, borderRadius: 5 },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flexShrink: 1 },
  // Texto en negrita.
  negrita: { fontWeight: '700' },
  // Texto más grande.
  grande: { fontSize: tipografia.subtitulo },
  // Línea separadora.
  separador: { height: 1, backgroundColor: c.borde },
  // Bloque vacío centrado con relleno.
  vacio: { alignItems: 'center', gap: espacio.s, paddingVertical: espacio.xl, paddingHorizontal: espacio.l },
  // Burbuja de cristal detrás del icono del estado vacío.
  circuloVacio: {
    width: 72, // Ancho.
    height: 72, // Alto.
    borderRadius: radio.total, // Redondo.
    backgroundColor: c.primarioSuave, // Color principal suave.
    borderWidth: 1, // Canto...
    borderColor: c.cristalBorde, // ...luminoso.
    backgroundImage: REFLEJO_LENTE, // Reflejo de canica.
    boxShadow: `${sombraLente(c, c.primario)}, 0 14px 26px -12px ${c.primario}`, // Volumen de esfera y sombra de color.
    alignItems: 'center', // Centrado.
    justifyContent: 'center', // Centrado.
    marginBottom: espacio.xs, // Separación con el título.
  },
  // Columna de botones del estado vacío.
  botonesVacio: { alignSelf: 'stretch', gap: espacio.s, marginTop: espacio.s },
  // Texto centrado.
  centrado: { textAlign: 'center' },
  // Botón flotante redondo de gel, del color principal, en la esquina inferior derecha.
  flotante: {
    position: 'absolute', // Posición fija sobre el contenido.
    right: espacio.l + 2, // Separación del borde derecho.
    width: 60, // Ancho.
    height: 60, // Alto.
    borderRadius: radio.total, // Redondo.
    backgroundColor: c.primario, // Color principal.
    backgroundImage: degradadoGel(c.primario, esPaletaOscura(c)), // Relieve (más claro arriba).
    borderWidth: 1, // Canto...
    borderColor: 'rgba(255, 255, 255, 0.25)', // ...claro.
    boxShadow: `${sombraGel(c.primario)}, 0 4px 10px -4px ${c.cristalSombra}`, // Brillo, canto 3D y sombras.
    alignItems: 'center', // Icono centrado horizontalmente.
    justifyContent: 'center', // Y verticalmente.
    // En la web, el hundimiento es una transición suave.
    ...(Platform.OS === 'web' ? ({ transitionProperty: 'transform', transitionDuration: '160ms', cursor: 'pointer' } as ViewStyle) : null),
  },
  // Botón flotante pulsado: se hunde (pierde el canto y baja un poco).
  flotantePulsado: { transform: [{ scale: 0.94 }, { translateY: 2 }], boxShadow: sombraGel(c.primario, true) },
}));
