// =============================================================================
// BOTÓN
// -----------------------------------------------------------------------------
// Botón reutilizable con cuatro estilos:
//   - primario:   fondo verde, para la acción principal (Guardar).
//   - secundario: fondo verde claro, para acciones normales.
//   - peligro:    texto rojo, para acciones que borran datos.
//   - texto:      solo texto, para acciones discretas (enlaces).
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, StyleSheet, Text } from 'react-native';

// Valores del tema visual.
import { colores, espacio, radio, tipografia } from '../tema';
// Componente de icono y su tipo.
import { Icono, type NombreIcono } from './Icono';

// Estilos de botón disponibles.
type Variante = 'primario' | 'secundario' | 'peligro' | 'texto';

// Propiedades del botón.
interface Props {
  titulo: string; // Texto del botón.
  onPress: () => void; // Función que se ejecuta al pulsarlo.
  variante?: Variante; // Estilo (primario por defecto).
  icono?: NombreIcono; // Icono opcional a la izquierda del texto.
  deshabilitado?: boolean; // Si es true, el botón se ve apagado y no responde.
  compacto?: boolean; // Si es true, el botón es más pequeño.
}

// Color del texto e icono según el estilo del botón.
const COLOR_TEXTO: Record<Variante, string> = {
  primario: colores.blanco, // Blanco sobre verde.
  secundario: colores.primario, // Verde sobre verde claro.
  peligro: colores.gasto, // Rojo.
  texto: colores.primario, // Verde.
};

// Componente Botón.
export function Boton({ titulo, onPress, variante = 'primario', icono, deshabilitado, compacto }: Props) {
  // Color que tendrán el texto y el icono.
  const colorTexto = COLOR_TEXTO[variante];
  // Devolvemos el botón.
  return (
    // Pressable detecta toques; "pressed" indica si se está pulsando en este momento.
    <Pressable
      onPress={onPress} // Acción al pulsar.
      disabled={deshabilitado} // Desactivado si así se indica.
      accessibilityRole="button" // Indica a los lectores de pantalla que es un botón.
      accessibilityLabel={titulo} // Texto que leerán los lectores de pantalla.
      style={({ pressed }) => [
        estilos.base, // Estilo común.
        compacto && estilos.compacto, // Más pequeño si es compacto.
        estilos[variante], // Estilo propio de la variante.
        pressed && estilos.pulsado, // Algo transparente mientras se pulsa.
        deshabilitado && estilos.deshabilitado, // Muy transparente si está desactivado.
      ]}
    >
      {/* Icono opcional. */}
      {icono && <Icono nombre={icono} tamano={compacto ? 16 : 18} color={colorTexto} />}
      {/* Texto del botón con su color. */}
      <Text style={[estilos.etiqueta, compacto && estilos.textoCompacto, { color: colorTexto }]}>{titulo}</Text>
    </Pressable>
  );
}

// Estilos del componente.
const estilos = StyleSheet.create({
  // Fila centrada con icono y texto, esquinas redondeadas y relleno.
  base: {
    flexDirection: 'row', // Icono y texto en fila.
    alignItems: 'center', // Centrados verticalmente.
    justifyContent: 'center', // Y horizontalmente.
    gap: espacio.s, // Separación entre icono y texto.
    paddingVertical: espacio.m, // Relleno arriba y abajo.
    paddingHorizontal: espacio.l, // Relleno a los lados.
    borderRadius: radio.m, // Esquinas redondeadas.
  },
  // Versión pequeña.
  compacto: { paddingVertical: espacio.s, paddingHorizontal: espacio.m },
  // Fondo verde.
  primario: { backgroundColor: colores.primario },
  // Fondo verde claro.
  secundario: { backgroundColor: colores.primarioSuave },
  // Fondo rojo muy claro.
  peligro: { backgroundColor: colores.gastoSuave },
  // Sin fondo.
  texto: { backgroundColor: 'transparent', paddingHorizontal: espacio.s },
  // Mientras se pulsa.
  pulsado: { opacity: 0.75 },
  // Desactivado.
  deshabilitado: { opacity: 0.4 },
  // Estilo del texto del botón: tamaño normal y seminegrita.
  etiqueta: { fontSize: tipografia.normal, fontWeight: '600' },
  // Texto más pequeño para la versión compacta.
  textoCompacto: { fontSize: tipografia.pequeno },
});
