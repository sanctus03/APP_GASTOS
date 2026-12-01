// =============================================================================
// BOTÓN
// -----------------------------------------------------------------------------
// Botón reutilizable con cuatro estilos:
//   - primario:   fondo del color principal, para la acción principal (Guardar).
//   - secundario: fondo suave del color principal, para acciones normales.
//   - peligro:    texto rojo, para acciones que borran datos.
//   - texto:      solo texto, para acciones discretas (enlaces).
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, Text } from 'react-native';

// Valores del tema visual.
import { crearEstilos, espacio, radio, tipografia, useTema, type Colores } from '../tema';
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

// Color del texto e icono según el estilo del botón y la paleta del modo actual.
function colorTexto(variante: Variante, c: Colores): string {
  // Primario: el color pensado para ir encima del color principal.
  if (variante === 'primario') return c.sobrePrimario;
  // Peligro: rojo.
  if (variante === 'peligro') return c.gasto;
  // Secundario y texto: el color principal.
  return c.primario;
}

// Componente Botón.
export function Boton({ titulo, onPress, variante = 'primario', icono, deshabilitado, compacto }: Props) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Color que tendrán el texto y el icono.
  const color = colorTexto(variante, colores);
  // Devolvemos el botón.
  return (
    // Pressable detecta toques; "pressed" indica si se está pulsando en este momento.
    <Pressable
      onPress={onPress} // Acción al pulsar.
      disabled={deshabilitado} // Desactivado si así se indica.
      accessibilityRole="button" // Indica a los lectores de pantalla que es un botón.
      accessibilityLabel={titulo} // Texto que leerán los lectores de pantalla.
      accessibilityState={{ disabled: deshabilitado }} // Indica si está desactivado.
      style={({ pressed }) => [
        estilos.base, // Estilo común.
        compacto && estilos.compacto, // Más pequeño si es compacto.
        estilos[variante], // Estilo propio de la variante.
        pressed && estilos.pulsado, // Algo transparente mientras se pulsa.
        deshabilitado && estilos.deshabilitado, // Muy transparente si está desactivado.
      ]}
    >
      {/* Icono opcional. */}
      {icono ? <Icono nombre={icono} tamano={compacto ? 16 : 18} color={color} /> : null}
      {/* Texto del botón con su color. */}
      <Text style={[estilos.etiqueta, compacto && estilos.textoCompacto, { color }]}>{titulo}</Text>
    </Pressable>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila centrada con icono y texto, esquinas redondeadas y relleno.
  base: {
    flexDirection: 'row', // Icono y texto en fila.
    alignItems: 'center', // Centrados verticalmente.
    justifyContent: 'center', // Y horizontalmente.
    gap: espacio.s, // Separación entre icono y texto.
    paddingVertical: espacio.m + 2, // Relleno arriba y abajo.
    paddingHorizontal: espacio.l, // Relleno a los lados.
    borderRadius: radio.m + 2, // Esquinas redondeadas.
  },
  // Versión pequeña.
  compacto: { paddingVertical: espacio.s, paddingHorizontal: espacio.m, borderRadius: radio.m },
  // Fondo del color principal.
  primario: { backgroundColor: c.primario },
  // Fondo suave del color principal.
  secundario: { backgroundColor: c.primarioSuave },
  // Fondo rojo muy suave.
  peligro: { backgroundColor: c.gastoSuave },
  // Sin fondo.
  texto: { backgroundColor: 'transparent', paddingHorizontal: espacio.s },
  // Mientras se pulsa.
  pulsado: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  // Desactivado.
  deshabilitado: { opacity: 0.4 },
  // Estilo del texto del botón: tamaño normal y seminegrita.
  etiqueta: { fontSize: tipografia.normal, fontWeight: '700' },
  // Texto más pequeño para la versión compacta.
  textoCompacto: { fontSize: tipografia.pequeno },
}));
