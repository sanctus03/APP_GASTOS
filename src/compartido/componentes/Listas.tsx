// =============================================================================
// ELEMENTOS DE LISTA
// -----------------------------------------------------------------------------
//   - FilaLista: una fila con icono de color, título, subtítulo y un valor a la
//     derecha. Se usa para cuentas, movimientos, ingresos y gastos fijos.
//   - FilaDato: una fila sencilla "etiqueta ........ valor" para resúmenes.
//   - EstadoVacio: mensaje amable cuando todavía no hay datos.
//   - BotonFlotante: el botón redondo "+" de la esquina inferior.
//   - Separador: una línea fina para separar bloques dentro de una tarjeta.
// =============================================================================

// Tipos de React.
import type { ReactNode } from 'react';
// Componentes básicos de React Native.
import { Pressable, Text, View } from 'react-native';

// Valores del tema visual.
import { crearEstilos, espacio, radio, sombraSuave, tipografia, useTema } from '../tema';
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
  const { texto } = useTema();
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
      {/* Cuadro redondeado con el icono. El color + '1F' añade transparencia al fondo. */}
      <View style={[estilos.circulo, { backgroundColor: colorIcono + '1F' }]}>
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
  // Devolvemos el botón.
  return (
    // Botón pulsable con sombra.
    <Pressable
      onPress={onPress} // Acción.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel={etiqueta} // Descripción.
      style={({ pressed }) => [estilos.flotante, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Icono grande. */}
      <Icono nombre={icono} tamano={30} color={colores.sobrePrimario} />
    </Pressable>
  );
}

// Estilos de los componentes de este archivo (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila con icono, textos y valor.
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, paddingVertical: espacio.s },
  // Opacidad al pulsar.
  pulsada: { opacity: 0.6 },
  // Cuadro redondeado del icono.
  circulo: { width: 42, height: 42, borderRadius: radio.m + 2, alignItems: 'center', justifyContent: 'center' },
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
  // Círculo detrás del icono del estado vacío.
  circuloVacio: {
    width: 68, // Ancho.
    height: 68, // Alto.
    borderRadius: radio.total, // Redondo.
    backgroundColor: c.primarioSuave, // Color principal suave.
    alignItems: 'center', // Centrado.
    justifyContent: 'center', // Centrado.
    marginBottom: espacio.xs, // Separación con el título.
  },
  // Columna de botones del estado vacío.
  botonesVacio: { alignSelf: 'stretch', gap: espacio.s, marginTop: espacio.s },
  // Texto centrado.
  centrado: { textAlign: 'center' },
  // Botón flotante redondo, del color principal, en la esquina inferior derecha, con sombra.
  flotante: {
    position: 'absolute', // Posición fija sobre el contenido.
    right: espacio.xl, // Separación del borde derecho.
    bottom: espacio.xl, // Separación del borde inferior.
    width: 60, // Ancho.
    height: 60, // Alto.
    borderRadius: radio.total, // Redondo.
    backgroundColor: c.primario, // Color principal.
    alignItems: 'center', // Icono centrado horizontalmente.
    justifyContent: 'center', // Y verticalmente.
    ...sombraSuave(c, 2), // Sombra más marcada.
    shadowOpacity: 0.25, // Sombra visible también en modo oscuro.
    elevation: 6, // Sombra en Android.
  },
}));
