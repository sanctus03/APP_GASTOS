// =============================================================================
// ELEMENTOS DE LISTA
// -----------------------------------------------------------------------------
//   - FilaLista: una fila con icono de color, título, subtítulo y un valor a la
//     derecha. Se usa para cuentas, movimientos, ingresos y gastos fijos.
//   - FilaDato: una fila sencilla "etiqueta ........ valor" para resúmenes.
//   - EstadoVacio: mensaje amable cuando todavía no hay datos.
//   - BotonFlotante: el botón redondo "+" de la esquina inferior.
// =============================================================================

// Tipos de React.
import type { ReactNode } from 'react';
// Componentes básicos de React Native.
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Valores del tema visual.
import { colores, espacio, estilosTexto, radio, tipografia } from '../tema';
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
  // Devolvemos la fila.
  return (
    // Pressable para que la fila se pueda tocar; si no hay onPress, no hace nada.
    <Pressable
      onPress={onPress} // Acción al tocar.
      disabled={!onPress} // Desactivada si no hay acción.
      accessibilityRole={onPress ? 'button' : undefined} // Botón solo si es pulsable.
      style={({ pressed }) => [estilos.fila, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Círculo con el icono. El color + '1F' añade transparencia al fondo. */}
      <View style={[estilos.circulo, { backgroundColor: colorIcono + '1F' }]}>
        {/* Icono con su color. */}
        <Icono nombre={icono} color={colorIcono} tamano={20} />
      </View>
      {/* Textos en columna que ocupan el espacio central. */}
      <View style={estilos.textos}>
        {/* Título; numberOfLines={1} corta con "..." si es muy largo. */}
        <Text style={estilosTexto.normal} numberOfLines={1}>
          {titulo}
        </Text>
        {/* Subtítulo opcional. */}
        {subtitulo ? (
          <Text style={estilosTexto.secundario} numberOfLines={1}>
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
}

// Fila "etiqueta ........ valor".
export function FilaDato({ etiqueta, valor, color, destacado }: PropsDato) {
  // Devolvemos la fila.
  return (
    // Fila con los extremos separados.
    <View style={estilos.dato}>
      {/* Etiqueta. */}
      <Text style={[estilosTexto.normal, destacado && estilos.negrita]}>{etiqueta}</Text>
      {/* Valor con color opcional. */}
      <Text style={[estilosTexto.normal, estilos.negrita, destacado && estilos.grande, color ? { color } : null]}>{valor}</Text>
    </View>
  );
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
  // Devolvemos el bloque centrado.
  return (
    // Columna centrada.
    <View style={estilos.vacio}>
      {/* Icono grande en verde. */}
      <Icono nombre={icono} tamano={44} color={colores.primario} />
      {/* Título. */}
      <Text style={[estilosTexto.subtitulo, estilos.centrado]}>{titulo}</Text>
      {/* Explicación. */}
      <Text style={[estilosTexto.secundario, estilos.centrado]}>{mensaje}</Text>
      {/* Botones opcionales. */}
      {children}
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
  // Devolvemos el botón.
  return (
    // Botón pulsable con sombra.
    <Pressable
      onPress={onPress} // Acción.
      accessibilityRole="button" // Es un botón.
      accessibilityLabel={etiqueta} // Descripción.
      style={({ pressed }) => [estilos.flotante, pressed && estilos.pulsada]} // Estilo.
    >
      {/* Icono blanco grande. */}
      <Icono nombre={icono} tamano={30} color={colores.blanco} />
    </Pressable>
  );
}

// Estilos de los componentes de este archivo.
const estilos = StyleSheet.create({
  // Fila con icono, textos y valor.
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, paddingVertical: espacio.s },
  // Opacidad al pulsar.
  pulsada: { opacity: 0.6 },
  // Círculo del icono.
  circulo: { width: 40, height: 40, borderRadius: radio.total, alignItems: 'center', justifyContent: 'center' },
  // Columna de textos que ocupa el espacio central.
  textos: { flex: 1, gap: 2 },
  // Valor de la derecha en negrita.
  valor: { fontSize: tipografia.normal, fontWeight: '700', color: colores.texto },
  // Fila de dato con extremos separados.
  dato: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espacio.s },
  // Texto en negrita.
  negrita: { fontWeight: '700' },
  // Texto más grande.
  grande: { fontSize: tipografia.subtitulo },
  // Bloque vacío centrado con relleno.
  vacio: { alignItems: 'center', gap: espacio.s, paddingVertical: espacio.xl, paddingHorizontal: espacio.l },
  // Texto centrado.
  centrado: { textAlign: 'center' },
  // Botón flotante redondo, verde, en la esquina inferior derecha, con sombra.
  flotante: {
    position: 'absolute', // Posición fija sobre el contenido.
    right: espacio.xl, // Separación del borde derecho.
    bottom: espacio.xl, // Separación del borde inferior.
    width: 60, // Ancho.
    height: 60, // Alto.
    borderRadius: radio.total, // Redondo.
    backgroundColor: colores.primario, // Verde.
    alignItems: 'center', // Icono centrado horizontalmente.
    justifyContent: 'center', // Y verticalmente.
    elevation: 4, // Sombra en Android.
    shadowColor: '#000', // Color de la sombra en iOS.
    shadowOpacity: 0.2, // Intensidad de la sombra en iOS.
    shadowRadius: 6, // Difuminado de la sombra en iOS.
    shadowOffset: { width: 0, height: 3 }, // Desplazamiento de la sombra en iOS.
  },
});
