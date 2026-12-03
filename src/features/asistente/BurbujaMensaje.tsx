// =============================================================================
// ASISTENTE · BURBUJA DE UN MENSAJE
// -----------------------------------------------------------------------------
// Un mensaje del chat:
//   - Los tuyos, a la derecha y con el color de la app.
//   - Los del asistente, a la izquierda en una tarjeta, con las palabras
//     importantes en negrita y, si la respuesta habla de una pantalla, un botón
//     para ir a ella.
// =============================================================================

// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Botón de la app.
import { Boton } from '@/compartido/componentes/Boton';
// Icono.
import { Icono } from '@/compartido/componentes/Icono';
// Tema visual.
import { crearEstilos, degradadoGel, espacio, esPaletaOscura, radio, REFLEJO_LENTE, sombraGel, sombraLente, superficieCristal, tipografia, useTema } from '@/compartido/tema';
// Texto y ruta del botón "Ir a...".
import { datosDestino } from './destinos';
// Negritas del mensaje.
import { partirNegritas } from './formatoMensaje';
// Tipos del asistente.
import type { Destino } from './tipos';

// Propiedades de la burbuja.
interface Props {
  autor: 'usuario' | 'asistente'; // Quién lo escribe.
  texto: string; // Contenido.
  ir?: Destino; // Pantalla de la que habla la respuesta (opcional).
  onIr?: (destino: Destino) => void; // Al tocar el botón "Ir a...".
}

// Componente BurbujaMensaje.
export function BurbujaMensaje({ autor, texto, ir, onIr }: Props) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // ¿Lo ha escrito el usuario?
  const propio = autor === 'usuario';
  // Botón "Ir a..." (solo en respuestas del asistente que lo tengan).
  const destino = !propio && ir && onIr ? datosDestino(ir) : null;
  // Dibujamos la burbuja.
  return (
    // Fila que pega la burbuja a la derecha (usuario) o a la izquierda (asistente).
    <View style={[estilos.fila, propio ? estilos.filaPropia : null]}>
      {/* Icono del asistente a la izquierda de sus mensajes. */}
      {!propio ? (
        // Círculo con el icono.
        <View style={estilos.avatar}>
          {/* Icono de chispas. */}
          <Icono nombre="sparkles" tamano={14} color={colores.primario} />
        </View>
      ) : null}
      {/* Burbuja con el texto. */}
      <View
        style={[estilos.burbuja, propio ? estilos.burbujaPropia : estilos.burbujaAsistente]} // Estilo según el autor.
        accessibilityRole="text" // Es texto.
        testID={propio ? 'mensaje-usuario' : 'mensaje-asistente'} // Para las pruebas.
      >
        {/* Texto con sus negritas (los saltos de línea se respetan). */}
        <Text style={[estilos.texto, propio ? estilos.textoPropio : null]} selectable>
          {partirNegritas(texto).map((trozo, posicion) => (
            // Cada trozo, en negrita o normal.
            <Text key={posicion} style={trozo.negrita ? estilos.negrita : null}>
              {trozo.texto}
            </Text>
          ))}
        </Text>
        {/* Botón "Ir a..." si la respuesta lo tiene. */}
        {destino ? (
          // Contenedor para alinear el botón a la izquierda.
          <View style={estilos.boton}>
            {/* Botón compacto que abre la pantalla. */}
            <Boton titulo={destino.titulo} icono="arrow-forward" variante="secundario" compacto onPress={() => ir && onIr?.(ir)} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila del mensaje: avatar y burbuja, pegados a la izquierda.
  fila: { flexDirection: 'row', alignItems: 'flex-end', gap: espacio.s },
  // Los mensajes propios, pegados a la derecha.
  filaPropia: { justifyContent: 'flex-end' },
  // Círculo pequeño con el icono del asistente.
  avatar: {
    width: 26, // Ancho.
    height: 26, // Alto.
    borderRadius: radio.total, // Redondo.
    backgroundColor: c.primarioSuave, // Fondo suave de la marca.
    backgroundImage: REFLEJO_LENTE, // Reflejo de canica (lente de cristal).
    boxShadow: sombraLente(c, c.primario), // Volumen de esfera.
    alignItems: 'center', // Icono centrado en horizontal.
    justifyContent: 'center', // Y en vertical.
  },
  // Burbuja: como mucho el 85 % del ancho, con esquinas redondeadas.
  burbuja: { maxWidth: '85%', paddingVertical: espacio.m, paddingHorizontal: espacio.m + 2, borderRadius: radio.l, gap: espacio.s },
  // Burbuja propia: gel del color de la app (con su canto 3D), con la esquina de abajo a la derecha menos redonda.
  burbujaPropia: { backgroundColor: c.primario, backgroundImage: degradadoGel(c.primario, esPaletaOscura(c)), boxShadow: sombraGel(c.primario), borderBottomRightRadius: radio.s - 4 },
  // Burbuja del asistente: lámina de cristal en 3D, con la esquina de abajo a la izquierda menos redonda.
  burbujaAsistente: { ...superficieCristal(c), borderBottomLeftRadius: radio.s - 4, flexShrink: 1 },
  // Texto normal del mensaje.
  texto: { fontSize: tipografia.normal, lineHeight: 21, color: c.texto },
  // Texto sobre el color de la app.
  textoPropio: { color: c.sobrePrimario },
  // Palabras destacadas.
  negrita: { fontWeight: '700' },
  // El botón no ocupa todo el ancho.
  boton: { alignSelf: 'flex-start' },
}));
