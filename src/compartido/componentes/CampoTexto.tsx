// =============================================================================
// CAMPO DE TEXTO
// -----------------------------------------------------------------------------
// Caja para que el usuario escriba (nombre, importe, nota...). Muestra una
// etiqueta encima, el texto de ayuda opcional y un mensaje de error en rojo.
// =============================================================================

// Componentes y tipos de React Native.
import { StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';

// Valores del tema visual.
import { colores, espacio, estilosTexto, radio, tipografia } from '../tema';

// Propiedades del campo.
interface Props {
  etiqueta: string; // Texto que aparece encima de la caja.
  valor: string; // Texto escrito actualmente.
  onCambiar: (texto: string) => void; // Se ejecuta cada vez que el usuario escribe.
  placeholder?: string; // Texto gris de ejemplo cuando está vacío.
  teclado?: KeyboardTypeOptions; // Tipo de teclado: normal, numérico, decimal...
  error?: string | null; // Mensaje de error (si lo hay, se muestra en rojo).
  ayuda?: string; // Texto de ayuda gris debajo de la caja.
  sufijo?: string; // Texto fijo a la derecha, por ejemplo '€' o '%'.
  multilinea?: boolean; // Si es true, permite varias líneas.
}

// Componente CampoTexto.
export function CampoTexto({ etiqueta, valor, onCambiar, placeholder, teclado, error, ayuda, sufijo, multilinea }: Props) {
  // Devolvemos el campo.
  return (
    // Columna con etiqueta, caja y mensajes.
    <View style={estilos.contenedor}>
      {/* Etiqueta encima de la caja. */}
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      {/* Fila con la caja de texto y el sufijo. Si hay error, el borde se pone rojo. */}
      <View style={[estilos.caja, error ? estilos.cajaError : null]}>
        {/* Caja donde se escribe. */}
        <TextInput
          value={valor} // Texto actual.
          onChangeText={onCambiar} // Aviso al escribir.
          placeholder={placeholder} // Texto de ejemplo.
          placeholderTextColor={colores.textoSecundario} // Color del texto de ejemplo.
          keyboardType={teclado} // Tipo de teclado.
          multiline={multilinea} // Varias líneas o una.
          accessibilityLabel={etiqueta} // Nombre del campo para lectores de pantalla.
          style={[estilos.entrada, multilinea && estilos.entradaMultilinea]} // Estilos.
        />
        {/* Sufijo opcional (€, %...). */}
        {sufijo ? <Text style={estilos.sufijo}>{sufijo}</Text> : null}
      </View>
      {/* Mensaje de error si existe; si no, el texto de ayuda si existe. */}
      {error ? <Text style={estilos.error}>{error}</Text> : ayuda ? <Text style={estilosTexto.secundario}>{ayuda}</Text> : null}
    </View>
  );
}

// Estilos del componente.
const estilos = StyleSheet.create({
  // Separación entre etiqueta, caja y mensajes.
  contenedor: { gap: espacio.xs },
  // Etiqueta en gris y seminegrita.
  etiqueta: { fontSize: tipografia.pequeno, fontWeight: '600', color: colores.textoSecundario },
  // Caja con borde, fondo blanco y esquinas redondeadas.
  caja: {
    flexDirection: 'row', // Entrada y sufijo en fila.
    alignItems: 'center', // Centrados verticalmente.
    borderWidth: 1, // Borde fino.
    borderColor: colores.borde, // Gris claro.
    borderRadius: radio.m, // Esquinas redondeadas.
    backgroundColor: colores.tarjeta, // Fondo blanco.
    paddingHorizontal: espacio.m, // Relleno lateral.
  },
  // Borde rojo cuando hay error.
  cajaError: { borderColor: colores.gasto },
  // La entrada ocupa todo el ancho disponible.
  entrada: { flex: 1, paddingVertical: espacio.m, fontSize: tipografia.normal, color: colores.texto },
  // Altura mínima si es de varias líneas.
  entradaMultilinea: { minHeight: 72, textAlignVertical: 'top' },
  // Sufijo en gris.
  sufijo: { fontSize: tipografia.normal, color: colores.textoSecundario, marginLeft: espacio.s },
  // Texto de error en rojo.
  error: { fontSize: tipografia.pequeno, color: colores.gasto },
});
