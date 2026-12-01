// =============================================================================
// CONTROL DE PORCENTAJE
// -----------------------------------------------------------------------------
// Fila para ajustar un porcentaje del reparto (gasto, ahorro o inversión) con
// botones −5, −1, +1 y +5. Muestra además cuánto dinero supone ese porcentaje.
// =============================================================================

// Componentes básicos de React Native.
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Tema visual.
import { colores, espacio, estilosTexto, radio, tipografia } from '@/compartido/tema';
// Normalización de porcentajes (entre 0 y 100).
import { normalizarPorcentaje } from './calculos';

// Propiedades del control.
interface Props {
  etiqueta: string; // Nombre: "Gasto", "Ahorro" o "Inversión".
  descripcion: string; // Explicación corta debajo del nombre.
  color: string; // Color identificativo.
  valor: number; // Porcentaje actual (0-100).
  importe: string; // Importe ya formateado que supone ese porcentaje.
  onCambiar: (valor: number) => void; // Se ejecuta al cambiar el porcentaje.
}

// Pasos de los botones: restar 5, restar 1, sumar 1, sumar 5.
const PASOS = [-5, -1, 1, 5];

// Componente ControlPorcentaje.
export function ControlPorcentaje({ etiqueta, descripcion, color, valor, importe, onCambiar }: Props) {
  // Dibujamos el control.
  return (
    // Columna con la cabecera y los botones.
    <View style={estilos.contenedor}>
      {/* Cabecera: punto de color, nombre/descripción y porcentaje grande. */}
      <View style={estilos.cabecera}>
        {/* Punto de color. */}
        <View style={[estilos.punto, { backgroundColor: color }]} />
        {/* Textos. */}
        <View style={estilos.flexible}>
          {/* Nombre. */}
          <Text style={estilosTexto.subtitulo}>{etiqueta}</Text>
          {/* Descripción. */}
          <Text style={estilosTexto.secundario}>{descripcion}</Text>
        </View>
        {/* Porcentaje e importe a la derecha. */}
        <View style={estilos.derecha}>
          {/* Porcentaje. */}
          <Text style={[estilos.porcentaje, { color }]}>{valor} %</Text>
          {/* Importe equivalente. */}
          <Text style={estilosTexto.secundario}>{importe}</Text>
        </View>
      </View>
      {/* Fila de botones. */}
      <View style={estilos.botones}>
        {/* Un botón por cada paso. */}
        {PASOS.map((paso) => (
          // Botón que suma o resta el paso, sin salir de 0-100.
          <Pressable
            key={paso} // Clave única.
            onPress={() => onCambiar(normalizarPorcentaje(valor + paso))} // Nuevo valor.
            accessibilityLabel={`${etiqueta} ${paso > 0 ? 'más' : 'menos'} ${Math.abs(paso)}`} // Descripción.
            style={({ pressed }) => [estilos.boton, pressed && estilos.pulsado]} // Estilo.
          >
            {/* Texto del botón: "−5", "−1", "+1", "+5". */}
            <Text style={estilos.textoBoton}>{paso > 0 ? `+${paso}` : `−${Math.abs(paso)}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// Estilos del componente.
const estilos = StyleSheet.create({
  // Separación vertical.
  contenedor: { gap: espacio.s },
  // Fila de cabecera.
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  // Punto de color.
  punto: { width: 14, height: 14, borderRadius: 7 },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Bloque derecho alineado a la derecha.
  derecha: { alignItems: 'flex-end' },
  // Porcentaje grande.
  porcentaje: { fontSize: tipografia.titulo, fontWeight: '800' },
  // Fila de botones repartidos.
  botones: { flexDirection: 'row', gap: espacio.s },
  // Botón: ocupa el mismo ancho que los demás.
  boton: {
    flex: 1, // Mismo ancho para todos.
    paddingVertical: espacio.s, // Relleno.
    borderRadius: radio.s, // Esquinas.
    backgroundColor: colores.fondo, // Gris claro.
    borderWidth: 1, // Borde.
    borderColor: colores.borde, // Gris.
    alignItems: 'center', // Texto centrado.
  },
  // Opacidad al pulsar.
  pulsado: { opacity: 0.6 },
  // Texto de los botones.
  textoBoton: { fontSize: tipografia.normal, fontWeight: '700', color: colores.texto },
});
