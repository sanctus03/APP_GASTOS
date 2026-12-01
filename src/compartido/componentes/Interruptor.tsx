// =============================================================================
// INTERRUPTOR CON TEXTO
// -----------------------------------------------------------------------------
// Fila con un título, una explicación opcional y un interruptor sí/no a la
// derecha (por ejemplo, "Descontar IRPF"). Usa los colores del modo actual.
// =============================================================================

// Componentes básicos de React Native (Switch es el interruptor).
import { Switch, Text, View } from 'react-native';

// Tema visual.
import { crearEstilos, espacio, useTema } from '../tema';

// Propiedades del interruptor.
interface Props {
  titulo: string; // Texto principal.
  descripcion?: string; // Explicación opcional debajo.
  valor: boolean; // Encendido (true) o apagado (false).
  onCambiar: (valor: boolean) => void; // Se ejecuta al tocarlo.
}

// Componente Interruptor.
export function Interruptor({ titulo, descripcion, valor, onCambiar }: Props) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Dibujamos la fila.
  return (
    <View style={estilos.fila}>
      {/* Textos a la izquierda. */}
      <View style={estilos.textos}>
        {/* Título. */}
        <Text style={[texto.normal, estilos.titulo]}>{titulo}</Text>
        {/* Explicación (si la hay). */}
        {descripcion ? <Text style={texto.secundario}>{descripcion}</Text> : null}
      </View>
      {/* Interruptor a la derecha. */}
      <Switch
        value={valor} // Estado actual.
        onValueChange={onCambiar} // Al cambiarlo.
        trackColor={{ true: colores.primario, false: colores.borde }} // Fondo encendido/apagado.
        thumbColor={colores.blanco} // Bolita blanca.
        accessibilityLabel={titulo} // Descripción para lectores de pantalla.
      />
    </View>
  );
}

// Estilos del componente.
const useEstilos = crearEstilos(() => ({
  // Fila con los textos y el interruptor.
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  // Textos que ocupan el espacio sobrante.
  textos: { flex: 1, gap: 2 },
  // Título en seminegrita.
  titulo: { fontWeight: '600' },
}));
